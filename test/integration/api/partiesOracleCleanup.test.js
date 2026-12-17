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

const { Enum } = require('@mojaloop/central-services-shared')
const fixtures = require('../../fixtures')
const { AlsApiClient, ProxyApiClient, onboarding } = require('../../util')
const { PAYER_DFSP, PROXY_NAME } = require('../constants')

const { Headers } = Enum.Http

// each waitForHistoryEntry polls for up to 20 s; a failing wait then ends in a readable assertion, not a timeout
jest.setTimeout(60_000)

// No other integration test registers an oracle for this type, so this suite controls its oracle routing
const PARTY_ID_TYPE = 'PERSONAL_ID'

const alsClient = new AlsApiClient()
// The mock proxy is the scheme's proxy, the participants' callback endpoints, and the stateful mock oracle
const proxyClient = new ProxyApiClient()

const runId = Date.now().toString(36)
const REQUESTER = PAYER_DFSP // a scheme participant, onboarded by prepareTestParticipants
const OWNER = `cleanOwn${runId}` // a scheme participant that owns a mapping
const EXTERNAL_DFSP = `cleanExt${runId}` // neither a scheme participant nor mapped to a proxy
const UNRELATED_FSP = `cleanOth${runId}` // another external FSP, unrelated to EXTERNAL_DFSP's mappings
let partyCount = 0
const newPartyId = () => `pid${runId}${++partyCount}`

const oraclePath = partyId => `/oracle/participants/${PARTY_ID_TYPE}/${partyId}`
const partiesPath = partyId => `/parties/${PARTY_ID_TYPE}/${partyId}`

const addOracleRecord = (partyId, fspId) => proxyClient.sendRequest({
  method: 'POST',
  url: oraclePath(partyId),
  headers: { 'content-type': 'application/json' },
  body: { fspId }
})

const oracleOwners = async partyId => (await proxyClient.getOracleRecords())
  .filter(record => record.type === PARTY_ID_TYPE && record.id === partyId)
  .map(record => record.fspId)

const oracleCalls = (history, partyId) => history
  .filter(entry => entry.path === oraclePath(partyId))
  .map(entry => entry.method)

const isDiscoveryRequest = partyId => entry => entry.method === 'GET' && entry.path === partiesPath(partyId)

const isErrorToRequester = partyId => entry => entry.method === 'PUT' &&
  entry.path === `${partiesPath(partyId)}/error` &&
  entry.headers[Headers.FSPIOP.DESTINATION] === REQUESTER

const sendErrorCallbackThroughProxy = ({ partyId, source }) => alsClient.putPartiesError({
  partyId,
  partyIdType: PARTY_ID_TYPE,
  source,
  destination: REQUESTER,
  proxy: PROXY_NAME,
  body: fixtures.errorCallbackResponseDto()
})

describe('Oracle cleanup by the ALS during party lookups -->', () => {
  beforeAll(async () => {
    // ALS allows one active oracle per type: reuse it when the suite runs again on the same stack
    const oracles = await onboarding.getOracles({ oracleIdType: PARTY_ID_TYPE })
    if (oracles.length === 0) {
      await onboarding.createOracle({ oracleIdType: PARTY_ID_TYPE })
    }
    await onboarding.createTestParticipant({ name: OWNER })
  })

  beforeEach(async () => {
    await proxyClient.deleteOracleRecords()
  })

  test('should delete the mapping of an external DFSP the ALS cannot reach, and start inter-scheme discovery', async () => {
    const partyId = newPartyId()
    await addOracleRecord(partyId, EXTERNAL_DFSP)
    await proxyClient.deleteHistory()

    await alsClient.getPartyByIdAndType({ partyId, partyIdType: PARTY_ID_TYPE, source: REQUESTER, destination: '' })

    const history = await proxyClient.waitForHistoryEntry(isDiscoveryRequest(partyId))
    expect(oracleCalls(history, partyId)).toEqual(['GET', 'GET', 'DELETE']) // lookup, ownership read, cleanup
    expect(await oracleOwners(partyId)).toEqual([])
    expect(history.filter(isDiscoveryRequest(partyId)).length).toBeGreaterThan(0)
  })

  test('should keep the mapping of another participant when a lookup names an unknown destination', async () => {
    const partyId = newPartyId()
    await addOracleRecord(partyId, OWNER)
    await proxyClient.deleteHistory()

    await alsClient.getPartyByIdAndType({ partyId, partyIdType: PARTY_ID_TYPE, source: REQUESTER, destination: `unknown${runId}` })

    const history = await proxyClient.waitForHistoryEntry(isDiscoveryRequest(partyId))
    expect(oracleCalls(history, partyId)).toEqual(['GET']) // the ownership read only: no cleanup
    expect(await oracleOwners(partyId)).toEqual([OWNER])
    expect(history.filter(entry => entry.path === `${partiesPath(partyId)}/error`)).toEqual([])
  })

  test('should delete the mapping of an external DFSP after its error callback through the proxy, and forward the error', async () => {
    const partyId = newPartyId()
    await addOracleRecord(partyId, EXTERNAL_DFSP)
    await proxyClient.deleteHistory()

    const result = await sendErrorCallbackThroughProxy({ partyId, source: EXTERNAL_DFSP })
    expect(result.status).toBe(200)

    const history = await proxyClient.waitForHistoryEntry(isErrorToRequester(partyId))
    expect(oracleCalls(history, partyId)).toEqual(['GET', 'GET', 'DELETE']) // lookup, ownership read, cleanup
    expect(await oracleOwners(partyId)).toEqual([])
    expect(history.filter(isErrorToRequester(partyId)).length).toBe(1)
  })

  test('should keep the mapping of an external DFSP when an unrelated FSP sends the error callback, and still forward the error', async () => {
    const partyId = newPartyId()
    await addOracleRecord(partyId, EXTERNAL_DFSP)
    await proxyClient.deleteHistory()

    const result = await sendErrorCallbackThroughProxy({ partyId, source: UNRELATED_FSP })
    expect(result.status).toBe(200)

    const history = await proxyClient.waitForHistoryEntry(isErrorToRequester(partyId))
    expect(oracleCalls(history, partyId)).toEqual(['GET']) // the lookup of the mapping only: no cleanup
    expect(await oracleOwners(partyId)).toEqual([EXTERNAL_DFSP])
    expect(history.filter(isErrorToRequester(partyId)).length).toBe(1)
  })
})
