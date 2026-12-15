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

 * Crosslake
 - Lewis Daly <lewisd@crosslaketech.com>

 --------------
 ******/

/*
  For testing the server imports, we need to use jest.resetModules() between tests
  This means specifying future imports here and actually doing the importing in `beforeEach`
*/
let Sinon
let Command
let sandbox
const Config = require('../../src/lib/config')

const mockStartingProcess = jest.fn()
jest.mock('@mojaloop/central-services-shared', () => {
  const actual = jest.requireActual('@mojaloop/central-services-shared')
  return { ...actual, Util: { ...actual.Util, startingProcess: mockStartingProcess } }
})

const mockServer = { startServers: jest.fn(), stop: jest.fn() }
jest.mock('../../src/server.js', () => mockServer)

const runWithArgs = (args) => {
  jest.doMock('../../src/lib/argv.js', () => ({ getArgs: () => args }))
  require('../../src/index.js')
}

const assertStartedWith = async (servers) => {
  expect(mockStartingProcess).toHaveBeenCalledTimes(1)
  const [startFn, stopFn] = mockStartingProcess.mock.calls[0]
  await startFn()
  expect(mockServer.startServers).toHaveBeenCalledWith(Config, servers)
  expect(stopFn).toBe(mockServer.stop)
}

describe('Base Tests', () => {
  beforeEach(() => {
    jest.resetModules()
    jest.clearAllMocks()

    Sinon = require('sinon')
    Command = require('commander').Command

    sandbox = Sinon.createSandbox()
  })

  afterEach(() => {
    sandbox.restore()
    jest.restoreAllMocks()
  })

  it('should display help if called with no args', () => {
    const helpStub = sandbox.stub(Command.prototype, 'help').returns(true)

    runWithArgs([])

    expect(helpStub.callCount).toBe(1)
    expect(mockStartingProcess).not.toHaveBeenCalled()
  })

  it('should start the api and admin servers with the default config', async () => {
    runWithArgs(['node', 'src/index.js', 'server'])

    await assertStartedWith({ api: true, admin: true })
  })

  it('should start the api server with the --api config', async () => {
    runWithArgs(['node', 'src/index.js', 'server', '--api'])

    await assertStartedWith({ api: true })
  })

  it('should start the admin server with the --admin config', async () => {
    runWithArgs(['node', 'src/index.js', 'server', '--admin'])

    await assertStartedWith({ admin: true })
  })
})
