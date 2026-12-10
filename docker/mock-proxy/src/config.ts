import process from 'node:process';

console.log('process.env:', process.env);

export const {
  PROXY_PORT = 14200,
  PROXY_NAME = 'proxyAB',
  CL_HOST = 'localhost',
  CL_PORT = 3001,
} = process.env;

console.log({
  PROXY_PORT,
  PROXY_NAME,
  CL_HOST,
  CL_PORT
})

export const ROUTES = {
  history: '/history',
  oracleParty: '/oracle/participants/:type/:id',
  oracleSubIdParty: '/oracle/participants/:type/:id/:subId',
  oracleRecords: '/oracle-records', // test-only: read or reset the mock oracle's records
} as const;
