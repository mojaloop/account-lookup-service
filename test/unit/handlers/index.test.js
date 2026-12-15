/*****
 License
 --------------
 Copyright © 2020-2024 Mojaloop Foundation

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

 * INFITX
 - Steven Oderayi <steven.oderayi@infitx.com>
 --------------
 ******/

'use strict'

const mockStartingProcess = jest.fn()
jest.mock('@mojaloop/central-services-shared', () => {
  const actual = jest.requireActual('@mojaloop/central-services-shared')
  return { ...actual, Util: { ...actual.Util, startingProcess: mockStartingProcess } }
})

const mockServer = { initializeHandlers: jest.fn(), stop: jest.fn() }
jest.mock('../../../src/server', () => mockServer)

const { HANDLER_TYPES } = require('../../../src/constants')
const Config = require('../../../src/lib/config')

const runWithArgs = (argv) => {
  process.argv = argv
  jest.isolateModules(() => require('../../../src/handlers/index'))
}

describe('Handlers Index', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should start specified handlers in args', async () => {
    runWithArgs(['node', 'index.js', 'handlers', '--timeout'])

    expect(mockStartingProcess).toHaveBeenCalledTimes(1)
    const [startFn, stopFn] = mockStartingProcess.mock.calls[0]
    await startFn()
    const expectedLogger = { info: expect.any(Function), error: expect.any(Function) }
    expect(mockServer.initializeHandlers).toHaveBeenCalledWith([HANDLER_TYPES.TIMEOUT], Config, expect.objectContaining(expectedLogger))
    expect(stopFn).toBe(mockServer.stop)
  })

  it('should not start any handlers if none are specified', async () => {
    runWithArgs(['node', 'index.js', 'handlers'])

    expect(mockStartingProcess).not.toHaveBeenCalled()
    expect(mockServer.initializeHandlers).not.toHaveBeenCalled()
  })
})
