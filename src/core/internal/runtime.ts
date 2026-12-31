import {wireOperations} from "./wire-registry";
import { assertCanonicalOperationPath } from "../../request/path";
import {RequestValidationError} from "../../request/validation";
import type { OperationId } from "./response-contracts";
import { validateResponseShape, validateTypedResponse } from "./validate-response-shape";
import {executeWithPolicy} from "./policy-execution";
import type {ValidatedTransportPolicy} from "../policy";
/**
 * R2-03 Internal Client Runtime Bridge
 *
 * Module-private WeakMap registry that binds each FederalRegisterClient instance
 * to its own isolated runtime (baseUrl + fetch). This module is an internal
 * implementation detail — it is NOT re-exported from any canonical public barrel
 * (src/index.ts, src/core/index.ts, or package root).
 *
 * Repository-internal modules and repository tests may access it through
 * relative imports. It is not part of the canonical public API contract.
 *
 * Frozen architecture reference:
 * - R2-03_Internal_Transport_Architecture_Contract_Adjudication_Clarification_v1.0
 * - R0-07A_Canonical_SDK_Architecture_and_Naming_Policy_2026-09-12.md
 * - R0-07D_Response_Error_Format_Navigation_Contract_2026-09-12.md
 */

import type { FederalRegisterClient } from "../client";
import {
  decodeResponse,
  decodeJsonResponse,
  type OperationScopedDecoder,
} from "../transport";

/**
 * Internal runtime bound to a single FederalRegisterClient instance.
 * Each runtime captures the originating client's baseUrl and fetch;
 * no process-global mutable state is involved.
 */
export interface InternalClientRuntime {
  readonly jsonpCallbackValidation?: "safe";
  /**
   * Execute a request using the originating client's baseUrl and fetch.
   * Performs normal transport/decode/error classification.
   */
  execute<T = any>(
    path: string,
    queryString?: string,
    decoder?: OperationScopedDecoder,
    operation?: OperationId
  ): Promise<T>;

  /**
   * Execute an opaque absolute URL (e.g. server-provided next_page_url)
   * using the originating client's fetch. The URL is passed through
   * without parsing or reconstruction.
   */
  fetchUrl<T = any>(
    absoluteUrl: string,
    decoder?: OperationScopedDecoder
  ): Promise<T>;
}

/**
 * Module-private registry. Each client instance maps to exactly one runtime.
 * WeakMap ensures no memory leaks — when a client is garbage-collected,
 * its runtime is automatically released.
 */
const runtimes = new WeakMap<FederalRegisterClient, InternalClientRuntime>();
const rawRuntimes = new WeakMap<FederalRegisterClient, InternalClientRuntime>();

/**
 * Configuration snapshot captured at client construction time.
 */
interface ClientRuntimeConfig {
  readonly baseUrl: string;
  readonly fetch: typeof globalThis.fetch;
  readonly responseValidation?: "typed"|"structural";
  readonly transport?: ValidatedTransportPolicy;
  readonly jsonpCallbackValidation?: "safe";
  readonly strictUrl?: boolean;
}

/**
 * Initialize the internal runtime for a client instance.
 * Called exactly once from the FederalRegisterClient constructor.
 * The runtime closure captures the config values — subsequent
 * mutation of the options object has no effect.
 *
 * @throws Error if the client already has a registered runtime.
 */
export function initializeClientRuntime(
  client: FederalRegisterClient,
  config: ClientRuntimeConfig
): void {
  if (runtimes.has(client)) {
    throw new Error("Client runtime already initialized");
  }

  const { baseUrl, fetch: rawFetch, responseValidation, transport, jsonpCallbackValidation, strictUrl } = config;
  const strictCheck=(url:string):URL=>{
    const bad=()=>new RequestValidationError("Strict URL policy rejected noncanonical or cross-origin navigation.","url");
    let u:URL;try{u=new URL(url);}catch{throw bad();}
    if(u.origin!==new URL(baseUrl).origin||u.username||u.password||u.hash||/[\u0000-\u0020\u007f\\]/.test(url)||/%(?![0-9a-fA-F]{2})/.test(url)||url.split("?",1)[0]!==u.origin+u.pathname)throw bad();
    return u;
  };
  const fetchFn:typeof globalThis.fetch=strictUrl?async(input,init)=>{
    const raw=typeof input==="string"?input:input instanceof URL?input.href:input.url;
    const wanted=strictCheck(raw);const response=await rawFetch(input,{...init,redirect:"error"});
    try{if(response.redirected||(response.url&&strictCheck(response.url).href!==wanted.href))throw new RequestValidationError("Strict URL policy rejected unexpected effective URL.","url");}
    catch(error){try{void response.body?.cancel().catch(()=>{});}catch{/* best effort */}throw error;}
    return response;
  }:rawFetch;

  const makeRuntime=(rawMode:boolean):InternalClientRuntime=>({
    jsonpCallbackValidation,
    async execute<T = any>(
      path: string,
      queryString?: string,
      decoder?: OperationScopedDecoder,
      operation?: OperationId
    ): Promise<T> {
      if (responseValidation === "structural" && !operation) throw new Error("Missing operation response contract");
      const relPath = path.startsWith("/") ? path : "/" + path;
      assertCanonicalOperationPath(baseUrl, relPath);
      let finalUrl = baseUrl + relPath;
      if (queryString && queryString.length > 0) {
        const sep = finalUrl.includes("?") ? "&" : "?";
        finalUrl = finalUrl + sep + queryString;
      }
      const finish=(decoded: Awaited<ReturnType<typeof decodeResponse>>):T=>{
        const spec=operation?wireOperations[operation]:undefined;
        if(rawMode&&operation&&spec&&decoded.status>=200&&decoded.status<300&&spec.format==="json"&&decoded.bodyKind==="json")return decoded.parsedJson as T;
        const result=spec&&spec.format!=="json"&&decoded.status>=200&&decoded.status<300?(decoded.decodedText??decoded.rawText??""):(decoder?decoder(decoded):decodeJsonResponse(decoded));
        if(operation){
          if(!rawMode){validateTypedResponse(operation,decoded,result,queryString);if(responseValidation==="structural")validateResponseShape(operation,decoded,queryString);}
        }
        return result;
      };
      return transport?executeWithPolicy(fetchFn,finalUrl,transport,finish):finish(await decodeResponse(await fetchFn(finalUrl)));
    },

    async fetchUrl<T = any>(
      absoluteUrl: string,
      decoder?: OperationScopedDecoder
    ): Promise<T> {
      if(transport?.headers?.length){let origin:string;try{origin=new URL(absoluteUrl).origin;}catch{throw new RequestValidationError("Invalid absolute URL for explicit public header policy","url",undefined); }if(origin!==new URL(baseUrl).origin)throw new RequestValidationError("Explicit public header policy requires same-origin navigation","url",undefined);}
      const finish=(decoded:Awaited<ReturnType<typeof decodeResponse>>):T=>decoder?decoder(decoded):decodeJsonResponse(decoded);
      return transport?executeWithPolicy(fetchFn,absoluteUrl,transport,finish):finish(await decodeResponse(await fetchFn(absoluteUrl)));
    },
  });

  runtimes.set(client, makeRuntime(false));
  rawRuntimes.set(client, makeRuntime(true));
}

/**
 * Retrieve the internal runtime for a client instance.
 * Used by SDK operation modules and repository tests to execute
 * requests through the originating client's transport.
 *
 * @throws Error if the client does not have a registered runtime.
 */
export function getInternalClientRuntime(
  client: FederalRegisterClient
): InternalClientRuntime {
  const runtime = runtimes.get(client);
  if (!runtime) {
    throw new Error(
      "Client runtime not initialized — was the client constructed via new FederalRegisterClient()?"
    );
  }
  return runtime;
}

/** Internal only: bind an isolated service view to the original runtime's explicit raw mode. */
export function bindRawRuntime(source:FederalRegisterClient,target:FederalRegisterClient):void{
 const raw=rawRuntimes.get(source);if(!raw||!runtimes.has(target))throw Error("Client runtime not initialized");runtimes.set(target,raw);
}
