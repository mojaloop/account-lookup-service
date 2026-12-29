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
 ******/

'use strict'

const path = require('node:path')
const Hapi = require('@hapi/hapi')
const ErrorHandler = require('@mojaloop/central-services-error-handling')
const { Enum, Util } = require('@mojaloop/central-services-shared')

const { registerPlugins } = require('../../src/plugins')
const Handlers = require('../../src/api')
const Config = require('../../src/lib/config')

const { Headers } = Enum.Http

const CLIENT_ID = 'x-client-id' // the gateway sets it to the authenticated participant
const DFSP = 'dfsp'
const OTHER_DFSP = 'otherDfsp'
const EXTERNAL_DFSP = 'externalDfsp' // not a participant of this hub
const PROXY = 'proxy'
const INACTIVE_PROXY = 'inactiveProxy'
const UNREADABLE_PROXY = 'unreadableProxy' // the switch fails to answer for it

// what the switch answers to GET /participants/{name}
const switchParticipants = {
  [DFSP]: { isActive: 1, isProxy: false },
  [OTHER_DFSP]: { isActive: 1, isProxy: false },
  [PROXY]: { isActive: 1, isProxy: true },
  [INACTIVE_PROXY]: { isActive: 0, isProxy: true }
}

const readSwitchParticipant = async ({ url }) => {
  const name = url.split('/').pop()
  if (name === UNREADABLE_PROXY) throw ErrorHandler.Factory.createInternalServerFSPIOPError('switch failure')
  if (!switchParticipants[name]) {
    throw ErrorHandler.Factory.createFSPIOPError(ErrorHandler.Enums.FSPIOPErrorCodes.ID_NOT_FOUND)
  }
  return { data: { name, ...switchParticipants[name] } }
}

const requests = [
  { method: 'GET', resource: 'parties' },
  { method: 'PUT', resource: 'participants', payload: { fspId: DFSP } },
  { method: 'DELETE', resource: 'participants' }
]

describe('plugins FSPIOP-Proxy validation (real Hapi server)', () => {
  const config = {
    API_DOC_ENDPOINTS_ENABLED: Config.API_DOC_ENDPOINTS_ENABLED,
    DISPLAY_ROUTES: Config.DISPLAY_ROUTES,
    INSTRUMENTATION_METRICS_DISABLED: Config.INSTRUMENTATION_METRICS_DISABLED
  }
  const handler = jest.fn((_req, h) => h.response().code(200))
  let sendRequest
  let server

  const send = ({ method, resource, payload }, { clientId, proxy, source }) => {
    const contentType = `application/vnd.interoperability.${resource}+json;version=1.1`
    return server.inject({
      method,
      url: `/${resource}/MSISDN/12345`,
      headers: {
        accept: contentType.replace(';version=1.1', ';version=1'),
        'content-type': contentType,
        date: new Date().toUTCString(),
        [CLIENT_ID]: clientId,
        [Headers.FSPIOP.SOURCE]: source,
        ...(proxy && { [Headers.FSPIOP.PROXY]: proxy })
      },
      payload
    })
  }

  const expectProxyHeaderRefused = (res) => {
    expect(res.statusCode).toBe(400)
    expect(JSON.parse(res.payload).errorInformation).toMatchObject({
      errorCode: '3100',
      errorDescription: 'Generic validation error - Invalid fspiop-proxy header'
    })
    expect(handler).not.toHaveBeenCalled()
  }

  beforeAll(async () => {
    Object.assign(Config, {
      API_DOC_ENDPOINTS_ENABLED: false,
      DISPLAY_ROUTES: false,
      INSTRUMENTATION_METRICS_DISABLED: true
    })
    const api = await Util.OpenapiBackend.initialise(
      path.resolve(__dirname, '../../src/interface/api-swagger.yaml'), Handlers.ApiHandlers
    )
    server = new Hapi.Server({ routes: { payload: { output: 'stream', parse: true } } })
    await registerPlugins(server, api)
    server.route(requests.map(({ method, resource }) => ({ method, path: `/${resource}/{Type}/{ID}`, handler })))
  })

  beforeEach(() => {
    sendRequest = jest.spyOn(Util.Request, 'sendRequest').mockImplementation(readSwitchParticipant)
  })

  afterEach(() => {
    sendRequest.mockRestore()
  })

  afterAll(async () => {
    Object.assign(Config, config)
    await server.stop()
    await Util.Participants.stopCache()
  })

  describe.each(requests)('$method /$resource/{Type}/{ID}', (request) => {
    it('accepts a DFSP that sends no FSPIOP-Proxy, without reading the switch participants', async () => {
      const res = await send(request, { clientId: DFSP, source: DFSP })

      expect(res.statusCode).toBe(200)
      expect(handler).toHaveBeenCalledTimes(1)
      expect(sendRequest).not.toHaveBeenCalled()
    })

    it('accepts an active proxy that sends the request of a DFSP outside this hub', async () => {
      const res = await send(request, { clientId: PROXY, proxy: PROXY, source: EXTERNAL_DFSP })

      expect(res.statusCode).toBe(200)
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('refuses FSPIOP-Proxy from a participant that is not a proxy', async () => {
      expectProxyHeaderRefused(await send(request, { clientId: DFSP, proxy: DFSP, source: OTHER_DFSP }))
    })

    it('refuses FSPIOP-Proxy from an inactive proxy', async () => {
      expectProxyHeaderRefused(await send(request, { clientId: INACTIVE_PROXY, proxy: INACTIVE_PROXY, source: EXTERNAL_DFSP }))
    })

    it('refuses a proxy that names a participant of this hub in FSPIOP-Source', async () => {
      expectProxyHeaderRefused(await send(request, { clientId: PROXY, proxy: PROXY, source: DFSP }))
    })

    it('does not accept FSPIOP-Proxy when the switch participants cannot be read', async () => {
      const res = await send(request, { clientId: UNREADABLE_PROXY, proxy: UNREADABLE_PROXY, source: EXTERNAL_DFSP })

      expect(res.statusCode).toBe(500)
      expect(handler).not.toHaveBeenCalled()
    })
  })

  it('reads the participants from SWITCH_ENDPOINT', async () => {
    const newProxy = 'newProxy' // not in the participants cache yet
    await send(requests[0], { clientId: newProxy, proxy: newProxy, source: EXTERNAL_DFSP })

    expect(sendRequest).toHaveBeenCalledWith(expect.objectContaining({
      url: `${Config.SWITCH_ENDPOINT}/participants/${newProxy}`
    }))
  })
})
