/*****
 License
 --------------
 Copyright © 2020-2025 Mojaloop Foundation
 The Mojaloop files are made available by the 2020-2025 Mojaloop Foundation under the Apache License, Version 2.0 (the "License") and you may not use these files except in compliance with the License. You may obtain a copy of the License at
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
 * Name Surname <name.surname@mojaloop.io>

 * Rajiv Mothilal <rajiv.mothilal@modusbox.com>
 * Steven Oderayi <steven.oderayi@modusbox.com>

 --------------
 ******/

'use strict'

const Mustache = require('mustache')
const request = require('@mojaloop/central-services-shared').Util.Request
const { makeAcceptContentTypeHeader } = require('@mojaloop/central-services-shared').Util.Headers
const Enums = require('@mojaloop/central-services-shared').Enum
const ErrorHandler = require('@mojaloop/central-services-error-handling')
const Metrics = require('@mojaloop/central-services-metrics')

const Config = require('../../lib/config')
const { logger } = require('../../lib')
const { countFspiopError } = require('../../lib/util')
const { hubNameRegex } = require('../../lib/util').hubNameConfig
const oracleEndpointCached = require('../oracle/oracleEndpointCached')
const { oracleGetCached } = require('./oracleGetCached')

const { Headers, HeaderResources, RestMethods, ReturnCodes } = Enums.Http

const histOracleRequest = Metrics.getHistogram(
  'egress_oracleRequest',
  'Egress: oracleRequest',
  ['success']
)

const sendHttpRequest = ({ method, ...restArgs }) => request.sendRequest({
  ...restArgs,
  method: method.toUpperCase(),
  hubNameRegex,
  axiosRequestOptionsOverride: {
    timeout: Config.HTTP_REQUEST_TIMEOUT_MS
  }
})

/**
 * Sends a request to the oracles that are registered to the ALS
 *
 * @param {object} headers - incoming http request headers
 * @param {string} method - incoming http request method
 * @param {object} params - uri parameters of the http request
 * @param {object} query - the query parameter on the uri of the http request
 * @param {object} payload - payload of the request being sent out
 * @param {object} assertPendingAcquire - flag to check DB pool pending acquire limit
 * @param {object} [options]
 * @param {string} [options.expectedOwner] - for a DELETE the ALS sends on its own behalf: the FSP that must own the
 *  mapping. The ownership check then runs whatever DELETE_PARTICIPANT_VALIDATION_ENABLED says, against this FSP
 *  instead of FSPIOP-Source.
 *
 * @returns {object} - response from the oracle
 */
const oracleRequest = async (headers, method, params = {}, query = {}, payload = undefined, assertPendingAcquire, { expectedOwner } = {}) => {
  const operation = oracleRequest.name
  const log = logger.child({ component: operation, params })
  let step = 'start'

  try {
    const source = headers[Headers.FSPIOP.SOURCE]
    const destination = headers[Headers.FSPIOP.DESTINATION] || Config.HUB_NAME
    const partySubIdOrType = params?.SubId || query?.partySubIdOrType
    log.info('oracleRequest start...', { method, source, destination })

    step = 'determineOracleEndpoint'
    const url = await determineOracleEndpoint({
      method, params, query, payload, assertPendingAcquire
    })

    if (method.toUpperCase() === RestMethods.GET) {
      step = 'sendOracleGetRequest'
      return await sendOracleGetRequest({
        url, source, destination, headers, method, params, cache: oracleGetCached
      })
    }

    if (partySubIdOrType && payload) payload.partySubIdOrType = partySubIdOrType

    if (method.toUpperCase() === RestMethods.PUT) {
      step = 'validatePartyUpdate'
      await validatePartyUpdate({ source, destination, headers, params, payload, assertPendingAcquire })
    }

    const isDelete = method.toUpperCase() === RestMethods.DELETE

    if (isDelete && (expectedOwner || Config.DELETE_PARTICIPANT_VALIDATION_ENABLED)) {
      step = 'validatePartyDeletion'
      await validatePartyDeletion({ source, destination, headers, params, partySubIdOrType, expectedOwner, assertPendingAcquire })
    }

    step = 'sendHttpRequest'
    return await sendHttpRequest({
      // a SubId record is deleted through the oracle's /{SubId} route: the base path only deletes the base record
      url: isDelete && partySubIdOrType ? `${url}/${encodeURIComponent(partySubIdOrType)}` : url,
      headers,
      source,
      destination,
      method,
      payload
    })
  } catch (err) {
    log.error('error in oracleRequest: ', err)
    throw countFspiopError(err, { operation, step, log })
  }
}

const determineOracleEndpoint = async ({
  method, params, query, payload, assertPendingAcquire
}) => {
  const partyIdType = params.Type
  const partyIdentifier = params.ID
  const partySubIdOrType = params?.SubId || query?.partySubIdOrType
  const currency = payload?.currency || query?.currency
  const isGetRequest = method.toUpperCase() === RestMethods.GET
  let url

  if (currency && partySubIdOrType && isGetRequest) {
    url = await _getOracleEndpointByTypeCurrencyAndSubId(partyIdType, partyIdentifier, currency, partySubIdOrType, assertPendingAcquire)
  } else if (currency && isGetRequest) {
    url = await _getOracleEndpointByTypeAndCurrency(partyIdType, partyIdentifier, currency, assertPendingAcquire)
  } else if (partySubIdOrType && isGetRequest) {
    url = await _getOracleEndpointByTypeAndSubId(partyIdType, partyIdentifier, partySubIdOrType, assertPendingAcquire)
  } else {
    url = await _getOracleEndpointByType(partyIdType, partyIdentifier, assertPendingAcquire)
  }

  logger.debug(`Oracle endpoint: ${url}`, { currency, params, partySubIdOrType, url })
  return url
}

const sendOracleGetRequest = async ({
  url, source, destination, headers, method, params, cache
}) => {
  const histTimerEnd = histOracleRequest.startTimer()
  const log = logger.child({ component: 'sendOracleGetRequest', params })

  try {
    const response = cache
      ? await cache({
        url,
        headers,
        source,
        destination,
        method
      })
      : (await sendHttpRequest({
          url,
          headers,
          source,
          destination,
          method
        })).data

    histTimerEnd({ success: true })
    return { data: response }
  } catch (err) {
    log.warn('error in sendOracleGetRequest: ', err)
    histTimerEnd({ success: false })

    // If the error was a 400 from the Oracle, we'll modify the error to generate a response to the
    // initiator of the request.
    if (
      err.name === 'FSPIOPError' &&
      err.apiErrorCode.code === ErrorHandler.Enums.FSPIOPErrorCodes.DESTINATION_COMMUNICATION_ERROR.code
    ) {
      const extensions = [{
        key: 'system',
        value: '["@hapi/catbox-memory","http"]'
      }]
      if (err.extensions.some(ext => (ext.key === 'status' && ext.value === ReturnCodes.BADREQUEST.CODE))) {
        throw ErrorHandler.Factory.createFSPIOPError(
          ErrorHandler.Enums.FSPIOPErrorCodes.PARTY_NOT_FOUND,
          undefined,
          undefined,
          undefined,
          extensions
        )
      }
      // Added error 404 to cover a special case of the Mowali implementation
      // which uses mojaloop/als-oracle-pathfinder and currently returns 404
      // and in which case the Mowali implementation expects back `DESTINATION_FSP_ERROR`.
      if (err.extensions.some(ext => (ext.key === 'status' && ext.value === ReturnCodes.NOTFOUND.CODE))) {
        throw ErrorHandler.Factory.createFSPIOPError(
          ErrorHandler.Enums.FSPIOPErrorCodes.DESTINATION_FSP_ERROR,
          undefined,
          undefined,
          undefined,
          extensions
        )
      }
    }

    throw err
  }
}

// FSPIOP PUT requests carry no Accept header, but the ownership check sends a GET, which needs one
const withAcceptHeader = (headers) => headers[Headers.GENERAL.ACCEPT.value]
  ? headers
  : {
      ...headers,
      [Headers.GENERAL.ACCEPT.value]: makeAcceptContentTypeHeader(
        HeaderResources.PARTICIPANTS,
        Config.PROTOCOL_VERSIONS.ACCEPT.DEFAULT
      )
    }

/**
 * Verifies that the party mapping a write would change belongs to the requesting FSP.
 *
 * Reads the current records with an uncached GET and requires at least one record in scope of the
 * write, and every record the oracle returns to belong to the requesting FSP.
 *
 * Known limitation (TOCTOU): ownership is checked with a GET and then acted on
 * with a separate request, so a race exists if ownership changes between the two
 * calls. The probability is low and this cannot be fully enforced at the HTTP
 * layer; documented here as a known issue.
 */
const validatePartyOwnership = async ({
  url, source, destination, headers, params, fspiopErrorCode, isInScope = () => true, log, expectedOwner = source
}) => {
  const getParticipantResponse = await sendHttpRequest({
    url,
    headers: withAcceptHeader(headers),
    source,
    destination,
    method: RestMethods.GET
  })

  if (getParticipantResponse.status !== ReturnCodes.OK.CODE) {
    const errMessage = `Invalid getOracleResponse status code: ${getParticipantResponse.status}`
    log.warn(errMessage)
    throw ErrorHandler.Factory.createFSPIOPError(ErrorHandler.Enums.FSPIOPErrorCodes.PARTY_NOT_FOUND, errMessage)
    // todo: clarify if we need to throw PARTY_NOT_FOUND
  }

  const { partyList } = getParticipantResponse.data || {}
  const parties = Array.isArray(partyList) ? partyList : []
  if (!parties.some(isInScope)) {
    const errMessage = 'No participant found for the party'
    log.warn(errMessage)
    throw ErrorHandler.Factory.createFSPIOPError(fspiopErrorCode, errMessage)
  }

  if (parties.some(party => party.fspId !== expectedOwner)) {
    const errMessage = `The party ${params.Type}:${params.ID} does not belong to ${expectedOwner === source ? 'the requesting FSP' : expectedOwner}`
    log.warn(errMessage)
    throw ErrorHandler.Factory.createFSPIOPError(fspiopErrorCode, errMessage)
  }
  return true
}

// The ownership read goes to the same oracle as the write (the type's default oracle, so no currency),
// scoped to the partySubIdOrType the write targets
const ownershipReadUrl = ({ params, subId, assertPendingAcquire }) => determineOracleEndpoint({
  method: RestMethods.GET,
  params,
  query: { partySubIdOrType: subId },
  assertPendingAcquire
})

// In scope are the records a party lookup routes by (see GetPartiesService #filterOraclePartyList):
// the base record without a SubId, otherwise the SubId's own record, matched exactly because the
// template HTML-escapes the SubId in the GET URL
const isInSubIdScope = (subId) => (party) => (subId ? party.partySubIdOrType === subId : party.partySubIdOrType == null)

/**
 * Verifies that the party mapping a DELETE would remove belongs to the requesting FSP, or to `expectedOwner`
 * when the ALS deletes a mapping on its own behalf. A DELETE with a SubId is checked against that SubId's
 * record, one without against the base record.
 */
const validatePartyDeletion = async ({
  source, destination, headers, params, partySubIdOrType, expectedOwner, assertPendingAcquire
}) => validatePartyOwnership({
  url: await ownershipReadUrl({ params, subId: partySubIdOrType, assertPendingAcquire }),
  source,
  destination,
  headers,
  params,
  expectedOwner: expectedOwner || source,
  fspiopErrorCode: ErrorHandler.Enums.FSPIOPErrorCodes.DELETE_PARTY_INFO_ERROR,
  isInScope: isInSubIdScope(partySubIdOrType),
  log: logger.child({ component: 'validatePartyDeletion', params })
})

/**
 * Verifies that the party mapping a PUT would update belongs to the requesting FSP.
 *
 * Scoped to the partySubIdOrType the PUT body carries: the SubId path parameter, or one sent in the
 * body of a PUT without SubId, which the oracle would honour.
 */
const validatePartyUpdate = async ({ source, destination, headers, params, payload, assertPendingAcquire }) => {
  const scopedSubId = payload?.partySubIdOrType

  return validatePartyOwnership({
    url: await ownershipReadUrl({ params, subId: scopedSubId, assertPendingAcquire }),
    source,
    destination,
    headers,
    params,
    fspiopErrorCode: ErrorHandler.Enums.FSPIOPErrorCodes.ADD_PARTY_INFO_ERROR,
    isInScope: isInSubIdScope(scopedSubId),
    log: logger.child({ component: 'validatePartyUpdate', params })
  })
}

/**
 * @function _getOracleEndpointByTypeAndCurrency
 *
 * @description Retirieves and returns the URL to an oracle by partyIdType and currency
 *
 * @param {string} partyIdType - party ID type (e.g MSISDN)
 * @param {string} partyIdentifier - party ID
 * @param {string} currency - currency ID
 * @param {object} assertPendingAcquire - flag to check DB pool pending acquire limit
 *
 * @returns {string} returns the endpoint to the oracle
 */
const _getOracleEndpointByTypeAndCurrency = async (partyIdType, partyIdentifier, currency, assertPendingAcquire) => {
  let url
  const oracleEndpointModel = await oracleEndpointCached.getOracleEndpointByTypeAndCurrency(partyIdType, currency, assertPendingAcquire)
  if (oracleEndpointModel.length > 0) {
    if (oracleEndpointModel.length > 1) {
      const defautOracle = oracleEndpointModel.filter(oracle => oracle.isDefault).pop()
      if (defautOracle) {
        url = Mustache.render(
          defautOracle.value + Enums.EndPoints.FspEndpointTemplates.ORACLE_PARTICIPANTS_TYPE_ID_CURRENCY,
          { partyIdType, partyIdentifier, currency }
        )
      }
    } else {
      url = Mustache.render(
        oracleEndpointModel[0].value + Enums.EndPoints.FspEndpointTemplates.ORACLE_PARTICIPANTS_TYPE_ID_CURRENCY,
        { partyIdType, partyIdentifier, currency }
      )
    }
  } else {
    const errMessage = `Oracle type:${partyIdType} and currency:${currency} not found`
    logger.warn(errMessage)
    throw ErrorHandler.Factory.createFSPIOPError(ErrorHandler.Enums.FSPIOPErrorCodes.ADD_PARTY_INFO_ERROR, errMessage)
      .toApiErrorObject(Config.ERROR_HANDLING)
  }
  return url
}

/**
 * @function _getOracleEndpointByType
 *
 * @description Retrieves and returns the URL to an oracle by partyIdType
 *
 * @param {string} partyIdType - party ID type (e.g MSISDN)
 * @param {string} partyIdentifier - party ID
 * @param {object} assertPendingAcquire - flag to check DB pool pending acquire limit
 *
 * @returns {string} returns the endpoint to the oracle
 */
const _getOracleEndpointByType = async (partyIdType, partyIdentifier, assertPendingAcquire) => {
  let url
  const oracleEndpointModel = await oracleEndpointCached.getOracleEndpointByType(partyIdType, assertPendingAcquire)
  if (oracleEndpointModel.length > 0) {
    if (oracleEndpointModel.length > 1) {
      const defaultOracle = oracleEndpointModel.filter(oracle => oracle.isDefault).pop()
      if (defaultOracle) {
        url = Mustache.render(
          defaultOracle.value + Enums.EndPoints.FspEndpointTemplates.ORACLE_PARTICIPANTS_TYPE_ID,
          { partyIdType, partyIdentifier }
        )
      }
    } else {
      url = Mustache.render(
        oracleEndpointModel[0].value + Enums.EndPoints.FspEndpointTemplates.ORACLE_PARTICIPANTS_TYPE_ID,
        { partyIdType, partyIdentifier }
      )
    }
  } else {
    const errMessage = `Oracle type:${partyIdType} not found`
    logger.warn(errMessage)
    throw ErrorHandler.Factory.createFSPIOPError(ErrorHandler.Enums.FSPIOPErrorCodes.ADD_PARTY_INFO_ERROR, errMessage)
  }
  return url
}

/**
 * @function _getOracleEndpointByTypeAndSubId
 *
 * @description Retrieves and returns the URL to an oracle by partyIdType and subId
 *
 * @param {string} partyIdType - party ID type (e.g MSISDN)
 * @param {string} partyIdentifier - party ID
 * @param {string} partySubIdOrType - party subId
 * @param {object} assertPendingAcquire - flag to check DB pool pending acquire limit
 *
 * @returns {string} returns the endpoint to the oracle
 */
const _getOracleEndpointByTypeAndSubId = async (partyIdType, partyIdentifier, partySubIdOrType, assertPendingAcquire) => {
  let url
  const oracleEndpointModel = await oracleEndpointCached.getOracleEndpointByType(partyIdType, assertPendingAcquire)
  if (oracleEndpointModel.length > 0) {
    if (oracleEndpointModel.length > 1) {
      const defautOracle = oracleEndpointModel.filter(oracle => oracle.isDefault).pop()
      if (defautOracle) {
        url = Mustache.render(
          defautOracle.value + Enums.EndPoints.FspEndpointTemplates.ORACLE_PARTICIPANTS_TYPE_ID_SUB_ID,
          { partyIdType, partyIdentifier, partySubIdOrType }
        )
      }
    } else {
      url = Mustache.render(
        oracleEndpointModel[0].value + Enums.EndPoints.FspEndpointTemplates.ORACLE_PARTICIPANTS_TYPE_ID_SUB_ID,
        { partyIdType, partyIdentifier, partySubIdOrType }
      )
    }
  } else {
    const errMessage = `Oracle type: ${partyIdType} and subId: ${partySubIdOrType} not found`
    logger.warn(errMessage)
    throw ErrorHandler.Factory.createFSPIOPError(ErrorHandler.Enums.FSPIOPErrorCodes.ADD_PARTY_INFO_ERROR, errMessage)
      .toApiErrorObject(Config.ERROR_HANDLING)
  }
  return url
}

/**
 * @function _getOracleEndpointByTypeCurrencyAndSubId
 *
 * @description Retirieves and returns the URL to an oracle by partyIdType and currency
 *
 * @param {string} partyIdType - party ID type (e.g MSISDN)
 * @param {string} partyIdentifier - party ID
 * @param {string} currency - currency ID
 * @param {string} partySubIdOrType - party subId
 * @param {object} assertPendingAcquire - flag to check DB pool pending acquire limit
 *
 * @returns {string} returns the endpoint to the oracle
 */
const _getOracleEndpointByTypeCurrencyAndSubId = async (partyIdType, partyIdentifier, currency, partySubIdOrType, assertPendingAcquire) => {
  let url
  const oracleEndpointModel = await oracleEndpointCached.getOracleEndpointByTypeAndCurrency(partyIdType, currency, assertPendingAcquire)
  if (oracleEndpointModel.length > 0) {
    if (oracleEndpointModel.length > 1) {
      const defautOracle = oracleEndpointModel.filter(oracle => oracle.isDefault).pop()
      if (defautOracle) {
        url = Mustache.render(
          defautOracle.value + Enums.EndPoints.FspEndpointTemplates.ORACLE_PARTICIPANTS_TYPE_ID_CURRENCY_SUB_ID,
          { partyIdType, partyIdentifier, currency, partySubIdOrType }
        )
      }
    } else {
      url = Mustache.render(
        oracleEndpointModel[0].value + Enums.EndPoints.FspEndpointTemplates.ORACLE_PARTICIPANTS_TYPE_ID_CURRENCY_SUB_ID,
        { partyIdType, partyIdentifier, currency, partySubIdOrType }
      )
    }
  } else {
    const errMessage = `Oracle type: ${partyIdType}, currency: ${currency} and subId: ${partySubIdOrType} not found`
    logger.warn(errMessage)
    throw ErrorHandler.Factory.createFSPIOPError(ErrorHandler.Enums.FSPIOPErrorCodes.ADD_PARTY_INFO_ERROR, errMessage)
      .toApiErrorObject(Config.ERROR_HANDLING)
  }
  return url
}

/**
 * Sends a request to the oracles that are registered to the ALS
 *
 * @param {object} headers - incoming http request headers
 * @param {object} method - incoming http request method
 * @param {object} requestPayload - the requestPayload from the original request
 * @param {string} type - oracle type
 * @param {object} payload - the payload to send in the request
 *
 * @returns {object} - response from the oracle
 */
const oracleBatchRequest = async (headers, method, requestPayload, type, payload) => {
  let step = 'getOracleEndpoint'
  try {
    let oracleEndpointModel
    let url
    if ((requestPayload && requestPayload.currency && requestPayload.currency.length !== 0)) {
      oracleEndpointModel = await oracleEndpointCached.getOracleEndpointByTypeAndCurrency(type, requestPayload.currency)
    } else {
      oracleEndpointModel = await oracleEndpointCached.getOracleEndpointByType(type)
    }

    if (!Array.isArray(oracleEndpointModel) || oracleEndpointModel.length === 0) {
      const errMessage = `Oracle type:${type} not found`
      logger.warn(errMessage)
      throw ErrorHandler.Factory.createFSPIOPError(ErrorHandler.Enums.FSPIOPErrorCodes.ADD_PARTY_INFO_ERROR, errMessage)
    }

    if (oracleEndpointModel.length > 1) {
      for (const record of oracleEndpointModel) {
        if (record.isDefault) {
          url = record.value + Enums.EndPoints.FspEndpointTemplates.ORACLE_PARTICIPANTS_BATCH
          break
        }
      }
    } else {
      url = oracleEndpointModel[0].value + Enums.EndPoints.FspEndpointTemplates.ORACLE_PARTICIPANTS_BATCH
    }
    logger.verbose(`Oracle endpoint: ${url}`)

    step = 'sendHttpRequest'
    return await sendHttpRequest({
      url,
      headers,
      source: headers[Headers.FSPIOP.SOURCE],
      destination: headers[Headers.FSPIOP.DESTINATION] || Config.HUB_NAME,
      method,
      payload
    })
  } catch (err) {
    logger.error('error in oracleBatchRequest: ', err)
    throw countFspiopError(err, { operation: 'oracleBatchRequest', step })
  }
}

module.exports = {
  oracleRequest,
  oracleBatchRequest
}
