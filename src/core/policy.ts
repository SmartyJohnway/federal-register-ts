import {parseHttpDate} from './internal/http-date';
/** Phase 3B opt-in, per-client transport policy. Defaults remain legacy. */
export interface FederalRegisterRetryPolicy {
  /** Total attempts including first request, 1..10. */ readonly maxAttempts: number;
  /** Whole request plus delay budget in ms (positive, finite). */ readonly maxElapsedMs: number;
  /** Deterministic exponential delay base, default 250ms. */ readonly baseDelayMs?: number;
  /** Maximum acceptable delay (default 5000ms); a longer Retry-After stops retries, never truncates provider wait. */ readonly maxDelayMs?: number;
  /** Explicit full jitter on exponential delay only; default none. */ readonly jitter?: "none"|"full";
}
export interface FederalRegisterTransportPolicy {
  /** Attempt timeout including body acquisition. */ readonly timeoutMs?: number;
  /** Caller-owned cancellation signal; never mutated. */ readonly signal?: AbortSignal;
  /** Opt-in retries for HTTP 429/503 only. */ readonly retry?: FederalRegisterRetryPolicy;
  /** Capture selected response headers for explicit error evidence. */ readonly captureHeaders?: boolean;
  /** Bounded decoded-text diagnostic preview; no change to legacy rawText. */ readonly diagnosticPreviewChars?: number;
  /** Public request headers only, snapshotted and never captured as diagnostics. */ readonly headers?: HeadersInit;
  /** Maximum encoded request URL UTF-8 bytes; omitted is uncapped. */ readonly maxRequestUrlBytes?: number;
  /** Maximum bytes read from decoded Fetch body; omitted is uncapped. */ readonly maxResponseBytes?: number;
}
export interface ValidatedTransportPolicy {
  readonly timeoutMs?:number;readonly signal?:AbortSignal;
  readonly retry?:Readonly<Required<FederalRegisterRetryPolicy>>;
  readonly captureHeaders:boolean;readonly diagnosticPreviewChars?:number;readonly headers?:readonly (readonly [string,string])[];readonly maxRequestUrlBytes?:number;readonly maxResponseBytes?:number;
}
import {RequestValidationError} from '../request/validation';
const bad=(name:string,expected:string):never=>{throw new RequestValidationError(`${name} must be ${expected}`,name,undefined);};
function integer(v:unknown,min:number,max:number,name:string):number{if(typeof v!=='number'||!Number.isSafeInteger(v)||v<min||v>max)bad(name,`an integer ${min}..${max}`);return v as number;}

function record(v:unknown,name:string):Record<string,unknown>{if(typeof v!=='object'||v===null||Array.isArray(v)||(Object.getPrototypeOf(v)!==Object.prototype&&Object.getPrototypeOf(v)!==null))bad(name,'a plain object');return v as Record<string,unknown>;}
function keys(o:Record<string,unknown>,allowed:readonly string[],name:string){for(const k of Reflect.ownKeys(o)){const d=Object.getOwnPropertyDescriptor(o,k);if(typeof k!=='string'||!allowed.includes(k)||!d?.enumerable||!('value' in d))bad(name,'an object with supported own data properties');}for(const k in o)if(!Object.prototype.hasOwnProperty.call(o,k))bad(name,'an object without inherited enumerable options');}
const MAX_TIMER=2_147_483_647;
export function validateTransportPolicy(raw:FederalRegisterTransportPolicy|undefined):ValidatedTransportPolicy|undefined{
  if(raw===undefined)return undefined;const o=record(raw,'transport');keys(o,['timeoutMs','signal','retry','captureHeaders','diagnosticPreviewChars','headers','maxRequestUrlBytes','maxResponseBytes'],'transport');
  const timeoutMs=o.timeoutMs===undefined?undefined:integer(o.timeoutMs,1,MAX_TIMER,'transport.timeoutMs');
  const signal=o.signal===undefined?undefined:o.signal as AbortSignal;
  if(signal!==undefined&&(!signal||typeof signal.aborted!=='boolean'||typeof signal.addEventListener!=='function'||typeof signal.removeEventListener!=='function'))bad('transport.signal','an AbortSignal');
  if(o.captureHeaders!==undefined&&typeof o.captureHeaders!=='boolean')bad('transport.captureHeaders','boolean');
  const diagnosticPreviewChars=o.diagnosticPreviewChars===undefined?undefined:integer(o.diagnosticPreviewChars,0,65536,'transport.diagnosticPreviewChars');
  const maxRequestUrlBytes=o.maxRequestUrlBytes===undefined?undefined:integer(o.maxRequestUrlBytes,1,MAX_TIMER,'transport.maxRequestUrlBytes');
  const maxResponseBytes=o.maxResponseBytes===undefined?undefined:integer(o.maxResponseBytes,0,MAX_TIMER,'transport.maxResponseBytes');
  let retry:ValidatedTransportPolicy['retry'];
  if(o.retry!==undefined){const r=record(o.retry,'transport.retry');keys(r,['maxAttempts','maxElapsedMs','baseDelayMs','maxDelayMs','jitter'],'transport.retry');const maxAttempts=integer(r.maxAttempts,1,10,'transport.retry.maxAttempts');const maxElapsedMs=integer(r.maxElapsedMs,1,MAX_TIMER,'transport.retry.maxElapsedMs');const baseDelayMs=integer(r.baseDelayMs===undefined?250:r.baseDelayMs,0,MAX_TIMER,'transport.retry.baseDelayMs');const maxDelayMs=integer(r.maxDelayMs===undefined?5000:r.maxDelayMs,0,MAX_TIMER,'transport.retry.maxDelayMs');if(baseDelayMs>maxDelayMs)bad('transport.retry.baseDelayMs','no greater than maxDelayMs');const jitter=r.jitter===undefined?"none":r.jitter;if(jitter!=="none"&&jitter!=="full")bad("transport.retry.jitter","none or full");retry=Object.freeze({maxAttempts,maxElapsedMs,baseDelayMs,maxDelayMs,jitter:jitter as "none"|"full"});}
  let headers:ValidatedTransportPolicy['headers'];
  if(o.headers!==undefined){
    if(o.headers===null||typeof o.headers!=="object")bad('transport.headers','HeadersInit');
    let h:Headers;try{h=new Headers(o.headers as HeadersInit);}catch{return bad('transport.headers','valid public headers');}
    const allowed=new Set(['accept','accept-language','user-agent','cache-control','pragma','if-none-match','if-modified-since']);const entries:(readonly [string,string])[]=[];
    h.forEach((value,key)=>{if(!allowed.has(key))bad('transport.headers','allowlisted public headers');entries.push(Object.freeze([key,value] as const));});headers=Object.freeze(entries);

  }
  return Object.freeze({timeoutMs,signal,retry,captureHeaders:o.captureHeaders===true,diagnosticPreviewChars,headers,maxRequestUrlBytes,maxResponseBytes});
}

/** Retry-After wire value parsing: nonnegative decimal integer seconds or HTTP-date; never trust arbitrary Date.parse input. */
export function parseRetryAfter(value:string|null,nowMs:number):number|undefined{
  if(value===null||!Number.isFinite(nowMs))return undefined;const v=value.trim();
  if(/^\d+$/.test(v)){const n=Number(v);return Number.isSafeInteger(n)&&n<=Math.floor(Number.MAX_SAFE_INTEGER/1000)?n*1000:undefined;}
  const t=parseHttpDate(v,nowMs);return t===undefined?undefined:Math.max(0,t-nowMs);
}
