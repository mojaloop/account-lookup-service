# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [17.16.13](https://github.com/mojaloop/account-lookup-service/compare/v17.16.12...v17.16.13) (2026-12-18)


### Bug Fixes

* **participants:** delete a SubId mapping through the oracle's SubId route ([#672](https://github.com/mojaloop/account-lookup-service/issues/672)) ([336f81c](https://github.com/mojaloop/account-lookup-service/commit/336f81c18ebe509c55130124c4cb9b895e3cf23c))


### Chore

* **sbom:** update sbom [skip ci] ([4c40da5](https://github.com/mojaloop/account-lookup-service/commit/4c40da52b5bcfd524793ba3d2a5acadadcc7fbec))

### [17.16.12](https://github.com/mojaloop/account-lookup-service/compare/v17.16.11...v17.16.12) (2026-12-17)


### Bug Fixes

* **parties:** clean up only oracle mappings that point to the unreachable FSP ([#670](https://github.com/mojaloop/account-lookup-service/issues/670)) ([f222a3e](https://github.com/mojaloop/account-lookup-service/commit/f222a3e2c04a436ee2c00dd86b05030c518c94a0))


### Chore

* **sbom:** update sbom [skip ci] ([013a7e8](https://github.com/mojaloop/account-lookup-service/commit/013a7e8eac318fea248ede99c006d0a341518f3b))

### [17.16.11](https://github.com/mojaloop/account-lookup-service/compare/v17.16.10...v17.16.11) (2026-12-11)


### Bug Fixes

* **participants:** require the requesting FSP to own the mapping it updates ([#669](https://github.com/mojaloop/account-lookup-service/issues/669)) ([81c3d93](https://github.com/mojaloop/account-lookup-service/commit/81c3d93632c97730c91b827d3c3bda2a5aa4a676))


### Chore

* **sbom:** update sbom [skip ci] ([8ffcfac](https://github.com/mojaloop/account-lookup-service/commit/8ffcfac7479e4a7429054184eece0b85534f31d1))

### [17.16.10](https://github.com/mojaloop/account-lookup-service/compare/v17.16.8...v17.16.10) (2026-12-03)


### Bug Fixes

* **participants:** enable delete ownership validation by default ([#634](https://github.com/mojaloop/account-lookup-service/issues/634)) ([503f06e](https://github.com/mojaloop/account-lookup-service/commit/503f06ee95d2fe5b8756211cae0ac7261cbb568e))
* **participants:** reject registration when body fspId does not match fspiop-source header ([#650](https://github.com/mojaloop/account-lookup-service/issues/650)) ([c75f285](https://github.com/mojaloop/account-lookup-service/commit/c75f285b29afc6d868039cc793c96d78bf143aa7))
* **security:** patch advisories, move runtime to Node 24.22.2, build orb 2.2.2 ([#661](https://github.com/mojaloop/account-lookup-service/issues/661)) ([4336e9f](https://github.com/mojaloop/account-lookup-service/commit/4336e9fbff093a4f82770843a25985327562772a))


### Chore

* merge the published v17.16.9 release commit so main can release again ([#671](https://github.com/mojaloop/account-lookup-service/issues/671)) ([e0d7cf0](https://github.com/mojaloop/account-lookup-service/commit/e0d7cf019fe7a964124e3027c13561e9c8d9566a))
* **sbom:** update sbom [skip ci] ([d2a4e76](https://github.com/mojaloop/account-lookup-service/commit/d2a4e7690fa9a21b805504b366f6e40c30db39e0))

### [17.16.9](https://github.com/mojaloop/account-lookup-service/compare/v17.16.8...v17.16.9) (2026-10-20)


### Bug Fixes

* **participants:** reject registration when body fspId does not match fspiop-source header ([#650](https://github.com/mojaloop/account-lookup-service/issues/650)) ([c75f285](https://github.com/mojaloop/account-lookup-service/commit/c75f285b29afc6d868039cc793c96d78bf143aa7))


### Chore

* **sbom:** update sbom [skip ci] ([d2a4e76](https://github.com/mojaloop/account-lookup-service/commit/d2a4e7690fa9a21b805504b366f6e40c30db39e0))

### [17.16.8](https://github.com/mojaloop/account-lookup-service/compare/v17.16.7...v17.16.8) (2026-10-13)


### Bug Fixes

* replace inefficient regular expression in participantEndpoint model ([#655](https://github.com/mojaloop/account-lookup-service/issues/655)) ([53ee290](https://github.com/mojaloop/account-lookup-service/commit/53ee290feb437f2a6dae81678fa04dd73e21b725)), closes [#649](https://github.com/mojaloop/account-lookup-service/issues/649) [#649](https://github.com/mojaloop/account-lookup-service/issues/649)


### Chore

* **deps:** bump handlebars to 4.7.10 and update dependencies ([#660](https://github.com/mojaloop/account-lookup-service/issues/660)) ([0ce1746](https://github.com/mojaloop/account-lookup-service/commit/0ce174635751aebc670a5a203726aadeace12062))
* **sbom:** update sbom [skip ci] ([092be2a](https://github.com/mojaloop/account-lookup-service/commit/092be2a816a1067b270c7303a8febf60ed54cffb))

### [17.16.7](https://github.com/mojaloop/account-lookup-service/compare/v17.16.6...v17.16.7) (2026-09-21)


### Chore

* ignore npm lifecycle scripts in service image build ([#648](https://github.com/mojaloop/account-lookup-service/issues/648)) ([cc66f7b](https://github.com/mojaloop/account-lookup-service/commit/cc66f7b8c5bc320adde3255f65bc095fa5554bce))
* **sbom:** update sbom [skip ci] ([fe503c8](https://github.com/mojaloop/account-lookup-service/commit/fe503c822f138bd9ce88d1cdba5a0a1dadcdf3fa))

### [17.16.6](https://github.com/mojaloop/account-lookup-service/compare/v17.16.5...v17.16.6) (2026-09-16)


### Chore

* ignore npm lifecycle scripts in mock-proxy image ([#642](https://github.com/mojaloop/account-lookup-service/issues/642)) ([afcc2fa](https://github.com/mojaloop/account-lookup-service/commit/afcc2facccf9fca1569d54e75ed7a05e1cbda416))
* **sbom:** update sbom [skip ci] ([fc48b03](https://github.com/mojaloop/account-lookup-service/commit/fc48b0312c91b9d5398f35fe28f4b8bb9f23f716))

### [17.16.5](https://github.com/mojaloop/account-lookup-service/compare/v17.16.4...v17.16.5) (2026-09-15)


### Chore

* **sbom:** update sbom [skip ci] ([b2a706a](https://github.com/mojaloop/account-lookup-service/commit/b2a706a151eae4b819039d75245cdf17cf58344c))
* update dependencies and adopt central-services-error-handling 13.2.0 ([#641](https://github.com/mojaloop/account-lookup-service/issues/641)) ([6d5d50c](https://github.com/mojaloop/account-lookup-service/commit/6d5d50c1d0f97a9215ed0a0e458193cee42c7478))

### [17.16.4](https://github.com/mojaloop/account-lookup-service/compare/v17.16.3...v17.16.4) (2026-08-21)


### Bug Fixes

* **parties:** return generic party not found in default mode ([#637](https://github.com/mojaloop/account-lookup-service/issues/637)) ([3fb3659](https://github.com/mojaloop/account-lookup-service/commit/3fb365985eedbfe8112d302c1e0e706d96b03af2))


### Chore

* **sbom:** update sbom [skip ci] ([d88bf7a](https://github.com/mojaloop/account-lookup-service/commit/d88bf7ae3fc3fac0bff37d5f626161dacd6a6c7d))

### [17.16.3](https://github.com/mojaloop/account-lookup-service/compare/v17.16.2...v17.16.3) (2026-08-14)


### Chore

* **sbom:** update sbom [skip ci] ([241eec1](https://github.com/mojaloop/account-lookup-service/commit/241eec1ef6253354d11df7c5db7c723e3ec086bf))
* update dependencies and fix vulnerabilities ([#640](https://github.com/mojaloop/account-lookup-service/issues/640)) ([7afa58f](https://github.com/mojaloop/account-lookup-service/commit/7afa58f61c7cb5c6ab20a80b7c51c608f6b16804))

### [17.16.2](https://github.com/mojaloop/account-lookup-service/compare/v17.16.1...v17.16.2) (2026-07-02)


### Chore

* **dependencies:** bump package versions for maintenance ([#626](https://github.com/mojaloop/account-lookup-service/issues/626)) ([7d76942](https://github.com/mojaloop/account-lookup-service/commit/7d769422a040113fae32e156666a9d0cf3de93b3))
* **sbom:** update sbom [skip ci] ([5da8a0b](https://github.com/mojaloop/account-lookup-service/commit/5da8a0b7daf54312527e5d0f35a12b6b842acf1d))

### [17.16.1](https://github.com/mojaloop/account-lookup-service/compare/v17.16.0...v17.16.1) (2026-06-22)


### Bug Fixes

* remove docker image license scan ([#625](https://github.com/mojaloop/account-lookup-service/issues/625)) ([3176a3f](https://github.com/mojaloop/account-lookup-service/commit/3176a3ff75eca70bd4da37a41021e720f59b7832))


### Chore

* **sbom:** update sbom [skip ci] ([a93f2b5](https://github.com/mojaloop/account-lookup-service/commit/a93f2b52d32a5f7056b563786cb0466908b65059))

## [17.16.0](https://github.com/mojaloop/account-lookup-service/compare/v17.15.3...v17.16.0) (2026-06-19)


### Features

* async audit and perf tweaks ([#4485](https://github.com/mojaloop/account-lookup-service/issues/4485)) ([#623](https://github.com/mojaloop/account-lookup-service/issues/623)) ([90e43d9](https://github.com/mojaloop/account-lookup-service/commit/90e43d9cf42be0b8d61b9df80c0e57d64d483709))
* validate inbound JWS + update deps and ([#620](https://github.com/mojaloop/account-lookup-service/issues/620)) ([e5138c3](https://github.com/mojaloop/account-lookup-service/commit/e5138c36dee30c48739e0827716a7fa87d96915e))


### Bug Fixes

* reject GET /parties/{Type}/{ID} with invalid fspiop-source header ([#4109](https://github.com/mojaloop/account-lookup-service/issues/4109)) ([#621](https://github.com/mojaloop/account-lookup-service/issues/621)) ([b62da71](https://github.com/mojaloop/account-lookup-service/commit/b62da71e8a87febb3c0b9a6840a0edaceb5d4423))
* route [#4144](https://github.com/mojaloop/account-lookup-service/issues/4144) path-parameter validation errors to async error callback ([#622](https://github.com/mojaloop/account-lookup-service/issues/622)) ([e8e9c37](https://github.com/mojaloop/account-lookup-service/commit/e8e9c373dc6b1b0267826630b59db601d66157b3)), closes [#619](https://github.com/mojaloop/account-lookup-service/issues/619)
* upgrade lodash to fix release bug ([#624](https://github.com/mojaloop/account-lookup-service/issues/624)) ([fc30d46](https://github.com/mojaloop/account-lookup-service/commit/fc30d468b70f42688e6a121df0e1088768097911))
* validate ID path parameter to reject URL template placeholders ([#4144](https://github.com/mojaloop/account-lookup-service/issues/4144)) ([#619](https://github.com/mojaloop/account-lookup-service/issues/619)) ([cce0cb0](https://github.com/mojaloop/account-lookup-service/commit/cce0cb0ff70edb7f01f337862ce02d7b5735f91c))
* validate source FSP before accepting POST /participants/{Type}/{ID} ([#618](https://github.com/mojaloop/account-lookup-service/issues/618)) ([1f1b7fd](https://github.com/mojaloop/account-lookup-service/commit/1f1b7fdecd030bda359038f4a69fc9f8546e0772)), closes [mojaloop/project#4145](https://github.com/mojaloop/project/issues/4145)


### Chore

* **sbom:** update sbom [skip ci] ([776743c](https://github.com/mojaloop/account-lookup-service/commit/776743ce4024eed9f005f7a51a907199a86814a8))

### [17.15.3](https://github.com/mojaloop/account-lookup-service/compare/v17.15.2...v17.15.3) (2026-03-25)


### Chore

* add private:true to prevent npm publish ([#4384](https://github.com/mojaloop/account-lookup-service/issues/4384)) ([#617](https://github.com/mojaloop/account-lookup-service/issues/617)) ([5d6f716](https://github.com/mojaloop/account-lookup-service/commit/5d6f716e714d4d65393b6f225e932b5e441821b2))
* maintenance updates ([#615](https://github.com/mojaloop/account-lookup-service/issues/615)) ([44069d5](https://github.com/mojaloop/account-lookup-service/commit/44069d53852bf721a87097a873867eec92d6ad6d))
* **sbom:** update sbom [skip ci] ([2401a25](https://github.com/mojaloop/account-lookup-service/commit/2401a250458c0ae49580bbf5515c17c589b5cf1d))

### [17.15.2](https://github.com/mojaloop/account-lookup-service/compare/v17.15.1...v17.15.2) (2026-02-05)


### Chore

* dep update ([#607](https://github.com/mojaloop/account-lookup-service/issues/607)) ([72f902a](https://github.com/mojaloop/account-lookup-service/commit/72f902a6bbccd854d17167ee07eceb7c5362644f))
* **sbom:** update sbom [skip ci] ([dfc7a01](https://github.com/mojaloop/account-lookup-service/commit/dfc7a0167010f33e8179e93223a16484f45560a9))

### [17.15.1](https://github.com/mojaloop/account-lookup-service/compare/v17.15.0...v17.15.1) (2026-02-03)


### Chore

* bump dep ([#606](https://github.com/mojaloop/account-lookup-service/issues/606)) ([6ad09e1](https://github.com/mojaloop/account-lookup-service/commit/6ad09e152757b9c86445114fc091946c22f0e54d))
* **sbom:** update sbom [skip ci] ([616b7e3](https://github.com/mojaloop/account-lookup-service/commit/616b7e325b3ae8286520c70bbb2252e00171a365))

## [17.15.0](https://github.com/mojaloop/account-lookup-service/compare/v17.14.11...v17.15.0) (2026-01-29)


### Features

* **csi-2030:** updated deps ([#604](https://github.com/mojaloop/account-lookup-service/issues/604)) ([21783d4](https://github.com/mojaloop/account-lookup-service/commit/21783d4319423700f7fad65386a602c27c633bb2))


### Chore

* **sbom:** update sbom [skip ci] ([373118a](https://github.com/mojaloop/account-lookup-service/commit/373118ab9204b4c02eb10c27336eef3088904cd7))

### [17.14.11](https://github.com/mojaloop/account-lookup-service/compare/v17.14.10...v17.14.11) (2026-01-16)


### Chore

* **ci:** update CircleCI orb to 1.1.10 ([#602](https://github.com/mojaloop/account-lookup-service/issues/602)) ([effd5dd](https://github.com/mojaloop/account-lookup-service/commit/effd5dd5fac900853b60cf6ba3dffbaf8725c7d4))
* **sbom:** update sbom [skip ci] ([59be761](https://github.com/mojaloop/account-lookup-service/commit/59be7619c8f3b3d77599819f0aaff560771adc1f))

### [17.14.10](https://github.com/mojaloop/account-lookup-service/compare/v17.14.9...v17.14.10) (2026-01-13)


### Bug Fixes

* **csi-2027:** updated deps ([#599](https://github.com/mojaloop/account-lookup-service/issues/599)) ([3e7009d](https://github.com/mojaloop/account-lookup-service/commit/3e7009dd39b849b39a7131e7d8f54e23d4c1f12f))


### Chore

* **sbom:** update sbom [skip ci] ([26734c8](https://github.com/mojaloop/account-lookup-service/commit/26734c8490ea804b588a11802ddd3d3477a8ad7b))

### [17.14.9](https://github.com/mojaloop/account-lookup-service/compare/v17.14.8...v17.14.9) (2026-01-07)


### Chore

* **sbom:** update sbom [skip ci] ([724908a](https://github.com/mojaloop/account-lookup-service/commit/724908a3cc04166c5d4657a92182bb9dae7bdfe7))
* update deps ([#598](https://github.com/mojaloop/account-lookup-service/issues/598)) ([ef295dc](https://github.com/mojaloop/account-lookup-service/commit/ef295dc182f67cfd4ef5a139041887ef4c255112))

### [17.14.8](https://github.com/mojaloop/account-lookup-service/compare/v17.14.7...v17.14.8) (2026-01-04)


### Bug Fixes

* handle subtype mapping ([#594](https://github.com/mojaloop/account-lookup-service/issues/594)) ([ae06c95](https://github.com/mojaloop/account-lookup-service/commit/ae06c9519bf92df1a3535852b024f0673333976e))


### Chore

* **sbom:** update sbom [skip ci] ([19a811a](https://github.com/mojaloop/account-lookup-service/commit/19a811a0e340e7ec553b4b66c1889ef94a76b7c3))

### [17.14.7](https://github.com/mojaloop/account-lookup-service/compare/v17.14.6...v17.14.7) (2025-12-30)


### Chore

* **ci:** update CircleCI orb to 1.1.9 ([#593](https://github.com/mojaloop/account-lookup-service/issues/593)) ([bbf80ba](https://github.com/mojaloop/account-lookup-service/commit/bbf80ba1a3fa24bdd7f516a23a17df103e034acf))
* **sbom:** update sbom [skip ci] ([c28ba4c](https://github.com/mojaloop/account-lookup-service/commit/c28ba4cca6ccc0749799ca6096c5cdacf92b2c4f))

### [17.14.6](https://github.com/mojaloop/account-lookup-service/compare/v17.14.5...v17.14.6) (2025-12-18)


### Chore

* **ci:** update CircleCI orb to 1.1.9 ([#592](https://github.com/mojaloop/account-lookup-service/issues/592)) ([8f3db7e](https://github.com/mojaloop/account-lookup-service/commit/8f3db7e25aae39b70a957b3a9b15060c6ae666a7))
* **sbom:** update sbom [skip ci] ([2ce60c7](https://github.com/mojaloop/account-lookup-service/commit/2ce60c72bc52f2b3dfad6ad9f0512e50d458c2f2))

### [17.14.5](https://github.com/mojaloop/account-lookup-service/compare/v17.14.4...v17.14.5) (2025-12-17)


### Bug Fixes

* use catbox policy.get for proper concurrency handling ([#589](https://github.com/mojaloop/account-lookup-service/issues/589)) ([c4dd65e](https://github.com/mojaloop/account-lookup-service/commit/c4dd65e4ef9c1cdf764a7f3f6dce4bfed6bcd199))


### Chore

* **sbom:** update sbom [skip ci] ([677daee](https://github.com/mojaloop/account-lookup-service/commit/677daeed2b40fdbced6bbe3654418000379f4969))

### [17.14.4](https://github.com/mojaloop/account-lookup-service/compare/v17.14.3...v17.14.4) (2025-10-31)


### Chore

* **sbom:** update sbom [skip ci] ([9a6974c](https://github.com/mojaloop/account-lookup-service/commit/9a6974c5339422b3c5147f855d97e719c857db34))
* update dependencies ([#583](https://github.com/mojaloop/account-lookup-service/issues/583)) ([d15ce94](https://github.com/mojaloop/account-lookup-service/commit/d15ce94ad6593f8604df942900c462aa6a73697f))

### [17.14.3](https://github.com/mojaloop/account-lookup-service/compare/v17.14.2...v17.14.3) (2025-10-10)


### Bug Fixes

* **csi-1259:** returned only isActive proxies ([#581](https://github.com/mojaloop/account-lookup-service/issues/581)) ([0361a18](https://github.com/mojaloop/account-lookup-service/commit/0361a18e681ec1b8f0a4617b7702ed88492a6bd1))


### Chore

* **sbom:** update sbom [skip ci] ([789c2ad](https://github.com/mojaloop/account-lookup-service/commit/789c2ad37bab5280b1a2afea402ab4426ceebd7b))

### [17.14.2](https://github.com/mojaloop/account-lookup-service/compare/v17.14.1...v17.14.2) (2025-10-06)


### Chore

* bump deps ([#580](https://github.com/mojaloop/account-lookup-service/issues/580)) ([b508e51](https://github.com/mojaloop/account-lookup-service/commit/b508e5132658b3a5d0d30e3c1aabe66a37fd9130))
* **sbom:** update sbom [skip ci] ([6d5c10c](https://github.com/mojaloop/account-lookup-service/commit/6d5c10c655b2cd6b3051e4a31d259a670263128b))

### [17.14.1](https://github.com/mojaloop/account-lookup-service/compare/v17.14.0...v17.14.1) (2025-10-03)


### Chore

* **sbom:** update sbom [skip ci] ([debc4d4](https://github.com/mojaloop/account-lookup-service/commit/debc4d405b294d840bff29141f14402cfe7406c2))
* test timeout handler changes ([#579](https://github.com/mojaloop/account-lookup-service/issues/579)) ([a5f4a88](https://github.com/mojaloop/account-lookup-service/commit/a5f4a882f53590f19118a31bb819c8b5fce90c5d))

## [17.14.0](https://github.com/mojaloop/account-lookup-service/compare/v17.13.0...v17.14.0) (2025-09-24)


### Features

* **csi-1817:** improve inter-scheme discovery flow ([#578](https://github.com/mojaloop/account-lookup-service/issues/578)) ([2677440](https://github.com/mojaloop/account-lookup-service/commit/2677440028c6654fd030d88183313a41463dd5f7))


### Chore

* **sbom:** update sbom [skip ci] ([afd493f](https://github.com/mojaloop/account-lookup-service/commit/afd493f8c8d9d64ca87321ed3f3876008a13263c))

## [17.13.0](https://github.com/mojaloop/account-lookup-service/compare/v17.12.10...v17.13.0) (2025-09-16)


### Features

* **oss-4203:** added validation of local destination for external source ([#574](https://github.com/mojaloop/account-lookup-service/issues/574)) ([8ca46d6](https://github.com/mojaloop/account-lookup-service/commit/8ca46d6bbacbf30bb4b6dcc739df970e1b46d268))


### Chore

* **sbom:** update sbom [skip ci] ([f68b088](https://github.com/mojaloop/account-lookup-service/commit/f68b088b9fa01b96682761bfb946048ea24de54f))

### [17.12.10](https://github.com/mojaloop/account-lookup-service/compare/v17.12.9...v17.12.10) (2025-09-10)


### Chore

* bump metrics for app critical metrics ([#573](https://github.com/mojaloop/account-lookup-service/issues/573)) ([8c4f48f](https://github.com/mojaloop/account-lookup-service/commit/8c4f48f864f5ca3069c4400b0fe3996dcd2be9e0))
* **sbom:** update sbom [skip ci] ([207c1d8](https://github.com/mojaloop/account-lookup-service/commit/207c1d867d6b18a9153eb98e46dd16ee89005131))

### [17.12.9](https://github.com/mojaloop/account-lookup-service/compare/v17.12.8...v17.12.9) (2025-09-08)


### Chore

* bump metrics for app critical metrics ([#572](https://github.com/mojaloop/account-lookup-service/issues/572)) ([45b6d0f](https://github.com/mojaloop/account-lookup-service/commit/45b6d0f6e0ae8593a3fb2eb046f18e62c511282d))
* **sbom:** update sbom [skip ci] ([d975f1c](https://github.com/mojaloop/account-lookup-service/commit/d975f1c561cda4183e573d2e93bd6f745401775c))

### [17.12.8](https://github.com/mojaloop/account-lookup-service/compare/v17.12.7...v17.12.8) (2025-09-05)


### Bug Fixes

* **csi-1695:** updated stream lib and event-sdk ([#571](https://github.com/mojaloop/account-lookup-service/issues/571)) ([1ba4a6d](https://github.com/mojaloop/account-lookup-service/commit/1ba4a6d9d72f107774659cbb4be8c6b1848671ec))


### Chore

* **sbom:** update sbom [skip ci] ([5e1f94d](https://github.com/mojaloop/account-lookup-service/commit/5e1f94dc48d9cd7b114569c177d13fab4f2e16b8))

### [17.12.7](https://github.com/mojaloop/account-lookup-service/compare/v17.12.6...v17.12.7) (2025-09-03)


### Bug Fixes

* **csi-1694:** fixed PUT /participants/{ID} logic ([#570](https://github.com/mojaloop/account-lookup-service/issues/570)) ([4955c30](https://github.com/mojaloop/account-lookup-service/commit/4955c307a677082b7a394728bfb44a15a63cf29b))


### Chore

* **sbom:** update sbom [skip ci] ([e4838bf](https://github.com/mojaloop/account-lookup-service/commit/e4838bf63d3a3cd3b42cdaf434d993e1c55ef770))

### [17.12.6](https://github.com/mojaloop/account-lookup-service/compare/v17.12.5...v17.12.6) (2025-09-02)


### Bug Fixes

* use the fixed cs-shared ([#569](https://github.com/mojaloop/account-lookup-service/issues/569)) ([3d91009](https://github.com/mojaloop/account-lookup-service/commit/3d910094b186dd8962948458c043bc9806c56239))


### Chore

* **sbom:** update sbom [skip ci] ([b250752](https://github.com/mojaloop/account-lookup-service/commit/b250752d54d957be66697b49414273846192e49a))

### [17.12.5](https://github.com/mojaloop/account-lookup-service/compare/v17.12.4...v17.12.5) (2025-09-01)


### Bug Fixes

* **csi-1715:** updated delete party logic; added unit-test to check handleError failure ([#568](https://github.com/mojaloop/account-lookup-service/issues/568)) ([30f8b0f](https://github.com/mojaloop/account-lookup-service/commit/30f8b0f90c55787d1a1f6efdae5423ea51ec9844))


### Chore

* **sbom:** update sbom [skip ci] ([4002084](https://github.com/mojaloop/account-lookup-service/commit/400208429b94d3a2820960e26564d60c958be8ce))

### [17.12.4](https://github.com/mojaloop/account-lookup-service/compare/v17.12.3...v17.12.4) (2025-08-29)


### Bug Fixes

* **csi-1715:** fixed handleError to set destination of errorCallback properly ([#567](https://github.com/mojaloop/account-lookup-service/issues/567)) ([0d5f115](https://github.com/mojaloop/account-lookup-service/commit/0d5f115ef5922b34421f6326abf628bc91900c26))


### Chore

* **sbom:** update sbom [skip ci] ([982af3f](https://github.com/mojaloop/account-lookup-service/commit/982af3fbcfe3d81afeb5d7690ab53d3cc3a9282a))

### [17.12.3](https://github.com/mojaloop/account-lookup-service/compare/v17.12.2...v17.12.3) (2025-08-26)


### Bug Fixes

* add validation for missing ID or SubId ([#565](https://github.com/mojaloop/account-lookup-service/issues/565)) ([8db0d1c](https://github.com/mojaloop/account-lookup-service/commit/8db0d1c1af7e858680280542f25201a655ae218e))


### Chore

* **sbom:** update sbom [skip ci] ([f63ce0f](https://github.com/mojaloop/account-lookup-service/commit/f63ce0fc2169ed55594863f809c79183dbfd8550))

### [17.12.2](https://github.com/mojaloop/account-lookup-service/compare/v17.12.1...v17.12.2) (2025-08-01)


### Bug Fixes

* form-data vulnerability ([#564](https://github.com/mojaloop/account-lookup-service/issues/564)) ([6d93096](https://github.com/mojaloop/account-lookup-service/commit/6d93096e75f3b3f4ff7036d81b81989fca74869f))


### Chore

* **sbom:** update sbom [skip ci] ([f4780d2](https://github.com/mojaloop/account-lookup-service/commit/f4780d21f36b30b7c84efcb1a665e43eebc4acb0))

### [17.12.1](https://github.com/mojaloop/account-lookup-service/compare/v17.12.0...v17.12.1) (2025-07-30)


### Chore

* **deps:** bump form-data from 4.0.1 to 4.0.4 in /docker/mock-proxy ([#561](https://github.com/mojaloop/account-lookup-service/issues/561)) ([033b1e4](https://github.com/mojaloop/account-lookup-service/commit/033b1e417925e2e9ca4f0573c14811f5dd2a8570))
* fix vuls and update deps ([#563](https://github.com/mojaloop/account-lookup-service/issues/563)) ([aa10309](https://github.com/mojaloop/account-lookup-service/commit/aa103094a9c3cf474cdc4d1654f9b279b7f06a04))
* **sbom:** update sbom [skip ci] ([22b269e](https://github.com/mojaloop/account-lookup-service/commit/22b269ee7747ea812ba5091cc126980ad686a986))

## [17.12.0](https://github.com/mojaloop/account-lookup-service/compare/v17.11.2...v17.12.0) (2025-07-17)


### Features

* enable mysql2 ([#558](https://github.com/mojaloop/account-lookup-service/issues/558)) ([e2ebd5e](https://github.com/mojaloop/account-lookup-service/commit/e2ebd5e65696fa7921677ac957e0827805fef96c))


### Chore

* **sbom:** update sbom [skip ci] ([82fcacc](https://github.com/mojaloop/account-lookup-service/commit/82fcacc2f4ef27bcbc508a48811b7826c422db76))

### [17.11.2](https://github.com/mojaloop/account-lookup-service/compare/v17.11.0...v17.11.2) (2025-07-17)


### Chore

* add initial sbom ([#559](https://github.com/mojaloop/account-lookup-service/issues/559)) ([24b4d62](https://github.com/mojaloop/account-lookup-service/commit/24b4d621f22afd3e8b38b7e26dfa8fdbd976af9b))
* update dependencies ([#557](https://github.com/mojaloop/account-lookup-service/issues/557)) ([cf65f5e](https://github.com/mojaloop/account-lookup-service/commit/cf65f5e0559af5ed4946cc7e7f8235569aed8bc0))

### [17.11.1](https://github.com/mojaloop/account-lookup-service/compare/v17.11.0...v17.11.1) (2025-07-11)


### Chore

* **snapshot:** 17.11.1-snapshot.0 ([399c0d9](https://github.com/mojaloop/account-lookup-service/commit/399c0d91a34df68e3269c93faecfe3eabb897d8b))
* update deps ([e024c9f](https://github.com/mojaloop/account-lookup-service/commit/e024c9f3fa0b15c4e7ab3c1ae9c7f4fd27cc98e1))

## [17.11.0](https://github.com/mojaloop/account-lookup-service/compare/v17.10.3...v17.11.0) (2025-07-07)


### Features

* **csi-1604:** used ha timeout design with redlock impl ([#556](https://github.com/mojaloop/account-lookup-service/issues/556)) ([17a2477](https://github.com/mojaloop/account-lookup-service/commit/17a24779fb39b09ee535cd908f4f30ab45e57a8e))

### [17.10.3](https://github.com/mojaloop/account-lookup-service/compare/v17.10.2...v17.10.3) (2025-06-24)


### Bug Fixes

* ensure timeout callbacks have content-type headers ([#555](https://github.com/mojaloop/account-lookup-service/issues/555)) ([3850241](https://github.com/mojaloop/account-lookup-service/commit/38502419d1900e5ccef869ddde07274974efb62d))

### [17.10.2](https://github.com/mojaloop/account-lookup-service/compare/v17.10.1...v17.10.2) (2025-06-23)


### Bug Fixes

* fix broken int test reporting ([#554](https://github.com/mojaloop/account-lookup-service/issues/554)) ([d69cb64](https://github.com/mojaloop/account-lookup-service/commit/d69cb641bec52d0e122361cfb2b36b0b066f6f86))

### [17.10.1](https://github.com/mojaloop/account-lookup-service/compare/v17.10.0...v17.10.1) (2025-05-30)


### Chore

* upgrade to npm version v22.15.0 ([#550](https://github.com/mojaloop/account-lookup-service/issues/550)) ([00ae011](https://github.com/mojaloop/account-lookup-service/commit/00ae011b8ea4e920c7bfd95346b4a1ebc063034a))

## [17.10.0](https://github.com/mojaloop/account-lookup-service/compare/v17.9.1...v17.10.0) (2025-04-15)


### Features

* **csi-1348:** use updated AxiosHttpRequester ([#549](https://github.com/mojaloop/account-lookup-service/issues/549)) ([93fbda4](https://github.com/mojaloop/account-lookup-service/commit/93fbda46dd2dacaf7254a3ef8bdef24341cc4989))

### [17.9.1](https://github.com/mojaloop/account-lookup-service/compare/v17.9.0...v17.9.1) (2025-04-09)


### Bug Fixes

* avoid exception when no proxy cache exists ([#548](https://github.com/mojaloop/account-lookup-service/issues/548)) ([37dd8fa](https://github.com/mojaloop/account-lookup-service/commit/37dd8fa8932694022d1cd9c4ad8e2ddf180133e5))

## [17.9.0](https://github.com/mojaloop/account-lookup-service/compare/v17.8.1...v17.9.0) (2025-04-08)


### Features

* **csi-1350:** refactored oracleRequest ([#546](https://github.com/mojaloop/account-lookup-service/issues/546)) ([3f76ef7](https://github.com/mojaloop/account-lookup-service/commit/3f76ef7f712590e82bcb5bf7e49a643b2aae63f3))

### [17.8.1](https://github.com/mojaloop/account-lookup-service/compare/v17.8.0...v17.8.1) (2025-04-07)


### Bug Fixes

* **csi-1386:** delete participant audit ([#547](https://github.com/mojaloop/account-lookup-service/issues/547)) ([5ecf562](https://github.com/mojaloop/account-lookup-service/commit/5ecf562db8f48cf688f1ee19e901d46671d16ce9))

## [17.8.0](https://github.com/mojaloop/account-lookup-service/compare/v17.7.1...v17.8.0) (2025-04-03)


### Features

* **csi-1266:** reset party mappings in inter-scheme scenario ([#541](https://github.com/mojaloop/account-lookup-service/issues/541)) ([279fac6](https://github.com/mojaloop/account-lookup-service/commit/279fac6bff5e9a30c0583e1bcfb724787590516c))

### [17.7.1](https://github.com/mojaloop/account-lookup-service/compare/v17.7.0...v17.7.1) (2025-03-27)


### Chore

* **csi-1248:** update transform-lib, others ([#543](https://github.com/mojaloop/account-lookup-service/issues/543)) ([7a0a5c4](https://github.com/mojaloop/account-lookup-service/commit/7a0a5c402e8f8f28661540ea5982b1ac9a97a8dd))

## [17.7.0](https://github.com/mojaloop/account-lookup-service/compare/v17.6.0...v17.7.0) (2025-03-26)


### Features

* update dependencies to latest versions ([#542](https://github.com/mojaloop/account-lookup-service/issues/542)) ([8867742](https://github.com/mojaloop/account-lookup-service/commit/8867742e5e599f9a0de05eae095e2bd12e37d149))

## [17.6.0](https://github.com/mojaloop/account-lookup-service/compare/v17.5.0...v17.6.0) (2025-03-19)


### Features

* **csi-1244:** add DELETE participants validation ([#539](https://github.com/mojaloop/account-lookup-service/issues/539)) ([773baa1](https://github.com/mojaloop/account-lookup-service/commit/773baa154acd38051c61b10201d6fca6a33e614e))

## [17.5.0](https://github.com/mojaloop/account-lookup-service/compare/v17.4.1...v17.5.0) (2025-03-18)


### Features

* rethrow with context ([#540](https://github.com/mojaloop/account-lookup-service/issues/540)) ([c1037e9](https://github.com/mojaloop/account-lookup-service/commit/c1037e9ee3d78224074ca2c7ecc24c68a81c7e9e))

### [17.4.1](https://github.com/mojaloop/account-lookup-service/compare/v17.3.2...v17.4.1) (2025-03-14)


### Chore

* **csi-1300:** refactor get/put parties code to add new functionality easier ([#535](https://github.com/mojaloop/account-lookup-service/issues/535)) ([80a17df](https://github.com/mojaloop/account-lookup-service/commit/80a17df55419368e36a2c8acc3c4a5d1059c30f0))
* remove proxy map onboarding ([#538](https://github.com/mojaloop/account-lookup-service/issues/538)) ([560b42d](https://github.com/mojaloop/account-lookup-service/commit/560b42d37a266f635609d18e04aa7ea99688cebd))

### [17.3.2](https://github.com/mojaloop/account-lookup-service/compare/v17.3.1...v17.3.2) (2025-03-13)


### Chore

* bump up ([#536](https://github.com/mojaloop/account-lookup-service/issues/536)) ([dc04445](https://github.com/mojaloop/account-lookup-service/commit/dc044459e512906bcc582fbcbe30b592c0de78cb))

### [17.3.1](https://github.com/mojaloop/account-lookup-service/compare/v17.3.0...v17.3.1) (2025-03-07)


### Chore

* update-event-sdk ([#530](https://github.com/mojaloop/account-lookup-service/issues/530)) ([1deb7ed](https://github.com/mojaloop/account-lookup-service/commit/1deb7ed63d7b26ca3244f085c88ffe8f65724c28))

## [17.3.0](https://github.com/mojaloop/account-lookup-service/compare/v17.2.1...v17.3.0) (2025-03-06)


### Features

* **csi-1252:** updated central-services-shared to log error details ([#528](https://github.com/mojaloop/account-lookup-service/issues/528)) ([24df31d](https://github.com/mojaloop/account-lookup-service/commit/24df31d89889bb84973f77f0348d583d71199653))

### [17.2.1](https://github.com/mojaloop/account-lookup-service/compare/v17.2.0...v17.2.1) (2025-03-05)


### Bug Fixes

* **csi-1247:** added logs and process.on('uncaughtException') ([#527](https://github.com/mojaloop/account-lookup-service/issues/527)) ([c4b5e7d](https://github.com/mojaloop/account-lookup-service/commit/c4b5e7d834a76f78114863555f115a872eb2da0f))

## [17.2.0](https://github.com/mojaloop/account-lookup-service/compare/v17.1.0...v17.2.0) (2025-02-26)


### Features

* update count metrics, fix int, update oracle code null currency ([#526](https://github.com/mojaloop/account-lookup-service/issues/526)) ([62167a5](https://github.com/mojaloop/account-lookup-service/commit/62167a5357b800af93bc0c4d950c0efbc6850a82))

## [17.1.0](https://github.com/mojaloop/account-lookup-service/compare/v17.0.3...v17.1.0) (2025-02-20)


### Features

* refactor audits ([#524](https://github.com/mojaloop/account-lookup-service/issues/524)) ([b02d396](https://github.com/mojaloop/account-lookup-service/commit/b02d396dd914c00bb3f0db7f046c5978a0d522b4))


### Bug Fixes

* add consent oracle and update license ([#525](https://github.com/mojaloop/account-lookup-service/issues/525)) ([18128dc](https://github.com/mojaloop/account-lookup-service/commit/18128dc8586fcb384b5505ab6ab7383c53a95488))


### Chore

* update build orb to version 1.0.50 and add context to workflow ([#523](https://github.com/mojaloop/account-lookup-service/issues/523)) ([868c9b3](https://github.com/mojaloop/account-lookup-service/commit/868c9b32a3ca222a7cb46b1ed4fdd8bff839cd89))

### [17.0.3](https://github.com/mojaloop/account-lookup-service/compare/v17.0.2...v17.0.3) (2025-01-28)


### Chore

* fix vulnerabilities and update deps ([#522](https://github.com/mojaloop/account-lookup-service/issues/522)) ([dd65c94](https://github.com/mojaloop/account-lookup-service/commit/dd65c94999319bfeca460838a889b2866654df3c))

### [17.0.2](https://github.com/mojaloop/account-lookup-service/compare/v17.0.1...v17.0.2) (2025-01-27)


### Chore

* maintenance updates ([#520](https://github.com/mojaloop/account-lookup-service/issues/520)) ([2e91f4a](https://github.com/mojaloop/account-lookup-service/commit/2e91f4a21239158c9f4a4bb72f0eb09206f4e292))

### [17.0.1](https://github.com/mojaloop/account-lookup-service/compare/v17.0.0...v17.0.1) (2025-01-20)


### Chore

* address follow up iso comments ([#519](https://github.com/mojaloop/account-lookup-service/issues/519)) ([f1fe64f](https://github.com/mojaloop/account-lookup-service/commit/f1fe64f9764b9febbb449249a8daa59e22310d37))

## [17.0.0](https://github.com/mojaloop/account-lookup-service/compare/v16.0.2...v17.0.0) (2025-01-19)


### ⚠ BREAKING CHANGES

* add iso20022 compatibility (#518)

### Features

* add iso20022 compatibility ([#518](https://github.com/mojaloop/account-lookup-service/issues/518)) ([1eaaff1](https://github.com/mojaloop/account-lookup-service/commit/1eaaff13048af5bc34cd55fcd85b2152e6413963)), closes [#482](https://github.com/mojaloop/account-lookup-service/issues/482) [#483](https://github.com/mojaloop/account-lookup-service/issues/483)

### [16.0.2](https://github.com/mojaloop/account-lookup-service/compare/v16.0.1...v16.0.2) (2025-01-07)


### Chore

* dependency updates pi26 ([#516](https://github.com/mojaloop/account-lookup-service/issues/516)) ([08ef522](https://github.com/mojaloop/account-lookup-service/commit/08ef5226aacf5e7c0967f6912be9eec8480eecd8))

### [16.0.1](https://github.com/mojaloop/account-lookup-service/compare/v16.0.0...v16.0.1) (2024-12-20)


### Chore

* dependency and vulnerability updates pi26 ([#513](https://github.com/mojaloop/account-lookup-service/issues/513)) ([46d245a](https://github.com/mojaloop/account-lookup-service/commit/46d245ae04e6305408845ccd32d6abc07be6a5a8))

## [16.0.0](https://github.com/mojaloop/account-lookup-service/compare/v15.3.4...v16.0.0) (2024-12-11)


### ⚠ BREAKING CHANGES

* fx and interscheme implementation (#492)

### Features

* fx and interscheme implementation ([#492](https://github.com/mojaloop/account-lookup-service/issues/492)) ([c44e5e0](https://github.com/mojaloop/account-lookup-service/commit/c44e5e019fb3092b789cfb07d37dbe087142a37d)), closes [#482](https://github.com/mojaloop/account-lookup-service/issues/482) [#483](https://github.com/mojaloop/account-lookup-service/issues/483)

### [15.3.4](https://github.com/mojaloop/account-lookup-service/compare/v15.3.3...v15.3.4) (2024-06-11)


### Chore

* updates regarding markdown it, overrides ([#481](https://github.com/mojaloop/account-lookup-service/issues/481)) ([ea645e8](https://github.com/mojaloop/account-lookup-service/commit/ea645e807d3c36df1f59c343403b496e66734399))

### [15.3.3](https://github.com/mojaloop/account-lookup-service/compare/v15.3.2...v15.3.3) (2024-06-11)


### Chore

* update cs shared ([#480](https://github.com/mojaloop/account-lookup-service/issues/480)) ([8c12569](https://github.com/mojaloop/account-lookup-service/commit/8c12569e448003b991366f18d9cc72a166d0af69))

### [15.3.2](https://github.com/mojaloop/account-lookup-service/compare/v15.3.1...v15.3.2) (2024-06-11)


### Chore

* dependency updates and minor maintenance changes ([#478](https://github.com/mojaloop/account-lookup-service/issues/478)) ([9227508](https://github.com/mojaloop/account-lookup-service/commit/92275083355e1f058914a617d2cd49cfb29eb9be))

### [15.3.1](https://github.com/mojaloop/account-lookup-service/compare/v15.3.0...v15.3.1) (2024-06-07)


### Bug Fixes

* image scan error ([#477](https://github.com/mojaloop/account-lookup-service/issues/477)) ([395c3ba](https://github.com/mojaloop/account-lookup-service/commit/395c3bae79a729422b8fc75d85656231338bcdf6))

## [15.3.0](https://github.com/mojaloop/account-lookup-service/compare/v15.2.5...v15.3.0) (2024-05-28)


### Features

* enable sending events directly to Kafka ([#476](https://github.com/mojaloop/account-lookup-service/issues/476)) ([a2ad614](https://github.com/mojaloop/account-lookup-service/commit/a2ad61451be300304f050ceb9946774385fc2e23))

### [15.2.5](https://github.com/mojaloop/account-lookup-service/compare/v15.2.4...v15.2.5) (2024-05-17)


### Bug Fixes

* stack overflow ([#475](https://github.com/mojaloop/account-lookup-service/issues/475)) ([a6a3b5d](https://github.com/mojaloop/account-lookup-service/commit/a6a3b5da22d271279985bd0d590fa68787c2f409))

### [15.2.4](https://github.com/mojaloop/account-lookup-service/compare/v15.2.3...v15.2.4) (2024-04-23)


### Bug Fixes

* excessive span logging ([#474](https://github.com/mojaloop/account-lookup-service/issues/474)) ([c51b7de](https://github.com/mojaloop/account-lookup-service/commit/c51b7de89d9b5856a4bd6f4c18f4848656725606))
* **mojaloop#/3829:** added jwsSigner defining to PUT /participants callback ([#472](https://github.com/mojaloop/account-lookup-service/issues/472)) ([92908a4](https://github.com/mojaloop/account-lookup-service/commit/92908a417e776e866ec96c0ca8016a7a86c7880a))

### [15.2.3](https://github.com/mojaloop/account-lookup-service/compare/v15.2.2...v15.2.3) (2024-03-07)


### Chore

* **mojaloop/#3759:** update central shared ([#470](https://github.com/mojaloop/account-lookup-service/issues/470)) ([3f6b233](https://github.com/mojaloop/account-lookup-service/commit/3f6b233420ebb6d78d88fdc81c27ff2c12caeeb2)), closes [mojaloop/#3759](https://github.com/mojaloop/project/issues/3759)

### [15.2.2](https://github.com/mojaloop/account-lookup-service/compare/v15.2.1...v15.2.2) (2024-03-01)


### Chore

* **mojaloop/#3759:** fix incorrect error description ([#469](https://github.com/mojaloop/account-lookup-service/issues/469)) ([3fba290](https://github.com/mojaloop/account-lookup-service/commit/3fba290328d6d0c9ab89e794cd840241a16d872e))

### [15.2.1](https://github.com/mojaloop/account-lookup-service/compare/v15.2.0...v15.2.1) (2023-12-20)


### Bug Fixes

* **mojaloop/#3682:** fix cache implementation ([#468](https://github.com/mojaloop/account-lookup-service/issues/468)) ([b2458d9](https://github.com/mojaloop/account-lookup-service/commit/b2458d9afa00e7e47ae38670286d0d0314454330))

## [15.2.0](https://github.com/mojaloop/account-lookup-service/compare/v15.1.0...v15.2.0) (2023-11-28)


### Features

* **mojaloop/#3427:** add oracle endpoint db caching and oracle request caching ([#467](https://github.com/mojaloop/account-lookup-service/issues/467)) ([42e93d0](https://github.com/mojaloop/account-lookup-service/commit/42e93d013427c69b93ad1b096bb480630528a047)), closes [mojaloop/#3427](https://github.com/mojaloop/project/issues/3427)

## [15.1.0](https://github.com/mojaloop/account-lookup-service/compare/v15.0.0...v15.1.0) (2023-11-24)


### Features

* **mojaloop/#3426:** add participant req caching, enable cache metrics, log fixes ([#465](https://github.com/mojaloop/account-lookup-service/issues/465)) ([803d671](https://github.com/mojaloop/account-lookup-service/commit/803d671f77acd97b224d0f7debed1e2edc5b10d5))

## [15.0.0](https://github.com/mojaloop/account-lookup-service/compare/v14.2.5...v15.0.0) (2023-11-07)


### Bug Fixes

* **mojaloop/#3615:** update dependencies ([#464](https://github.com/mojaloop/account-lookup-service/issues/464)) ([f6a544c](https://github.com/mojaloop/account-lookup-service/commit/f6a544ce07b6d72cdabd93208bb51e38afa28faa)), closes [mojaloop/#3615](https://github.com/mojaloop/project/issues/3615)

### [14.2.5](https://github.com/mojaloop/account-lookup-service/compare/v14.2.3...v14.2.5) (2023-09-12)


### Chore

* **mojaloop/#3435:** nodejs upgrade ([#462](https://github.com/mojaloop/account-lookup-service/issues/462)) ([cea1fae](https://github.com/mojaloop/account-lookup-service/commit/cea1fae3fc32043e381b9dbcfc8642bf5387ce67)), closes [mojaloop/#3435](https://github.com/mojaloop/project/issues/3435)

### [14.2.3](https://github.com/mojaloop/account-lookup-service/compare/v14.2.2...v14.2.3) (2023-07-27)


### Bug Fixes

* json stringify on every response ([#460](https://github.com/mojaloop/account-lookup-service/issues/460)) ([2525b6c](https://github.com/mojaloop/account-lookup-service/commit/2525b6ccbc866d05697f73cd224a5a6fdc35ef2f))

### [14.2.2](https://github.com/mojaloop/account-lookup-service/compare/v14.2.1...v14.2.2) (2023-07-12)


### Chore

* update default.json ([#459](https://github.com/mojaloop/account-lookup-service/issues/459)) ([527d5ee](https://github.com/mojaloop/account-lookup-service/commit/527d5ee118ea2fb347327491486f82b456a4cc7d))

### [14.2.1](https://github.com/mojaloop/account-lookup-service/compare/v14.2.0...v14.2.1) (2023-07-12)


### Bug Fixes

* added missing metrics initialisation ([#458](https://github.com/mojaloop/account-lookup-service/issues/458)) ([fd0d87b](https://github.com/mojaloop/account-lookup-service/commit/fd0d87ba52862b2e901ea1a52310f5f1d23a377f))

## [14.2.0](https://github.com/mojaloop/account-lookup-service/compare/v14.1.0...v14.2.0) (2023-07-11)


### Features

* **mojaloop/#3396:** added missing metrics ([#457](https://github.com/mojaloop/account-lookup-service/issues/457)) ([eb82101](https://github.com/mojaloop/account-lookup-service/commit/eb821018c05e03a9ca72ee1be14ecb88a93b1f7a)), closes [mojaloop/#3396](https://github.com/mojaloop/project/issues/3396)

## [14.1.0](https://github.com/mojaloop/account-lookup-service/compare/v14.0.0...v14.1.0) (2022-11-25)


### Features

* **mojaloop/#2740:** add testing currency codes and update codeowners ([#450](https://github.com/mojaloop/account-lookup-service/issues/450)) ([7cec9f2](https://github.com/mojaloop/account-lookup-service/commit/7cec9f2633dd29e8b7854fd5a5846ebdc70e764d)), closes [mojaloop/#2740](https://github.com/mojaloop/project/issues/2740)

## [14.0.0](https://github.com/mojaloop/account-lookup-service/compare/v13.0.0...v14.0.0) (2022-06-20)


### ⚠ BREAKING CHANGES

* **mojaloop/#2092:** Major version bump for node v16 LTS support, re-structuring of project directories to align to core Mojaloop repositories and docker image now uses `/opt/app` instead of `/opt/account-lookup-service` which will impact config mounts. Also, take note of the [knexfile.js](https://github.com/mojaloop/helm/blob/master/account-lookup-service/chart-service/configs/knexfile.js#L2) defined in the Helm charts which have hard-coded directories which should also be changed to reflect this change.

### Features

* **mojaloop/#2092:** upgrade nodeJS version for core services ([#445](https://github.com/mojaloop/account-lookup-service/issues/445)) ([67d9a0e](https://github.com/mojaloop/account-lookup-service/commit/67d9a0eb72e5eb8365c73f9c98cb215755b54dbe)), closes [mojaloop/#2092](https://github.com/mojaloop/project/issues/2092)


### Bug Fixes

* package.json & package-lock.json to reduce vulnerabilities ([#443](https://github.com/mojaloop/account-lookup-service/issues/443)) ([812671e](https://github.com/mojaloop/account-lookup-service/commit/812671e56587ed1c6fdeebb0005ee78b2740421d))

## [13.0.0](https://github.com/mojaloop/account-lookup-service/compare/v12.1.0...v13.0.0) (2022-03-04)


### ⚠ BREAKING CHANGES

* **mojaloop/#2704:** - Config PROTOCOL_VERSIONS.CONTENT has now been modified to support backward compatibility for minor versions (i.e. v1.0 & 1.1) as follows:

> ```
>   "PROTOCOL_VERSIONS": {
>     "CONTENT": "1.1", <-- used when generating messages from the "SWITCH", and validate incoming FSPIOP API requests/callbacks CONTENT-TYPE headers
>     "ACCEPT": {
>       "DEFAULT": "1", <-- used when generating messages from the "SWITCH"
>       "VALIDATELIST": [ <-- used to validate incoming FSPIOP API requests/callbacks ACCEPT headers
>         "1",
>         "1.0",
>         "1.1"
>       ]
>     }
>   },
> ```
> 
> to be consistent with the ACCEPT structure as follows:
> 
> ```
>   "PROTOCOL_VERSIONS": {
>     "CONTENT": {
>       "DEFAULT": "1.1", <-- used when generating messages from the "SWITCH"
>       "VALIDATELIST": [ <-- used to validate incoming FSPIOP API requests/callbacks CONTENT-TYPE headers
>         "1.1",
>         "1.0"
>       ]
>     },
>     "ACCEPT": {
>       "DEFAULT": "1", <-- used when generating messages from the "SWITCH"
>       "VALIDATELIST": [ <-- used to validate incoming FSPIOP API requests/callbacks ACCEPT headers
>         "1",
>         "1.0",
>         "1.1"
>       ]
>     }
>   },
> ```

### Features

* **mojaloop/#2704:** core-services support for non-breaking backward api compatibility ([#436](https://github.com/mojaloop/account-lookup-service/issues/436)) ([5900e52](https://github.com/mojaloop/account-lookup-service/commit/5900e52d48d511934fea222d093727e3fc02ffc3)), closes [mojaloop/#2704](https://github.com/mojaloop/project/issues/2704)


### Bug Fixes

* [#2704](https://github.com/mojaloop/account-lookup-service/issues/2704) core services support for non breaking backward api compatibility ([#438](https://github.com/mojaloop/account-lookup-service/issues/438)) ([273bd7d](https://github.com/mojaloop/account-lookup-service/commit/273bd7d0b1447d97114483370ee9e2fffccd9edf))


### Chore

* **deps:** bump follow-redirects from 1.14.5 to 1.14.7 ([#433](https://github.com/mojaloop/account-lookup-service/issues/433)) ([d7a715a](https://github.com/mojaloop/account-lookup-service/commit/d7a715a672da7345e7fc40708f71ad9d71d27abb))

## [12.1.0](https://github.com/mojaloop/account-lookup-service/compare/v12.0.0...v12.1.0) (2021-12-14)


### Features

* **mojaloop/#2608:** injected resource versions config for outbound requests ([#432](https://github.com/mojaloop/account-lookup-service/issues/432)) ([9df1d88](https://github.com/mojaloop/account-lookup-service/commit/9df1d88e3387fb4ddd6abfdfee40f45dbbd15ab5)), closes [mojaloop/#2608](https://github.com/mojaloop/project/issues/2608)

## [12.0.0](https://github.com/mojaloop/account-lookup-service/compare/v11.8.0...v12.0.0) (2021-11-05)


### ⚠ BREAKING CHANGES

* **mojaloop/#2534:** Forcing a major version change for awareness of the config changes. The `LIB_RESOURCE_VERSIONS` env var is now deprecated, and this is now also controlled by the PROTOCOL_VERSIONS config in the default.json. This has been done for consistency between all API services going forward and unifies the config for both inbound and outbound Protocol API validation/transformation features.

### Bug Fixes

* **mojaloop/#2534:** fspiop api version negotiation not handled by account lookup service ([#430](https://github.com/mojaloop/account-lookup-service/issues/430)) ([f1cf4a3](https://github.com/mojaloop/account-lookup-service/commit/f1cf4a3f2001d6c814ec5832aae9da83efce1ffa)), closes [mojaloop/#2534](https://github.com/mojaloop/project/issues/2534)

## [11.8.0](https://github.com/mojaloop/account-lookup-service/compare/v11.7.7...v11.8.0) (2021-09-28)


### Features

* **mojaloop/#2505:** als-subid-error-callback-endpoint-not-implemented ([#429](https://github.com/mojaloop/account-lookup-service/issues/429)) ([6051259](https://github.com/mojaloop/account-lookup-service/commit/605125925a5e181677fd357caf5605895b4b42a6)), closes [mojaloop/#2505](https://github.com/mojaloop/project/issues/2505)

### [11.7.7](https://github.com/mojaloop/account-lookup-service/compare/v11.7.6...v11.7.7) (2021-09-10)


### Bug Fixes

* **mojaloop/#2470:** central-services-shared streamingprotocol encode/decode functionality fix ([#428](https://github.com/mojaloop/account-lookup-service/issues/428)) ([2f5d26a](https://github.com/mojaloop/account-lookup-service/commit/2f5d26a094a329c20fa2b83d569a9e90f6474f89)), closes [mojaloop/#2470](https://github.com/mojaloop/project/issues/2470)

### [11.7.6](https://github.com/mojaloop/account-lookup-service/compare/v11.7.5...v11.7.6) (2021-09-09)


### Bug Fixes

* updated circleci config for slack env var typo fix ([#427](https://github.com/mojaloop/account-lookup-service/issues/427)) ([a9b03d2](https://github.com/mojaloop/account-lookup-service/commit/a9b03d2a02c04d4c7f2555b967d864c5fff49dfe))

### [11.7.5](https://github.com/mojaloop/account-lookup-service/compare/v11.7.4...v11.7.5) (2021-09-09)


### Chore

* expand unit tests for myanmar characters ([#426](https://github.com/mojaloop/account-lookup-service/issues/426)) ([d21176c](https://github.com/mojaloop/account-lookup-service/commit/d21176c452a2f17cdbcb0ef57706351fd2f98567)), closes [/github.com/mojaloop/project/issues/2358#issuecomment-916031483](https://github.com/mojaloop//github.com/mojaloop/project/issues/2358/issues/issuecomment-916031483)

### [11.7.4](https://github.com/mojaloop/account-lookup-service/compare/v11.7.3...v11.7.4) (2021-08-17)


### Bug Fixes

* **#2358-2:** firstname, middlename and lastname regex not supporting myanmar script unicode strings ([#425](https://github.com/mojaloop/account-lookup-service/issues/425)) ([7a61510](https://github.com/mojaloop/account-lookup-service/commit/7a61510be1a5fdcaf812d0ff059cedae112a4b79)), closes [#2358-2](https://github.com/mojaloop/account-lookup-service/issues/2358-2) [mojaloop/#2374](https://github.com/mojaloop/project/issues/2374)

### [11.7.3](https://github.com/mojaloop/account-lookup-service/compare/v11.7.2...v11.7.3) (2021-08-16)


### Bug Fixes

* **mojaloop/#2374:** ALS is sending out multiple requests to participants for both Oracle records that match non-subId and subId result set ([#424](https://github.com/mojaloop/account-lookup-service/issues/424)) ([3639ddc](https://github.com/mojaloop/account-lookup-service/commit/3639ddcc692abb0fbf835bfd879cf99bfa2556f3)), closes [mojaloop/#2374](https://github.com/mojaloop/project/issues/2374)

### [11.7.2](https://github.com/mojaloop/account-lookup-service/compare/v11.7.0...v11.7.2) (2021-08-11)


### Bug Fixes

* **#2358:** firstname, middlename and lastname regex not supporting myanmar script unicode strings ([#423](https://github.com/mojaloop/account-lookup-service/issues/423)) ([049ce8a](https://github.com/mojaloop/account-lookup-service/commit/049ce8ab296d9eb44825c9cd0f7e7b3bd69d279c)), closes [#2358](https://github.com/mojaloop/account-lookup-service/issues/2358) [#2358](https://github.com/mojaloop/account-lookup-service/issues/2358)

## [11.7.0](https://github.com/mojaloop/account-lookup-service/compare/v11.5.6...v11.7.0) (2021-07-22)


### Features

* da issue 79 ([#417](https://github.com/mojaloop/account-lookup-service/issues/417)) ([409bd68](https://github.com/mojaloop/account-lookup-service/commit/409bd68176728f560e6216ac9ff1dbf99d0db6cc))

### [11.5.6](https://github.com/mojaloop/account-lookup-service/compare/v11.5.5...v11.5.6) (2021-07-14)


### Documentation

* add overview of automated releases in readme ([#403](https://github.com/mojaloop/account-lookup-service/issues/403)) ([216b024](https://github.com/mojaloop/account-lookup-service/commit/216b0241cb8afe7b6eddc84f612127039445591a))

### [11.5.5](https://github.com/mojaloop/account-lookup-service/compare/v11.5.4...v11.5.5) (2021-07-14)

### [11.5.4](https://github.com/mojaloop/account-lookup-service/compare/v11.5.3...v11.5.4) (2021-07-14)


### Refactors

* change behaviour and validation of oracle CRUD ([#418](https://github.com/mojaloop/account-lookup-service/issues/418)) ([ef1e181](https://github.com/mojaloop/account-lookup-service/commit/ef1e1813d35bcff158e82a713a2e04ecd5e1baa5))

### [11.5.3](https://github.com/mojaloop/account-lookup-service/compare/v11.5.1...v11.5.3) (2021-06-11)


### Bug Fixes

* **mojaloop/project#2246:** updated dependency version ([#415](https://github.com/mojaloop/account-lookup-service/issues/415)) ([2c63093](https://github.com/mojaloop/account-lookup-service/commit/2c6309321c46744b8ae85d123cd5c65bca9bf70c)), closes [mojaloop/project#2246](https://github.com/mojaloop/project/issues/2246)

### [11.5.1](https://github.com/mojaloop/account-lookup-service/compare/v11.5.0...v11.5.1) (2021-06-02)


### Chore

* **2151:** helm-release-v12.1.0 ([#411](https://github.com/mojaloop/account-lookup-service/issues/411)) ([fb83b4e](https://github.com/mojaloop/account-lookup-service/commit/fb83b4e1d2bc9de63b58ec3a6f544c871ff13c63))

## [11.5.0](https://github.com/mojaloop/account-lookup-service/compare/v11.3.2...v11.5.0) (2021-06-01)


### Features

* **2151:** helm-release-v12.1.0 ([#408](https://github.com/mojaloop/account-lookup-service/issues/408)) ([f5b3270](https://github.com/mojaloop/account-lookup-service/commit/f5b32700ed981e1a2ad3e6ce25d365dafc0889b8))

### [11.3.2](https://github.com/mojaloop/account-lookup-service/compare/v11.3.1...v11.3.2) (2021-02-24)


### Chore

* fix hidden commit types not being included in changelog ([#402](https://github.com/mojaloop/account-lookup-service/issues/402)) ([81e626d](https://github.com/mojaloop/account-lookup-service/commit/81e626d8493a7f8b5a5687b7ffaea3ae34b8ef38))

### [11.3.1](https://github.com/mojaloop/account-lookup-service/compare/v11.3.0...v11.3.1) (2021-02-24)
