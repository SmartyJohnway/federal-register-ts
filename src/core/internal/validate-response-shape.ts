import { FederalRegisterError } from '../errors';
import type { DocumentFieldMap, PublicInspectionFieldMap, AgencyFieldMap, TopicFieldMap } from '../../services/models';
import type { DecodedResponse } from '../transport';
import { responseContracts, type OperationId, type ResponseShape } from './response-contracts';

/** Structural validation only, opt-in. Never embeds payload/URL/query in diagnostics. */
export class FederalRegisterResponseShapeError extends FederalRegisterError {
  constructor(readonly operation: OperationId, readonly location: string, readonly expected: string, readonly status: number) {
    super(`Unexpected ${operation} response at ${location}: expected ${expected}`);
    this.name='FederalRegisterResponseShapeError';
  }
}
type Obj = Record<string, unknown>;
const isObject=(v:unknown):v is Obj=>typeof v==='object'&&v!==null&&!Array.isArray(v);
const string=(v:unknown):v is string=>typeof v==='string';
const number=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const count=(v:unknown):boolean=>number(v)&&Number.isSafeInteger(v)&&v>=0;
const nullable=(fn:(v:unknown)=>boolean)=>(v:unknown)=>v===null||fn(v);
const arrayOf=(fn:(v:unknown)=>boolean)=>(v:unknown)=>Array.isArray(v)&&v.every(fn);
const has=(o:Obj,k:string)=>Object.prototype.hasOwnProperty.call(o,k);
type Check=(v:unknown)=>boolean;
type Fields=Readonly<Record<string,Check>>;
const strList=arrayOf(string), numList=arrayOf(number), objList=arrayOf(isObject);
const bool=(v:unknown)=>typeof v==='boolean';
const docFields:Readonly<Record<keyof DocumentFieldMap,Check>>={
  abstract:nullable(string),action:nullable(string),agencies:objList,agency_names:strList,body_html_url:nullable(string),
  cfr_references:arrayOf(v=>isObject(v)&&number(v.title)&&nullable(x=>number(x)||string(x))(v.part)&&nullable(number)(v.chapter)&&nullable(string)(v.citation_url)),
  citation:string,comment_url:nullable(string),comments_close_on:nullable(string),correction_of:nullable(string),corrections:strList,dates:nullable(string),disposition_notes:nullable(string),docket_id:nullable(string),docket_ids:strList,
  dockets:nullable(v=>arrayOf(string)(v)||objList(v)),document_number:string,effective_on:nullable(string),end_page:number,excerpts:nullable(string),executive_order_notes:nullable(string),executive_order_number:nullable(string),
  explanation:nullable(v=>string(v)||isObject(v)),full_text_xml_url:nullable(string),html_url:string,images:nullable(isObject),images_metadata:nullable(isObject),json_url:string,mods_url:nullable(string),not_received_for_publication:nullable(bool),page_length:number,
  page_views:isObject,pdf_url:nullable(string),president:nullable(isObject),presidential_document_number:nullable(string),proclamation_number:nullable(string),public_inspection_pdf_url:nullable(string),publication_date:string,raw_text_url:nullable(string),
  regulation_id_number_info:nullable(isObject),regulation_id_numbers:strList,regulations_dot_gov_info:isObject,regulations_dot_gov_url:nullable(string),significant:nullable(bool),signing_date:nullable(string),start_page:number,subtype:nullable(string),title:string,toc_doc:nullable(string),toc_subject:nullable(string),topics:strList,type:string,volume:number,
};
const piFields:Readonly<Record<keyof PublicInspectionFieldMap,Check>>={
  agencies:objList,agency_letters:objList,agency_names:nullable(strList),docket_numbers:strList,document_number:string,editorial_note:nullable(string),excerpts:nullable(string),filed_at:nullable(string),filing_type:v=>v==='special'||v==='regular',
  html_url:string,json_url:string,last_public_inspection_issue:nullable(string),num_pages:nullable(number),page_views:nullable(isObject),pdf_file_name:nullable(string),pdf_file_size:nullable(number),pdf_updated_at:nullable(string),pdf_url:string,publication_date:nullable(string),raw_text_url:string,subject_1:nullable(string),subject_2:nullable(string),subject_3:nullable(string),title:string,toc_doc:string,toc_subject:string,type:nullable(string),
};
const agencyFields:Readonly<Record<keyof AgencyFieldMap|"json_url",Check>>={id:number,parent_id:nullable(number),name:string,slug:string,short_name:nullable(string),child_ids:numList,child_slugs:strList,url:string,json_url:string,description:nullable(string),agency_url:nullable(string),logo:nullable(isObject),recent_articles_url:string};
const topicFields:Readonly<Record<keyof TopicFieldMap,Check>>={name:string,slug:string,url:string};

type Fail=(location:string,expected:string)=>never;
function requireObject(v:unknown, at:string,fail:Fail):Obj { if(!isObject(v))fail(at,'object'); return v as Obj; }
function fields(v:unknown, schema:Fields, at:string,fail:Fail,required:readonly string[]=[]):Obj{
  const o=requireObject(v,at,fail);
  for(const key of required)if(!has(o,key))fail(`${at}.${key}`,'present field');
  for(const [key,check] of Object.entries(schema))if(has(o,key)&&!check(o[key]))fail(`${at}.${key}`,'documented field type');
  return o;
}
function items(v:unknown, at:string,fail:Fail,each:(v:unknown,at:string)=>void):void{
  if(!Array.isArray(v))fail(at,'array'); (v as unknown[]).forEach((x,i)=>each(x,`${at}[${i}]`));
}
function map(v:unknown,at:string,fail:Fail,each:(v:unknown,at:string)=>void){
  const o=requireObject(v,at,fail);Object.values(o).forEach((x,i)=>each(x,`${at}{${i}}`)); // dynamic keys may contain untrusted strings
}
function search(v:unknown,schema:Fields,at:string,fail:Fail){
  const o=fields(v,{count,description:string,is_neural:x=>typeof x==='boolean',total_pages:count,next_page_url:nullable(string),previous_page_url:nullable(string)},at,fail,['count']);
  if(has(o,'results'))items(o.results,`${at}.results`,fail,(x,p)=>{fields(x,schema,p,fail);});
  else if(o.count!==0 && (!has(o,'description') || has(o,'total_pages')))fail(`${at}.results`,'metadata-only response or results');
}
function batch(v:unknown,schema:Fields,at:string,fail:Fail,allowSingle:boolean){
  const o=requireObject(v,at,fail);
  if(!has(o,'results')&&!has(o,'errors')&&!has(o,'count')&&allowSingle){fields(o,schema,at,fail);return;}
  if(has(o,'count')&&!count(o.count))fail(`${at}.count`,'nonnegative integer');
  if(has(o,'results'))items(o.results,`${at}.results`,fail,(x,p)=>{fields(x,schema,p,fail);});
  else if(!has(o,'errors'))fail(`${at}.results`,'results or partial error envelope');
  if(has(o,'errors'))fields(o.errors,{not_found:strList},`${at}.errors`,fail,['not_found']);
}

function validateJson(operation:OperationId,shape:ResponseShape,value:unknown,fail:Fail):void{
  const root='$';
  // A successful HTTP status must not make an explicit provider error envelope valid.
  if(isObject(value)&&number(value.status)&&value.status>=400&&(string(value.message)||string(value.error)||string(value.errors)))fail(root,'successful response rather than provider error envelope');
  switch(shape){
    case 'document': fields(value,docFields,root,fail);return;
    case 'pi-document':fields(value,piFields,root,fail);return;
    case 'document-search':search(value,docFields,root,fail);return;
    case 'pi-search':search(value,piFields,root,fail);return;
    case 'document-batch':batch(value,docFields,root,fail,operation==='documents.findMany'||operation==='documents.findManyJsonp');return;
    case 'pi-batch':batch(value,piFields,root,fail,true);return;
    case 'pi-issue': {const o=fields(value,{count,special_filings_updated_at:nullable(string),regular_filings_updated_at:nullable(string)},root,fail,['count','results']);items(o.results,'$.results',fail,(v,p)=>{fields(v,piFields,p,fail);});return;}
    case 'agency':fields(value,agencyFields,root,fail);return;
    case 'agency-array': { if((operation==='agencies.findMany'||operation==='agencies.findManyJsonp')&&isObject(value)){fields(value,agencyFields,root,fail);return;} items(value,root,fail,(v,p)=>{fields(v,agencyFields,p,fail);});return;}
    case 'topic-array':items(value,root,fail,(v,p)=>{fields(v,topicFields,p,fail);});return;
    case 'autocomplete':items(value,root,fail,(v,p)=>{fields(v,{document_number:string,search_term_completion:string,entry_type:string},p,fail,['document_number','search_term_completion','entry_type']);});return;
    case 'search-details':fields(value,{suggestions:isObject,filters:isObject},root,fail,['suggestions','filters']);return;
    case 'facet-count-map':map(value,root,fail,(v,p)=>{fields(v,{count,name:string},p,fail,['count','name']);});return;
    case 'pi-daily-facet-map':map(value,root,fail,(v,p)=>{const b=fields(v,{special_filings:isObject,regular_filings:isObject},p,fail,['special_filings','regular_filings']);for(const k of ['special_filings','regular_filings'])fields(b[k],{last_updated_at:nullable(string),documents:count,agencies:count},`${p}.${k}`,fail,['documents','agencies']);});return;
    case 'pi-type-facet-map':map(value,root,fail,(v,p)=>{const b=fields(v,{special_filings:isObject,regular_filings:isObject},p,fail,['special_filings','regular_filings']);for(const k of ['special_filings','regular_filings'])map(b[k],`${p}.${k}`,fail,(x,q)=>{fields(x,{count,name:string},q,fail,['count','name']);});});return;
    case 'section-map':map(value,root,fail,(v,p)=>{fields(v,{name:string},p,fail,['name']);});return;
    case 'holiday-map':map(value,root,fail,(v,p)=>{if(!string(v))fail(p,'string holiday name');});return;

    case 'effective-date-map':map(value,root,fail,(v,p)=>{map(v,p,fail,(x,q)=>{fields(x,{date:string,delay_reasons:strList},q,fail,['date','delay_reasons']);});});return;
    case 'image-map':map(value,root,fail,(v,p)=>{fields(v,{content_type:nullable(string),height:nullable(number),identifier:string,sha:nullable(string),size:nullable(number),url:string,width:nullable(number)},p,fail,['identifier','url']);});return;
    case 'issue-toc': {const o=fields(value,{agencies:objList,meta:isObject,note:isObject},root,fail,['agencies']);items(o.agencies,'$.agencies',fail,(v,p)=>{const a=fields(v,{name:string,slug:string,document_categories:objList},p,fail,['name','slug','document_categories']);items(a.document_categories,`${p}.document_categories`,fail,(x,q)=>{const c=fields(x,{type:string,documents:objList},q,fail,['type','documents']);items(c.documents,`${q}.documents`,fail,(y,z)=>{fields(y,{subject_1:string,subject_2:string,subject_3:string,document_numbers:strList},z,fail,['subject_1','document_numbers']);});});});return;}
    case 'notification':{const o=requireObject(value,root,fail);if(Object.keys(o).length)fields(o,{id:number,identifier:string,notification_type:nullable(string),description:nullable(string),active:v=>v===true},root,fail,['id','identifier','active']);return;}
    case 'suggested-search':fields(value,{description:string,slug:string,search_conditions:isObject,section:string,title:string},root,fail,['description','slug','search_conditions','section','title']);return;
    case 'suggested-search-map':map(value,root,fail,(v,p)=>{items(v,p,fail,(x,q)=>{fields(x,{description:string,slug:string,search_conditions:isObject,section:string,title:string,documents_in_last_year:count,documents_with_open_comment_periods:count,position:nullable(number)},q,fail,['slug','title','search_conditions']);});});return;
    case 'openapi':fields(value,{openapi:string,info:isObject,servers:objList,paths:isObject,components:isObject},root,fail,['openapi','info','paths']);return;
    case 'clippings':{const o=fields(value,{clippings:objList,folders:objList},root,fail,['clippings','folders']);items(o.clippings,'$.clippings',fail,(v,p)=>{fields(v,{document_number:string,folder:nullable(isObject)},p,fail,['document_number','folder']);});items(o.folders,'$.folders',fail,(v,p)=>{fields(v,{name:string,slug:string,doc_count:count,documents:strList,document_types:strList},p,fail,['name','slug','doc_count','documents','document_types']);});return;}
    case 'topic-catalog':{const o=fields(value,{meta:isObject,results:isObject},root,fail,['meta','results']);const m=fields(o.meta,{count:isObject},'$.meta',fail,['count']);fields(m.count,{thesaurus:count,ad_hoc:count,total:count},'$.meta.count',fail,['thesaurus','ad_hoc','total']);const b=fields(o.results,{thesaurus:objList,ad_hoc:objList},'$.results',fail,['thesaurus','ad_hoc']);for(const k of ['thesaurus','ad_hoc'])items(b[k],`$.results.${k}`,fail,(v,p)=>{fields(v,{name:string,slug:string,see_also:objList,cfr_references:Array.isArray,see:Array.isArray},p,fail,['name','slug','see_also','cfr_references','see']);});return;}
    default:fail(root,'JSON response contract');
  }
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

/** Called only after the existing operation decoder succeeds; keeps all historic error precedence. */
export function validateResponseShape(operation:OperationId,decoded:DecodedResponse,queryString?:string):void{
  if(decoded.status<200||decoded.status>=300)return;
  const contract=responseContracts[operation];
  const fail:Fail=(location,expected)=>{throw new FederalRegisterResponseShapeError(operation,location,expected,decoded.status);};
  if(!contract)fail('$','registered operation response contract');
  if(contract.format==='csv'){csv(decoded.rawText??'',fail);return;}
  if(contract.format==='rss'){rss(decoded.rawText??'',fail);return;}

  let value:unknown=decoded.parsedJson;
  if(contract.format==='jsonp'){
    const text=(decoded.rawText??'').trim();const callback=new URLSearchParams(queryString??'').get('callback');
    if(!callback)fail('$','requested JSONP callback');
    if(operation==='siteNotifications.findJsonp'&&decoded.bodyKind==='json'&&isObject(value)&&Object.keys(value).length===0){validateJson(operation,contract.shape,value,fail);return;}
    const prefix=`${callback}(`;const suffix=text.endsWith(');')?');':')';
    if(!text.startsWith(prefix)||!text.endsWith(suffix))fail('$','matching JSONP wrapper');
    try{value=JSON.parse(text.slice(prefix.length,-suffix.length));}catch{fail('$','JSON inside callback');}
  }else if(decoded.bodyKind!=='json')fail('$','JSON payload');
  validateJson(operation,contract.shape,value,fail);
}
