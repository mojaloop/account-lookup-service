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

 * ModusBox
 - Rajiv Mothilal <rajiv.mothilal@modusbox.com>
 - Steven Oderayi <steven.oderayi@modusbox.com>

 * Crosslake
 - Lewis Daly <lewisd@crosslaketech.com>

 --------------
 ******/

'use strict'

const { setTimeout: sleep } = require('node:timers/promises')
const { randomUUID } = require('node:crypto')
const Sinon = require('sinon')
const { createProxyCache } = require('@mojaloop/inter-scheme-proxy-cache-lib')
const { Enum, Util } = require('@mojaloop/central-services-shared')
const { MojaloopApiErrorCodes } = require('@mojaloop/sdk-standard-components').Errors
const Logger = require('@mojaloop/central-services-logger')
const Metrics = require('@mojaloop/central-services-metrics')
const ErrorHandler = require('@mojaloop/central-services-error-handling')

const Config = require('../../../../src/lib/config')
const Db = require('../../../../src/lib/db')
const partiesDomain = require('../../../../src/domain/parties')
const partiesUtils = require('../../../../src/domain/parties/partiesUtils')
const participant = require('../../../../src/models/participantEndpoint/facade')
const oracle = require('../../../../src/models/oracle/facade')
const oracleEndpointCached = require('../../../../src/models/oracle/oracleEndpointCached')
const oracleGetCached = require('../../../../src/models/oracle/oracleGetCached')
const libUtil = require('../../../../src/lib/util')
const { logger } = require('../../../../src/lib')
const { ERROR_MESSAGES } = require('../../../../src/constants')

const Helper = require('../../../util/helper')
const fixtures = require('../../../fixtures')

const { type: proxyCacheType, proxyConfig: proxyCacheConfig } = Config.PROXY_CACHE_CONFIG

const { encodePayload } = Util.StreamingProtocol
const { RestMethods, Headers } = Enum.Http

Logger.isDebugEnabled = jest.fn(() => true)
Logger.isErrorEnabled = jest.fn(() => true)
Logger.isInfoEnabled = jest.fn(() => true)
let sandbox

describe('Parties Tests', () => {
  let proxyCache

  // Initialize Metrics for testing
  Metrics.getCounter(
    'errorCount',
    'Error count',
    ['code', 'system', 'operation', 'step', 'context', 'expected']
  )

  beforeEach(async () => {
    await Util.Endpoints.initializeCache(Config.CENTRAL_SHARED_ENDPOINT_CACHE_CONFIG, libUtil.hubNameConfig)
    sandbox = Sinon.createSandbox()
    sandbox.stub(Util.Request)
    sandbox.stub(Util.Http, 'SwitchDefaultHeaders').returns(Helper.defaultSwitchHeaders)
    sandbox.stub(Util.proxies)

    Db.oracleEndpoint = {
      query: sandbox.stub()
    }
    Db.from = (table) => {
      return Db[table]
    }
    proxyCache = createProxyCache(proxyCacheType, proxyCacheConfig)
    await proxyCache.connect()
  })

  afterEach(async () => {
    await proxyCache.disconnect()
    sandbox.restore()
  })

  describe('getPartiesByTypeAndID', () => {
    beforeEach(() => {
      sandbox.stub(participant)
      Config.PROXY_CACHE_CONFIG.enabled = false
    })

    afterEach(() => {
      sandbox.restore()
    })

    it('handles error case where destination header is missing', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub().returns({})
      sandbox.stub(oracle, 'oracleRequest').returns({
        data: {
          partyList: [
            { fspId: 'fsp1' }
          ]
        }
      })
      participant.sendRequest = sandbox.stub().resolves()
      const headers = {
        accept: 'application/vnd.interoperability.participants+json;version=1',
        'content-type': 'application/vnd.interoperability.participants+json;version=1.1',
        date: '2019-05-24 08:52:19',
        'fspiop-source': 'payerfsp'
      }
      const expectedHeaders = {
        ...headers,
        'fspiop-source': 'payerfsp',
        'fspiop-destination': 'fsp1'
      }

      // Act
      await partiesDomain.getPartiesByTypeAndID(headers, Helper.getByTypeIdRequest.params, Helper.getByTypeIdRequest.method, Helper.getByTypeIdRequest.query, Helper.mockSpan())

      // Assert
      const lastCallHeaderArgs = participant.sendRequest.getCall(0).args
      expect(participant.sendRequest.callCount).toBe(1)
      expect(lastCallHeaderArgs[0]).toStrictEqual(expectedHeaders)
      expect(lastCallHeaderArgs[1]).toBe('fsp1')
    })

    it('forwards request to destination if specified in headers without consulting any oracles', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub().returns({})
      sandbox.stub(oracle, 'oracleRequest')
      participant.sendRequest = sandbox.stub().resolves()

      const headers = {
        accept: 'application/vnd.interoperability.participants+json;version=1',
        'content-type': 'application/vnd.interoperability.participants+json;version=1.1',
        date: '2019-05-24 08:52:19',
        'fspiop-source': 'payerfsp',
        'fspiop-destination': 'destfsp'
      }

      const expectedHeaders = {
        ...headers,
        'fspiop-source': 'payerfsp',
        'fspiop-destination': 'destfsp'
      }

      // Act
      await partiesDomain.getPartiesByTypeAndID(headers, Helper.getByTypeIdRequest.params, Helper.getByTypeIdRequest.method, Helper.getByTypeIdRequest.query, Helper.mockSpan())

      // Assert
      const lastCallHeaderArgs = participant.sendRequest.getCall(0).args
      expect(participant.sendRequest.callCount).toBe(1)
      expect(oracle.oracleRequest.callCount).toBe(0)
      expect(lastCallHeaderArgs[0]).toStrictEqual(expectedHeaders)
      expect(lastCallHeaderArgs[1]).toBe('destfsp')
    })

    it('should set source proxyMapping if source is not in scheme, and there is proxy-header', async () => {
      Config.PROXY_CACHE_CONFIG.enabled = true
      participant.validateParticipant = sandbox.stub()
        .onFirstCall().resolves(null) // source
        .onSecondCall().resolves({}) // proxy
      const source = `source-${Date.now()}`
      const proxy = `proxy-${Date.now()}`

      let cached = await proxyCache.lookupProxyByDfspId(source)
      expect(cached).toBe(null)

      const headers = fixtures.partiesCallHeadersDto({ source, proxy })
      const { params, method, query } = Helper.getByTypeIdRequest

      await partiesDomain.getPartiesByTypeAndID(headers, params, method, query, Helper.mockSpan(), proxyCache)
      await sleep(1000)

      cached = await proxyCache.lookupProxyByDfspId(source)
      expect(cached).toBe(proxy)
    })

    it('should cleanup oracle and trigger discovery flow, if destination is not in scheme and no dfsp-to-proxy mapping', async () => {
      Config.PROXY_CACHE_CONFIG.enabled = true
      participant.validateParticipant = sandbox.stub()
        .onFirstCall().resolves({}) // source
        .onSecondCall().resolves(null) // destination
      participant.sendRequest = sandbox.stub().resolves()
      participant.sendErrorToParticipant = sandbox.stub().resolves()
      sandbox.stub(oracle, 'oracleRequest')
      const proxy = 'some-proxy'
      Util.proxies.getAllProxiesNames = sandbox.stub().resolves([proxy])
      const headers = fixtures.partiesCallHeadersDto()

      await partiesDomain.getPartiesByTypeAndID(headers, Helper.getByTypeIdRequest.params, Helper.getByTypeIdRequest.method, Helper.getByTypeIdRequest.query, Helper.mockSpan(), proxyCache)

      expect(oracle.oracleRequest.lastCall.args[1]).toBe(RestMethods.DELETE)
      expect(participant.sendErrorToParticipant.callCount).toBe(0)
      expect(participant.sendRequest.callCount).toBe(1)
      // eslint-disable-next-line no-unused-vars
      const [_, sendTo] = participant.sendRequest.lastCall.args
      expect(sendTo).toBe(proxy)
    })

    describe('oracle cleanup through the real oracle facade, with DELETE_PARTICIPANT_VALIDATION_ENABLED', () => {
      const proxy = 'some-proxy'
      let originalFlag

      // answers the oracle's GETs with `owner`, and its DELETE with 204
      const stubOracleHttp = (owner) => {
        Util.Request.sendRequest = sandbox.stub().callsFake(async ({ method }) => (method === RestMethods.GET
          ? { status: 200, data: { partyList: [{ fspId: owner }] } }
          : { status: 204, data: '' }))
      }
      const oracleMethods = () => Util.Request.sendRequest.getCalls().map(call => call.args[0].method)
      // the proxy cache keeps each lookup's sendToProxiesList across tests, keyed by source and party
      const uniqueSource = () => `source-${randomUUID()}`

      beforeEach(async () => {
        originalFlag = Config.DELETE_PARTICIPANT_VALIDATION_ENABLED
        Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = true
        Config.PROXY_CACHE_CONFIG.enabled = true
        await oracleGetCached.initialize()
        sandbox.stub(oracleEndpointCached, 'getOracleEndpointByType').resolves([{ value: 'http://oracle.local' }])
        participant.sendRequest = sandbox.stub().resolves()
        participant.sendErrorToParticipant = sandbox.stub().resolves()
        Util.proxies.getAllProxiesNames = sandbox.stub().resolves([proxy])
      })

      afterEach(() => {
        Config.DELETE_PARTICIPANT_VALIDATION_ENABLED = originalFlag
      })

      it('should delete the mapping of an external DFSP that has no proxy mapping, then trigger discovery', async () => {
        const externalFsp = `extFsp-${Date.now()}`
        participant.validateParticipant = sandbox.stub()
          .onFirstCall().resolves({}) // source
          .onSecondCall().resolves(null) // the oracle's fspId: not in the scheme
          .onThirdCall().resolves(null) // the ledger confirms it is missing, before the cleanup
        stubOracleHttp(externalFsp)
        const headers = fixtures.partiesCallHeadersDto({ source: uniqueSource(), destination: '' })
        const { params, method, query } = Helper.getByTypeIdRequest

        await partiesDomain.getPartiesByTypeAndID(headers, params, method, query, Helper.mockSpan(), proxyCache)

        expect(oracleMethods()).toEqual([RestMethods.GET, RestMethods.GET, RestMethods.DELETE]) // lookup, ownership read, delete
        expect(participant.sendErrorToParticipant.callCount).toBe(0)
        expect(participant.sendRequest.lastCall.args[1]).toBe(proxy)
      })

      it('should keep a mapping that does not point to the unknown destination, and still trigger discovery', async () => {
        participant.validateParticipant = sandbox.stub()
          .onFirstCall().resolves({}) // source
          .onSecondCall().resolves(null) // destination: not in the scheme
          .onThirdCall().resolves(null) // the ledger confirms it is missing, before the cleanup
        stubOracleHttp('localOwnerFsp')
        const headers = fixtures.partiesCallHeadersDto({ source: uniqueSource(), destination: `unknownDfsp-${Date.now()}` })
        const { params, method, query } = Helper.getByTypeIdRequest

        await partiesDomain.getPartiesByTypeAndID(headers, params, method, query, Helper.mockSpan(), proxyCache)

        expect(oracleMethods()).toEqual([RestMethods.GET]) // the ownership read only
        expect(participant.sendErrorToParticipant.callCount).toBe(0)
        expect(participant.sendRequest.lastCall.args[1]).toBe(proxy)
      })

      it.each([
        ['the oracle names it', '', [RestMethods.GET]], // the lookup only
        ['the lookup names it as destination', 'localFsp', []]
      ])('should keep the mapping of a participant when the ledger answers 500 for it and %s', async (_, destination, expectedOracleMethods) => {
        const localFsp = 'localFsp'
        const ledger500 = ErrorHandler.Factory.createFSPIOPError(
          ErrorHandler.Enums.FSPIOPErrorCodes.INTERNAL_SERVER_ERROR, 'GET /participants/localFsp answered 500'
        )
        participant.validateParticipant = sandbox.stub().resolves({}) // source
        participant.validateParticipant.withArgs(localFsp).rejects(ledger500)
        stubOracleHttp(localFsp)
        const headers = fixtures.partiesCallHeadersDto({ source: uniqueSource(), destination })
        const { params, method, query } = Helper.getByTypeIdRequest

        await partiesDomain.getPartiesByTypeAndID(headers, params, method, query, Helper.mockSpan(), proxyCache)

        expect(oracleMethods()).toEqual(expectedOracleMethods) // no ownership read, and no DELETE
      })
    })

    it('should send request to proxy, if destination is not in the scheme, but has proxyMapping', async () => {
      Config.PROXY_CACHE_CONFIG.enabled = true
      participant.validateParticipant = sandbox.stub()
        .onFirstCall().resolves({}) // source
        .onSecondCall().resolves(null) // destination
      participant.sendRequest = sandbox.stub().resolves()
      participant.sendErrorToParticipant = sandbox.stub().resolves()

      const destination = `destination-${Date.now()}`
      const proxyId = `proxy-${Date.now()}`
      await proxyCache.addDfspIdToProxyMapping(destination, proxyId)
      const headers = fixtures.partiesCallHeadersDto({ destination })

      await partiesDomain.getPartiesByTypeAndID(headers, Helper.getByTypeIdRequest.params, Helper.getByTypeIdRequest.method, Helper.getByTypeIdRequest.query, Helper.mockSpan(), proxyCache)

      expect(participant.sendErrorToParticipant.callCount).toBe(0)
      expect(participant.sendRequest.callCount).toBe(1)

      const [proxyHeaders, proxyDestination] = participant.sendRequest.getCall(0).args
      expect(proxyHeaders).toEqual(headers)
      expect(proxyDestination).toEqual(proxyId)
    })

    it('handles error when sourceDfsp cannot be found (no fspiop-proxy in headers)', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub()
        .resolves(null)
        .onSecondCall().resolves({})
      participant.sendErrorToParticipant = sandbox.stub().resolves(null)
      const loggerStub = sandbox.stub(logger.mlLogger, 'error')

      // Act
      await partiesDomain.getPartiesByTypeAndID(Helper.getByTypeIdRequest.headers, Helper.getByTypeIdRequest.params, Helper.getByTypeIdRequest.method, Helper.getByTypeIdRequest.query)

      // Assert
      expect(loggerStub.callCount).toBe(2)
      expect(participant.sendErrorToParticipant.callCount).toBe(1)

      const { errorInformation } = participant.sendErrorToParticipant.getCall(0).args[2]
      expect(errorInformation.errorCode).toBe('3200')
      expect(errorInformation.errorDescription).toContain(ERROR_MESSAGES.sourceFspNotFound)
    })

    it('should send error callback, if proxy-header is present, but no proxy in the scheme', async () => {
      Config.PROXY_CACHE_CONFIG.enabled = true
      participant.validateParticipant = sandbox.stub()
        .resolves(null) // source
        .onSecondCall().resolves(null) // proxy
        .onThirdCall().resolves({}) // destination of callback
      // !! Need to review the whole test: coz it's not clear where to send callback if no proxy and external source
      participant.sendErrorToParticipant = sandbox.stub().resolves()
      participant.sendRequest = sandbox.stub().resolves()
      const proxy = `proxy-${Date.now()}`
      const headers = fixtures.partiesCallHeadersDto({ proxy })

      await partiesDomain.getPartiesByTypeAndID(headers, Helper.getByTypeIdRequest.params, Helper.getByTypeIdRequest.method, Helper.getByTypeIdRequest.query, null, proxyCache)

      expect(participant.sendRequest.callCount).toBe(0)
      expect(participant.sendErrorToParticipant.callCount).toBe(1)

      const { errorInformation } = participant.sendErrorToParticipant.getCall(0).args[2]
      expect(errorInformation.errorCode).toBe('3200')
      expect(errorInformation.errorDescription).toContain(ERROR_MESSAGES.partyProxyNotFound)
    })

    it('handles error when `participant.validateParticipant()`cannot be found and `sendErrorToParticipant()` fails', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub().returns({})
      sandbox.stub(oracle, 'oracleRequest').returns({
        data: {
          partyList: [
            { fspId: 'fsp1' }
          ]
        }
      })
      participant.sendRequest = sandbox.stub().throws(new Error('Error sending request'))
      participant.sendErrorToParticipant = sandbox.stub().throws(new Error('Error sending Error'))
      const loggerStub = sandbox.stub(logger.mlLogger, 'error')

      const headers = {
        accept: 'application/vnd.interoperability.participants+json;version=1',
        'content-type': 'application/vnd.interoperability.participants+json;version=1.1',
        date: '2019-05-24 08:52:19',
        'fspiop-source': 'payerfsp',
        // Also test the empty DESTINATION header case
        'fspiop-destination': null
      }

      // Act
      await partiesDomain.getPartiesByTypeAndID(headers, Helper.getByTypeIdRequest.params, Helper.getByTypeIdRequest.method, Helper.getByTypeIdRequest.query)

      // Assert
      expect(participant.sendRequest.callCount).toBe(1)
      expect(participant.sendErrorToParticipant.callCount).toBe(1)
      expect(loggerStub.callCount).toBe(2)
    })

    it('handles error when SubId is supplied but `participant.validateParticipant()` cannot be found and `sendErrorToParticipant()` fails', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub().returns({})
      sandbox.stub(oracle, 'oracleRequest').returns({
        data: {
          partyList: [
            { fspId: 'fsp1' }
          ]
        }
      })
      participant.sendRequest = sandbox.stub().throws(new Error('Error sending request'))
      participant.sendErrorToParticipant = sandbox.stub().throws(new Error('Error sending Error'))
      sandbox.stub(Logger)

      const headers = {
        accept: 'application/vnd.interoperability.participants+json;version=1',
        'content-type': 'application/vnd.interoperability.participants+json;version=1.1',
        date: '2019-05-24 08:52:19',
        'fspiop-source': 'payerfsp'
      }
      const params = { ...Helper.getByTypeIdRequest.params, SubId: 'subId' }
      const expectedErrorCallbackEnpointType = Enum.EndPoints.FspEndpointTypes.FSPIOP_CALLBACK_URL_PARTIES_SUB_ID_PUT_ERROR

      // Act
      await partiesDomain.getPartiesByTypeAndID(headers, params, Helper.getByTypeIdRequest.method, Helper.getByTypeIdRequest.query, Helper.mockSpan())

      // Assert
      const firstCallArgs = participant.sendErrorToParticipant.getCall(0).args
      expect(firstCallArgs[1]).toBe(expectedErrorCallbackEnpointType)
    })

    it('ensures sendRequest is called with the right endpoint type when no SubId is supplied', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub().returns({})
      sandbox.stub(oracle, 'oracleRequest').returns({
        data: {
          partyList: [
            { fspId: 'fsp1' }
          ]
        }
      })
      participant.sendRequest = sandbox.stub().resolves()
      const headers = {
        accept: 'application/vnd.interoperability.participants+json;version=1',
        'content-type': 'application/vnd.interoperability.participants+json;version=1.1',
        date: '2019-05-24 08:52:19',
        'fspiop-source': 'payerfsp'
      }
      const params = { ...Helper.getByTypeIdRequest.params }
      const expectedCallbackEnpointType = Enum.EndPoints.FspEndpointTypes.FSPIOP_CALLBACK_URL_PARTIES_GET

      // Act
      await partiesDomain.getPartiesByTypeAndID(headers, params, Helper.getByTypeIdRequest.method, Helper.getByTypeIdRequest.query)

      // Assert
      const firstCallArgs = participant.sendRequest.getCall(0).args
      expect(participant.sendRequest.callCount).toBe(1)
      expect(firstCallArgs[2]).toBe(expectedCallbackEnpointType)
    })

    it('ensures sendRequest is called with the right endpoint type when SubId is supplied', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub().returns({})
      sandbox.stub(oracle, 'oracleRequest').returns({
        data: {
          partyList: [
            {
              fspId: 'fsp1',
              partySubIdOrType: 'subId'
            }
          ]
        }
      })
      participant.sendRequest = sandbox.stub().resolves()
      const headers = {
        accept: 'application/vnd.interoperability.participants+json;version=1',
        'content-type': 'application/vnd.interoperability.participants+json;version=1.1',
        date: '2019-05-24 08:52:19',
        'fspiop-source': 'payerfsp'
      }
      const params = { ...Helper.getByTypeIdRequest.params, SubId: 'subId' }
      const expectedCallbackEnpointType = Enum.EndPoints.FspEndpointTypes.FSPIOP_CALLBACK_URL_PARTIES_SUB_ID_GET

      // Act
      await partiesDomain.getPartiesByTypeAndID(headers, params, Helper.getByTypeIdRequest.method, Helper.getByTypeIdRequest.query)

      // Assert
      const firstCallArgs = participant.sendRequest.getCall(0).args
      expect(participant.sendRequest.callCount).toBe(1)
      expect(firstCallArgs[2]).toBe(expectedCallbackEnpointType)
    })

    it('ensures sendErrorToParticipant is called with the right endpoint type when SubId is supplied is not matched', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub().returns({})
      sandbox.stub(oracle, 'oracleRequest').returns({
        data: {
          partyList: [
            {
              fspId: 'fsp1',
              partySubIdOrType: 'subId'
            }
          ]
        }
      })
      participant.sendRequest = sandbox.stub().resolves()
      participant.sendErrorToParticipant = sandbox.stub().throws(new Error('Error sending Error'))

      const headers = {
        accept: 'application/vnd.interoperability.participants+json;version=1',
        'content-type': 'application/vnd.interoperability.participants+json;version=1.1',
        date: '2019-05-24 08:52:19',
        'fspiop-source': 'payerfsp'
      }
      const params = { ...Helper.getByTypeIdRequest.params, SubId: 'subIdNOTFOUND' }
      const expectedErrorCallbackEnpointType = Enum.EndPoints.FspEndpointTypes.FSPIOP_CALLBACK_URL_PARTIES_SUB_ID_PUT_ERROR

      // Act
      await partiesDomain.getPartiesByTypeAndID(headers, params, Helper.getByTypeIdRequest.method, Helper.getByTypeIdRequest.query)

      // Assert
      const firstCallArgs = participant.sendErrorToParticipant.getCall(0).args
      expect(firstCallArgs[1]).toBe(expectedErrorCallbackEnpointType)
    })

    it('ensures sendRequest is called only once in FSPIOP_CALLBACK_URL_PARTIES_SUB_ID_GET mode when oracle returns two records without SubId and with SubId', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub().returns({})
      sandbox.stub(oracle, 'oracleRequest').returns({
        data: {
          partyList: [
            {
              fspId: 'fsp1'
            },
            {
              fspId: 'fsp1',
              partySubIdOrType: 'subId'
            }
          ]
        }
      })
      participant.sendRequest = sandbox.stub().resolves()
      const headers = {
        accept: 'application/vnd.interoperability.participants+json;version=1',
        'content-type': 'application/vnd.interoperability.participants+json;version=1.1',
        date: '2019-05-24 08:52:19',
        'fspiop-source': 'payerfsp'
      }
      const params = { ...Helper.getByTypeIdRequest.params, SubId: 'subId' }
      const expectedCallbackEnpointType = Enum.EndPoints.FspEndpointTypes.FSPIOP_CALLBACK_URL_PARTIES_SUB_ID_GET

      // Act
      await partiesDomain.getPartiesByTypeAndID(headers, params, Helper.getByTypeIdRequest.method, Helper.getByTypeIdRequest.query)

      // Assert
      const firstCallArgs = participant.sendRequest.getCall(0).args
      expect(participant.sendRequest.callCount).toBe(1)
      expect(firstCallArgs[2]).toBe(expectedCallbackEnpointType)
    })

    it('should send errorCallback if oracle returns external dfsp, and source is external', async () => {
      Config.PROXY_CACHE_CONFIG.enabled = true
      const proxyName = `proxy-${Date.now()}`
      const fspId = `dfspNotFromScheme-${Date.now()}`
      const oracleResponse = fixtures.oracleRequestResponseDto({
        partyList: [{ fspId }]
      })
      sandbox.stub(oracle, 'oracleRequest').resolves(oracleResponse)
      participant.validateParticipant = sandbox.stub()
        .onFirstCall().resolves(null) // source
        .onSecondCall().resolves(null) // oracle dfsp
        .onThirdCall().resolves({})
      participant.sendRequest = sandbox.stub().resolves()
      participant.sendErrorToParticipant = sandbox.stub().resolves()

      const isAdded = await proxyCache.addDfspIdToProxyMapping(fspId, proxyName)
      expect(isAdded).toBe(true)

      const source = `fromDfsp-${Date.now()}`
      const headers = fixtures.partiesCallHeadersDto({ destination: '', source, proxy: 'proxy' })
      const { params, method, query } = Helper.getByTypeIdRequest

      await partiesDomain.getPartiesByTypeAndID(headers, params, method, query, null, proxyCache)

      expect(participant.sendRequest.callCount).toBe(0)
      expect(participant.sendErrorToParticipant.callCount).toBe(1)
      // eslint-disable-next-line no-unused-vars
      const [sentTo, _, payload, sentHeaders] = participant.sendErrorToParticipant.lastCall.args
      expect(sentTo).toBe(source)
      expect(payload.errorInformation.errorCode).toBe('3200')
      expect(sentHeaders[Headers.FSPIOP.SOURCE]).toBe(Config.HUB_NAME)
      expect(sentHeaders[Headers.FSPIOP.DESTINATION]).toBe(headers[Headers.FSPIOP.SOURCE])
    })

    it('handles error when `oracleRequest` returns no result', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub().resolves({})
      participant.sendErrorToParticipant = sandbox.stub().resolves(null)
      oracle.oracleRequest = sandbox.stub().resolves(null)
      sandbox.stub(Logger)
      const expectedErrorCallbackEnpointType = Enum.EndPoints.FspEndpointTypes.FSPIOP_CALLBACK_URL_PARTIES_PUT_ERROR

      // Act
      const headers = { ...Helper.getByTypeIdRequest.headers }
      delete headers['fspiop-destination']

      await partiesDomain.getPartiesByTypeAndID(headers, Helper.getByTypeIdRequest.params, Helper.getByTypeIdRequest.method, Helper.getByTypeIdRequest.query, Helper.mockSpan())

      // Assert
      const firstCallArgs = participant.sendErrorToParticipant.getCall(0).args
      expect(firstCallArgs[1]).toBe(expectedErrorCallbackEnpointType)
    })

    it('should perform sendToProxies alsRequest, if no destination-header and no data in oracle response', async () => {
      Config.PROXY_CACHE_CONFIG.enabled = true
      const proxyNames = [`proxyA-${Date.now()}`, `proxyB-${Date.now()}`]
      Util.proxies.getAllProxiesNames = sandbox.stub().resolves(proxyNames)
      oracle.oracleRequest = sandbox.stub().resolves(null)
      participant.validateParticipant = sandbox.stub().resolves({})
      participant.sendRequest = sandbox.stub().resolves()
      participant.sendErrorToParticipant = sandbox.stub().resolves()

      const source = `fromDfsp-${Date.now()}`
      const destination = ''
      const headers = fixtures.partiesCallHeadersDto({ source, destination })
      const alsReq = partiesUtils.alsRequestDto(source, Helper.getByTypeIdRequest.params)

      let isExists = await proxyCache.receivedSuccessResponse(alsReq, proxyNames[0]) // no in cache
      expect(isExists).toBe(false)

      await partiesDomain.getPartiesByTypeAndID(headers, Helper.getByTypeIdRequest.params, Helper.getByTypeIdRequest.method, Helper.getByTypeIdRequest.query, Helper.mockSpan(), proxyCache)

      isExists = await proxyCache.receivedSuccessResponse(alsReq, proxyNames[0])
      expect(isExists).toBe(true)
      expect(participant.sendErrorToParticipant.callCount).toBe(0)
      expect(participant.sendRequest.callCount).toBe(proxyNames.length)
      const calledProxies = participant.sendRequest.args.map(args => args[1])
      expect(calledProxies).toEqual(proxyNames)
    })

    it('should send error callback, if no successful sendToProxiesList requests', async () => {
      Config.PROXY_CACHE_CONFIG.enabled = true
      const proxyNames = ['proxyA', 'proxyB']
      Util.proxies.getAllProxiesNames = sandbox.stub().resolves(proxyNames)
      oracle.oracleRequest = sandbox.stub().resolves(null)
      participant.validateParticipant = sandbox.stub().resolves({})
      participant.sendRequest = sandbox.stub().rejects(new Error('Some network issue'))
      participant.sendErrorToParticipant = sandbox.stub().resolves()
      const headers = fixtures.partiesCallHeadersDto({ destination: '' })
      const params = fixtures.partiesParamsDto()

      await partiesDomain.getPartiesByTypeAndID(headers, params, Helper.getByTypeIdRequest.method, Helper.getByTypeIdRequest.query, Helper.mockSpan(), proxyCache)

      expect(participant.sendRequest.callCount).toBe(proxyNames.length)
      expect(participant.sendErrorToParticipant.callCount).toBe(1)

      const { errorInformation } = participant.sendErrorToParticipant.lastCall.args[2]
      expect(errorInformation.errorCode).toBe('3200')
      expect(errorInformation.errorDescription).toContain(ERROR_MESSAGES.proxyConnectionError)
    })
  })

  describe('putPartiesByTypeAndID', () => {
    beforeEach(() => {
      sandbox.stub(participant)
      Config.PROXY_CACHE_CONFIG.enabled = false
    })

    afterEach(() => {
      sandbox.restore()
    })

    it('successfully sends the callback to the participant', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub().resolves({})
      participant.sendRequest = sandbox.stub().resolves()
      const payload = JSON.stringify({ testPayload: true })
      const dataUri = encodePayload(payload, 'application/json')
      const destination = 'destFsp'
      const headers = fixtures.partiesCallHeadersDto({ destination })

      // Act
      await partiesDomain.putPartiesByTypeAndID(headers, Helper.putByTypeIdRequest.params, 'put', payload, dataUri, proxyCache)

      // Assert
      expect(participant.sendRequest.callCount).toBe(1)
      const sendRequestCallArgs = participant.sendRequest.getCall(0).args
      expect(sendRequestCallArgs[1]).toBe(destination)
      participant.sendRequest.reset()
    })

    it('successfully sends the callback to the participant when SubId is supplied', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub().resolves({
        data: {
          name: 'fsp1'
        }
      })
      participant.sendRequest = sandbox.stub().resolves()
      const payload = {}
      const params = { ...Helper.putByTypeIdRequest.params, SubId: 'subId' }
      const expectedCallbackEnpointType = Enum.EndPoints.FspEndpointTypes.FSPIOP_CALLBACK_URL_PARTIES_SUB_ID_PUT

      // Act
      await partiesDomain.putPartiesByTypeAndID(Helper.putByTypeIdRequest.headers, params, 'put', payload, null, proxyCache)

      // Assert
      expect(participant.sendRequest.callCount).toBe(1)
      const sendRequestCallArgs = participant.sendRequest.getCall(0).args
      expect(sendRequestCallArgs[2]).toBe(expectedCallbackEnpointType)
    })

    it('handles error when `participant.validateParticipant()` returns no participant', async () => {
      expect.hasAssertions()
      // Arrange
      const loggerStub = sandbox.stub(logger.constructor.prototype, 'error')
      participant.sendErrorToParticipant = sandbox.stub().resolves()
      participant.validateParticipant = sandbox.stub()
        .resolves(null)
        .onSecondCall().resolves({})

      const payload = JSON.stringify({ testPayload: true })
      const dataUri = encodePayload(payload, 'application/json')
      const { headers, params, method } = Helper.putByTypeIdRequest

      // Act
      await partiesDomain.putPartiesByTypeAndID(headers, params, method, payload, dataUri, proxyCache)

      // Assert
      expect(participant.sendErrorToParticipant.callCount).toBe(1)
      const firstLoggerCallArgs = loggerStub.getCall(0).args
      expect(firstLoggerCallArgs[1].message).toBe(ERROR_MESSAGES.sourceFspNotFound)
      loggerStub.reset()
      participant.sendErrorToParticipant.reset()
    })

    it('should add proxyMapping, if source is not in scheme, and there is fspiop-proxy header', async () => {
      Config.PROXY_CACHE_CONFIG.enabled = true
      participant.validateParticipant = sandbox.stub().resolves(null)
      participant.sendRequest = sandbox.stub().resolves()
      participant.sendErrorToParticipant = sandbox.stub().resolves()

      const source = `source-${Date.now()}`
      let cachedProxy = await proxyCache.lookupProxyByDfspId(source)
      expect(cachedProxy).toBeNull()

      const proxy = `proxy-${Date.now()}`
      const headers = fixtures.partiesCallHeadersDto({ source, proxy })
      const payload = { test: true }
      const dataUri = encodePayload(JSON.stringify(payload), 'application/json')
      const { params, method } = Helper.putByTypeIdRequest

      await partiesDomain.putPartiesByTypeAndID(headers, params, method, payload, dataUri, proxyCache)

      cachedProxy = await proxyCache.lookupProxyByDfspId(source)
      expect(cachedProxy).toBe(proxy)
    })

    it('should update oracle with partyDetails received from proxy, if previous alsReq is cached', async () => {
      Config.PROXY_CACHE_CONFIG.enabled = true
      const source = `source-${Date.now()}`
      const destination = `payeeDfsp-${Date.now()}`
      const proxy = `proxyAB-${Date.now()}`

      participant.validateParticipant = sandbox.stub()
        .onFirstCall().resolves(null) // payee
        .onSecondCall().resolves({ name: destination }) // payer
      oracleEndpointCached.getOracleEndpointByType = sandbox.stub().resolves([
        { value: 'http://oracle.endpoint' }
      ])
      oracle.oracleRequest = sandbox.stub().resolves()

      const headers = fixtures.partiesCallHeadersDto({ source, destination, proxy })
      const partyId = `${Date.now()}`
      const partyIdType = 'MSISDN'
      const partyDetails = fixtures.putPartiesSuccessResponseDto({
        partyId,
        partyIdType,
        fspId: source
      })
      const dataUri = encodePayload(JSON.stringify(partyDetails), 'application/json')
      const params = { ID: partyId, Type: partyIdType }

      const alsReq = fixtures.mockAlsRequestDto(destination, partyIdType, partyId)
      const isSet = await proxyCache.setSendToProxiesList(alsReq, [proxy])
      expect(isSet).toBe(true)

      await partiesDomain.putPartiesByTypeAndID(headers, params, 'PUT', partyDetails, dataUri, proxyCache)
      await sleep(1000)

      expect(oracle.oracleRequest.callCount).toBe(1)
      const [, method, , , payload] = oracle.oracleRequest.getCall(0).args
      expect(payload.fspId).toBe(source)
      expect(method).toBe(RestMethods.POST)
    })

    it('handles error when SubId is supplied but `participant.validateParticipant()` returns no participant', async () => {
      expect.hasAssertions()
      // Arrange
      sandbox.stub(Logger)
      participant.sendErrorToParticipant = sandbox.stub().resolves()
      participant.validateParticipant = sandbox.stub()
      participant.validateParticipant.withArgs('payerfsp')
        .resolves({
          data: {
            name: 'fsp1'
          }
        })
      participant.validateParticipant.withArgs('payeefsp').resolves(null)

      const payload = JSON.stringify({ testPayload: true })
      const dataUri = encodePayload(payload, 'application/json')
      const params = { ...Helper.putByTypeIdRequest.params, SubId: 'subId' }
      const expectedErrorCallbackEnpointType = Enum.EndPoints.FspEndpointTypes.FSPIOP_CALLBACK_URL_PARTIES_SUB_ID_PUT_ERROR

      // Act
      await partiesDomain.putPartiesByTypeAndID(Helper.putByTypeIdRequest.headers, params, 'put', payload, dataUri)

      // Assert
      expect(participant.sendErrorToParticipant.callCount).toBe(1)
      const firstCallArgs = participant.sendErrorToParticipant.getCall(0).args
      expect(firstCallArgs[1]).toBe(expectedErrorCallbackEnpointType)
    })

    it('handles error when `participant.validateParticipant()` is found and `sendErrorToParticipant()` fails', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub()
      participant.validateParticipant.withArgs('payerfsp')
        .resolves({
          data: {
            name: 'fsp1'
          }
        })
      participant.validateParticipant.withArgs('payeefsp').resolves(null)
      participant.sendErrorToParticipant = sandbox.stub().throws('Error in sendErrorToParticipant')

      const payload = JSON.stringify({ testPayload: true })
      const dataUri = encodePayload(payload, 'application/json')

      // Act
      await partiesDomain.putPartiesByTypeAndID(Helper.putByTypeIdRequest.headers, Helper.putByTypeIdRequest.params, 'put', payload, dataUri, proxyCache)

      // Assert
      expect(participant.validateParticipant.callCount).toBe(3)
      expect(participant.sendErrorToParticipant.callCount).toBe(1)
      participant.validateParticipant.reset()
      participant.sendErrorToParticipant.reset()
    })

    it('handles error when SubId is supplied, `participant.validateParticipant()` is found but `sendErrorToParticipant()` fails', async () => {
      expect.hasAssertions()
      // Arrange
      sandbox.stub(Logger)
      participant.validateParticipant = sandbox.stub()
      participant.validateParticipant.withArgs('payerfsp')
        .resolves({
          data: {
            name: 'fsp1'
          }
        })
      participant.validateParticipant.withArgs('payeefsp').resolves(null)
      participant.sendErrorToParticipant = sandbox.stub().throws('Error in sendErrorToParticipant')

      const payload = JSON.stringify({ testPayload: true })
      const dataUri = encodePayload(payload, 'application/json')
      const params = { ...Helper.putByTypeIdRequest.params, SubId: 'subId' }
      const expectedErrorCallbackEnpointType = Enum.EndPoints.FspEndpointTypes.FSPIOP_CALLBACK_URL_PARTIES_SUB_ID_PUT_ERROR

      // Act
      await partiesDomain.putPartiesByTypeAndID(Helper.putByTypeIdRequest.headers, params, 'put', payload, dataUri, proxyCache)

      // Assert
      expect(participant.validateParticipant.callCount).toBe(3)
      expect(participant.sendErrorToParticipant.callCount).toBe(1)
      const firstCallArgs = participant.sendErrorToParticipant.getCall(0).args
      expect(firstCallArgs[1]).toBe(expectedErrorCallbackEnpointType)
    })
  })

  describe('putPartiesErrorByTypeAndID', () => {
    beforeEach(() => {
      sandbox.stub(participant)
      sandbox.stub(partiesDomain, 'getPartiesByTypeAndID')
      Config.PROXY_CACHE_CONFIG.enabled = false
    })

    afterEach(() => {
      sandbox.restore()
    })

    it('successfully sends error to the participant', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub().resolves({
        data: {
          name: 'fsp1'
        }
      })
      participant.sendErrorToParticipant = sandbox.stub().resolves()
      const payload = JSON.stringify({ errorPayload: true })
      const dataUri = encodePayload(payload, 'application/json')

      // Act
      await partiesDomain.putPartiesErrorByTypeAndID(Helper.putByTypeIdRequest.headers, Helper.putByTypeIdRequest.params, payload, dataUri, Helper.mockSpan())

      // Assert
      expect(participant.sendErrorToParticipant.callCount).toBe(1)
      const sendErrorCallArgs = participant.sendErrorToParticipant.getCall(0).args
      expect(sendErrorCallArgs[0]).toStrictEqual('payeefsp')
    })

    it('succesfully sends error to the participant when SubId is supplied', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub().resolves({
        data: {
          name: 'fsp1'
        }
      })
      participant.sendErrorToParticipant = sandbox.stub().resolves()
      const payload = JSON.stringify({ errorPayload: true })
      const dataUri = encodePayload(payload, 'application/json')
      const params = { ...Helper.putByTypeIdRequest.params, SubId: 'subId' }
      const expectedCallbackEnpointType = Enum.EndPoints.FspEndpointTypes.FSPIOP_CALLBACK_URL_PARTIES_SUB_ID_PUT_ERROR

      // Act
      await partiesDomain.putPartiesErrorByTypeAndID(Helper.putByTypeIdRequest.headers, params, payload, dataUri)

      // Assert
      expect(participant.sendErrorToParticipant.callCount).toBe(1)
      const sendErrorCallArgs = participant.sendErrorToParticipant.getCall(0).args
      expect(sendErrorCallArgs[0]).toStrictEqual('payeefsp')
      expect(sendErrorCallArgs[1]).toBe(expectedCallbackEnpointType)
    })

    it('sends error to the participant when there is no destination participant', async () => {
      expect.hasAssertions()
      // Arrange
      participant.validateParticipant = sandbox.stub()
        .resolves(null)
        .onSecondCall().resolves({})
      participant.sendErrorToParticipant = sandbox.stub().throws(new Error('Unknown error'))
      const payload = JSON.stringify({ errorPayload: true })
      const dataUri = encodePayload(payload, 'application/json')

      // Act
      await partiesDomain.putPartiesErrorByTypeAndID(Helper.putByTypeIdRequest.headers, Helper.putByTypeIdRequest.params, payload, dataUri, null, proxyCache)

      // Assert
      expect(participant.sendErrorToParticipant.callCount).toBe(1)
      const sendErrorCallArgs = participant.sendErrorToParticipant.getCall(0).args
      expect(sendErrorCallArgs[0]).toStrictEqual('payerfsp')
    })

    it('handles error when `decodePayload()` fails', async () => {
      expect.hasAssertions()
      // Arrange)
      participant.validateParticipant = sandbox.stub().resolves({
        data: {
          name: 'fsp1'
        }
      })
      participant.sendErrorToParticipant = sandbox.stub().throws(new Error('Unknown error'))
      const payload = JSON.stringify({ errorPayload: true })
      // Send a data uri that will cause `decodePayload` to throw
      const invalidDataUri = () => 'invalid uri'
      const { headers, params } = Helper.putByTypeIdRequest

      // Act
      await partiesDomain.putPartiesErrorByTypeAndID(headers, params, payload, invalidDataUri, Helper.mockSpan(), null)

      // Assert
      expect(participant.sendErrorToParticipant.callCount).toBe(1)
      const sendErrorCallArgs = participant.sendErrorToParticipant.getCall(0).args
      expect(sendErrorCallArgs[0]).toStrictEqual(headers['fspiop-source'])
    })

    it('handles error when `validateParticipant()` fails', async () => {
      expect.hasAssertions()
      // Arrange)
      const loggerStub = sandbox.stub(logger.constructor.prototype, 'error')
      participant.validateParticipant = sandbox.stub()
        .onFirstCall().throws(new Error('Validation fails'))
        .onSecondCall().resolves({})
      participant.sendErrorToParticipant = sandbox.stub().resolves({})
      const payload = JSON.stringify({ errorPayload: true })
      const expectedCallbackEnpointType = Enum.EndPoints.FspEndpointTypes.FSPIOP_CALLBACK_URL_PARTIES_PUT_ERROR

      // Act
      await partiesDomain.putPartiesErrorByTypeAndID(Helper.putByTypeIdRequest.headers, Helper.putByTypeIdRequest.params, payload)

      // Assert
      expect(participant.sendErrorToParticipant.callCount).toBe(1)
      expect(loggerStub.callCount).toBe(2)
      const sendErrorCallArgs = participant.sendErrorToParticipant.getCall(0).args
      expect(sendErrorCallArgs[1]).toBe(expectedCallbackEnpointType)
    })

    it('handles error when SubID is supplied but `validateParticipant()` fails', async () => {
      expect.hasAssertions()
      // Arrange

      const loggerStub = sandbox.stub(logger.constructor.prototype, 'error')
      participant.validateParticipant = sandbox.stub()
        .throws(new Error('Validation fails'))
        .onSecondCall().resolves({})
      participant.sendErrorToParticipant = sandbox.stub().resolves({})
      const payload = JSON.stringify({ errorPayload: true })
      const params = { ...Helper.putByTypeIdRequest.params, SubId: 'SubId' }
      const expectedCallbackEnpointType = Enum.EndPoints.FspEndpointTypes.FSPIOP_CALLBACK_URL_PARTIES_SUB_ID_PUT_ERROR

      // Act
      await partiesDomain.putPartiesErrorByTypeAndID(Helper.putByTypeIdRequest.headers, params, payload)

      // Assert
      expect(participant.sendErrorToParticipant.callCount).toBe(1)
      expect(loggerStub.callCount).toBe(2)
      const sendErrorCallArgs = participant.sendErrorToParticipant.getCall(0).args
      expect(sendErrorCallArgs[1]).toBe(expectedCallbackEnpointType)
    })

    it('should handle external party error callback, and delete partyId from oracle', async () => {
      Config.PROXY_CACHE_CONFIG.enabled = true
      const errorCode = MojaloopApiErrorCodes.PAYEE_IDENTIFIER_NOT_VALID.code
      const payload = fixtures.errorCallbackResponseDto({ errorCode })
      const dataUri = encodePayload(JSON.stringify(payload), 'application/json')
      const destination = `dest-${Date.now()}`
      const proxy = `proxy-${Date.now()}`
      const headers = fixtures.partiesCallHeadersDto({ destination, proxy })
      const { params } = Helper.putByTypeIdRequest
      participant.validateParticipant = sandbox.stub().resolves(null) // external participant
      participant.sendRequest = sandbox.stub().resolves()
      participant.sendErrorToParticipant = sandbox.stub().resolves()
      proxyCache.lookupProxyByDfspId = sandbox.stub().resolves(proxy)
      oracleEndpointCached.getOracleEndpointByType = sandbox.stub().resolves([
        { value: 'http://oracle.endpoint' }
      ])
      oracle.oracleRequest = sandbox.stub().resolves({
        data: { partyList: [{ fspId: 'fspId' }] }
      })

      await partiesDomain.putPartiesErrorByTypeAndID(headers, params, payload, dataUri, null, proxyCache)

      expect(oracle.oracleRequest.callCount).toBe(2)
      expect(oracle.oracleRequest.lastCall.args[1]).toBe(RestMethods.DELETE)
      expect(participant.sendRequest.callCount).toBe(0)
      expect(participant.sendErrorToParticipant.callCount).toBe(1)
      // eslint-disable-next-line no-unused-vars
      const [sentTo, _, data, cbHeaders] = participant.sendErrorToParticipant.lastCall.args
      expect(sentTo).toBe(proxy)
      expect(cbHeaders[Headers.FSPIOP.DESTINATION]).toBe(destination)
      expect(JSON.parse(data).errorInformation.errorCode).toBe(errorCode)
    })
  })
})
