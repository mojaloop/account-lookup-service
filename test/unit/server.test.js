/*****
 License
 --------------
 Copyright © 2020-2026 Mojaloop Foundation

 The Mojaloop files are made available by the Mojaloop Foundation under the Apache License, Version 2.0
 (the "License") and you may not use these files except in compliance with the [License](http://www.apache.org/licenses/LICENSE-2.0).

 You may obtain a copy of the License at [http://www.apache.org/licenses/LICENSE-2.0](http://www.apache.org/licenses/LICENSE-2.0)

 Unless required by applicable law or agreed to in writing, the Mojaloop files are distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific language governing permissions and limitations under the [License](http://www.apache.org/licenses/LICENSE-2.0).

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

const getPort = require('get-port')
const Sinon = require('sinon')

const loadServer = () => {
  let modules
  jest.isolateModules(() => {
    const proxyCache = { connect: async () => true, disconnect: async () => {} }
    jest.doMock('@mojaloop/inter-scheme-proxy-cache-lib', () => ({
      ...jest.requireActual('@mojaloop/inter-scheme-proxy-cache-lib'),
      createProxyCache: () => proxyCache
    }))
    modules = {
      proxyCache,
      Config: require('../../src/lib/config'),
      Db: require('../../src/lib/db'),
      Handlers: require('../../src/handlers/register'),
      Metrics: require('@mojaloop/central-services-metrics'),
      Server: require('../../src/server')
    }
  })
  return modules
}

describe('server', () => {
  let sandbox
  let m

  beforeEach(async () => {
    sandbox = Sinon.createSandbox()
    m = loadServer()
    m.Metrics.getDefaultRegister().clear()
    m.Config.INSTRUMENTATION_METRICS_DISABLED = true
    m.Config.PROXY_CACHE_CONFIG.enabled = false
    m.Config.RUN_MIGRATIONS = false
    m.Config.API_PORT = await getPort()
    m.Config.ADMIN_PORT = await getPort()
    sandbox.stub(m.Db, 'connect').resolves({})
    sandbox.stub(m.Db, 'disconnect').resolves()
    sandbox.spy(m.proxyCache, 'disconnect')
  })

  afterEach(async () => {
    await m.Server.stop().catch(() => {})
    sandbox.restore()
  })

  it('connects the database once, then starts the admin server before the api server', async () => {
    const servers = await m.Server.startServers(m.Config, { api: true, admin: true })

    expect(m.Db.connect.calledOnceWithExactly(m.Config.DATABASE)).toBe(true)
    expect(servers.map(server => server.app.isAdmin)).toEqual([true, false])
    await m.Server.stop()
  })

  it('starts only the requested server', async () => {
    const servers = await m.Server.startServers(m.Config, { api: true })

    expect(servers.map(server => server.app.isAdmin)).toEqual([false])
    await m.Server.stop()
  })

  it('stops the servers before disconnecting the database', async () => {
    const [admin, api] = await m.Server.startServers(m.Config, { api: true, admin: true })
    const adminStop = sandbox.spy(admin, 'stop')
    const apiStop = sandbox.spy(api, 'stop')

    await m.Server.stop()

    expect(adminStop.calledOnce).toBe(true)
    expect(apiStop.calledOnce).toBe(true)
    expect(adminStop.calledBefore(m.Db.disconnect)).toBe(true)
    expect(apiStop.calledBefore(m.Db.disconnect)).toBe(true)
  })

  it('stops the api server before disconnecting its proxy cache', async () => {
    m.Config.PROXY_CACHE_CONFIG.enabled = true
    const [api] = await m.Server.startServers(m.Config, { api: true })
    const apiStop = sandbox.spy(api, 'stop')

    await m.Server.stop()

    expect(m.proxyCache.disconnect.calledOnce).toBe(true)
    expect(apiStop.calledBefore(m.proxyCache.disconnect)).toBe(true)
  })

  it('runs every closer when one fails, then rejects with every failure', async () => {
    const [api] = await m.Server.startServers(m.Config, { api: true })
    const apiStop = sandbox.spy(api, 'stop')
    const dbError = new Error('db down')
    m.Db.disconnect.rejects(dbError)

    const err = await m.Server.stop().catch(e => e)

    expect(err).toBeInstanceOf(AggregateError)
    expect(err.message).toBe('stop failed')
    expect(err.errors).toEqual([dbError])
    expect(apiStop.calledOnce).toBe(true)
  })

  it('closes nothing twice', async () => {
    await m.Server.startServers(m.Config, { api: true })
    await m.Server.stop()

    await m.Server.stop()

    expect(m.Db.disconnect.calledOnce).toBe(true)
  })

  it('stops the handlers before disconnecting their proxy cache', async () => {
    sandbox.stub(m.Handlers, 'registerHandlers').resolves()
    const stopAllHandlers = sandbox.stub(m.Handlers, 'stopAllHandlers').resolves()
    const logger = { debug: jest.fn() }

    await m.Server.initializeHandlers(['timeout'], m.Config, logger)
    await m.Server.stop()

    expect(stopAllHandlers.calledOnce).toBe(true)
    expect(stopAllHandlers.firstCall.args[0]).toEqual(expect.objectContaining({ proxyCache: m.proxyCache, logger }))
    expect(stopAllHandlers.calledBefore(m.proxyCache.disconnect)).toBe(true)
    expect(m.proxyCache.disconnect.calledOnce).toBe(true)
  })
})
