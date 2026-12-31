import { FederalRegisterError } from "../errors";
import type { DecodedResponse } from "../transport";
import { responseContracts, type OperationId } from "./response-contracts";
import {wireOperations} from "./wire-registry";
import {checkWirePayload,isWireObject,wireHas} from "./wire-gate";
/** Response validation diagnostic; no untrusted payload, dynamic keys, URL or query in message. */
export class FederalRegisterResponseShapeError extends FederalRegisterError {
 constructor(readonly operation:OperationId,readonly location:string,readonly expected:string,readonly status:number){
  super(`Unexpected ${operation} response at ${location}: expected ${expected}`);this.name="FederalRegisterResponseShapeError";
 }
}
type Fail=(location:string,expected:string)=>never;
const failFor=(operation:OperationId,status:number):Fail=>(location,expected)=>{throw new FederalRegisterResponseShapeError(operation,location,expected,status);};
function check(operation:OperationId,value:unknown,fail:Fail,query?:string,normalized=false):void{const f=checkWirePayload(operation,value,query,normalized);if(f)fail(f.location,f.expected);}
export function validateTypedResponse(operation:OperationId,decoded:DecodedResponse,result:unknown,query?:string):void{
 if(decoded.status<200||decoded.status>=300)return;
 const fail=failFor(operation,decoded.status),o=wireOperations[operation];if(!o)fail("$","registered operation");
 if(o.format!=="json"){if(typeof result!=="string")fail("$","raw text");return;}
 if(decoded.bodyKind!=="json")fail("$","JSON payload");
 check(operation,decoded.parsedJson,fail,query);
 check(operation,result,fail,query,true);
}
const count=(v:unknown):boolean=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0;
function required(v:unknown,fields:readonly string[],at:string,fail:Fail):void{if(!isWireObject(v))fail(at,"object");for(const k of fields)if(!wireHas(v as object,k))fail(at+"."+k,"present field");}
function structuralExtras(operation:OperationId,value:unknown,fail:Fail):void{
 const o=wireOperations[operation],shape=o.shape;
 if(shape==="autocomplete"&&Array.isArray(value))value.forEach((v,i)=>required(v,["document_number","search_term_completion","entry_type"],"$["+i+"]",fail));
 if(!isWireObject(value))return;
 if(wireHas(value,"count")&&!count(value.count))fail("$.count","nonnegative integer");
 if(shape==="document-search"||shape==="pi-search"){
  required(value,["count"],"$",fail);
  if(!wireHas(value,"results")&&value.count!==0&&(!wireHas(value,"description")||wireHas(value,"total_pages")))fail("$.results","metadata-only response or results");
  if(wireHas(value,"total_pages")&&!count(value.total_pages))fail("$.total_pages","nonnegative integer");
 }
 if(shape==="pi-issue")required(value,["count","results"],"$",fail);
 if(shape==="document-batch"||shape==="pi-batch"){
  if(wireHas(value,"count")||wireHas(value,"results")||wireHas(value,"errors")){
   if(!wireHas(value,"results")&&!wireHas(value,"errors"))fail("$.results","results or partial error envelope");
   if(wireHas(value,"errors"))required(value.errors,["not_found"],"$.errors",fail);
  }
 }
 if(shape==="search-details")required(value,operation.startsWith("publicInspection")?["filters"]:["suggestions","filters"],"$",fail);
 if(shape==="issue-toc"){required(value,["agencies"],"$",fail);if(Array.isArray(value.agencies))value.agencies.forEach((v,i)=>required(v,["name","document_categories"],"$.agencies["+i+"]",fail));}
 if(shape==="clippings")required(value,["clippings","folders"],"$",fail);
 if(shape==="openapi")required(value,["openapi","info","paths"],"$",fail);
 if(shape==="topic-catalog")required(value,["meta","results"],"$",fail);
 if(shape==="notification"&&Object.keys(value).length){required(value,["active","id","identifier"],"$",fail);if(value.active!==true)fail("$.active","active notification");}
 if(shape==="facet-count-map")Object.values(value).forEach((v,i)=>{required(v,["count","name"],"$"+"{"+i+"}",fail);if(isWireObject(v)&&!count(v.count))fail("$"+"{"+i+"}.count","nonnegative integer");});
}

/** Strict CSV record quoting and rectangularity, including BOM and multiline quoted cells. */
function csv(raw:string,fail:Fail){
  const s=raw.replace(/^\uFEFF/,'');if(!s.trim()||/^\s*</.test(s))fail('$','CSV records');
  let state:'start'|'bare'|'quoted'|'after'='start', cols=1, expected=0, rowStarted=false;
  const end=()=>{if(!rowStarted)return;if(!expected)expected=cols;else if(expected!==cols)fail('$','consistent CSV record width');cols=1;state='start';rowStarted=false;};
  for(let i=0;i<s.length;i++){const c=s[i];if(state==='quoted'){if(c==='"'){if(s[i+1]==='"')i++;else state='after';}continue;}
    if(c===',' ){cols++;state='start';rowStarted=true;continue;}
    if(c==='\r'||c==='\n'){if(c==='\r'&&s[i+1]==='\n')i++;end();continue;}
    if(state==='after')fail('$','delimiter after closing CSV quote');
    if(c==='"'){if(state!=='start')fail('$','quote at CSV field boundary');state='quoted';rowStarted=true;continue;}
    state='bare';rowStarted=true;
  }
  if(state==='quoted')fail('$','closed CSV quote');end();if(!expected)fail('$','CSV record');
}

/** Bounded RSS structure check, not a general-purpose XML parser or schema validator. */
function rss(raw:string,fail:Fail){
  const s=raw.replace(/^\uFEFF/,'').trim();const stack:string[]=[];let pos=0,root=false,channel=false,closed=false;
  while(pos<s.length){if(s[pos]!=='<'){const next=s.indexOf('<',pos);const end=next<0?s.length:next;if(!stack.length&&s.slice(pos,end).trim())fail('$','no text outside RSS root');pos=end;continue;}
    if(s.startsWith('<!--',pos)){const end=s.indexOf('-->',pos+4);if(end<0)fail('$','closed XML comment');pos=end+3;continue;}

    if(s.startsWith('<![CDATA[',pos)){if(!stack.length)fail('$','CDATA inside RSS root');const end=s.indexOf(']]>',pos+9);if(end<0)fail('$','closed CDATA');pos=end+3;continue;}
    if(s.startsWith('<?',pos)){const end=s.indexOf('?>',pos+2);if(end<0)fail('$','closed XML processing instruction');pos=end+2;continue;}
    if(s.startsWith('<!',pos))fail('$','RSS without DTD or declaration');
    let end=pos+1,quote='';for(;end<s.length;end++){const c=s[end];if(quote){if(c===quote)quote='';}else if(c==='"'||c==="'")quote=c;else if(c==='>')break;else if(c==='<')fail('$','valid XML tag boundary');}if(end===s.length||quote)fail('$','closed XML tag');
    const tag=s.slice(pos+1,end).trim();pos=end+1;const closing=tag.startsWith('/');const selfClosing=tag.endsWith('/');const match=/^\/?([A-Za-z_][\w.:-]*)(?=\s|\/|$)/.exec(tag);if(!match)fail('$','XML element name');const name=match![1];
    if(closing){if(tag!==`/${name}`||stack.pop()!==name)fail('$','matched RSS end tag');if(!stack.length)closed=true;continue;}
    if(!stack.length){if(root||closed||name!=='rss')fail('$','single rss root');root=true;}else if(stack.length===1&&stack[0]==='rss'&&name==='channel')channel=true;
    if(!selfClosing)stack.push(name);else if(!stack.length)closed=true;
  }
  if(!root||!channel||!closed||stack.length)fail('$','balanced rss root with channel');
}


/** Category reports have title/preamble, a recognized rectangular annual block, and a bounded footer grammar. */
function categoryCsv(operation:OperationId,raw:string,fail:Fail):void{
 const s=raw.replace(/^\uFEFF/,""),rows:string[][]=[];let row:string[]=[],field="",state:"start"|"bare"|"quoted"|"closed"="start";
 const ef=()=>{row.push(field);field="";state="start";},er=()=>{ef();rows.push(row);row=[];};
 for(let i=0;i<s.length;i++){const ch=s[i];if(state==="quoted"){if(ch==='"'){if(s[i+1]==='"'){field+='"';i++;}else state="closed";}else field+=ch;continue;}if(ch===","){ef();continue;}if(ch==="\r"||ch==="\n"){if(ch==="\r"&&s[i+1]==="\n")i++;er();continue;}if(state==="closed")fail("$","delimiter after closing CSV quote");if(ch==='"'){if(state!=="start")fail("$","quote at field boundary");state="quoted";continue;}field+=ch;state="bare";}
 if(state==="quoted")fail("$","closed CSV field");if(field||row.length||state!=="start")er();
 const pages=operation==="categoryCounts.pageCountCsv",title=pages?"FEDERAL REGISTER PAGES PUBLISHED PER CATEGORY":"FEDERAL REGISTER DOCUMENTS PUBLISHED PER CATEGORY";
 if(rows[0]?.length!==1||rows[0][0]!==title)fail("$","recognized category report title");
 const i=rows.findIndex(r=>r[0]==="Year"&&r[1]==="Presidential Documents");if(i<0)fail("$","category report header");const width=rows[i].length;if(width!==(pages?10:8)||rows.slice(0,i).some(r=>r.length>1))fail("$","category report width");
 let n=0,last=Infinity,footer=false;for(const row of rows.slice(i+1)){if(/^\d{4}$/.test(row[0])){if(footer||row.length!==width||Number(row[0])>=last)fail("$","category data row width/order");last=Number(row[0]);n++;}else{if(row.length>1||!(/^[*\u2020\u2021]/.test(row[0]??"")||!(row[0]??"").replace(/\uFEFF/g,"").trim()))fail("$","recognized category footer");footer=true;}}if(!n)fail("$","category data rows");
}
export function validateResponseShape(operation:OperationId,decoded:DecodedResponse,queryString?:string):void {
 if(decoded.status<200||decoded.status>=300)return;
 const contract=responseContracts[operation],fail=failFor(operation,decoded.status);
 if(!contract)fail("$","registered operation response contract");
 if(contract.format==="csv"){if(operation.startsWith("categoryCounts."))categoryCsv(operation,decoded.rawText??"",fail);else csv(decoded.rawText??"",fail);return;}
 if(contract.format==="rss"){rss(decoded.rawText??"",fail);return;}
 let value:unknown=decoded.parsedJson;
 if(contract.format==="jsonp"){
  const text=(decoded.rawText??"").trim(),callback=new URLSearchParams(queryString??"").get("callback");if(!callback)fail("$","requested JSONP callback");
  const prefix=`${callback}(`,suffix=text.endsWith(");")?");":")";
  if(text.startsWith(prefix)&&text.endsWith(suffix)){try{value=JSON.parse(text.slice(prefix.length,-suffix.length));}catch{fail("$","JSON inside callback");}}
  else {try{value=JSON.parse(text);}catch{fail("$","matching JSONP wrapper");}
   if(operation!=="documents.searchJsonp"&&operation!=="issues.currentJsonp"&&!(operation==="siteNotifications.findJsonp"&&isWireObject(value)&&Object.keys(value).length===0))fail("$","matching JSONP wrapper");}
 }else if(decoded.bodyKind!=="json")fail("$","JSON payload");
 check(operation,value,fail,queryString);structuralExtras(operation,value,fail);
}
