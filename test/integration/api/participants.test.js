/*****
 License
 --------------
 Copyright © 2020-2025 Mojaloop Foundation
 The Mojaloop files are made available by the Mojaloop Foundation under the Apache License, Version 2.0 (the "License") and you may not use these files except in compliance with the License. You may obtain a copy of the License at
 http://www.apache.org/licenses/LICENSE-2.0
 Unless required by applicable law or agreed to in writing, the Mojaloop files are distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific language governing permissions and limitations under the License.

 Contributors
 --------------
 This is the official list of the Mojaloop project contributors for this file.
 Names of the original copyright holders (individuals or organizations)
 should be listed with a '*' in the first column. People who have
 contributed from an organization can be listed under the organization
 that actually holds the copyright for their contributions (see the
 Mojaloop Foundation organization for an example). Those individuals should have
 their names indented and be marked with a '-'. Email address can be added
 optionally within square brackets <email>.
 * Mojaloop Foundation
 - Name Surname <name.surname@mojaloop.io>

 --------------
 **********/

const { setTimeout } = require('node:timers/promises')
const { Enum } = require('@mojaloop/central-services-shared')
const { HUB_NAME } = require('#src/lib/config')
const fixtures = require('../../fixtures')
const { AlsApiClient, ProxyApiClient, onboarding } = require('../../util')

const { Headers } = Enum.Http

// each waitForHistoryEntry polls for up to 20 s; a failing wait then ends in a readable assertion, not a timeout
jest.setTimeout(60_000)

// No other integration test registers an oracle for this type, so this suite controls its oracle routing
const PARTY_ID_TYPE = 'ACCOUNT_ID'

const alsClient = new AlsApiClient()
// The mock proxy serves the participants' callback endpoints and the stateful mock oracle
const proxyClient = new ProxyApiClient()

const runId = Date.now().toString(36)
const DFSP_A = `ownA${runId}`
const DFSP_B = `ownB${runId}`
const DFSP_C = `ownC${runId}`
let partyCount = 0
const newPartyId = () => `acc${runId}${++partyCount}`

const participantsPath = (partyId, subId) => `/participants/${PARTY_ID_TYPE}/${partyId}${subId ? `/${subId}` : ''}`

const registerParty = ({ source, partyId, subId, destination = '' }) => alsClient.sendRequest({
  method: 'POST',
  url: participantsPath(partyId, subId),
  headers: fixtures.participantsCallHeadersDto({ source, destination }),
  body: { fspId: source, currency: 'EUR' }
})

const updateParty = ({ source, partyId, subId, fspId, destination = '' }) => {
  const { accept, ...headers } = fixtures.participantsCallHeadersDto({ source, destination }) // FSPIOP PUTs carry no Accept
  return alsClient.sendRequest({
    method: 'PUT',
    url: participantsPath(partyId, subId),
    headers,
    body: { fspId }
  })
}

const deleteParty = ({ source, partyId, subId }) => alsClient.sendRequest({
  method: 'DELETE',
  url: participantsPath(partyId, subId),
  headers: fixtures.participantsCallHeadersDto({ source, destination: '' })
})

const isCallbackTo = (fspId, path, method = 'PUT') => entry =>
  entry.method === method && entry.path === path && entry.headers[Headers.FSPIOP.DESTINATION] === fspId

// source and destination of every callback the mock proxy received at this path
const callbacksAt = (history, path) => history
  .filter(entry => entry.method === 'PUT' && entry.path === path)
  .map(({ headers }) => ({ from: headers[Headers.FSPIOP.SOURCE], to: headers[Headers.FSPIOP.DESTINATION] }))

// The history once the first callback for this path has arrived, plus a pause: the ALS sends the error callback of a
// failed confirmation after the confirmation itself
const historyAfterCallback = async (path) => {
  await proxyClient.waitForHistoryEntry(entry => entry.method === 'PUT' && entry.path.startsWith(path))
  await setTimeout(1_000)
  return proxyClient.getHistory()
}

const oracleOwners = async partyId => (await proxyClient.getOracleRecords())
  .filter(record => record.type === PARTY_ID_TYPE && record.id === partyId)
  .map(({ subId, fspId }) => ({ subId, fspId }))
  .sort((a, b) => a.subId.localeCompare(b.subId))

const oracleCalls = (history, partyId) => history
  .filter(entry => entry.path === `/oracle${participantsPath(partyId)}`)
  .map(entry => entry.method)

const registerPartyAndWait = async ({ source, partyId, subId }) => {
  await registerParty({ source, partyId, subId })
  await proxyClient.waitForHistoryEntry(isCallbackTo(source, participantsPath(partyId, subId)))
  await proxyClient.deleteHistory()
}

describe('Participant mapping ownership -->', () => {
  beforeAll(async () => {
    // ALS allows one active oracle per type: reuse it when the suite runs again on the same stack
    const oracles = await onboarding.getOracles({ oracleIdType: PARTY_ID_TYPE })
    if (oracles.length === 0) {
      await onboarding.createOracle({ oracleIdType: PARTY_ID_TYPE })
    }
    for (const name of [DFSP_A, DFSP_B, DFSP_C]) {
      await onboarding.createTestParticipant({ name })
    }
  })

  beforeEach(async () => {
    await proxyClient.deleteOracleRecords()
    await proxyClient.deleteHistory()
  })

  test('should keep the owner of a mapping that another participant tries to update, and route lookups to the owner', async () => {
    const partyId = newPartyId()
    await registerPartyAndWait({ source: DFSP_B, partyId })
    expect(await oracleOwners(partyId)).toEqual([{ subId: '', fspId: DFSP_B }])

    const result = await updateParty({ source: DFSP_A, partyId, fspId: DFSP_A })
    expect(result.status).toBe(200)

    const errorPath = `${participantsPath(partyId)}/error`
    let history = await proxyClient.waitForHistoryEntry(isCallbackTo(DFSP_A, errorPath))
    expect(history.find(isCallbackTo(DFSP_A, errorPath)).body.errorInformation.errorCode).toBe('3003')
    expect(oracleCalls(history, partyId)).toEqual(['GET']) // the ownership read; the PUT never reaches the oracle
    expect(await oracleOwners(partyId)).toEqual([{ subId: '', fspId: DFSP_B }])

    await proxyClient.deleteHistory()
    await alsClient.getPartyByIdAndType({ partyId, partyIdType: PARTY_ID_TYPE, source: DFSP_C, destination: '' })

    const partiesPath = `/parties/${PARTY_ID_TYPE}/${partyId}`
    history = await proxyClient.waitForHistoryEntry(entry => entry.method === 'GET' && entry.path === partiesPath)
    const forwardedTo = history
      .filter(entry => entry.method === 'GET' && entry.path === partiesPath)
      .map(entry => entry.headers[Headers.FSPIOP.DESTINATION])
    expect(forwardedTo).toEqual([DFSP_B])
  })

  test('should reject an update whose body names another participant, before calling the oracle', async () => {
    const partyId = newPartyId()
    await registerPartyAndWait({ source: DFSP_B, partyId })

    await updateParty({ source: DFSP_A, partyId, fspId: DFSP_B })

    const errorPath = `${participantsPath(partyId)}/error`
    const history = await proxyClient.waitForHistoryEntry(isCallbackTo(DFSP_A, errorPath))
    expect(history.find(isCallbackTo(DFSP_A, errorPath)).body.errorInformation.errorCode).toBe('3100')
    expect(oracleCalls(history, partyId)).toEqual([])
    expect(await oracleOwners(partyId)).toEqual([{ subId: '', fspId: DFSP_B }])
  })

  test('should let the owner update its own mapping', async () => {
    const partyId = newPartyId()
    await registerPartyAndWait({ source: DFSP_B, partyId })

    await updateParty({ source: DFSP_B, partyId, fspId: DFSP_B })

    // the oracle answers the update with an empty 200
    const path = participantsPath(partyId)
    const history = await historyAfterCallback(path)
    expect(oracleCalls(history, partyId)).toEqual(['GET', 'PUT']) // the ownership read, then the update
    expect(callbacksAt(history, path)).toEqual([{ from: HUB_NAME, to: DFSP_B }])
    expect(callbacksAt(history, `${path}/error`)).toEqual([])
    expect(history.find(isCallbackTo(DFSP_B, path)).body.partyList).toEqual([
      { partyIdType: PARTY_ID_TYPE, partyIdentifier: partyId, fspId: DFSP_B }
    ])
    expect(await oracleOwners(partyId)).toEqual([{ subId: '', fspId: DFSP_B }])
  })

  test('should keep the owner of a SubId mapping that another participant tries to update', async () => {
    const partyId = newPartyId()
    const subId = 'S1'
    await registerPartyAndWait({ source: DFSP_B, partyId, subId })
    expect(await oracleOwners(partyId)).toEqual([{ subId, fspId: DFSP_B }])

    await updateParty({ source: DFSP_A, partyId, subId, fspId: DFSP_A })

    const errorPath = `${participantsPath(partyId, subId)}/error`
    const history = await proxyClient.waitForHistoryEntry(isCallbackTo(DFSP_A, errorPath))
    expect(history.find(isCallbackTo(DFSP_A, errorPath)).body.errorInformation.errorCode).toBe('3003')
    expect(await oracleOwners(partyId)).toEqual([{ subId, fspId: DFSP_B }])
  })

  test('should delete only the SubId mapping its owner deletes, not the mapping without SubId', async () => {
    const partyId = newPartyId()
    const subId = 'S1'
    await registerPartyAndWait({ source: DFSP_B, partyId })
    await registerPartyAndWait({ source: DFSP_B, partyId, subId })
    expect(await oracleOwners(partyId)).toEqual([{ subId: '', fspId: DFSP_B }, { subId, fspId: DFSP_B }])

    await deleteParty({ source: DFSP_B, partyId, subId })

    await proxyClient.waitForHistoryEntry(isCallbackTo(DFSP_B, participantsPath(partyId, subId)))
    expect(await oracleOwners(partyId)).toEqual([{ subId: '', fspId: DFSP_B }])
  })

  test('should send the confirmation of an update to the requester, whatever FSPIOP-Destination it names', async () => {
    const partyId = newPartyId()
    const subId = 'S1'
    const path = participantsPath(partyId, subId)
    await registerPartyAndWait({ source: DFSP_B, partyId, subId })

    await updateParty({ source: DFSP_B, partyId, subId, fspId: DFSP_B, destination: DFSP_C })

    const history = await historyAfterCallback(path)
    expect(callbacksAt(history, path)).toEqual([{ from: HUB_NAME, to: DFSP_B }])
    expect(callbacksAt(history, `${path}/error`)).toEqual([])
  })

  test('should send the confirmation of a registration to the requester, whatever FSPIOP-Destination it names', async () => {
    const partyId = newPartyId()
    const path = participantsPath(partyId)

    await registerParty({ source: DFSP_B, partyId, destination: DFSP_C })

    const history = await historyAfterCallback(path)
    expect(callbacksAt(history, path)).toEqual([{ from: HUB_NAME, to: DFSP_B }])
    expect(callbacksAt(history, `${path}/error`)).toEqual([])
    expect(await oracleOwners(partyId)).toEqual([{ subId: '', fspId: DFSP_B }])
  })
})
