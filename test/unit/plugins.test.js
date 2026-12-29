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

const Path = require('path')
const Sinon = require('sinon')
const OpenapiBackend = require('@mojaloop/central-services-shared').Util.OpenapiBackend

const { registerPlugins } = require('../../src/plugins')
const Config = require('../../src/lib/config')
const Handlers = require('../../src/api')

let sandbox

describe('Plugin Tests', () => {
  beforeEach(() => {
    sandbox = Sinon.createSandbox()
  })

  afterEach(() => {
    sandbox.restore()
  })

  it('should change the title based on the API_PORT', async () => {
    // Arrange
    const server = {
      register: sandbox.spy(),
      ext: sandbox.spy(),
      info: {
        port: '8000'
      }
    }
    const api = await OpenapiBackend.initialise(Path.resolve(__dirname, '../../src/interface/api-swagger.yaml'), Handlers.ApiHandlers)

    sandbox.mock(Config)
    Config.API_PORT = '8000'

    // Act
    await registerPlugins(server, api)

    // Assert
    expect(server.register.callCount).toBe(11)
    const firstCallArgs = server.register.getCall(1).args
    expect(firstCallArgs[0].options.pathToSwaggerFile).toBe(Path.resolve(__dirname, '../../src/interface/api-swagger.yaml'))
  })

  it('should serve the admin API definition on the admin server', async () => {
    // Arrange
    const server = {
      register: sandbox.spy(),
      ext: sandbox.spy(),
      info: {
        port: '8001'
      }
    }
    const adminDefinition = Path.resolve(__dirname, '../../src/interface/admin-swagger.yaml')
    const api = await OpenapiBackend.initialise(adminDefinition, Handlers.AdminHandlers)

    // Act
    await registerPlugins(server, api, true)

    // Assert
    const docsPluginArgs = server.register.getCall(1).args
    expect(docsPluginArgs[0].options.pathToSwaggerFile).toBe(adminDefinition)
  })

  it('should not register Blipp if DISPLAY_ROUTES is false', async () => {
    // Arrange
    const server = {
      register: sandbox.spy(),
      ext: sandbox.spy(),
      info: {
        port: '8000'
      }
    }
    const api = await OpenapiBackend.initialise(Path.resolve(__dirname, '../../src/interface/api-swagger.yaml'), Handlers.ApiHandlers)
    sandbox.mock(Config)
    Config.DISPLAY_ROUTES = false

    // Act
    await registerPlugins(server, api)

    // Assert
    expect(server.register.callCount).toBe(10)
  })
})
