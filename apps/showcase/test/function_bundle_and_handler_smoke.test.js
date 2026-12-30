import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
const installedVersion=createRequire(import.meta.url)('federal-register-ts/package.json').version;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const showcaseRoot = path.resolve(__dirname, '..');
const bundleOutDir = path.join(showcaseRoot, 'dist-functions');
const bundleOutFile = path.join(bundleOutDir, 'gateway.mjs');

test('Netlify Function Real Bundle and Actual Handler Invocation Smoke', async (t) => {
  const wireCalls=[];const responses=[];const originalFetch=globalThis.fetch;
  globalThis.fetch=async input=>{wireCalls.push(String(input));if(!responses.length)throw Error('UNEXPECTED_WIRE_REQUEST');const response=responses.shift();if(response instanceof Error)throw response;return response;};
  t.after(()=>{globalThis.fetch=originalFetch;});
  // Step 1: Bundle the function using esbuild for Node.js 24 target
  await t.test('Function bundles successfully with esbuild for Node.js 24', () => {
    if (!fs.existsSync(bundleOutDir)) {
      fs.mkdirSync(bundleOutDir, { recursive: true });
    }

    const esbuildCmd = `npx esbuild netlify/functions/gateway.ts --bundle --platform=node --target=node24 --format=esm --outfile=dist-functions/gateway.mjs`;
    execSync(esbuildCmd, { cwd: showcaseRoot, stdio: 'pipe' });

    assert.ok(fs.existsSync(bundleOutFile), 'Bundled function file gateway.mjs must exist');
    const bundleContent = fs.readFileSync(bundleOutFile, 'utf8');
    assert.ok(bundleContent.length > 0, 'Bundle file must not be empty');
    assert.ok(!bundleContent.includes('eval('), 'Bundle must contain zero eval');
    assert.ok(!bundleContent.includes('Function('), 'Bundle must contain zero Function constructor');
  });

  // Step 2: Import the actual bundled handler
  const moduleUrl = pathToFileURL(bundleOutFile).href;
  const { handler } = await import(moduleUrl);
  assert.ok(typeof handler === 'function', 'Exported handler must be a function');

  const mockContext = {
    callbackWaitsForEmptyEventLoop: false,
    functionName: 'gateway',
    functionVersion: '1',
    invokedFunctionArn: 'arn:aws:lambda:us-east-1:123456789012:function:gateway',
    memoryLimitInMB: '1024',
    awsRequestId: 'req-12345',
    logGroupName: '/aws/lambda/gateway',
    logStreamName: '2026/09/24/[$LATEST]12345',
    getRemainingTimeInMillis: () => 10000,
    done: () => {},
    fail: () => {},
    succeed: () => {},
  };

  // Step 3: Invoke real handler for /api/health
  await t.test('Real handler responds 200 OK to /api/health with SDK initialized', async () => {
    const event = {
      path: '/api/health',
      httpMethod: 'GET',
      queryStringParameters: null,
      headers: {},
      multiValueHeaders: {},
      isBase64Encoded: false,
      body: null,
    };

    const response = await handler(event, mockContext);
    assert.strictEqual(response.statusCode, 200, 'Health check must return 200');
    const body = JSON.parse(response.body);
    assert.strictEqual(body.status, 'healthy', 'Status must be healthy');
    assert.strictEqual(body.sdkInitialized, true, 'SDK must be initialized');
    assert.equal(body.sdkVersion,installedVersion);assert.equal(response.headers['X-SDK-Version'],installedVersion);
    assert.strictEqual(body.allowedOperationsCount, 54, 'Must report 54 allowed operations');
    assert.ok(body.runtime.startsWith('v24'), 'Must run under Node.js 24 runtime');
  });

  // Step 4: Invoke real handler for /api/operations
  await t.test('Real handler responds 200 OK to /api/operations with full 54 allowlist', async () => {
    const event = {
      path: '/api/operations',
      httpMethod: 'GET',
      queryStringParameters: null,
      headers: {},
      multiValueHeaders: {},
      isBase64Encoded: false,
      body: null,
    };

    const response = await handler(event, mockContext);
    assert.strictEqual(response.statusCode, 200, 'Operations list must return 200');
    const body = JSON.parse(response.body);
    assert.strictEqual(body.total, 54, 'Must return exactly 54 operations');
    assert.strictEqual(body.operations.length, 54, 'Operations array length must be 54');
  });

  // Step 5: Invoke real handler for specific allowlisted operation
  await t.test('Real handler responds 200 OK for allowlisted operation DOC-001', async () => {
    const event = {
      path: '/api/operation',
      httpMethod: 'GET',
      queryStringParameters: { id: 'DOC-001' },
      headers: {},
      multiValueHeaders: {},
      isBase64Encoded: false,
      body: null,
    };

    const response = await handler(event, mockContext);
    assert.strictEqual(response.statusCode, 200, 'DOC-001 lookup must return 200');
    const body = JSON.parse(response.body);
    assert.strictEqual(body.operation.id, 'DOC-001');
    assert.strictEqual(body.operation.path, 'client.documents.search');
    assert.strictEqual(body.operation.tier, 'Tier A');
    assert.strictEqual(body.allowlistEnforced, true);
  });

  // Step 6: Invoke real handler for disallowed / unallowlisted operation
  await t.test('Real handler returns 404 for unallowlisted operation', async () => {
    const event = {
      path: '/api/operation',
      httpMethod: 'GET',
      queryStringParameters: { id: 'UNKNOWN-OP-999' },
      headers: {},
      multiValueHeaders: {},
      isBase64Encoded: false,
      body: null,
    };

    const response = await handler(event, mockContext);
    assert.strictEqual(response.statusCode, 404, 'Unallowlisted op must return 404');
    const body = JSON.parse(response.body);
    assert.strictEqual(body.error, 'OPERATION_NOT_ALLOWLISTED');
  });

  // Step 7: POST /api/execute validation tests
  await t.test('POST /api/execute returns 400 for invalid JSON body', async () => {
    const event = {
      path: '/api/execute',
      httpMethod: 'POST',
      queryStringParameters: null,
      headers: { 'Content-Type': 'application/json' },
      multiValueHeaders: {},
      isBase64Encoded: false,
      body: 'invalid-json-{',
    };

    const response = await handler(event, mockContext);
    assert.strictEqual(response.statusCode, 400);
    const body = JSON.parse(response.body);
    assert.strictEqual(body.error, 'INVALID_JSON');
  });

  await t.test('POST /api/execute returns 400 for Tier C non-runnable operation', async () => {
    const event = {
      path: '/api/execute',
      httpMethod: 'POST',
      queryStringParameters: null,
      headers: { 'Content-Type': 'application/json' },
      multiValueHeaders: {},
      isBase64Encoded: false,
      body: JSON.stringify({ operationId: 'DOC-008' }),
    };

    const response = await handler(event, mockContext);
    assert.strictEqual(response.statusCode, 400);
    const body = JSON.parse(response.body);
    assert.strictEqual(body.error, 'OPERATION_NOT_RUNNABLE');
  });

  await t.test('POST /api/execute returns 404 for unknown operation', async () => {
    const event = {
      path: '/api/execute',
      httpMethod: 'POST',
      queryStringParameters: null,
      headers: { 'Content-Type': 'application/json' },
      multiValueHeaders: {},
      isBase64Encoded: false,
      body: JSON.stringify({ operationId: 'UNKNOWN-999' }),
    };

    const response = await handler(event, mockContext);
    assert.strictEqual(response.statusCode, 404);
    const body = JSON.parse(response.body);
    assert.strictEqual(body.error, 'OPERATION_NOT_FOUND');
  });

  const executeEvent=(payload)=>({path:'/api/execute',httpMethod:'POST',queryStringParameters:null,headers:{'Content-Type':'application/json'},multiValueHeaders:{},isBase64Encoded:false,body:JSON.stringify(payload)});
  await t.test('null, arrays, primitives and malformed params are rejected before network',async()=>{
    for(const payload of [null,[],1,'x',{operationId:42},{operationId:'DOC-002',params:null},{operationId:'DOC-002',params:[]}]){const response=await handler(executeEvent(payload),mockContext);assert.equal(response.statusCode,400);assert.equal(JSON.parse(response.body).error,'INVALID_REQUEST');}
    const response=await handler(executeEvent({operationId:'DOC-001',params:{perPage:0}}),mockContext);assert.equal(response.statusCode,400);assert.equal(JSON.parse(response.body).error,'REQUEST_VALIDATION_ERROR');
    assert.equal(wireCalls.length,0);
  });
  await t.test('unknown ID cannot expose secret or inherited executor',async()=>{for(const id of ['toString','constructor','UNVERIFIED_SECRET_SENTINEL']){const r=await handler(executeEvent({operationId:id}),mockContext);assert.equal(r.statusCode,404);assert.ok(!r.body.includes(id));}assert.equal(wireCalls.length,0);});
  await t.test('valid operation uses actual bundled SDK and preserves result',async()=>{const data={document_number:'2025-12407',title:'Mock document'};responses.push(new Response(JSON.stringify(data),{status:200,headers:{'content-type':'application/json'}}));const r=await handler(executeEvent({operationId:'DOC-002',params:{documentNumber:'2025-12407'}}),mockContext);assert.equal(r.statusCode,200);assert.deepEqual(JSON.parse(r.body).data,data);assert.equal(r.headers['X-SDK-Version'],installedVersion);assert.equal(wireCalls.length,1);assert.match(wireCalls[0],/documents\/2025-12407$/);});
  await t.test('upstream 429 status and safe Retry-After; secret raw body never forwarded',async()=>{responses.push(new Response('PRIVATE_BODY_SENTINEL',{status:429,headers:{'retry-after':'2','set-cookie':'PRIVATE_COOKIE_SENTINEL'}}));const r=await handler(executeEvent({operationId:'DOC-002',params:{documentNumber:'2025-12407'}}),mockContext);const data=JSON.parse(r.body);assert.equal(r.statusCode,429);assert.equal(data.upstreamStatus,429);assert.equal(data.error,'UPSTREAM_HTTP_ERROR');assert.equal(data.retryAfter,'2');assert.equal(r.headers['Retry-After'],'2');assert.ok(!JSON.stringify(r).includes('PRIVATE_'));});
  await t.test('upstream 404 stays explicit HTTP status without claiming semantic absence',async()=>{responses.push(new Response('',{status:404}));const r=await handler(executeEvent({operationId:'DOC-002',params:{documentNumber:'2025-12407'}}),mockContext);assert.equal(r.statusCode,404);assert.equal(JSON.parse(r.body).upstreamStatus,404);assert.equal(JSON.parse(r.body).error,'UPSTREAM_HTTP_ERROR');});
  await t.test('malformed 200 maps to upstream anomaly and raw text is not forwarded',async()=>{responses.push(new Response('PRIVATE_BODY_SENTINEL',{status:200}));const r=await handler(executeEvent({operationId:'DOC-002',params:{documentNumber:'2025-12407'}}),mockContext);assert.equal(r.statusCode,502);assert.equal(JSON.parse(r.body).upstreamStatus,200);assert.ok(!r.body.includes('PRIVATE_BODY'));});
  await t.test('unknown transport error is sanitized',async()=>{responses.push(new Error('PRIVATE_NETWORK_SENTINEL'));const r=await handler(executeEvent({operationId:'DOC-002',params:{documentNumber:'2025-12407'}}),mockContext);assert.equal(r.statusCode,500);assert.ok(!r.body.includes('PRIVATE_NETWORK'));});
  await t.test('unexpected network cannot escape deterministic stub; five exact SDK calls observed',()=>{assert.equal(wireCalls.length,5);assert.equal(responses.length,0);});
});
