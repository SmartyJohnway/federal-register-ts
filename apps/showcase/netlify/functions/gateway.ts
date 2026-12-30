import type { Handler, HandlerEvent, HandlerContext, HandlerResponse } from '@netlify/functions';
import { FederalRegisterClient, FederalRegisterHttpError, RequestValidationError, PublicInspectionIssueConditionError } from 'federal-register-ts';
import { INSTALLED_SDK_VERSION } from '../../src/data/sdkVersion';
import canonicalRegistry from '../../src/data/canonicalRegistry.json';
import { executeOperation, isRunnable } from '../../src/lib/executor';

// Instantiate FederalRegisterClient for live Node.js 24 runtime execution
const sdkClient = new FederalRegisterClient();
/** Strictly selected retry metadata; never expose arbitrary upstream headers. */
function safeRetryAfter(value: string | null): string | undefined {
  if (value === null) return undefined;
  const v = value.trim();
  if (/^\d{1,10}$/.test(v)) return v;
  const time = Date.parse(v);
  if (v.length <= 64 && Number.isFinite(time) && new Date(time).toUTCString() === v) return v;
  return undefined;
}
function requestClient() {
  let last: {status: number; retryAfter?: string} | undefined;
  const fetch: typeof globalThis.fetch = async (...args) => {
    const response = await globalThis.fetch(...args);
    last = {status: response.status, retryAfter: safeRetryAfter(response.headers.get('retry-after'))};
    return response;
  };
  return {client: new FederalRegisterClient({fetch}), evidence: () => last};
}
function errorResponse(error: unknown, observed: {status: number;retryAfter?: string} | undefined): {statusCode:number;code:string;message:string;upstreamStatus?:number;retryAfter?:string} {
  if (error instanceof RequestValidationError) return {statusCode:400,code:'REQUEST_VALIDATION_ERROR',message:'SDK rejected the request parameters'};
  if (error instanceof FederalRegisterHttpError) {
    const status=error.status;
    if (Number.isInteger(status) && status>=400 && status<=599) {
      return {statusCode:status,code:'UPSTREAM_HTTP_ERROR',message:'Federal Register returned an HTTP error',upstreamStatus:status,retryAfter:observed?.status===status&&(status===429||status===503)?observed.retryAfter:undefined};
    }
    return {statusCode:502,code:'UPSTREAM_RESPONSE_ANOMALY',message:'Federal Register returned an unexpected response',upstreamStatus:status};
  }
  if (error instanceof PublicInspectionIssueConditionError) return {statusCode:502,code:'UPSTREAM_RESPONSE_ANOMALY',message:'Federal Register returned an issue condition error',upstreamStatus:200};
  return {statusCode:500,code:'EXECUTION_ERROR',message:'SDK execution failed'};
}

export interface OperationDescriptor {
  id: string;
  namespace: string;
  path: string;
  method: string;
  tier: string;
  paramReq: string;
  params: string;
  returns: string;
  trade: boolean;
  desc: string;
  runnable: boolean;
}

// Explicit static allowlist mapping operation ID to operation metadata
export const STATIC_OPERATION_ALLOWLIST: ReadonlyMap<string, OperationDescriptor> = new Map(
  canonicalRegistry.map((item) => [
    item.id,
    {
      id: item.id,
      namespace: item.ns,
      path: item.path,
      method: item.method,
      tier: item.tier,
      paramReq: item.paramReq,
      params: item.params,
      returns: item.returns,
      trade: item.trade,
      desc: item.desc,
      runnable: isRunnable(item.id),
    },
  ])
);

export const handler: Handler = async (
  event: HandlerEvent,
  _context: HandlerContext
): Promise<HandlerResponse> => {
  const { path, httpMethod, queryStringParameters, body } = event;

  const headers = {
    'Content-Type': 'application/json',
    'X-SDK-Version': INSTALLED_SDK_VERSION,
    'X-Runtime': `Node.js ${process.versions.node}`,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };

  if (httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers,
      body: '',
    };
  }

  // Route: /api/health
  if (path.endsWith('/health') || queryStringParameters?.action === 'health') {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        status: 'healthy',
        runtime: process.version,
        sdkInitialized: Boolean(sdkClient),
        sdkVersion: INSTALLED_SDK_VERSION,
        allowedOperationsCount: STATIC_OPERATION_ALLOWLIST.size,
        runnableOperationsCount: Array.from(STATIC_OPERATION_ALLOWLIST.values()).filter((o) => o.runnable).length,
        timestamp: new Date().toISOString(),
      }),
    };
  }

  // Route: /api/operations (List all allowlisted operations)
  if (path.endsWith('/operations') || queryStringParameters?.action === 'operations') {
    const list = Array.from(STATIC_OPERATION_ALLOWLIST.values());
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        total: list.length,
        operations: list,
      }),
    };
  }

  // Route: POST /api/execute or ?action=execute (Safe Developer Execution Gateway)
  if (
    httpMethod === 'POST' ||
    path.endsWith('/execute') ||
    queryStringParameters?.action === 'execute'
  ) {
    let payload: { operationId?: string; params?: Record<string, unknown> } = {};
    if (event.isBase64Encoded) return {statusCode:400,headers,body:JSON.stringify({error:'INVALID_JSON',message:'Request requires a JSON object body'})};
    if (body) {
      try {
        const parsed: unknown = JSON.parse(body);
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return {statusCode:400,headers,body:JSON.stringify({error:'INVALID_REQUEST',message:'Request body must be a JSON object'})};
        payload = parsed as typeof payload;
        if (payload.operationId !== undefined && (typeof payload.operationId !== 'string' || !payload.operationId.trim())) return {statusCode:400,headers,body:JSON.stringify({error:'INVALID_REQUEST',message:'operationId must be a nonempty string'})};
        if (payload.params !== undefined && (payload.params === null || typeof payload.params !== 'object' || Array.isArray(payload.params))) return {statusCode:400,headers,body:JSON.stringify({error:'INVALID_REQUEST',message:'params must be a JSON object when supplied'})};
      } catch {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({
            error: 'INVALID_JSON',
            message: 'Request body must be valid JSON',
          }),
        };
      }
    }

    const operationId = payload.operationId || queryStringParameters?.operationId || queryStringParameters?.id;
    if (!operationId) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          error: 'MISSING_OPERATION_ID',
          message: 'operationId is required for execution',
        }),
      };
    }

    const op = STATIC_OPERATION_ALLOWLIST.get(operationId);
    if (!op) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({
          error: 'OPERATION_NOT_FOUND',
          message: 'Operation is not found in the canonical allowlist',
        }),
      };
    }

    if (!isRunnable(operationId)) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          error: 'OPERATION_NOT_RUNNABLE',
          message: `Operation '${operationId}' is Tier C (Documented Only) and cannot be executed via Developer Gateway`,
        }),
      };
    }

    const startTime = performance.now();
    const scoped=requestClient();
    try {
      const result = await executeOperation(scoped.client, operationId, payload.params);
      const elapsedMs = Math.round(performance.now() - startTime);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          operationId,
          elapsedMs,
          data: result,
          timestamp: new Date().toISOString(),
        }),
      };
    } catch (err: unknown) {
      const elapsedMs = Math.round(performance.now() - startTime);
      const mapped=errorResponse(err,scoped.evidence());
      return {
        statusCode:mapped.statusCode,
        headers:{...headers,...(mapped.retryAfter?{'Retry-After':mapped.retryAfter}:{})},
        body:JSON.stringify({success:false,error:mapped.code,operationId,elapsedMs,message:mapped.message,...(mapped.upstreamStatus!==undefined?{upstreamStatus:mapped.upstreamStatus}:{}),...(mapped.retryAfter?{retryAfter:mapped.retryAfter}:{})}),
      };
    }
  }

  // Route: /api/operation?id=DOC-001 (Lookup specific operation safely)
  const operationId = queryStringParameters?.id;
  if (operationId) {
    const op = STATIC_OPERATION_ALLOWLIST.get(operationId);
    if (!op) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({
          error: 'OPERATION_NOT_ALLOWLISTED',
          message: 'Operation is not present in the static allowlist',
        }),
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        operation: op,
        serverBoundary: 'Netlify Functions Node.js 24',
        allowlistEnforced: true,
      }),
    };
  }

  // Default gateway info response
  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      name: 'federal-register-ts-showcase-gateway',
      version: INSTALLED_SDK_VERSION,
      nodeVersion: process.version,
      allowlistOperations: STATIC_OPERATION_ALLOWLIST.size,
      runnableOperations: Array.from(STATIC_OPERATION_ALLOWLIST.values()).filter((o) => o.runnable).length,
      documentation: 'Static Allowlist Gateway for Federal Register SDK Showcase',
    }),
  };
};
