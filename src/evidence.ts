import {parseHttpDate} from './core/internal/http-date';
/** Optional versioned evidence contract; the legacy SDK does not depend on this module. */
export type EvidenceJson=null|boolean|number|string|readonly EvidenceJson[]|{readonly [key:string]:EvidenceJson};
export const EVIDENCE_SCHEMA_VERSION=1 as const;
export interface EvidenceQueryPart {readonly rawKey:string;readonly rawValue:string|null;readonly omittedEquals:boolean;readonly redacted:boolean;}
export interface EvidenceUrl {readonly url:string|null;readonly exact:boolean;readonly query:readonly EvidenceQueryPart[];readonly redactions:readonly string[];}
export type EvidenceBody =
  |{readonly kind:'captured';readonly representation:'FETCH_RESPONSE_BODY_BYTES';readonly encoding:'base64';readonly bytes:number;readonly sha256:string;readonly base64:string}
  |{readonly kind:'external_reference';readonly representation:'FETCH_RESPONSE_BODY_BYTES'|'UTF8_REENCODED_RESPONSE_TEXT';readonly reference:string;readonly bytes:number;readonly sha256:string}
  |{readonly kind:'unavailable';readonly reason:'NOT_REQUESTED'|'SENSITIVE_REQUEST'|'ORIGIN_NOT_APPROVED'|'CLONE_UNAVAILABLE'|'LIMIT'|'TIMEOUT'|'ABORTED'|'READ_FAILURE'|'HASH_UNAVAILABLE'|'FETCH_FAILURE'};
export interface ObservedFact {readonly kind:'ObservedFact';readonly schemaVersion:1;readonly observationId:string;readonly attemptId:string;readonly sourceId:string;readonly requested:EvidenceUrl;readonly effective:EvidenceUrl|null;readonly dispatchedAt:string;readonly observedAt:string;readonly status:number|null;readonly contentType:string|null;readonly headers:Readonly<Record<string,string>>;readonly fetchState:'RESPONSE'|'REJECTED';readonly parseState:'NOT_OBSERVED'|'JSON_VALID'|'JSON_INVALID'|'NOT_JSON';readonly body:EvidenceBody;readonly limitations:readonly string[];}
export interface PresenceFact{readonly field:string;readonly state:'missing'|'null'|'present';}
export interface TransformationFact{readonly path:string;readonly sourceValue:EvidenceJson;readonly normalizedValue:EvidenceJson;readonly reason:string;}
export interface NormalizedFact<T=EvidenceJson>{readonly kind:'NormalizedFact';readonly schemaVersion:1;readonly factId:string;readonly observedIds:readonly string[];readonly sdkVersion:string;readonly decoderVersion:string;readonly data:T;readonly presence:readonly PresenceFact[];readonly transformations:readonly TransformationFact[];readonly diagnostics:readonly string[];readonly validationStatus:'legacy'|'structural'|'not_validated';}
export interface DerivedFinding<T=EvidenceJson>{readonly kind:'DerivedFinding';readonly schemaVersion:1;readonly findingId:string;readonly observedIds:readonly string[];readonly normalizedIds:readonly string[];readonly algorithmVersion:string;readonly criteria:T;readonly assumptions:readonly string[];readonly coverage:EvidenceJson;readonly confidence:'verified_scope'|'bounded'|'unknown';readonly unresolved:readonly string[];}
export interface EvidenceCaptureOptions{readonly sourceId:string;readonly runId?:string;readonly publicOrigin?:string;readonly queryValues?:'redacted'|'public';readonly captureBody?:'public';readonly maxBodyBytes?:number;readonly maxTotalBodyBytes?:number;readonly captureTimeoutMs?:number;readonly maxObservations?:number;}
export interface EvidenceCapture {readonly fetch:typeof globalThis.fetch;read():readonly ObservedFact[];omittedCount():number;}
const freeze=<T>(v:T):Readonly<T>=>Object.freeze(v);
const idPattern=/^[A-Za-z0-9_.:-]{1,128}$/;
const checkId=(v:string,name:string)=>{if(typeof v!=='string'||!idPattern.test(v))throw new TypeError(`${name} must be a bounded identifier`);return v;};
const bounded=(v:unknown,min:number,max:number,name:string)=>{if(typeof v!=='number'||!Number.isSafeInteger(v)||v<min||v>max)throw new TypeError(`${name} must be an integer ${min}..${max}`);return v;};

function freezeList<T>(values:readonly T[]):readonly T[]{return freeze(Array.from(values));}
const sensitiveKey=/(?:token|secret|password|authorization|signature|session|jwt|api.?key|access.?key|credential|cookie)/i;
const safeKey=/^(?:conditions(?:\[[A-Za-z0-9_.-]*\])*|fields(?:\[\])?|page|per_page|order|callback|format|start_date|end_date|cursor)$/;
const knownPublicOrigin='https://www.federalregister.gov';
const unavailable=(reason:Extract<EvidenceBody,{kind:'unavailable'}>['reason']):EvidenceBody=>freeze({kind:'unavailable',reason});


function publicOrigin(value:string|undefined):string{if(value===undefined)return knownPublicOrigin;let u:URL;try{u=new URL(value);}catch{throw new TypeError('publicOrigin must be an HTTP(S) origin');}if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.pathname!=='/'||u.search||u.hash||value!==u.origin)throw new TypeError('publicOrigin must be an exact credential-free origin');return u.origin;}
function sanitize(raw:string,origin:string,publicValues:boolean):EvidenceUrl{
  let u:URL;try{u=new URL(raw);if(!['http:','https:'].includes(u.protocol))throw new Error();}catch{return freeze({url:null,exact:false,query:freezeList([]),redactions:freezeList(['invalid_or_unsupported_url'])});}
  const reasons=new Set<string>();const approved=u.origin===origin;if(!approved)reasons.add('origin_path_redacted');if(u.username||u.password)reasons.add('userinfo');if(raw.includes('#'))reasons.add('fragment');
  const preFragment=raw.split('#',1)[0],q=preFragment.indexOf('?');const rawQuery=q<0?'':preFragment.slice(q+1);const parts:EvidenceQueryPart[]=[];const rebuilt:string[]=[];
  for(const part of q>=0&&rawQuery!==''?rawQuery.split('&'):[]){const eq=part.indexOf('=');const key=eq<0?part:part.slice(0,eq);const value=eq<0?null:part.slice(eq+1);let decoded='';try{decoded=decodeURIComponent(key.replace(/\+/g,' '));}catch{/* unknown key */}
    const known=safeKey.test(decoded);const opaqueCursor=decoded.toLowerCase()===`cursor`;const sensitive=sensitiveKey.test(decoded);let decodedValue='',malformedValue=false;try{decodedValue=decodeURIComponent((value??'').replace(/\+/g,' '));}catch{malformedValue=true;reasons.add('malformed_query_value');}const sensitiveValue=/(?:\b(?:bearer|basic)\s+\S+|\b(?:password|passwd|token|api[_-]?key|secret|authorization|client[_-]?secret|access[_-]?token|refresh[_-]?token|id[_-]?token|session[_-]?id|credential|cookie)\s*[:=]\s*\S+|\b(?:ghp_|github_pat_|npm_|sk-)[A-Za-z0-9_-]{8,}|\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)/i.test(decodedValue);const keyOut=known?key:'%5BREDACTED%5D';const allow=approved&&publicValues&&known&&!sensitive&&!opaqueCursor&&!sensitiveValue&&!malformedValue;
    if(!allow||!known)reasons.add(sensitive?'sensitive_query_key':sensitiveValue?'sensitive_query_value':opaqueCursor?'opaque_cursor':!known?'unknown_query_key':'query_value_redacted');
    const valueOut=allow?value:null;parts.push(freeze({rawKey:keyOut,rawValue:valueOut,omittedEquals:eq<0,redacted:!allow||!known}));rebuilt.push(keyOut+(eq<0?'':`=${allow?value??'':'%5BREDACTED%5D'}`));
  }
  const clean=u.origin+(approved?u.pathname:'/%5BREDACTED%5D')+(q<0?'':`?${rebuilt.join('&')}`);
  if(clean!==raw&&reasons.size===0)reasons.add('url_normalized');
  return freeze({url:clean,exact:clean===raw&&reasons.size===0,query:freezeList(parts),redactions:freezeList([...reasons])});
}
function selectedHeaders(headers:Headers):Readonly<Record<string,string>>{
  const out:Record<string,string>={};try{
    const media=headers.get('content-type')?.split(';')[0].trim().toLowerCase();if(media&&media.length<=100&&/^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/.test(media))out['content-type']=media;

    for(const k of ['date','retry-after']){const s=headers.get(k)?.trim();if(s&&s.length<=64&&((k==='retry-after'&&/^\d+$/.test(s)&&Number.isSafeInteger(Number(s))&&Number(s)<=Math.floor(Number.MAX_SAFE_INTEGER/1000))||parseHttpDate(s,Date.now())!==undefined))out[k]=s;}
    for(const k of ['ratelimit-limit','ratelimit-remaining','ratelimit-reset','x-ratelimit-limit','x-ratelimit-remaining','x-ratelimit-reset']){const v=headers.get(k);if(v&&/^\d{1,15}$/.test(v))out[k]=v;}
  }catch{/* optional evidence cannot alter original response */}return freeze(out);
}
function inputIdentity(input:RequestInfo|URL):string{return typeof input==='string'?input:input instanceof URL?input.href:input.url;}
function hasCredentials(input:RequestInfo|URL,init?:RequestInit):boolean{try{
  const u=new URL(inputIdentity(input));if(u.username||u.password)return true;
  const all=[new Headers(typeof input==='object'&&'headers' in input?(input as Request).headers:undefined),new Headers(init?.headers)];
  return init?.credentials==='include'||(typeof input==='object'&&'credentials' in input&&(input as Request).credentials==='include')||all.some(h=>['authorization','proxy-authorization','cookie','x-api-key','api-key'].some(k=>h.has(k)));
}catch{return true;}}
function captureSignal(input:RequestInfo|URL,init?:RequestInit):AbortSignal|undefined{return init?.signal??(typeof input==='object'&&'signal' in input?(input as Request).signal:undefined)??undefined;}
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function base64(bytes:Uint8Array):string{const chunks:string[]=[];let chunk='';for(let i=0;i<bytes.length;i+=3){const x=(bytes[i]<<16)|((bytes[i+1]??0)<<8)|(bytes[i+2]??0);chunk+=alphabet[x>>>18]+alphabet[(x>>>12)&63]+(i+1<bytes.length?alphabet[(x>>>6)&63]:'=')+(i+2<bytes.length?alphabet[x&63]:'=');if(chunk.length>=8192){chunks.push(chunk);chunk='';}}return chunks.join('')+chunk;}
async function sha256(bytes:Uint8Array):Promise<string|null>{try{if(!globalThis.crypto?.subtle)return null;return Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',new Uint8Array(bytes).buffer)),x=>x.toString(16).padStart(2,'0')).join('');}catch{return null;}}


async function readBody(response:Response,limit:number,ms:number,signal?:AbortSignal):Promise<{body:EvidenceBody;parseState:ObservedFact['parseState']}>{
  if(signal?.aborted)return {body:unavailable('ABORTED'),parseState:'NOT_OBSERVED'};
  let clone:Response;try{clone=response.clone();}catch{return {body:unavailable('CLONE_UNAVAILABLE'),parseState:'NOT_OBSERVED'};}
  const reader=clone.body?.getReader();let timer:ReturnType<typeof setTimeout>|undefined;let rejectStop!:(r:'TIMEOUT'|'ABORTED')=>void;const stop=new Promise<never>((_,rej)=>{rejectStop=rej;});const aborted=()=>rejectStop('ABORTED');
  const chunks:Uint8Array[]=[];let size=0;let finished=false;
  try{
    signal?.addEventListener('abort',aborted,{once:true});timer=setTimeout(()=>rejectStop('TIMEOUT'),ms);if(signal?.aborted){aborted();await stop;}
    if(reader)for(;;){const part=await Promise.race([reader.read(),stop]);if(part.done){finished=true;break;}if(part.value.byteLength>limit-size)return {body:unavailable('LIMIT'),parseState:'NOT_OBSERVED'};chunks.push(part.value);size+=part.value.byteLength;}else finished=true;
    const bytes=new Uint8Array(size);let offset=0;for(const part of chunks){bytes.set(part,offset);offset+=part.byteLength;}
    if(timer!==undefined)clearTimeout(timer);signal?.removeEventListener('abort',aborted);if(signal?.aborted)return {body:unavailable('ABORTED'),parseState:'NOT_OBSERVED'};const digest=await sha256(bytes);if(digest===null)return {body:unavailable('HASH_UNAVAILABLE'),parseState:'NOT_OBSERVED'};
    let parseState:ObservedFact['parseState']='NOT_JSON';const type=selectedHeaders(response.headers)['content-type'];
    if(type==='application/json'||type?.endsWith('+json')){try{JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));parseState='JSON_VALID';}catch{parseState='JSON_INVALID';}}
    return {body:freeze({kind:'captured',representation:'FETCH_RESPONSE_BODY_BYTES',encoding:'base64',bytes:size,sha256:digest,base64:base64(bytes)}),parseState};
  }catch(e){return {body:unavailable(e==='TIMEOUT'?'TIMEOUT':e==='ABORTED'?'ABORTED':'READ_FAILURE'),parseState:'NOT_OBSERVED'};}
  finally{if(timer!==undefined)clearTimeout(timer);signal?.removeEventListener('abort',aborted);if(reader){if(!finished){try{void reader.cancel().catch(()=>{});}catch{/* best effort; do not await tee cancellation */}}try{reader.releaseLock();}catch{/* response remains independently readable */}}}
}


/** A caller explicitly opts into capture; wrapper preserves original Fetch argument list and response object. */
export function createEvidenceFetch(fetchFn:typeof globalThis.fetch,options:EvidenceCaptureOptions):EvidenceCapture{
  if(typeof fetchFn!=='function'||!options||typeof options!=='object')throw new TypeError('Evidence fetch and options required');
  const sourceId=checkId(options.sourceId,'sourceId');const runId=checkId(options.runId??globalThis.crypto?.randomUUID?.()??'','runId');const origin=publicOrigin(options.publicOrigin);
  if(options.queryValues!==undefined&&options.queryValues!=='redacted'&&options.queryValues!=='public')throw new TypeError('queryValues must be redacted or public');
  if(options.captureBody!==undefined&&options.captureBody!=='public')throw new TypeError('captureBody must be public when supplied');
  const includeValues=options.queryValues==='public';const captureBody=options.captureBody==='public';
  const max=bounded(options.maxBodyBytes===undefined?1024*1024:options.maxBodyBytes,0,8*1024*1024,'maxBodyBytes');const ms=bounded(options.captureTimeoutMs===undefined?1000:options.captureTimeoutMs,1,10000,'captureTimeoutMs');const maxTotal=bounded(options.maxTotalBodyBytes===undefined?16*1024*1024:options.maxTotalBodyBytes,0,64*1024*1024,'maxTotalBodyBytes');const maxObs=bounded(options.maxObservations===undefined?1000:options.maxObservations,1,10000,'maxObservations');
  const rows=new Map<number,ObservedFact>();let index=0,omitted=0,retained=0,reserved=0;
  const wrapped:typeof globalThis.fetch=async(...args:Parameters<typeof globalThis.fetch>)=>{
    const seq=++index;if(seq>maxObs){omitted++;return fetchFn(...args);}const [input,init]=args;const dispatchedAt=new Date().toISOString();let raw='';try{raw=inputIdentity(input);}catch{/* recorded unavailable */}
    const requested=sanitize(raw,origin,includeValues);const base={kind:'ObservedFact' as const,schemaVersion:1 as const,observationId:`${runId}:obs:${seq}`,attemptId:`${runId}:attempt:${seq}`,sourceId,requested,dispatchedAt};
    let response:Response;try{response=await fetchFn(...args);}catch(error){rows.set(seq,freeze({...base,observedAt:new Date().toISOString(),effective:null,status:null,contentType:null,headers:freeze({}),fetchState:'REJECTED',parseState:'NOT_OBSERVED',body:unavailable('FETCH_FAILURE'),limitations:freezeList(['No HTTP response observed; original error propagated without message capture'])}));throw error;}
    const observedAt=new Date().toISOString();
    try{
      const effective=response.url?sanitize(response.url,origin,includeValues):null;const headers=selectedHeaders(response.headers);const media=headers['content-type']??null;const limitations:string[]=['Fetch response representation; not raw HTTP wire bytes'];
      if(!effective)limitations.push('Effective URL not exposed by Fetch response');if(!requested.exact||effective&&!effective.exact)limitations.push('URL fields redacted or normalized; not exact full query');
      let captured:{body:EvidenceBody;parseState:ObservedFact['parseState']}={body:unavailable('NOT_REQUESTED'),parseState:'NOT_OBSERVED'};

      if(captureBody){
        let approved=false;try{approved=new URL(raw).origin===origin&&(!response.url||new URL(response.url).origin===origin);}catch{/* unapproved */}
        const denied=new Set(['userinfo','sensitive_query_key','sensitive_query_value','unknown_query_key','malformed_query_value']);const sensitive=hasCredentials(input,init)||requested.redactions.some(x=>denied.has(x))||effective?.redactions.some(x=>denied.has(x));
        if(sensitive)captured={body:unavailable('SENSITIVE_REQUEST'),parseState:'NOT_OBSERVED'};else if(!approved)captured={body:unavailable('ORIGIN_NOT_APPROVED'),parseState:'NOT_OBSERVED'};else {const cap=Math.min(max,Math.max(0,maxTotal-retained-reserved));reserved+=cap;try{captured=await readBody(response,cap,ms,captureSignal(input,init));if(captured.body.kind==='captured')retained+=captured.body.bytes;}finally{reserved-=cap;}}
      }
      if(captured.body.kind!=='captured')limitations.push('Original response body bytes not retained');else limitations.push('Caller opted into public response body capture; body is exact and not content-redacted');
      rows.set(seq,freeze({...base,effective,observedAt,status:response.status,headers,contentType:media,fetchState:'RESPONSE',...captured,limitations:freezeList(limitations)}));
    }catch{omitted++;} // evidence mechanism never replaces original response
    return response;
  };
  return freeze({fetch:wrapped,read:()=>freezeList([...rows].sort((a,b)=>a[0]-b[0]).map(x=>x[1])),omittedCount:()=>omitted});
}


function cloneJson(value:unknown,seen=new Set<object>()):EvidenceJson{
  if(value===null||typeof value==='string'||typeof value==='boolean')return value;
  if(typeof value==='number'&&Number.isFinite(value))return value;
  if(typeof value!=='object'||value===null||seen.has(value))throw new TypeError('Evidence data must be acyclic JSON, with no undefined or nonfinite values');
  seen.add(value);try{
    if(Array.isArray(value)){const keys=Reflect.ownKeys(value);if(keys.length!==value.length+1)throw new TypeError('Evidence arrays must be dense JSON arrays');const result:EvidenceJson[]=[];for(let i=0;i<value.length;i++){const d=Object.getOwnPropertyDescriptor(value,String(i));if(!d||!('value' in d))throw new TypeError('Evidence arrays must use data properties');result.push(cloneJson(d.value,seen));}return freeze(result);}
    const proto=Object.getPrototypeOf(value);if(proto!==Object.prototype&&proto!==null)throw new TypeError('Evidence objects must be plain JSON objects');
    const obj:Record<string,EvidenceJson>=Object.create(null);for(const key of Reflect.ownKeys(value)){if(typeof key!=='string')throw new TypeError('Evidence JSON keys must be strings');const d=Object.getOwnPropertyDescriptor(value,key)!;if(!d.enumerable||!('value' in d))throw new TypeError('Evidence JSON uses enumerable data properties');obj[key]=cloneJson(d.value,seen);}return freeze(obj);
  }finally{seen.delete(value);}
}
function textList(list:readonly string[]|undefined):readonly string[]{if(!list)return freezeList([]);if(!Array.isArray(list)||list.some(x=>typeof x!=='string'))throw new TypeError('Evidence notes must be strings');return freezeList(list);}
function unique(values:readonly string[]):readonly string[]{return freezeList([...new Set(values)]);}
export function inspectFieldPresence(data:EvidenceJson,fields:readonly string[]):readonly PresenceFact[]{
  if(!data||typeof data!=='object'||Array.isArray(data))throw new TypeError('Presence checks require an object record');
  const o=data as Record<string,EvidenceJson>;return freezeList(unique(textList(fields)).map(field=>freeze({field,state:!Object.prototype.hasOwnProperty.call(o,field)?'missing':o[field]===null?'null':'present'} as const)));
}
export interface NormalizeOptions<T>{readonly factId:string;readonly observed:readonly ObservedFact[];readonly sdkVersion:string;readonly decoderVersion:string;readonly data:T;readonly requestedFields?:readonly string[];readonly transformations?:readonly TransformationFact[];readonly diagnostics?:readonly string[];readonly validationStatus:NormalizedFact['validationStatus'];}

export function createNormalizedFact<T>(o:NormalizeOptions<T>):NormalizedFact<T>{
  if(!o.observed.length||o.observed.some(x=>x.kind!=='ObservedFact'||x.schemaVersion!==1))throw new TypeError('NormalizedFact requires ObservedFact sources');
  if(!['legacy','structural','not_validated'].includes(o.validationStatus))throw new TypeError('Unknown validation status');
  const data=cloneJson(o.data) as T;const presence=o.requestedFields?inspectFieldPresence(data as EvidenceJson,o.requestedFields):freezeList<PresenceFact>([]);
  const transformations=freezeList((o.transformations??[]).map(x=>{if(typeof x.path!=='string'||!x.path||typeof x.reason!=='string'||!x.reason)throw new TypeError('Transformation path and reason required');return freeze({path:x.path,sourceValue:cloneJson(x.sourceValue),normalizedValue:cloneJson(x.normalizedValue),reason:x.reason});}));
  return freeze({kind:'NormalizedFact',schemaVersion:1,factId:checkId(o.factId,'factId'),observedIds:unique(o.observed.map(x=>x.observationId)),sdkVersion:checkId(o.sdkVersion,'sdkVersion'),decoderVersion:checkId(o.decoderVersion,'decoderVersion'),data,presence,transformations,diagnostics:textList(o.diagnostics),validationStatus:o.validationStatus});
}
export interface FindingOptions<T>{readonly findingId:string;readonly observed?:readonly ObservedFact[];readonly normalized?:readonly NormalizedFact<unknown>[];readonly algorithmVersion:string;readonly criteria:T;readonly assumptions?:readonly string[];readonly coverage:EvidenceJson;readonly confidence:DerivedFinding['confidence'];readonly unresolved?:readonly string[];}
export function createDerivedFinding<T>(o:FindingOptions<T>):DerivedFinding<T>{
  const observed=o.observed??[],normalized=o.normalized??[];if(!observed.length&&!normalized.length)throw new TypeError('DerivedFinding requires source records');if(observed.some(x=>x.kind!=='ObservedFact'||x.schemaVersion!==1)||normalized.some(x=>x.kind!=='NormalizedFact'||x.schemaVersion!==1))throw new TypeError('Invalid source record kind/version');
  if(!['verified_scope','bounded','unknown'].includes(o.confidence))throw new TypeError('Invalid confidence');
  return freeze({kind:'DerivedFinding',schemaVersion:1,findingId:checkId(o.findingId,'findingId'),observedIds:unique([...observed.map(x=>x.observationId),...normalized.flatMap(x=>x.observedIds)]),normalizedIds:unique(normalized.map(x=>x.factId)),algorithmVersion:checkId(o.algorithmVersion,'algorithmVersion'),criteria:cloneJson(o.criteria) as T,assumptions:textList(o.assumptions),coverage:cloneJson(o.coverage),confidence:o.confidence,unresolved:textList(o.unresolved)});
}

/** Caller supplies a reference after storing the captured bytes; this pure adapter never writes or verifies external storage. */
export function externalizeObservedBody(observed:ObservedFact,reference:string):ObservedFact{
  if(observed.kind!=='ObservedFact'||observed.schemaVersion!==1||observed.body.kind!=='captured')throw new TypeError('Only a captured ObservedFact body can be externalized');
  if(typeof reference!=='string'||!reference.trim()||reference.length>2048||/[\r\n]/.test(reference)||/[?#]/.test(reference))throw new TypeError('External evidence reference must be a bounded credential-free reference');
  try{const u=new URL(reference);if(u.username||u.password)throw new TypeError('External reference may not contain userinfo');}catch(error){if(error instanceof TypeError&&error.message==='External reference may not contain userinfo')throw error;}
  const {representation,bytes,sha256}=observed.body;
  return freeze({...observed,body:freeze({kind:'external_reference',representation,reference,bytes,sha256}),limitations:freezeList([...observed.limitations,'External storage reference supplied by caller; existence and bytes not independently verified by SDK'])});
}
