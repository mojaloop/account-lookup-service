# Account Lookup Service

[![Git Commit](https://img.shields.io/github/last-commit/mojaloop/account-lookup-service.svg?style=flat)](https://github.com/mojaloop/account-lookup-service/commits/main)
[![Git Releases](https://img.shields.io/github/release/mojaloop/account-lookup-service.svg?style=flat)](https://github.com/mojaloop/account-lookup-service/releases)
[![Docker pulls](https://img.shields.io/docker/pulls/mojaloop/account-lookup-service.svg?style=flat)](https://hub.docker.com/r/mojaloop/account-lookup-service)
[![CircleCI](https://circleci.com/gh/mojaloop/account-lookup-service.svg?style=svg)](https://app.circleci.com/pipelines/github/mojaloop/account-lookup-service)

## Documentation

- [Documentation](http://docs.mojaloop.io/documentation/mojaloop-technical-overview/account-lookup-service/)
- [API Swagger Reference](/src/interface/api-swagger.yaml)
- [Admin Swagger Referemce](/src/interface/admin-swagger.yaml)
- [Discovery flow diagram using proxy](./docs/Proxy/Discovery.md)
- [Proxy implementation details](./docs/Proxy/Readme.md)

## Database initialisation

You can start the database easily within docker, using docker-compose:

```bash
docker-compose up mysql-als
```

To populate the database with tables and seeded valued, ensure that the correct database URI is in the `default.json` file, or set the `ALS_DATABASE_URI` accordingly,  and run the following command:

```bash
npm run migrate
```

## Caching

This services uses Mojaloop's `central-services-shared` library to fetch participants and participant endpoints from
the central ledger. The cache's are initialized in `server.js`.

```
  await ParticipantEndpointCache.initializeCache(Config.ENDPOINT_CACHE_CONFIG)
  await ParticipantCache.initializeCache(Config.PARTICIPANT_CACHE_CONFIG)
```

with the default config structure being
```
{
    "expiresIn": 180000,
    "generateTimeout": 30000,
    "getDecoratedValue": true
}
```

`getDecorated` used by the library for cache statistics and needs to be `true` for Prometheus metrics to display
cache hits.

Further configuration reading can be found here https://hapi.dev/module/catbox/api/?v=12.1.1#policy

## Start API

To run the API and/or Admin servers run the following commands

### Both Admin + API

```bash
#NPM:
npm start

#CLI:
node src/index.js server
```

### API

```bash
#NPM:
npm run start:api

#CLI:
node src/index.js server --api
```

### Admin

```bash
#NPM:
npm run start:admin

#CLI:
node src/index.js server --admin
```

## Tests

### Unit Testing

Running unit tests

```bash
npm run test:unit
```

### Code Coverage

```bash
npm run test:coverage-check
```

### Integration tests

The integration tests use `docker-compose` to spin up a test environment for running the integration tests.
The tests are executed inside a standalone `account-lookup-service-int` container, defined in `docker-compose.integration.yml`.

Run the tests in a standalone mode with:

```bash
npm run test:integration
```

By default, the test results will be available in `/tmp/junit.xml`. See below to configure the output directory and file name of the test results.

#### Running integration tests repetitively

In order to debug and fix broken integration tests, you may want to run the tests without tearing down the environment every time. To do this, you can set `TEST_MODE` to `wait`, which sets up the integration runner to start the docker containers, run the migrations, and then wait for you to log into the `account-lookup-service-int` container and run the tests yourself.

>*Note: The docker-compose.integration.yml file mounts the `./src` and `./test` directories inside the docker-container, so you can re-run your tests repeatedly without removing and rebuilding your containers each time.*

For example:

```bash
export TEST_MODE=wait
npm run test:integration
# containers will now be ready and waiting for the tests

# log into the `account-lookup-service-int` container
docker exec -it als_account-lookup-service-int sh

# now run the integration tests
npm run test:int

```

You can then stop and remove the containers with the following commands:

```bash
docker-compose -f docker-compose.yml -f docker-compose.integration.yml stop
docker-compose -f docker-compose.yml -f docker-compose.integration.yml rm -f
```

### Running Integration Tests interactively

If you want to run integration tests in a repetitive manner, you can startup the test containers using `docker-compose` via one of the following methods:

- Running locally

    Start containers required for Integration Tests

    ```bash
    npm run dc:up
    ```

    Run wait script which will report once all required containers are up and running

    ```bash
    npm run wait-4-docker
    ```

    Run the Integration Tests

    ```bash
    npm run test:int
    ```

- Running inside docker

    Start containers required for Integration Tests, including a `account-lookup-service` container which will be used as a proxy shell.

    ```bash
    docker-compose -f docker-compose.yml -f docker-compose.integration.yml up -d
    ```

    Run the Integration Tests from the `account-lookup-service-int` container

    ```bash
    docker exec -it als_account-lookup-service-int sh
    npm run test:int
  ```

#### Environment Variables

| Environment variable      | Description | Example values | Default Value |
| ------------------------- | ----------- | -------------- | ------------- |
| `TEST_MODE`               | The mode that `integration-runner.sh` uses. See `./test/integration-runner.sh` for more information. | `default`, `wait`, `rm` | `default` |
| `JEST_JUNIT_OUTPUT_DIR`   | The output directory (inside the docker container) for the jest runner | `/tmp`, `/opt/app/test/results` | `/tmp` |
| `JEST_JUNIT_OUTPUT_NAME`  | The filename (inside the docker container) for the jest runner         | `junit.xml` | `junit.xml` |
| `RESULTS_DIR`             | The output directory (on the host machine) that the test results is copied to | `/tmp` | `/tmp` |

### Participant mapping ownership tests

`test/integration/api/participants.test.js` checks that only the participant that owns a party mapping can change it
through `PUT /participants/{Type}/{ID}` and its `{SubId}` variant:

- an update from another participant gets a `3003` error callback, the oracle record keeps its owner, and a later
  `GET /parties` from a third participant is still forwarded to the owner;
- an update whose body `fspId` differs from `FSPIOP-Source` gets a `3100` error callback, and the oracle is not called;
- the owner can update its own mapping: the oracle receives the ownership read, then the `PUT`, and the owner gets the
  confirmation `PUT /participants/{Type}/{ID}` although the oracle answers with an empty `200`;
- the same holds for a mapping registered with a `SubId`;
- `DELETE /participants/{Type}/{ID}/{SubId}` removes that `SubId`'s mapping only, through the oracle's `/{SubId}`
  route, and leaves the mapping without `SubId` in place;
- the confirmation of a `POST` or `PUT` goes to the participant that sent it, from the hub, also when the request names
  another `FSPIOP-Destination`.

The suite uses the `ACCOUNT_ID` party id type and registers its own oracle and three participants. The oracle and the
participants' callback endpoints all point at the mock proxy (`docker/mock-proxy`). It records every request it
receives (`GET /history`) and serves a stateful oracle that mirrors `als-msisdn-oracle-svc`, including
mojaloop/als-msisdn-oracle-svc#55: a `PUT` or `DELETE` without a `SubId` acts on the record without `SubId` only.
`GET /oracle-records` lists its records and `DELETE /oracle-records` clears them.

With the stack up and onboarded (`npm run dc:up`, `npm run wait-4-docker`, then `npm run migrate && npm run onboarding`
once), the suite runs on its own with:

```bash
npx jest --config=./jest-int.config.js --runInBand test/integration/api/participants.test.js
```

The first test, step by step:

```mermaid
sequenceDiagram
    autonumber
    participant B as DFSP B (owner)
    participant A as DFSP A
    participant C as DFSP C
    participant ALS
    participant O as Oracle (mock proxy)
    B->>ALS: POST /participants/ACCOUNT_ID/{ID} {fspId: B}
    ALS->>O: POST /participants/ACCOUNT_ID/{ID} {fspId: B}
    ALS-->>B: PUT /participants/ACCOUNT_ID/{ID}
    A->>ALS: PUT /participants/ACCOUNT_ID/{ID} {fspId: A}
    ALS->>O: GET /participants/ACCOUNT_ID/{ID}
    O-->>ALS: partyList: [{fspId: B}]
    Note over ALS: the owner is B, not FSPIOP-Source A,<br/>so the PUT is not sent to the oracle
    ALS-->>A: PUT /participants/ACCOUNT_ID/{ID}/error (3003)
    C->>ALS: GET /parties/ACCOUNT_ID/{ID}
    ALS->>O: GET /participants/ACCOUNT_ID/{ID}
    O-->>ALS: partyList: [{fspId: B}]
    ALS->>B: GET /parties/ACCOUNT_ID/{ID}
```

#### Oracle cleanup during party lookups

`test/integration/api/partiesOracleCleanup.test.js` covers the oracle mappings the ALS deletes on its own while
it handles a lookup. Before deleting, the ALS asks the ledger to confirm that the FSP the cleanup is about is not a
participant, and skips the cleanup when the ledger fails to answer. It then checks that the mapping still points to
that FSP, so a cleanup never removes the mapping of a participant of this scheme. An error callback leads to a cleanup
only when it comes from the external FSP the mapping points to, or through the proxy mapped to that FSP, since errors
raised by the other scheme's switch carry the switch as source. Any other error callback leaves the mapping in place:

- the oracle points to an external DFSP that has no proxy mapping: the ALS deletes the mapping and starts
  inter-scheme discovery;
- the lookup names an `FSPIOP-Destination` that is neither in the scheme nor mapped to a proxy, while the mapping
  belongs to a participant: the mapping stays, and discovery still starts;
- an external DFSP's own error callback arrives through the proxy outside a discovery: the ALS deletes that DFSP's
  mapping and forwards the error to the requester;
- the same error callback from an unrelated FSP: the mapping stays, and the error is still forwarded.

It uses the `PERSONAL_ID` party id type with its own oracle at the mock proxy, which also plays the scheme's proxy.
It runs on its own the same way:

```bash
npx jest --config=./jest-int.config.js --runInBand test/integration/api/partiesOracleCleanup.test.js
```

The first two tests:

```mermaid
sequenceDiagram
    autonumber
    participant C as DFSP C (requester)
    participant ALS
    participant O as Oracle (mock proxy)
    participant P as Proxy (mock proxy)
    alt the oracle points to external DFSP X, which has no proxy mapping
        C->>ALS: GET /parties/PERSONAL_ID/{ID}
        ALS->>O: GET /participants/PERSONAL_ID/{ID}
        O-->>ALS: partyList: [{fspId: X}]
        ALS->>O: GET /participants/PERSONAL_ID/{ID} (ownership read)
        O-->>ALS: partyList: [{fspId: X}]
        ALS->>O: DELETE /participants/PERSONAL_ID/{ID}
        ALS->>P: GET /parties/PERSONAL_ID/{ID} (inter-scheme discovery)
    else C names destination U, which is neither in the scheme nor mapped to a proxy
        C->>ALS: GET /parties/PERSONAL_ID/{ID} (FSPIOP-Destination: U)
        ALS->>O: GET /participants/PERSONAL_ID/{ID} (ownership read)
        O-->>ALS: partyList: [{fspId: B}]
        Note over ALS: the mapping points to B, not U: no DELETE
        ALS->>P: GET /parties/PERSONAL_ID/{ID} (inter-scheme discovery)
    end
```

## Auditing Dependencies

We use `audit-ci` along with `npm audit` to check dependencies for node vulnerabilities, and keep track of resolved dependencies with an `audit-ci.jsonc` file.

To start a new resolution process, run:

```bash
npm run audit:fix
```

You can then check to see if the CI will pass based on the current dependencies with:

```bash
npm run audit:check
```

The [audit-ci.jsonc](./audit-ci.jsonc) contains any audit-exceptions that cannot be fixed to ensure that CircleCI will build correctly.

## Container Scans

As part of our CI/CD process, we use anchore-cli to scan our built docker container for vulnerabilities upon release.

If you find your release builds are failing, refer to the [container scanning](https://github.com/mojaloop/ci-config#container-scanning) in our shared Mojaloop CI config repo. There is a good chance you simply need to update the `mojaloop-policy-generator.js` file and re-run the circleci workflow.

For more information on anchore and anchore-cli, refer to:

- [Anchore CLI](https://github.com/anchore/anchore-cli)
- [Circle Orb Registry](https://circleci.com/orbs/registry/orb/anchore/anchore-engine)

## Automated Releases

As part of our CI/CD process, we use a combination of CircleCI, standard-version
npm package and github-release CircleCI orb to automatically trigger our releases
and image builds. This process essentially mimics a manual tag and release.

On a merge to main, CircleCI is configured to use the mojaloopci github account
to push the latest generated CHANGELOG and package version number.

Once those changes are pushed, CircleCI will pull the updated main, tag and
push a release triggering another subsequent build that also publishes a docker image.

### Potential problems

- There is a case where the merge to main workflow will resolve successfully, triggering
  a release. Then that tagged release workflow subsequently failing due to the image scan,
  audit check, vulnerability check or other "live" checks.

  This will leave main without an associated published build. Fixes that require
  a new merge will essentially cause a skip in version number or require a clean up
  of the main branch to the commit before the CHANGELOG and bump.

  This may be resolved by relying solely on the previous checks of the
  merge to main workflow to assume that our tagged release is of sound quality.
  We are still mulling over this solution since catching bugs/vulnerabilities/etc earlier
  is a boon.

- It is unknown if a race condition might occur with multiple merges with main in
  quick succession, but this is a suspected edge case.

## Additional Notes

- For all put parties callbacks `FSPIOP-Destination` header is considered to be mandatory.
- Since the first pass ISO20022 support doesn't cover all resources at this time
  `api-swagger-iso20022-parties.yaml` still uses fspiop for resources that
  weren't in the iso scope on the first pass example `/participants`.
  This is to ensure no regression for resources that aren't yet covered.
