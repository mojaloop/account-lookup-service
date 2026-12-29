import http from 'node:http';
import * as console from 'node:console';
import express, { Request, Response, NextFunction } from 'express';
import bodyParser from 'body-parser';

import { PROXY_PORT, PROXY_NAME, ROUTES, CL_HOST, CL_PORT } from './config';
import { hubCbHeaders, dfspCbHeaders } from './utils';

const app = express();
// FSPIOP bodies use vendor media types, e.g. application/vnd.interoperability.participants+json
app.use(bodyParser.json({ type: ['application/json', 'application/*+json'] }));
app.use(bodyParser.urlencoded({ extended: true }));

const history: Record<string, unknown>[] = [];
const TEST_ONLY_ROUTES = new Set<string>([ROUTES.history, ROUTES.oracleRecords]);

app.all('*', (req: Request, res: Response, next: NextFunction) => {
  const { path, method, headers, body, params, query } = req;
  const reqDetails = { path, method, headers, body, params, query }
  console.log(`[==>] [${new Date().toISOString()}] incoming request...`, reqDetails);

  if (!TEST_ONLY_ROUTES.has(path)) {
    history.push(reqDetails);
  }
  next();
});

app.get(ROUTES.history, (req: Request, res: Response) => {
  res.json({ history });
});
app.delete(ROUTES.history, (req: Request, res: Response) => {
  history.length = 0
  res.json({ history });
});

app.get('/health', (req: Request, res: Response) => {
  res.json({ success: true });
});

app.get('/parties/:type/:id', (req: Request, res: Response) => {
  const { type, id } = req.params;
  const headers = hubCbHeaders(req.headers);
  const statusCode = detectStatusCode(req);
  console.log('parties request details:', { type, id, headers, CL_HOST, CL_PORT, statusCode });

  // todo: reply to CL with party info

  res
    .set(headers)
    .status(statusCode)
    .json({ success: true });
});

app.put('/parties/:type/:id/error', (req: Request, res: Response) => {
  const { type, id } = req.params;
  const headers = dfspCbHeaders(req.headers);
  const statusCode = detectStatusCode(req);
  console.log('parties put error request details:', { type, id, headers, CL_HOST, CL_PORT, statusCode });

  res
    .set(headers)
    .status(statusCode)
    .json({ success: true });
});

// The participants' callback endpoint for PUT /participants/... and its /error variants. Without a 2xx answer the ALS
// takes its callback for failed and sends an error callback too.
app.put('/participants/*', (req: Request, res: Response) => {
  res.status(200).end();
});

// Stateful oracle, mirroring als-msisdn-oracle-svc (src/model/MSISDN/PartyMapItem.ts) with
// mojaloop/als-msisdn-oracle-svc#55, which scopes a PUT or DELETE without a subId to the record without subId:
// - one record per (type, id, subId), where '' means "no subId";
// - GET returns at most one record, the one without subId first; an unknown id gives 200 { partyList: [] };
// - POST inserts a record, or answers 409 if it exists;
// - PUT changes fspId of the record of the body's partySubIdOrType, or of the record without subId,
//   or answers 404; on success it answers 200 with an empty body;
// - DELETE removes the record without subId, DELETE .../:subId the record of that subId, or answers 404.
type OracleRecord = { type: string; id: string; subId: string; fspId: string };
const oracleRecords: OracleRecord[] = [];

const oracleParty = (req: Request) => ({ type: String(req.params.type), id: String(req.params.id) });

const findOracleRecords = (type: string, id: string, subId?: string) => oracleRecords
  .filter(r => r.type === type && r.id === id && (subId === undefined || r.subId === subId));

const sendOracleError = (res: Response, status: number, errorCode: string, errorDescription: string) =>
  res.status(status).json({ errorInformation: { errorCode, errorDescription } });

app.get(ROUTES.oracleParty, (req: Request, res: Response) => {
  const { type, id } = oracleParty(req);
  const subId = typeof req.query.partySubIdOrType === 'string' ? req.query.partySubIdOrType : undefined;
  const [record] = findOracleRecords(type, id, subId).sort((a, b) => a.subId.localeCompare(b.subId));
  const partyList = record
    ? [{ fspId: record.fspId, ...(record.subId ? { partySubIdOrType: record.subId } : {}) }]
    : [];
  res.json({ partyList });
});

app.post(ROUTES.oracleParty, (req: Request, res: Response) => {
  const { type, id } = oracleParty(req);
  const { fspId, partySubIdOrType: subId = '' } = req.body;
  if (findOracleRecords(type, id, subId).length > 0) {
    return sendOracleError(res, 409, '3003', `Add Party information error - Party already exists [id: ${id}]`);
  }
  oracleRecords.push({ type, id, subId, fspId });
  res.status(201).end();
});

app.put(ROUTES.oracleParty, (req: Request, res: Response) => {
  const { type, id } = oracleParty(req);
  const { fspId, partySubIdOrType: subId = '' } = req.body;
  const records = findOracleRecords(type, id, subId);
  if (records.length === 0) {
    return sendOracleError(res, 404, '3200', `Generic ID not found - oracle record for ${type} Id ${id} not found`);
  }
  records.forEach(record => { record.fspId = fspId; });
  res.status(200).end();
});

const deleteOracleRecord = (res: Response, type: string, id: string, subId: string) => {
  const records = findOracleRecords(type, id, subId);
  if (records.length === 0) {
    return sendOracleError(res, 404, '3200', `Generic ID not found - oracle record for ${type} Id ${id} not found`);
  }
  records.forEach(record => oracleRecords.splice(oracleRecords.indexOf(record), 1));
  res.status(204).end();
};

app.delete(ROUTES.oracleParty, (req: Request, res: Response) => {
  const { type, id } = oracleParty(req);
  deleteOracleRecord(res, type, id, '');
});

app.delete(ROUTES.oracleSubIdParty, (req: Request, res: Response) => {
  const { type, id } = oracleParty(req);
  deleteOracleRecord(res, type, id, String(req.params.subId));
});

app.get(ROUTES.oracleRecords, (req: Request, res: Response) => {
  res.json({ oracleRecords });
});
app.delete(ROUTES.oracleRecords, (req: Request, res: Response) => {
  oracleRecords.length = 0;
  res.json({ oracleRecords });
});

app.get('/oracle*', (req: Request, res: Response) => {
  // console.log('oracle request details:', { type, id, headers });
  const data = {
    partyList: []
  }
  res.json({ data });
});

app.all('/echo', async (req: Request, res: Response) => {
  const input = {
    method: req.method,
    path: req.path,
    headers: req.headers,
    query: req.query,
    body: req.body,
  };
  console.log('incoming request...', input);

  res.set(hubCbHeaders).json(input);
});

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  const { message, stack, cause } = err;
  const response = { message, stack, cause };
  console.error('error response:', response);
  res.status(500).json(response);
});

const httpsServer = http.createServer(app);

httpsServer.listen(PROXY_PORT, () => {
  console.log(`Mock proxyAdapter "${PROXY_NAME}" is running on port ${PROXY_PORT}...`);
});

const X_RESPONSE_STATUS_HEADER = 'x-response-status';

const detectStatusCode = (req: Request) =>
  typeof req.headers[X_RESPONSE_STATUS_HEADER] === 'string'
    ? parseInt(req.headers[X_RESPONSE_STATUS_HEADER], 10)
    : (req.method === 'GET' ? 202 : 200);
