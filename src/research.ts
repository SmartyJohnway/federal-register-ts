/** Optional bounded Research Layer; Core has no dependency on this module. */
import {FederalRegisterClient,type FederalRegisterClientOptions} from './core/client';
import type {FederalRegisterRetryPolicy} from './core/policy';
import {getInternalClientRuntime} from './core/internal/runtime';
import {decodeJsonResponse} from './core/transport';
import {validateResponseShape} from './core/internal/validate-response-shape';
import type {DocumentSearchParams} from './request/types';
import {QuerySerializer} from './request/serializer';
import type {ObservedDocumentProjection} from './services/observed-models';
import {createEvidenceFetch,createNormalizedFact,createDerivedFinding,type EvidenceCaptureOptions,type ObservedFact,type NormalizedFact,type DerivedFinding,type EvidenceJson} from './evidence';
export type ResearchStopReason='COMPLETE'|'PAGE_LIMIT'|'ITEM_LIMIT'|'TIME_LIMIT'|'CYCLE'|'UPSTREAM_ERROR'|'INCOMPLETE'|'ABORTED';
export interface DocumentResearchRequest{readonly search?:DocumentSearchParams;readonly maxPages:number;readonly maxItems:number;readonly maxElapsedMs:number;readonly retry?:FederalRegisterRetryPolicy;readonly signal?:AbortSignal;readonly maxRequestUrlBytes?:number;readonly maxResponseBytes?:number;}
export interface DocumentResearchOptions{readonly sdkVersion:string;readonly baseUrl?:string;readonly fetch?:typeof globalThis.fetch;readonly sourceId?:string;readonly runId?:string;readonly evidence?:Pick<EvidenceCaptureOptions,'queryValues'|'captureBody'|'maxBodyBytes'|'maxTotalBodyBytes'|'captureTimeoutMs'>;}
export interface DocumentResearchResult{readonly stopReason:ResearchStopReason;readonly complete:boolean;readonly documents:readonly ObservedDocumentProjection[];readonly pages:number;readonly scannedRows:number;readonly duplicates:number;readonly unidentified:number;readonly reportedCount:number|null;readonly elapsedMs:number;readonly issues:readonly string[];readonly observations:readonly ObservedFact[];readonly normalized:readonly NormalizedFact<unknown>[];readonly finding:DerivedFinding<unknown>|null;}
class CursorPolicyError extends Error{constructor(){super('Research cursor origin/path policy rejected URL');this.name='CursorPolicyError';}}
const reject=():never=>{throw new CursorPolicyError();};
function integer(v:number,min:number,max:number,name:string){if(!Number.isSafeInteger(v)||v<min||v>max)throw new TypeError(`${name} must be an integer ${min}..${max}`);return v;}
function rawPath(raw:string):string{const m=/^https?:\/\/[^/?#]+(\/[^?#]*)?(?:\?[^#]*)?$/i.exec(raw);if(!m)reject();return m![1]??'/';}
function safeAbsolute(raw:string):URL{if(typeof raw!=='string'||raw.length>32768||/[\u0000-\u0020\u007f\\#]/.test(raw)||/%(?![0-9a-fA-F]{2})/.test(raw))reject();let u:URL;try{u=new URL(raw);}catch{return reject();}if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.hash||rawPath(raw)!==u.pathname)reject();return u;}

export function createDocumentCursorPolicy(baseUrl='https://www.federalregister.gov/api/v1'){
  const base=safeAbsolute(baseUrl);if(baseUrl.includes('?'))reject();const basePath=base.pathname.replace(/\/+$/,'');const paths=new Set([`${basePath}/documents`,`${basePath}/documents.json`]);
  function check(raw:string):URL{const u=safeAbsolute(raw);if(u.origin!==base.origin||!paths.has(u.pathname))reject();return u;}
  return Object.freeze({origin:base.origin,check});
}
/** A provider link may carry an opaque cursor but must not explicitly change research filters. */
function checkCursorScope(initial:string,next:URL){
 const baseline=new URL(initial).searchParams;const candidate=next.searchParams;const opaque=candidate.has('cursor');
 const nav=new Set(['page','per_page','cursor','format']);
 const keys=(p:URLSearchParams)=>{const result=new Set<string>();p.forEach((_,k)=>result.add(k));return result;};
 const values=(p:URLSearchParams,k:string)=>JSON.stringify(p.getAll(k));
 for(const k of keys(candidate)){
   if(nav.has(k))continue;if(!baseline.has(k)||values(baseline,k)!==values(candidate,k))reject();
 }
 if(!opaque)for(const k of keys(baseline))if(!nav.has(k)&&values(baseline,k)!==values(candidate,k))reject();
 for(const k of ['page','per_page','cursor','format'])if(candidate.getAll(k).length>1)reject();
 if(candidate.has('format')&&candidate.get('format')!=='json')reject();
 if(candidate.has('page')&&(!/^\d+$/.test(candidate.get('page')!)||Number(candidate.get('page'))<1||!Number.isSafeInteger(Number(candidate.get('page')))))reject();
 if(candidate.has('per_page')){const v=candidate.get('per_page')!;if(!/^\d+$/.test(v)||Number(v)<1||Number(v)>2000||baseline.has('per_page')&&baseline.get('per_page')!==v)reject();}
 if(opaque&&!candidate.get('cursor'))reject();
}
const object=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const validCount=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
const elapsed=(start:number)=>Math.max(0,Math.round(performance.now()-start));


export async function researchDocuments(request:DocumentResearchRequest,options:DocumentResearchOptions):Promise<DocumentResearchResult>{
  const maxPages=integer(request.maxPages,1,1000,'maxPages'),maxItems=integer(request.maxItems,1,100000,'maxItems'),maxElapsedMs=integer(request.maxElapsedMs,1,2147483647,'maxElapsedMs');
  if(typeof options.sdkVersion!=='string'||!/^[A-Za-z0-9_.:-]{1,128}$/.test(options.sdkVersion))throw new TypeError('Explicit SDK version required');
  if(request.search)QuerySerializer.serializeDocumentSearchParams(request.search);
  const fields=request.search?.fields;if(fields&&fields.length&&!fields.includes('document_number'))throw new TypeError('Research explicit fields must include document_number');
  const baseUrl=options.baseUrl??'https://www.federalregister.gov/api/v1';const policy=createDocumentCursorPolicy(baseUrl);const fetchFn=options.fetch??globalThis.fetch;if(typeof fetchFn!=='function')throw new TypeError('Fetch function required');
  const runId=options.runId??globalThis.crypto?.randomUUID?.();if(!runId||!/^[A-Za-z0-9_.:-]{1,80}$/.test(runId))throw new TypeError('Research runId must be a bounded identifier');
  const start=performance.now();const control=new AbortController();let timedOut=false;const callerAbort=()=>control.abort();
  let initialIdentity:string|undefined;
  const guarded:typeof globalThis.fetch=async(input,init)=>{const raw=typeof input==='string'?input:input instanceof URL?input.href:input.url;const requested=policy.check(raw);if(!initialIdentity)initialIdentity=requested.href;const response=await fetchFn(input,{...init,redirect:'error',credentials:'omit'});if(response.redirected)reject();if(response.url&&policy.check(response.url).href!==requested.href)reject();return response;};
  const requestedEvidenceCap=options.evidence?.maxBodyBytes??1024*1024;
  const cappedEvidence=request.maxResponseBytes!==undefined&&Number.isSafeInteger(request.maxResponseBytes)&&request.maxResponseBytes>=0&&Number.isSafeInteger(requestedEvidenceCap)&&requestedEvidenceCap>=0&&requestedEvidenceCap<=8*1024*1024?{maxBodyBytes:Math.min(request.maxResponseBytes,requestedEvidenceCap)}:{};
  const capture=createEvidenceFetch(guarded,{...options.evidence,...cappedEvidence,sourceId:options.sourceId??'federal-register',runId,publicOrigin:policy.origin,maxObservations:Math.min(10000,maxPages*(request.retry?.maxAttempts??1))});
  const clientOptions:FederalRegisterClientOptions={baseUrl,fetch:capture.fetch,responseValidation:'structural',transport:{signal:control.signal,retry:request.retry,maxRequestUrlBytes:request.maxRequestUrlBytes,maxResponseBytes:request.maxResponseBytes}};
  const client=new FederalRegisterClient(clientOptions);
  const docs:ObservedDocumentProjection[]=[];const normalized:NormalizedFact<unknown>[]=[];const ids=new Set<string>();const urls=new Set<string>();const issues=new Set<string>();if((request.search?.page??1)>1)issues.add('Research starts after first page; full query coverage unproven');let pages=0,scannedRows=0,duplicates=0,unidentified=0,reportedCount:number|null=null,reportedPages:number|null=null;let stop:ResearchStopReason='INCOMPLETE';let next:string|undefined;
  const cancelled=():ResearchStopReason|undefined=>request.signal?.aborted?'ABORTED':timedOut||performance.now()-start>=maxElapsedMs?'TIME_LIMIT':undefined;

  request.signal?.addEventListener('abort',callerAbort,{once:true});if(request.signal?.aborted)callerAbort();const timer=setTimeout(()=>{timedOut=true;control.abort();},Math.max(0,maxElapsedMs-(performance.now()-start)));
  try{
    for(;;){
      const reason=cancelled();if(reason){stop=reason;break;}
      if(pages>=maxPages){stop='PAGE_LIMIT';break;}if(docs.length>=maxItems){stop='ITEM_LIMIT';break;}
      const before=capture.read().length;let page:unknown;
      if(next===undefined)page=await client.documents.search(request.search);else{const parsed=policy.check(next);if(urls.has(parsed.href)){stop='CYCLE';issues.add('Repeated cursor identity');break;}urls.add(parsed.href);page=await getInternalClientRuntime(client).fetchUrl(next,d=>{const result=decodeJsonResponse(d);validateResponseShape('documents.search',d);return result;});}
      if(initialIdentity)urls.add(initialIdentity);pages++;
      const sources=capture.read().slice(before);let sourcePage:unknown=page;
      if(sources.length&&sources[sources.length-1].fetchState==='RESPONSE'&&sources[sources.length-1].status!==null&&sources[sources.length-1].status!>=200&&sources[sources.length-1].status!<300&&object(page)){
        // Normalize only relevant public result fields; never copy the opaque cursor into normalized metadata.
        const selected={count:page.count,...(Object.prototype.hasOwnProperty.call(page,'total_pages')?{total_pages:page.total_pages}:{}),...(Object.prototype.hasOwnProperty.call(page,'results')?{results:page.results}:{}),next_state:!Object.prototype.hasOwnProperty.call(page,'next_page_url')?'missing':page.next_page_url===null?'null':'present'};
        const fact=createNormalizedFact({factId:`${runId}:page:${pages}`,observed:sources,sdkVersion:options.sdkVersion,decoderVersion:'documents-search-structural-v1',data:selected,validationStatus:'structural',diagnostics:['Raw next/previous cursor URLs intentionally excluded from normalized facts; source observation preserves declared capture fidelity']});normalized.push(fact);sourcePage={...(fact.data as Record<string,unknown>),next_page_url:page.next_page_url};
      }else{issues.add('Successful page observation unavailable; page not admitted');stop='INCOMPLETE';break;}
      if(!object(sourcePage)||!validCount(sourcePage.count)){issues.add('Count unavailable or invalid');stop='INCOMPLETE';break;}
      const count=sourcePage.count;if(reportedCount===null)reportedCount=count;else if(reportedCount!==count)issues.add('Reported count changed between pages');if(count>=10000)issues.add('Reported count reaches known upstream cap; exhaustiveness unproven');
      if(validCount(sourcePage.total_pages)){if(reportedPages===null)reportedPages=sourcePage.total_pages;else if(reportedPages!==sourcePage.total_pages)issues.add('Reported total pages changed');}
      const rows=sourcePage.results;if(!Array.isArray(rows)){if(count!==0){issues.add('Metadata-only response with nonzero reported count');stop='INCOMPLETE';break;}}else{
        let hitLimit=false;for(const row of rows){if(!object(row)){issues.add('Non-object result');continue;}const id=typeof row.document_number==='string'&&row.document_number.trim()?row.document_number:undefined;if(id&&ids.has(id)){scannedRows++;duplicates++;continue;}if(docs.length>=maxItems){hitLimit=true;break;}scannedRows++;if(id)ids.add(id);else{unidentified++;issues.add('Result lacks stable document_number');}docs.push(row as ObservedDocumentProjection);}if(hitLimit){stop='ITEM_LIMIT';break;}
      }

      const cancelAfter=cancelled();if(cancelAfter){stop=cancelAfter;break;}
      const cursor=sourcePage.next_page_url;
      if(cursor===null||cursor===undefined){if(reportedCount!==docs.length||reportedPages!==null&&reportedPages!==pages&&!(reportedCount===0&&reportedPages===0&&pages===1)||duplicates>0||unidentified>0||capture.omittedCount()>0||issues.size){if(reportedCount!==docs.length)issues.add('Exhaustion does not reconcile with reported count');if(reportedPages!==null&&reportedPages!==pages&&!(reportedCount===0&&reportedPages===0&&pages===1))issues.add('Exhaustion does not reconcile with reported pages');if(duplicates>0)issues.add('Duplicate results across pages');if(capture.omittedCount())issues.add('Observation capacity exceeded');stop='INCOMPLETE';}else stop='COMPLETE';break;}
      if(typeof cursor!=='string'||cursor.length===0){issues.add('Invalid next-page URL');stop='INCOMPLETE';break;}
      try{const parsed=policy.check(cursor);if(initialIdentity)checkCursorScope(initialIdentity,parsed);if(urls.has(parsed.href)){issues.add('Repeated cursor identity');stop='CYCLE';break;}}catch{issues.add('Next-page URL rejected by origin/path policy');stop='INCOMPLETE';break;}
      next=cursor;
    }
  }catch(error){stop=cancelled()??(error instanceof CursorPolicyError?'INCOMPLETE':'UPSTREAM_ERROR');issues.add(error instanceof CursorPolicyError?'Fetch URL/effective URL policy rejected':stop==='UPSTREAM_ERROR'?'Upstream or decoder failure; no semantic absence inferred':stop);
  }finally{clearTimeout(timer);request.signal?.removeEventListener('abort',callerAbort);}
  const observations=capture.read();const finding=observations.length?createDerivedFinding({findingId:`${runId}:finding`,observed:observations,normalized,algorithmVersion:'document-research-v1',criteria:{operation:'documents.search',requested:observations[0].requested,limits:{maxPages,maxItems,maxElapsedMs}},coverage:{pages,scannedRows,duplicates,unidentified,uniqueIdentified:ids.size,reportedCount,stopReason:stop,complete:stop==='COMPLETE'} as EvidenceJson,assumptions:['document_number is stable identity within this observed search','Upstream count and next-page exhaustion do not establish availability beyond reported cap'],confidence:stop==='COMPLETE'?'verified_scope':'bounded',unresolved:[...issues]}):null;
  return Object.freeze({stopReason:stop,complete:stop==='COMPLETE',documents:Object.freeze(docs.slice()),pages,scannedRows,duplicates,unidentified,reportedCount,elapsedMs:elapsed(start),issues:Object.freeze([...issues]),observations,normalized:Object.freeze(normalized.slice()),finding});
}
