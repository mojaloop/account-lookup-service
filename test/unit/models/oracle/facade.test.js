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

 * Crosslake
 - Lewis Daly <lewisd@crosslaketech.com>
 - Miguel de Barros <miguel.debarros@modusbox.com>

 --------------
 ******/

'use strict'

const Sinon = require('sinon')
const Enums = require('@mojaloop/central-services-shared').Enum
const request = require('@mojaloop/central-services-shared').Util.Request
const errorHandling = require('@mojaloop/central-services-error-handling')

const OracleFacade = require('#src/models/oracle/facade')
const oracleEndpointCached = require('#src/models/oracle/oracleEndpointCached')
const oracleGetCached = require('#src/models/oracle/oracleGetCached')
const Config = require('#src/lib/config')
const fixtures = require('#test/fixtures/index')

const { createFSPIOPError } = errorHandling.Factory
const { FSPIOPErrorCodes } = errorHandling.Enums

let sandbox

describe('Oracle Facade', () => {
  beforeEach(() => {
    sandbox = Sinon.createSandbox()
    sandbox.stub(request)
  })

  afterEach(() => {
    sandbox.restore()
  })

  beforeAll(async () => {
    await oracleEndpointCached.initialize()
    await oracleGetCached.initialize()
  })

  describe('oracleRequest', () => {
    it('sends requests to more than 1 oracle', async () => {
      // Arrange
      const requestStub = sandbox.stub()
      request.sendRequest = requestStub
      requestStub.resolves(true)

      const getOracleResponse = [{
        oracleId: '1',
        oracleIdType: 'MSISDN',
        endpoint: {
          value: 'http://localhost:8444',
          endpointType: 'URL'
        },
        isDefault: true
      },
      {
        oracleId: '2',
        oracleIdType: 'MSISDN',
        endpoint: {
          value: 'http://localhost:8445',
          endpointType: 'URL'
        },
        isDefault: false
      }]
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByTypeAndCurrency').returns(getOracleResponse)
      const headers = {

      }
      headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp01'
      headers[Enums.Http.Headers.FSPIOP.DESTINATION] = 'fsp02'
      const method = Enums.Http.RestMethods.GET
      const params = {
        Type: 'request_type',
        ID: '12345'
      }
      const payload = { currency: 'AUD' }

      // Act
      await OracleFacade.oracleRequest(headers, method, params, {}, payload)

      // Assert
      expect(requestStub.calledOnce).toBe(true)
    })

    it('sends requests based on a payload currency', async () => {
      // Arrange
      const requestStub = sandbox.stub()
      request.sendRequest = requestStub
      requestStub.resolves(true)

      const getOracleResponse = [{
        oracleId: '1',
        oracleIdType: 'MSISDN',
        endpoint: {
          value: 'http://localhost:8444',
          endpointType: 'URL'
        },
        isDefault: true
      }]
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByTypeAndCurrency').returns(getOracleResponse)
      const headers = {}
      headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp01'
      headers[Enums.Http.Headers.FSPIOP.DESTINATION] = 'fsp02'
      const method = Enums.Http.RestMethods.GET
      const params = {
        Type: 'request_type',
        ID: '12345'
      }
      const payload = { currency: 'AUD' }

      // Act
      await OracleFacade.oracleRequest(headers, method, params, {}, payload)

      // Assert
      expect(requestStub.calledOnce).toBe(true)
    })

    it('sends requests based on a payload currency and SubId param', async () => {
      // Arrange
      const requestStub = sandbox.stub()
      request.sendRequest = requestStub
      requestStub.resolves(true)

      const getOracleResponse = [{
        oracleId: '1',
        oracleIdType: 'MSISDN',
        endpoint: {
          value: 'http://localhost:8444',
          endpointType: 'URL'
        },
        isDefault: true
      }]
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByTypeAndCurrency').returns(getOracleResponse)
      const headers = {}
      headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp01'
      headers[Enums.Http.Headers.FSPIOP.DESTINATION] = 'fsp02'
      const method = Enums.Http.RestMethods.GET
      const params = {
        Type: 'request_type',
        ID: '12345',
        SubId: '6789'
      }
      const payload = { currency: 'AUD' }

      // Act
      await OracleFacade.oracleRequest(headers, method, params, {}, payload)

      // Assert
      expect(requestStub.calledOnce).toBe(true)
    })

    it('sends requests based on SubId param', async () => {
      // Arrange
      const requestStub = sandbox.stub()
      request.sendRequest = requestStub
      requestStub.resolves(true)

      const getOracleResponse = [{
        oracleId: '1',
        oracleIdType: 'MSISDN',
        endpoint: {
          value: 'http://localhost:8444',
          endpointType: 'URL'
        },
        isDefault: true
      }]
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByType').returns(getOracleResponse)
      const headers = {}
      headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp01'
      headers[Enums.Http.Headers.FSPIOP.DESTINATION] = 'fsp02'
      const method = Enums.Http.RestMethods.POST
      const params = {
        Type: 'request_type',
        ID: '12345',
        SubId: '6789'
      }
      const payload = { currency: 'AUG' }

      // Act
      await OracleFacade.oracleRequest(headers, method, params, {}, payload)

      // Assert
      expect(requestStub.calledOnce).toBe(true)
    })

    it('sends request to default oracle when multiple oracles are found (SubId branch)', async () => {
      // Arrange
      const requestStub = sandbox.stub()
      request.sendRequest = requestStub
      requestStub.resolves(true)

      const getOracleResponse = [{
        oracleId: '1',
        oracleIdType: 'MSISDN',
        endpoint: {
          value: 'http://localhost:8444',
          endpointType: 'URL'
        },
        isDefault: true
      },
      {
        oracleId: '2',
        oracleIdType: 'MSISDN',
        endpoint: {
          value: 'http://localhost:8445',
          endpointType: 'URL'
        },
        isDefault: false
      }]
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByType').returns(getOracleResponse)
      const headers = {}
      headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp01'
      headers[Enums.Http.Headers.FSPIOP.DESTINATION] = 'fsp02'
      const method = Enums.Http.RestMethods.GET
      const params = {
        Type: 'request_type',
        ID: '12345',
        SubId: '6789'
      }
      const payload = { currency: '' }

      // Act
      await OracleFacade.oracleRequest(headers, method, params, {}, payload)

      // Assert
      expect(requestStub.calledOnce).toBe(true)
    })

    it('throws error if no oracle is found (SubId branch)', async () => {
      // Arrange
      const requestStub = sandbox.stub()
      request.sendRequest = requestStub
      requestStub.resolves(true)

      const getOracleResponse = []
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByType').returns(getOracleResponse)
      const headers = {}
      headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp01'
      headers[Enums.Http.Headers.FSPIOP.DESTINATION] = 'fsp02'
      const method = Enums.Http.RestMethods.GET
      const params = {
        Type: 'request_type',
        ID: '12345',
        SubId: '6789'
      }
      const payload = { currency: '' }

      // Act / Assert
      await expect(OracleFacade.oracleRequest(headers, method, params, {}, payload)).rejects.toThrow()
    })

    it('sends request to default oracle when multiple oracles are found (Type, Currency, and SubId branch)', async () => {
      // Arrange
      const requestStub = sandbox.stub()
      request.sendRequest = requestStub
      requestStub.resolves(true)

      const getOracleResponse = [{
        oracleId: '1',
        oracleIdType: 'MSISDN',
        endpoint: {
          value: 'http://localhost:8444',
          endpointType: 'URL'
        },
        isDefault: true
      },
      {
        oracleId: '2',
        oracleIdType: 'MSISDN',
        endpoint: {
          value: 'http://localhost:8445',
          endpointType: 'URL'
        },
        isDefault: false
      }]
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByTypeAndCurrency').returns(getOracleResponse)
      const headers = {}
      headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp01'
      headers[Enums.Http.Headers.FSPIOP.DESTINATION] = 'fsp02'
      const method = Enums.Http.RestMethods.GET
      const params = {
        Type: 'request_type',
        ID: '12345',
        SubId: '6789'
      }
      const payload = { currency: 'AUD' }

      // Act
      await OracleFacade.oracleRequest(headers, method, params, {}, payload)

      // Assert
      expect(requestStub.calledOnce).toBe(true)
    })

    it('throws error if no oracle is found (Type, Currency and SubId branch)', async () => {
      // Arrange
      const requestStub = sandbox.stub()
      request.sendRequest = requestStub
      requestStub.resolves(true)

      const getOracleResponse = []
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByTypeAndCurrency').returns(getOracleResponse)
      const headers = {}
      headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp01'
      headers[Enums.Http.Headers.FSPIOP.DESTINATION] = 'fsp02'
      const method = Enums.Http.RestMethods.GET
      const params = {
        Type: 'request_type',
        ID: '12345',
        SubId: '6789'
      }
      const payload = { currency: 'AUD' }

      // Act / Assert
      await expect(OracleFacade.oracleRequest(headers, method, params, {}, payload)).rejects.toThrow()
    })

    it('fails to send request when type + currency cannot be found', async () => {
      // Arrange
      const requestStub = sandbox.stub()
      request.sendRequest = requestStub
      requestStub.resolves(true)

      const getOracleResponse = []
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByTypeAndCurrency').returns(getOracleResponse)
      const headers = {}
      headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp01'
      headers[Enums.Http.Headers.FSPIOP.DESTINATION] = 'fsp02'
      const method = Enums.Http.RestMethods.GET
      const params = {
        Type: 'request_type',
        ID: '12345'
      }
      const payload = { currency: 'AUD' }

      // Act
      const action = async () => OracleFacade.oracleRequest(headers, method, params, {}, payload)

      // Assert
      await expect(action()).rejects.toThrow()
    })

    it('handles requests when no currency is specified', async () => {
      // Arrange
      const requestStub = sandbox.stub()
      request.sendRequest = requestStub
      requestStub.resolves(true)

      const getOracleResponse = [{
        oracleId: '1',
        oracleIdType: 'MSISDN',
        endpoint: {
          value: 'http://localhost:8444',
          endpointType: 'URL'
        },
        isDefault: true
      }]
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByType').returns(getOracleResponse)
      const headers = {}
      headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp01'
      headers[Enums.Http.Headers.FSPIOP.DESTINATION] = 'fsp02'
      const method = Enums.Http.RestMethods.GET

      // Act
      await OracleFacade.oracleRequest(headers, method)

      // Assert
      expect(requestStub.calledOnce).toBe(true)
    })

    it('handles requests whe no currency is specified and more than 1 oracleEndpintModel is found', async () => {
      // Arrange
      const requestStub = sandbox.stub()
      request.sendRequest = requestStub
      requestStub.resolves(true)

      const getOracleResponse = [{
        oracleId: '1',
        oracleIdType: 'MSISDN',
        endpoint: {
          value: 'http://localhost:8444',
          endpointType: 'URL'
        },
        isDefault: true
      },
      {
        oracleId: '2',
        oracleIdType: 'MSISDN',
        endpoint: {
          value: 'http://localhost:8445',
          endpointType: 'URL'
        },
        isDefault: false
      }]

      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByType').returns(getOracleResponse)
      const headers = {}
      headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp01'
      headers[Enums.Http.Headers.FSPIOP.DESTINATION] = 'fsp02'
      const method = Enums.Http.RestMethods.GET

      // Act
      await OracleFacade.oracleRequest(headers, method)

      // Assert
      expect(requestStub.calledOnce).toBe(true)
    })

    it('fails to send when currency is not specified, and type cannot be found', async () => {
      // Arrange
      const requestStub = sandbox.stub()
      request.sendRequest = requestStub
      requestStub.resolves(true)

      const getOracleResponse = []
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByType').returns(getOracleResponse)
      const headers = {}
      headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp01'
      headers[Enums.Http.Headers.FSPIOP.DESTINATION] = 'fsp02'
      const method = Enums.Http.RestMethods.GET
      const params = {
        Type: 'request_type',
        ID: '12345'
      }
      const payload = {}

      // Act
      const action = async () => OracleFacade.oracleRequest(headers, method, params, {}, payload)

      // Assert
      await expect(action()).rejects.toThrowError(/(Oracle type:.*not found)/)
    })

    it('should return proper error on adding existing party [CSI-1352]', async () => {
      expect.hasAssertions()
      const ERROR = FSPIOPErrorCodes.ADD_PARTY_INFO_ERROR
      request.sendRequest = sandbox.stub().rejects(createFSPIOPError(ERROR))
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByType').resolves([{}])
      const method = Enums.Http.RestMethods.POST
      const headers = fixtures.partiesCallHeadersDto()
      const params = fixtures.partiesParamsDto()

      await OracleFacade.oracleRequest(headers, method, params)
        .catch(err => {
          expect(err.apiErrorCode.code).toBe(ERROR.code)
        })
    })

    it('blocks DELETE when the party belongs to a different FSP [#4509]', async () => {
      expect.hasAssertions()
      // Explicitly enable the validation so the test does not depend on the config default
      const originalFlag = Config.DELETE_PARTICIPANT_VALIDATION_ENABLED
      Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = true
      try {
        // Arrange: oracle says the party is owned by 'fsp2', but 'fsp1' is requesting the delete
        request.sendRequest = sandbox.stub().resolves({
          status: Enums.Http.ReturnCodes.OK.CODE,
          data: { partyList: [{ fspId: 'fsp2' }] }
        })
        sandbox.stub(oracleEndpointCached, 'getOracleEndpointByType').resolves([{}])
        const headers = {}
        headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp1'
        const method = Enums.Http.RestMethods.DELETE
        const params = { Type: 'MSISDN', ID: '123456' }

        // Act / Assert: ownership check must reject the delete with the deletion error code
        await expect(OracleFacade.oracleRequest(headers, method, params))
          .rejects.toMatchObject({
            apiErrorCode: { code: FSPIOPErrorCodes.DELETE_PARTY_INFO_ERROR.code }
          })
      } finally {
        Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = originalFlag
      }
    })

    it('allows DELETE when the party belongs to the requesting FSP [#4509]', async () => {
      expect.hasAssertions()
      // Explicitly enable the validation so the test does not depend on the config default
      const originalFlag = Config.DELETE_PARTICIPANT_VALIDATION_ENABLED
      Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = true
      try {
        // Arrange: oracle says the party is owned by 'fsp1', and 'fsp1' is requesting the delete
        request.sendRequest = sandbox.stub().resolves({
          status: Enums.Http.ReturnCodes.OK.CODE,
          data: { partyList: [{ fspId: 'fsp1' }] }
        })
        sandbox.stub(oracleEndpointCached, 'getOracleEndpointByType').resolves([{}])
        const headers = {}
        headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp1'
        const method = Enums.Http.RestMethods.DELETE
        const params = { Type: 'MSISDN', ID: '123456' }

        // Act: owner deletes their own mapping — validation passes, delete proceeds
        await OracleFacade.oracleRequest(headers, method, params)

        // Assert: sendRequest called twice — once for the ownership GET, once for the actual DELETE
        expect(request.sendRequest.callCount).toBe(2)
      } finally {
        Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = originalFlag
      }
    })

    it('blocks DELETE when any record the oracle returns belongs to a different FSP', async () => {
      expect.hasAssertions()
      const originalFlag = Config.DELETE_PARTICIPANT_VALIDATION_ENABLED
      Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = true
      try {
        request.sendRequest = sandbox.stub().resolves({
          status: Enums.Http.ReturnCodes.OK.CODE,
          data: { partyList: [{ fspId: 'fsp1' }, { fspId: 'fsp2', partySubIdOrType: 'S1' }] }
        })
        sandbox.stub(oracleEndpointCached, 'getOracleEndpointByType').resolves([{}])
        const headers = { [Enums.Http.Headers.FSPIOP.SOURCE]: 'fsp1' }
        const params = { Type: 'MSISDN', ID: '123456' }

        await expect(OracleFacade.oracleRequest(headers, Enums.Http.RestMethods.DELETE, params))
          .rejects.toMatchObject({
            apiErrorCode: { code: FSPIOPErrorCodes.DELETE_PARTY_INFO_ERROR.code }
          })
        expect(request.sendRequest.callCount).toBe(1)
      } finally {
        Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = originalFlag
      }
    })
  })

  describe('oracleRequest ownership check on PUT', () => {
    const ORACLE_URL = 'http://oracle.local'
    const { GET, PUT } = Enums.Http.RestMethods
    const OK = Enums.Http.ReturnCodes.OK.CODE
    const ADD_PARTY_INFO_ERROR = { apiErrorCode: { code: FSPIOPErrorCodes.ADD_PARTY_INFO_ERROR.code } }
    const params = Object.freeze({ Type: 'MSISDN', ID: '123456' })
    const partyUrl = `${ORACLE_URL}/participants/MSISDN/123456`

    const putHeaders = (source = 'fsp1', addHeaders = {}) => ({
      [Enums.Http.Headers.FSPIOP.SOURCE]: source,
      'content-type': 'application/vnd.interoperability.participants+json;version=1.1',
      date: new Date().toUTCString(),
      ...addHeaders
    })

    // Answers the ownership GET with `getData`, and the PUT with an empty 200, as the MSISDN oracle does
    const stubOracle = (getData, getStatus = OK) => {
      request.sendRequest = sandbox.stub().callsFake(async ({ method }) => (method === GET
        ? { status: getStatus, data: getData }
        : { status: OK, data: '' }))
    }
    const sentCalls = () => request.sendRequest.getCalls().map(call => call.args[0])

    beforeEach(() => {
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByType').resolves([{ value: ORACLE_URL }])
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByTypeAndCurrency').resolves([{ value: 'http://currency-oracle.local' }])
    })

    it('rejects a PUT on a mapping that another FSP owns, without sending the PUT', async () => {
      stubOracle({ partyList: [{ fspId: 'fsp2' }] })

      const err = await OracleFacade.oracleRequest(putHeaders('fsp1'), PUT, { ...params }, undefined, { fspId: 'fsp1' })
        .catch(e => e)

      expect(err).toMatchObject(ADD_PARTY_INFO_ERROR)
      expect(err.message).not.toContain('fsp2') // never reveal the current owner
      expect(sentCalls().map(call => call.method)).toEqual([GET])
    })

    it('sends the PUT when the requesting FSP owns the mapping', async () => {
      stubOracle({ partyList: [{ fspId: 'fsp1' }] })

      await OracleFacade.oracleRequest(putHeaders('fsp1'), PUT, { ...params }, undefined, { fspId: 'fsp1' })

      expect(sentCalls().map(({ method, url }) => [method, url])).toEqual([
        [GET, partyUrl],
        [PUT, partyUrl]
      ])
    })

    it.each([
      ['an empty partyList', { partyList: [] }],
      ['a bare empty list', []],
      ['a body without partyList', { data: { partyList: [] } }],
      ['an empty body', '']
    ])('rejects a PUT when the oracle has no mapping for the party (%s)', async (_, getData) => {
      stubOracle(getData)

      await expect(OracleFacade.oracleRequest(putHeaders('fsp1'), PUT, { ...params }, undefined, { fspId: 'fsp1' }))
        .rejects.toMatchObject(ADD_PARTY_INFO_ERROR)
      expect(sentCalls().map(call => call.method)).toEqual([GET])
    })

    it('rejects a PUT when the ownership GET does not answer 200', async () => {
      stubOracle({ partyList: [{ fspId: 'fsp1' }] }, 204)

      await expect(OracleFacade.oracleRequest(putHeaders('fsp1'), PUT, { ...params }, undefined, { fspId: 'fsp1' }))
        .rejects.toMatchObject({ apiErrorCode: { code: FSPIOPErrorCodes.PARTY_NOT_FOUND.code } })
      expect(sentCalls().map(call => call.method)).toEqual([GET])
    })

    it('does not send the PUT when the ownership GET fails', async () => {
      request.sendRequest = sandbox.stub().rejects(createFSPIOPError(FSPIOPErrorCodes.DESTINATION_COMMUNICATION_ERROR))

      await expect(OracleFacade.oracleRequest(putHeaders('fsp1'), PUT, { ...params }, undefined, { fspId: 'fsp1' }))
        .rejects.toMatchObject({ apiErrorCode: { code: FSPIOPErrorCodes.DESTINATION_COMMUNICATION_ERROR.code } })
      expect(sentCalls().map(call => call.method)).toEqual([GET])
    })

    it('scopes the ownership GET of a SubId PUT to that SubId', async () => {
      stubOracle({ partyList: [{ fspId: 'fsp1', partySubIdOrType: 'S1' }] })

      await OracleFacade.oracleRequest(putHeaders('fsp1'), PUT, { ...params, SubId: 'S1' }, undefined, { fspId: 'fsp1' })

      const [get, put] = sentCalls()
      expect(get.url).toBe(`${partyUrl}?partySubIdOrType=S1`)
      expect(put.url).toBe(partyUrl)
      expect(put.payload.partySubIdOrType).toBe('S1')
    })

    it.each([
      ['only the base record', 'S1', [{ fspId: 'fsp1' }]],
      ['a record for another SubId', 'S1', [{ fspId: 'fsp1', partySubIdOrType: 'S2' }]],
      ['a record for a SubId that only matches after URL escaping', 'S1&a=b', [{ fspId: 'fsp1', partySubIdOrType: 'S1' }]]
    ])('rejects a SubId PUT when the oracle returns %s', async (_, SubId, partyList) => {
      stubOracle({ partyList })

      await expect(OracleFacade.oracleRequest(putHeaders('fsp1'), PUT, { ...params, SubId }, undefined, { fspId: 'fsp1' }))
        .rejects.toMatchObject(ADD_PARTY_INFO_ERROR)
      expect(sentCalls().map(call => call.method)).toEqual([GET])
    })

    it.each([
      ['another FSP owns a SubId record of the same party', [{ fspId: 'fsp1' }, { fspId: 'fsp2', partySubIdOrType: 'S9' }]],
      ['the party only has SubId records', [{ fspId: 'fsp1', partySubIdOrType: 'S1' }]]
    ])('rejects a PUT without SubId when %s', async (_, partyList) => {
      stubOracle({ partyList })

      await expect(OracleFacade.oracleRequest(putHeaders('fsp1'), PUT, { ...params }, undefined, { fspId: 'fsp1' }))
        .rejects.toMatchObject(ADD_PARTY_INFO_ERROR)
      expect(sentCalls().map(call => call.method)).toEqual([GET])
    })

    it('scopes the ownership GET to a partySubIdOrType sent in the body of a PUT without SubId', async () => {
      stubOracle({ partyList: [{ fspId: 'fsp2', partySubIdOrType: 'S2' }] })

      await expect(OracleFacade.oracleRequest(putHeaders('fsp1'), PUT, { ...params }, undefined, { fspId: 'fsp1', partySubIdOrType: 'S2' }))
        .rejects.toMatchObject(ADD_PARTY_INFO_ERROR)
      expect(sentCalls()[0].url).toBe(`${partyUrl}?partySubIdOrType=S2`)
    })

    it('reads the owner from the same oracle as the PUT when the payload has a currency', async () => {
      stubOracle({ partyList: [{ fspId: 'fsp1' }] })

      await OracleFacade.oracleRequest(putHeaders('fsp1'), PUT, { ...params }, undefined, { fspId: 'fsp1', currency: 'USD' })

      expect(sentCalls().map(call => call.url)).toEqual([partyUrl, partyUrl])
      expect(oracleEndpointCached.getOracleEndpointByTypeAndCurrency.called).toBe(false)
    })

    it('checks ownership on PUT even when DELETE_PARTICIPANT_VALIDATION_ENABLED is false', async () => {
      const originalFlag = Config.DELETE_PARTICIPANT_VALIDATION_ENABLED
      Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = false
      try {
        stubOracle({ partyList: [{ fspId: 'fsp2' }] })

        await expect(OracleFacade.oracleRequest(putHeaders('fsp1'), PUT, { ...params }, undefined, { fspId: 'fsp1' }))
          .rejects.toMatchObject(ADD_PARTY_INFO_ERROR)
      } finally {
        Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = originalFlag
      }
    })

    it('adds an Accept header to the ownership GET when the PUT has none', async () => {
      stubOracle({ partyList: [{ fspId: 'fsp1' }] })

      await OracleFacade.oracleRequest(putHeaders('fsp1'), PUT, { ...params }, undefined, { fspId: 'fsp1' })

      const [get, put] = sentCalls()
      expect(get.headers.accept).toBe(`application/vnd.interoperability.participants+json;version=${Config.PROTOCOL_VERSIONS.ACCEPT.DEFAULT}`)
      expect(put.headers.accept).toBeUndefined()
    })

    it('keeps the Accept header of the request on the ownership GET', async () => {
      stubOracle({ partyList: [{ fspId: 'fsp1' }] })
      const accept = 'application/vnd.interoperability.participants+json;version=1'

      await OracleFacade.oracleRequest(putHeaders('fsp1', { accept }), PUT, { ...params }, undefined, { fspId: 'fsp1' })

      expect(sentCalls()[0].headers.accept).toBe(accept)
    })
  })

  describe('oracleRequest DELETE on behalf of the ALS (expectedOwner)', () => {
    const { GET, DELETE } = Enums.Http.RestMethods
    const OK = Enums.Http.ReturnCodes.OK.CODE
    const DELETE_PARTY_INFO_ERROR = { apiErrorCode: { code: FSPIOPErrorCodes.DELETE_PARTY_INFO_ERROR.code } }
    const headers = Object.freeze({ [Enums.Http.Headers.FSPIOP.SOURCE]: 'requesterFsp' })
    const params = Object.freeze({ Type: 'MSISDN', ID: '123456' })
    let originalFlag

    const stubOracle = (partyList) => {
      request.sendRequest = sandbox.stub().callsFake(async ({ method }) => (method === GET
        ? { status: OK, data: { partyList } }
        : { status: 204, data: '' }))
    }
    const sentMethods = () => request.sendRequest.getCalls().map(call => call.args[0].method)

    beforeEach(() => {
      originalFlag = Config.DELETE_PARTICIPANT_VALIDATION_ENABLED
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByType').resolves([{ value: 'http://oracle.local' }])
    })

    afterEach(() => {
      Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = originalFlag
    })

    it.each([true, false])('deletes a mapping that points to the expected FSP (DELETE_PARTICIPANT_VALIDATION_ENABLED=%s)', async (flag) => {
      Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = flag
      stubOracle([{ fspId: 'staleFsp' }])

      await OracleFacade.oracleRequest(headers, DELETE, { ...params }, null, null, undefined, { expectedOwner: 'staleFsp' })

      expect(sentMethods()).toEqual([GET, DELETE])
    })

    it.each([true, false])('keeps a mapping that points to another FSP (DELETE_PARTICIPANT_VALIDATION_ENABLED=%s)', async (flag) => {
      Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = flag
      stubOracle([{ fspId: 'ownerFsp' }])

      const err = await OracleFacade.oracleRequest(headers, DELETE, { ...params }, null, null, undefined, { expectedOwner: 'staleFsp' })
        .catch(e => e)

      expect(err).toMatchObject(DELETE_PARTY_INFO_ERROR)
      expect(err.message).toContain('staleFsp')
      expect(err.message).not.toContain('ownerFsp') // never reveal the current owner
      expect(sentMethods()).toEqual([GET])
    })

    it('skips the ownership check of a DELETE without expectedOwner when DELETE_PARTICIPANT_VALIDATION_ENABLED is false', async () => {
      Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = false
      stubOracle([{ fspId: 'ownerFsp' }])

      await OracleFacade.oracleRequest(headers, DELETE, { ...params }, null, null)

      expect(sentMethods()).toEqual([DELETE])
    })
  })

  describe('oracleRequest DELETE scope (base record or SubId record)', () => {
    const { GET, DELETE } = Enums.Http.RestMethods
    const OK = Enums.Http.ReturnCodes.OK.CODE
    const DELETE_PARTY_INFO_ERROR = { apiErrorCode: { code: FSPIOPErrorCodes.DELETE_PARTY_INFO_ERROR.code } }
    const headers = Object.freeze({ [Enums.Http.Headers.FSPIOP.SOURCE]: 'fsp1' })
    const partyUrl = 'http://oracle.local/participants/MSISDN/123456'
    let originalFlag

    const stubOracle = (partyList) => {
      request.sendRequest = sandbox.stub().callsFake(async ({ method }) => (method === GET
        ? { status: OK, data: { partyList } }
        : { status: 204, data: '' }))
    }
    const sentCalls = () => request.sendRequest.getCalls().map(({ args: [{ method, url }] }) => [method, url])

    beforeEach(() => {
      originalFlag = Config.DELETE_PARTICIPANT_VALIDATION_ENABLED
      Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = true
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByType').resolves([{ value: 'http://oracle.local' }])
    })

    afterEach(() => {
      Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = originalFlag
    })

    it('checks and deletes the SubId record through the oracle\'s /{SubId} route', async () => {
      stubOracle([{ fspId: 'fsp1', partySubIdOrType: 'S1' }])

      await OracleFacade.oracleRequest(headers, DELETE, { Type: 'MSISDN', ID: '123456', SubId: 'S1' }, null, null)

      expect(sentCalls()).toEqual([
        [GET, `${partyUrl}?partySubIdOrType=S1`],
        [DELETE, `${partyUrl}/S1`]
      ])
    })

    it('URL-encodes the SubId in the DELETE path', async () => {
      stubOracle([{ fspId: 'fsp1', partySubIdOrType: 'S1#x' }])

      await OracleFacade.oracleRequest(headers, DELETE, { Type: 'MSISDN', ID: '123456', SubId: 'S1#x' }, null, null)

      expect(sentCalls()[1]).toEqual([DELETE, `${partyUrl}/S1%23x`])
    })

    it.each([
      ['another FSP owns that SubId record', [{ fspId: 'fsp2', partySubIdOrType: 'S1' }]],
      ['the oracle returns only the base record', [{ fspId: 'fsp1' }]],
      ['the oracle returns a record for another SubId', [{ fspId: 'fsp1', partySubIdOrType: 'S2' }]]
    ])('keeps a SubId record when %s', async (_, partyList) => {
      stubOracle(partyList)

      await expect(OracleFacade.oracleRequest(headers, DELETE, { Type: 'MSISDN', ID: '123456', SubId: 'S1' }, null, null))
        .rejects.toMatchObject(DELETE_PARTY_INFO_ERROR)
      expect(sentCalls().map(([method]) => method)).toEqual([GET])
    })

    it('checks the base record of a DELETE without SubId, and keeps it when the party only has SubId records', async () => {
      stubOracle([{ fspId: 'fsp1', partySubIdOrType: 'S1' }])

      await expect(OracleFacade.oracleRequest(headers, DELETE, { Type: 'MSISDN', ID: '123456' }, null, null))
        .rejects.toMatchObject(DELETE_PARTY_INFO_ERROR)
      expect(sentCalls()).toEqual([[GET, partyUrl]])
    })
  })

  describe('oracleBatchRequest', () => {
    it('sends a batch without a currency', async () => {
      // Arrange
      const requestStub = sandbox.stub()
      request.sendRequest = requestStub
      requestStub.resolves(true)

      const getOracleResponse = [{
        oracleId: '1',
        oracleIdType: 'MSISDN',
        endpoint: {
          value: 'http://localhost:8444',
          endpointType: 'URL'
        },
        isDefault: true
      },
      {
        oracleId: '2',
        oracleIdType: 'MSISDN',
        endpoint: {
          value: 'http://localhost:8445',
          endpointType: 'URL'
        },
        isDefault: false
      }]

      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByType').returns(getOracleResponse)
      const headers = {}
      headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp01'
      headers[Enums.Http.Headers.FSPIOP.DESTINATION] = 'fsp02'
      const method = Enums.Http.RestMethods.GET
      const requestPayload = {}
      const payload = {}

      // Act
      await OracleFacade.oracleBatchRequest(headers, method, requestPayload, 'URL', payload)

      // Assert
      expect(requestStub.calledOnce).toBe(true)
    })

    it('sends a batch from payload currency', async () => {
      // Arrange
      const requestStub = sandbox.stub()
      request.sendRequest = requestStub
      requestStub.resolves(true)

      const getOracleResponse = [{
        oracleId: '1',
        oracleIdType: 'MSISDN',
        endpoint: {
          value: 'http://localhost:8444',
          endpointType: 'URL'
        },
        isDefault: true
      }]

      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByTypeAndCurrency').returns(getOracleResponse)
      const headers = {}
      headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp01'
      headers[Enums.Http.Headers.FSPIOP.DESTINATION] = 'fsp02'
      const method = Enums.Http.RestMethods.GET
      const requestPayload = {
        currency: 'AUD'
      }
      const payload = {}

      // Act
      await OracleFacade.oracleBatchRequest(headers, method, requestPayload, 'URL', payload)

      // Assert
      expect(requestStub.calledOnce).toBe(true)
    })

    it('fails when oracle type cannnot be found', async () => {
      // Arrange
      const requestStub = sandbox.stub()
      request.sendRequest = requestStub
      requestStub.resolves(true)

      const getOracleResponse = []
      sandbox.stub(oracleEndpointCached, 'getOracleEndpointByTypeAndCurrency').returns(getOracleResponse)
      const headers = {}
      headers[Enums.Http.Headers.FSPIOP.SOURCE] = 'fsp01'
      headers[Enums.Http.Headers.FSPIOP.DESTINATION] = 'fsp02'
      const method = Enums.Http.RestMethods.GET
      const requestPayload = {
        currency: 'AUD'
      }
      const payload = {}

      // Act
      const action = async () => OracleFacade.oracleBatchRequest(headers, method, requestPayload, 'URL', payload)

      // Assert
      await expect(action()).rejects.toThrow(/Oracle type:.* not found/)
    })
  })
})
