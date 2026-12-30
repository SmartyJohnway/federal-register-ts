import {RequestValidationError} from '../../request/validation';
import type {DecodedResponse} from '../transport';
import {decodeResponseCaptured} from './decoded-text';
import {parseRetryAfter,type ValidatedTransportPolicy} from '../policy';
import {FederalRegisterTransportError,FederalRegisterResponseLimitError,classifyHttpFailure,type TransportAttempt,type TransportStopReason,type DecodedTextDiagnostic} from '../reliability';
import {attachTransportFailureDetails} from './failure-evidence';
const now=()=>performance.now();
/** Count UTF-8 bytes without allocating an extra full copy of the final URL. */
function utf8Length(value:string):number{let n=0;for(const c of value){const p=c.codePointAt(0)!;n+=p<=0x7f?1:p<=0x7ff?2:p<=0xffff?3:4;}return n;}
function elapsed(start:number){return Math.max(0,Math.round(now()-start));}
const abortError=()=>new FederalRegisterTransportError('aborted');
function checkAbort(signal?:AbortSignal){if(signal?.aborted)throw abortError();}
type TimeoutKind='timeout'|'budget';
/** Race even fetch implementations that ignore the signal; consume late rejections. */
async function bounded<T>(work:(signal:AbortSignal)=>Promise<T>,signal:AbortSignal|undefined,limit:number|undefined,kind:TimeoutKind):Promise<T>{
  checkAbort(signal);const controller=new AbortController();const start=now();let timer:ReturnType<typeof setTimeout>|undefined;let cancel!:(e:Error)=>void;
  const stop=new Promise<never>((_,reject)=>{cancel=reject;});
  const abort=(e:FederalRegisterTransportError)=>{cancel(e);if(!controller.signal.aborted)controller.abort();};
  const callerAbort=()=>abort(abortError());
  signal?.addEventListener('abort',callerAbort,{once:true});
  if(limit!==undefined)timer=setTimeout(()=>abort(new FederalRegisterTransportError(kind)),Math.max(0,limit));
  try{
    if(signal?.aborted){callerAbort();await stop;}
    const task=Promise.resolve().then(()=>{checkAbort(signal);if(controller.signal.aborted)throw new FederalRegisterTransportError(kind);return work(controller.signal);});

    const result=await Promise.race([stop,task]);
    checkAbort(signal);if(limit!==undefined&&now()-start>=limit){if(!controller.signal.aborted)controller.abort();throw new FederalRegisterTransportError(kind);}
    return result;
  }finally{if(timer!==undefined)clearTimeout(timer);signal?.removeEventListener('abort',callerAbort);}
}
/** Cancellation-safe wait. No pending timer/listener remains after cancellation. */
function delay(ms:number,signal?:AbortSignal):Promise<void>{
  checkAbort(signal);if(ms<=0)return Promise.resolve();
  return new Promise((resolve,reject)=>{
    let timer:ReturnType<typeof setTimeout>;const clear=()=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);};
    const abort=()=>{clear();reject(abortError());};
    timer=setTimeout(()=>{clear();resolve();},ms);signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();
  });
}
function headersEvidence(headers:Headers|undefined):Readonly<Record<string,string>>{
  const out:Record<string,string>={};if(!headers)return Object.freeze(out);
  const content=headers.get('content-type')?.split(';')[0].trim().toLowerCase();if(content&&/^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/.test(content)&&content.length<=100)out['content-type']=content;
  const date=headers.get('date');if(date&&parseRetryAfter(date,Date.now())!==undefined&&!/^\d+$/.test(date.trim()))out.date=date.trim();
  const retry=headers.get('retry-after');if(retry&&parseRetryAfter(retry,Date.now())!==undefined&&retry.length<=64)out['retry-after']=retry.trim();
  for(const k of ['ratelimit-limit','ratelimit-remaining','ratelimit-reset','x-ratelimit-limit','x-ratelimit-remaining','x-ratelimit-reset']){const v=headers.get(k);if(v&&/^\d{1,15}$/.test(v))out[k]=v;}

  return Object.freeze(out);
}
async function diagnostic(text:string,max:number):Promise<DecodedTextDiagnostic>{
  const bytes=new TextEncoder().encode(text);let sha256:string|null=null;
  try{if(globalThis.crypto?.subtle){const hash=await globalThis.crypto.subtle.digest('SHA-256',bytes);sha256=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');}}catch{/* fidelity remains labelled; never replace original failure */}
  // Conservative shape-only preview: every non-structural code unit masked, not a secret-guessing detector.
  const preview=text.slice(0,max).replace(/[^\s{}\[\]:,<>"'()=;\/]/g,'•');
  return Object.freeze({representation:'UTF8_REENCODED_RESPONSE_TEXT',utf8Bytes:bytes.length,codeUnits:text.length,sha256,preview,truncated:text.length>max,redaction:'STRUCTURAL_ONLY'});
}


interface Captured {decoded:DecodedResponse;text:string;headers?:Headers;}
export async function executeWithPolicy<T>(
  fetchFn:typeof globalThis.fetch,url:string,policy:ValidatedTransportPolicy,finish:(decoded:DecodedResponse)=>T,
):Promise<T>{
  const start=now();const attempts:TransportAttempt[]=[];let stopReason:TransportStopReason='completed';let final:Captured|undefined;
  const retry=policy.retry;const deadline=retry?start+retry.maxElapsedMs:undefined;let finishing=false;
  try{
    checkAbort(policy.signal);
    if(policy.maxRequestUrlBytes!==undefined&&utf8Length(url)>policy.maxRequestUrlBytes)throw new RequestValidationError('Encoded request URL exceeds configured byte limit.','transport.maxRequestUrlBytes');
    for(let attempt=1;;attempt++){
      const remaining=deadline===undefined?undefined:deadline-now();
      if(remaining!==undefined&&remaining<=0){if(final){stopReason='budget';break;}throw new FederalRegisterTransportError('budget');}
      const attemptStart=now();
      const useSignal=policy.signal!==undefined||policy.timeoutMs!==undefined||remaining!==undefined;
      const limit=remaining===undefined?policy.timeoutMs:policy.timeoutMs===undefined?remaining:Math.min(remaining,policy.timeoutMs);
      const kind:TimeoutKind=remaining!==undefined&&(policy.timeoutMs===undefined||remaining<=policy.timeoutMs)?'budget':'timeout';
      const work=async(signal?:AbortSignal):Promise<Captured>=>{const init:RequestInit|undefined=policy.headers?.length?{...(signal?{signal}:{}),headers:new Headers(policy.headers.map(x=>[x[0],x[1]] as [string,string])),redirect:"error"}:signal?{signal}:undefined;const response=init?await fetchFn(url,init):await fetchFn(url);if(signal?.aborted){try{void response.body?.cancel().catch(()=>{});}catch{/* best effort */}throw abortError();}const data=await decodeResponseCaptured(response,policy.maxResponseBytes,signal);return {...data,headers:response.headers};};
      final=undefined;
      try{final=useSignal?await bounded(work,policy.signal,limit,kind):await work();}
      catch(error){const outcome=error instanceof FederalRegisterTransportError?error.kind:error instanceof FederalRegisterResponseLimitError?'response_limit':'transport_failure';attempts.push(Object.freeze({attempt,elapsedMs:elapsed(attemptStart),outcome,...(error instanceof FederalRegisterResponseLimitError&&error.status!==null?{status:error.status}:{})}));stopReason=outcome;throw error;}

      const status=final.decoded.status;const row:TransportAttempt={attempt,status,elapsedMs:elapsed(attemptStart),outcome:'response'};
      if(!retry||!(status===429||status===503)){attempts.push(Object.freeze(row));stopReason=status>=200&&status<300?'completed':'not_retryable';break;}
      if(attempt>=retry.maxAttempts){attempts.push(Object.freeze(row));stopReason='attempt_limit';break;}
      const rawRetryAfter=final.headers?.get('retry-after')??null;const retryAfter=parseRetryAfter(rawRetryAfter,Date.now());
      if(rawRetryAfter!==null&&retryAfter===undefined){attempts.push(Object.freeze(row));stopReason='retry_after_invalid';break;}
      if(retryAfter!==undefined&&retryAfter>retry.maxDelayMs){attempts.push(Object.freeze(row));stopReason='retry_after_exceeds_cap';break;}
      const exponential=Math.min(retry.maxDelayMs,retry.baseDelayMs*2**(attempt-1));const jittered=retry.jitter==="full"?Math.floor(Math.random()*(exponential+1)):exponential;const wait=Math.max(retryAfter??0,jittered);
      if(deadline!==undefined&&deadline-now()<=wait){attempts.push(Object.freeze(row));stopReason='budget';break;}
      attempts.push(Object.freeze({...row,retryDelayMs:wait}));
      try{await delay(wait,policy.signal);checkAbort(policy.signal);}catch(error){final=undefined;stopReason=error instanceof FederalRegisterTransportError?error.kind:'transport_failure';throw error;}
    }
    if(!final)throw new FederalRegisterTransportError('budget');
    finishing=true;return finish(final.decoded);
  }catch(error){
    if(error instanceof FederalRegisterTransportError)stopReason=error.kind;
    const details={attempts:Object.freeze(attempts.slice()),stopReason,elapsedMs:elapsed(start),...(finishing?{operationOutcome:classifyHttpFailure(error).category}:{})};
    let headers:Readonly<Record<string,string>>|undefined;let preview:DecodedTextDiagnostic|undefined;
    try{if(policy.captureHeaders&&final)headers=headersEvidence(final.headers);}catch{/* optional evidence cannot replace original error */}
    try{if(policy.diagnosticPreviewChars!==undefined&&final)preview=await diagnostic(final.text,policy.diagnosticPreviewChars);}catch{/* optional evidence cannot replace original error */}
    attachTransportFailureDetails(error,{...details,...(headers?{headers}:{}),...(preview?{diagnostic:preview}:{})});
    throw error;
  }
}
