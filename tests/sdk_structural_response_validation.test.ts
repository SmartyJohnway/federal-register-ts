import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {FederalRegisterClient,FederalRegisterEmptyBodyError,rawResponses} from '../src';
import {FederalRegisterResponseShapeError} from '../src/core/internal/validate-response-shape';
import {responseContracts} from '../src/core/internal/response-contracts';
const inputs: {operation:string;input:object;expected_path:string;expected_query:Record<string,string>}[]=require('./fixtures/structural-operation-inputs.json');
type Pair=readonly [unknown,unknown];
const doc={document_number:'2025-12407',title:'Example',abstract:null,cfr_references:[{title:40,part:'0123',chapter:null,citation_url:null}]};
const pi={document_number:'2025-12407',title:'PI',filed_at:null};
const agency={slug:'epa',id:1};
const search=(d:object)=>({count:1,description:'matching',total_pages:1,results:[d]});
const batch=(d:object)=>({count:1,results:[d],errors:{not_found:['missing']}});
const facet={term:{count:2,name:'Term'}};
const suggested={description:'Example',slug:'slug',search_conditions:{},section:'x',title:'Example'};
const pairs:Record<string,Pair>={
 'agencies.find':[agency,{id:'bad'}], 'agencies.findMany':[[agency],[42]],'agencies.list':[[agency],{}],'agencies.suggestions':[[agency],{}],
 'categoryCounts.documentTypeCsv':[readFileSync(join(__dirname,'fixtures/v2-category/document-type.csv'),'utf8'),'<html>error</html>'],'categoryCounts.pageCountCsv':[readFileSync(join(__dirname,'fixtures/v2-category/page-count.csv'),'utf8'),'year,count\n2025,"unterminated'],
 'clippings.current':[{clippings:[],folders:[]},{clippings:[],folders:{}}], 'documentation.fetchOpenApi':[{openapi:'3.0.0',info:{title:'FR',version:'1'},paths:{},servers:[],components:{schemas:{}}},{openapi:'3.0.0',paths:[]}],
 'documents.autocomplete':[[{document_number:'2025-12407',search_term_completion:'steel',entry_type:'doc'}],[{}]],
 'documents.find':[doc,{cfr_references:[{part:true}]}], 'documents.findByCitation':[batch(doc),{count:'1',results:[]}], 'documents.findMany':[batch(doc),{errors:{not_found:42}}], 'documents.findManyByCitation':[batch(doc),{results:{}}],
 'documents.findCsv':['document_number,title\n2025-12407,"with, comma"','a,b\nc'], 'documents.search':[search(doc),{count:'1',results:[]}], 'documents.searchCsv':['title\n"multi\nline"','title\n"unterminated'], 'documents.searchDetails':[{suggestions:{},filters:{}},{suggestions:[],filters:{}}], 'documents.searchRss':['<?xml version="1.0"?><rss version="2.0"><channel><title>FR</title></channel></rss>','<rss><channel></rss>'],
 'effectiveDates.calculate':[{date:{'30':{date:'2026-02-01',delay_reasons:[]}}},{date:{'30':{date:17}}}], 'holidays.list':[{'2026-01-01':'New Year'},{'2026-01-01':false}], 'images.find':[{id:{identifier:'x',url:'https://example.invalid'}},{id:{identifier:1}}],

 'issues.current':[{agencies:[]},{agencies:{}}], 'issues.find':[{agencies:[],meta:{publication_date:'2026-01-15'}},{agencies:[{name:'A'}]}],
 'publicInspection.availableOn':[{count:0,results:[]},{count:0,results:{}}], 'publicInspection.current':[{count:1,results:[pi],regular_filings_updated_at:null,special_filings_updated_at:null},{count:'x',results:[]}], 'publicInspection.currentCsv':['title\n"ok"','<html>error</html>'],
 'publicInspection.find':[pi,{filed_at:5}], 'publicInspection.findMany':[batch(pi),{errors:{not_found:false}}], 'publicInspection.search':[search(pi),{count:'x',results:[]}], 'publicInspection.searchCsv':['title\nHello','title\nBad,columns'], 'publicInspection.searchDetails':[{suggestions:{},filters:{}},{filters:[]}], 'publicInspection.searchRss':['<rss><channel/></rss>','<html/>'],
 'publicInspection.issues.facets.daily':[{date:{special_filings:{last_updated_at:null,documents:0,agencies:0},regular_filings:{last_updated_at:null,documents:1,agencies:1}}},{date:{special_filings:[]}}],
 'publicInspection.issues.facets.type':[{date:{special_filings:{},regular_filings:facet}},{date:{special_filings:[],regular_filings:{}}}],
 'sections.list':[{x:{name:'X'}},{x:{name:7}}], 'siteNotifications.find':[{id:1,identifier:'x',active:true},{id:1,identifier:'x',active:false}],
 'suggestedSearches.find':[suggested,{slug:1}], 'suggestedSearches.list':[{x:[suggested]},{x:{}}], 'suggestedSearches.listBySections':[{x:[suggested]},{x:[{slug:1}]}],
 'topics.list':[{meta:{count:{thesaurus:0,ad_hoc:0,total:0}},results:{thesaurus:[],ad_hoc:[]}},{meta:{count:{total:'0'}},results:{thesaurus:[],ad_hoc:[]}}], 'topics.suggestions':[[{name:'Air',slug:'air'}],[42]],
};
for(const op of ['agency','daily','monthly','quarterly','section','subtype','topic','type','weekly','yearly'])pairs['documents.facets.'+op]=[facet,{term:{count:'2',name:'Term'}}];
for(const op of ['agencies','agency','type'])pairs['publicInspection.facets.'+op]=[facet,{term:{count:'2',name:'Term'}}];
function invoke(c:FederalRegisterClient,op:string,input:object){const parts=op.split('.');const m=parts.pop()!;return parts.reduce((v:any,k)=>v[k],c as any)[m](input);}
function format(op:string,body:unknown){const cb=op.endsWith('Jsonp');const raw=cb?`cb(${JSON.stringify(body)});`:typeof body==='string'?body:JSON.stringify(body);return new Response(raw,{status:200,headers:{'content-type':cb?'application/javascript':typeof body==='string'?'text/plain':'application/json'}});}
describe('Phase 3A all 98 operation structural contracts',()=>{
  it('exact inventory coverage (independent archived input matrix)',()=>{expect(Object.keys(pairs)).toHaveLength(54);expect(inputs).toHaveLength(98);expect(Object.keys(responseContracts).sort()).toEqual(inputs.map(x=>x.operation).sort());});
  it.each(inputs.map(i=>[i.operation,i] as const))('%s positive/negative and explicit raw escape',async(_name,row)=>{
    const op=row.operation,isJsonp=op.endsWith('Jsonp'),base=isJsonp?op.slice(0,-5):op;const [good,bad]=pairs[base];
    const calls:unknown[][]=[];const mock=(body:unknown)=>async(...args:Parameters<typeof fetch>)=>{calls.push(args);return format(op,body);};
    const opts={baseUrl:'https://audit.invalid/api/v1'};
    const strict=new FederalRegisterClient({...opts,fetch:mock(good),responseValidation:'structural'});

    const legacy=new FederalRegisterClient({...opts,fetch:mock(good)});
    const candidate=await invoke(strict,op,row.input);const original=await invoke(legacy,op,row.input);
    expect(candidate).toEqual(original);expect(calls).toHaveLength(2);expect(calls[0]).toEqual(calls[1]);expect(calls[0]).toHaveLength(1);
    const url=new URL(String(calls[0][0]));expect(url.pathname).toBe('/api/v1'+row.expected_path);expect(Object.fromEntries(url.searchParams)).toEqual(row.expected_query);
    const badClient=new FederalRegisterClient({...opts,fetch:mock(bad),responseValidation:'structural'});
    await expect(invoke(badClient,op,row.input)).rejects.toMatchObject({name:'FederalRegisterResponseShapeError',operation:op,status:200});
    const oldBad=new FederalRegisterClient({...opts,fetch:mock(bad)});
    const noParams=new Set(["categoryCounts.documentTypeCsv","categoryCounts.pageCountCsv","clippings.current","documentation.fetchOpenApi","holidays.list","issues.current","sections.list","suggestedSearches.list","topics.list"]);const args=noParams.has(op)?[]:[row.input];
    const raw=await (rawResponses(oldBad).request as (...args:any[])=>Promise<unknown>)(op,...args);
    expect(raw).toEqual(isJsonp?`cb(${JSON.stringify(bad)});`:bad);
  });
  it('preserves empty-body 404 and inactive bare JSONP',async()=>{
    const bad=new FederalRegisterClient({responseValidation:'structural',fetch:async()=>new Response('',{status:404})});await expect(bad.documents.find({documentNumber:'x'})).rejects.toBeInstanceOf(FederalRegisterEmptyBodyError);
    const inactive=new FederalRegisterClient({responseValidation:'structural',fetch:async()=>new Response('{}',{status:200})});await expect(inactive.siteNotifications.findJsonp({identifier:'x',callback:'cb'})).resolves.toBe('{}');
  });
  it('rejects unexpected callback wrapper without executing it',async()=>{const c=new FederalRegisterClient({responseValidation:'structural',fetch:async()=>new Response('other({});',{status:200})});await expect(c.siteNotifications.findJsonp({identifier:'x',callback:'cb'})).rejects.toBeInstanceOf(FederalRegisterResponseShapeError);});
});

// Original public HTTP samples retained byte-for-byte, not synthetic production claims.
import {createHash} from 'node:crypto';
import {decodeResponse} from '../src/core/transport';
import {validateResponseShape} from '../src/core/internal/validate-response-shape';
import {observedProjections} from '../src/projections';
describe('archived public wire evidence, Dec 29 2026',()=>{
  const dir=join(__dirname,'fixtures/observed-20261229');
  const receipts: {name:string;status:number;sha256:string;bytes:number;content_type:string}[]=require('./fixtures/observed-20261229/receipts.json');
  it.each(receipts.filter(r=>r.status===200).map(r=>[r.name,r] as const))('%s exact SHA and observed shape',async(name,r)=>{
    const raw=readFileSync(join(dir,`${name}.json`));expect(raw.length).toBe(r.bytes);expect(createHash('sha256').update(raw).digest('hex')).toBe(r.sha256);
    const body=raw.toString('utf8');const decoded=await decodeResponse(new Response(body,{status:r.status,headers:{'content-type':r.content_type}}));
    const op=name.startsWith('doc_show')?'documents.find':'documents.search';
    expect(()=>validateResponseShape(op,decoded)).not.toThrow();
    if(op==='documents.find'){
      const c=new FederalRegisterClient({responseValidation:'structural',fetch:async()=>new Response(body,{status:r.status})});
      const actual=await observedProjections(c).documents.find({documentNumber:name.slice(-10).replace('_','-')});
      expect(actual).toEqual(JSON.parse(body));expect(Object.prototype.hasOwnProperty.call(actual,'explanation')).toBe(false);
      expect(actual.cfr_references?.some(x=>typeof x.part==='string')).toBe(true);
    }
  });
});

describe('structural response validation boundaries',()=>{
  const make=(body:string,strict=true)=>new FederalRegisterClient({responseValidation:strict?'structural':undefined,fetch:async()=>new Response(body,{status:200})});
  it.each([{count:0,description:'No matches'},{count:10,description:'Metadata only'},{count:1,description:'Page',total_pages:1,results:[{title:'X'}]}])('accepts metadata-only and ordinary search envelopes %#',async body=>{await expect(make(JSON.stringify(body)).documents.search()).resolves.toEqual(body);});
  it('rejects nonzero pagination without results',async()=>{await expect(make('{"count":1,"description":"Page","total_pages":1}').documents.search()).rejects.toBeInstanceOf(FederalRegisterResponseShapeError);});
  it.each(['\uFEFFtitle\r\n"one, two"\r\n"line1\nline2"\r\n','title\n"escape ""quote"""','title\r\n'])('returns original CSV bytes-as-text %#',async body=>{const expected=body.replace(/^\uFEFF/,'');await expect(make(body).documents.searchCsv()).resolves.toBe(expected);});
  it.each(['a,b\n1','a\n"x"junk','a\nabc"def','<html><body>Error</body></html>'])('rejects malformed CSV only opt-in %#',async body=>{await expect(make(body).documents.searchCsv()).rejects.toBeInstanceOf(FederalRegisterResponseShapeError);await expect(make(body,false).documents.searchCsv()).resolves.toBe(body);});
  it.each(['cb({});evil()','evil({});','cb({});cb({});','cb({bad});'])('does not accept or execute malformed callback text %#',async body=>{await expect(make(body).siteNotifications.findJsonp({identifier:'x',callback:'cb'})).rejects.toBeInstanceOf(FederalRegisterResponseShapeError);});
  it.each(['<rss><channel><![CDATA[<title>]]></channel></rss>','<?xml version="1.0"?><rss version="2.0"><!-- comment --><channel/></rss>'])('accepts bounded RSS grammar %#',async body=>{await expect(make(body).documents.searchRss()).resolves.toBe(body);});
  it.each(['<!DOCTYPE rss [<!ENTITY x SYSTEM "file:///not-read">]><rss><channel/></rss>','<rss><channel></rss>','<rss/><rss/>','<rss></rss>'])('rejects invalid/unsupported RSS structure %#',async body=>{await expect(make(body).documents.searchRss()).rejects.toBeInstanceOf(FederalRegisterResponseShapeError);});
  it('invalid configured validation mode is rejected before I/O',()=>{const fetch=jest.fn();expect(()=>new FederalRegisterClient({fetch,responseValidation:'typo' as any})).toThrow('responseValidation');expect(fetch).not.toHaveBeenCalled();});
});

it('does not accept explicit provider error envelopes solely because HTTP status is 200',async()=>{
  const c=new FederalRegisterClient({responseValidation:'structural',fetch:async()=>new Response('{"status":400,"message":"provider failed"}',{status:200})});
  await expect(c.documents.find({documentNumber:'x'})).rejects.toMatchObject({name:'FederalRegisterResponseShapeError',operation:'documents.find',location:'$'});
});
