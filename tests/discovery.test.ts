import { analyzePublicInspection as pi, parseFrCitation as parse, analyzeCitationMatches as cite, filterAgencyCatalog as agencies } from '../src/discovery';
import { RequestValidationError } from '../src';
import type { PublicInspectionContext, PublicInspectionState, CitationOutcomeState, CitationRowState, AgencyCatalogOptions } from '../src/discovery';

const search = {mode:'search'} as const, current={mode:'current'} as const, dated={mode:'availableOn',requestedDate:'2026-12-30'} as const;
const metadata={mode:'search',metadataOnly:true} as const, stamp='2026-12-30T08:45:00.000-05:00';
const marker={pil_unavailability_message:'The Public Inspection list is unavailable after 12AM Eastern time and will return on Thursday, December 31 at 8:45AM Eastern time.'};
const piCases: [unknown,PublicInspectionContext,PublicInspectionState][]=[
  [{count:0,meta:marker},search,'UPSTREAM_REPORTED_UNAVAILABLE'],
  [{count:77,results:Array.from({length:77},()=>({})),regular_filings_updated_at:stamp},dated,'OBSERVED_ISSUE_SNAPSHOT'],
  [{count:6,results:[{}]},search,'OBSERVED_ROWS'], [{count:0,results:[]},dated,'EMPTY_WITHOUT_SNAPSHOT'],
  [{count:0},search,'PROVIDER_REPORTED_ZERO'], [{count:1},search,'UNKNOWN'], [{count:10000},metadata,'COUNT_ONLY'],
  [{count:0,results:[]},metadata,'CONFLICT'],[{count:1,results:[{}],meta:marker},search,'CONFLICT'],
  [{count:0,meta:{pil_unavailability_message:' '}},search,'UNKNOWN'], [{count:0,meta:{pil_unavailability_message:12}},search,'UNKNOWN'],
  [{count:0,meta:{other:1}},search,'PROVIDER_REPORTED_ZERO'],[{count:0,results:[],regular_filings_updated_at:stamp},current,'OBSERVED_ISSUE_SNAPSHOT'],
  [{count:0,results:[],regular_filings_updated_at:null,special_filings_updated_at:null},current,'EMPTY_WITHOUT_SNAPSHOT'],
  [{count:1,results:[{}],regular_filings_updated_at:'2026-02-31T08:00:00Z'},current,'UNKNOWN'],
  [{count:1,results:[],regular_filings_updated_at:stamp},current,'CONFLICT'],[{count:2,results:[{}]},current,'CONFLICT'],
  [{count:2,results:[{}]},search,'OBSERVED_ROWS'],[{count:0,results:[{}]},search,'CONFLICT'],
  [{count:true,results:[]},search,'UNKNOWN'],[{count:0,results:null},search,'UNKNOWN'],[{count:1,results:[{}]},current,'OBSERVED_ROWS'],
  [{count:0,meta:marker},metadata,'UPSTREAM_REPORTED_UNAVAILABLE'],[{results:[]},search,'UNKNOWN'],
  [{count:8,results:[]},search,'UNKNOWN'],[{count:0,results:[],regular_filings_updated_at:'2024-02-29T00:00:00Z'},dated,'OBSERVED_ISSUE_SNAPSHOT'],
  [{count:0,results:[],regular_filings_updated_at:'2024-02-29T00:00:00Z\n'},dated,'UNKNOWN'],
  [{count:10001,results:Array.from({length:10001},()=>({}))},search,'UNKNOWN'],
];
describe('Discovery PI observations — evidence not assumptions',()=>{
  test.each(piCases)('state %#', (source,context,state)=>{
    const a=pi(source,context);expect(a.state).toBe(state);expect(a.source).toBe(source);expect(a.completeCoverageEstablished).toBe(false);
    expect(Object.isFrozen(a)).toBe(true);expect(Object.isFrozen(a.reasons)).toBe(true);
  });
  test('explicit availability message with missing rows and count zero',()=>{
    const source={count:0,meta:marker};const a=pi(source,search);expect(a.reportedCount).toEqual({state:'present',value:0});
    expect(a.retrievedRows).toEqual({state:'absent'});expect(a.unavailabilityMessage).toEqual({state:'present',value:marker.pil_unavailability_message});
    expect(a.reasons).toEqual(['explicit_provider_message']);expect(Object.isFrozen(source)).toBe(false);
  });
  test('null differs from absent timestamp, limit reason is explicit',()=>{
    const a=pi({count:0,results:[],regular_filings_updated_at:null},dated);
    expect(a.regularFilingsUpdatedAt).toEqual({state:'present',value:null});expect(a.specialFilingsUpdatedAt).toEqual({state:'absent'});
    expect(pi(piCases[piCases.length-1][0],search).reasons).toContain('limit_exceeded');
  });
  test.each([{mode:'availableOn'},{mode:'current',requestedDate:'2026-12-30'},{mode:'search',metadataOnly:false},{mode:'availableOn',requestedDate:'2026-02-31'},
    {mode:'current',metadataOnly:undefined},{mode:'availableOn',requestedDate:'2026-12-30\n'},{mode:'search',evil:1}])('invalid context %#',context=>{
      expect(()=>pi({},context as never)).toThrow(RequestValidationError);
    });
});
const q={volume:91,page:69532}, single={scope:'single'} as const,batch={scope:'batch'} as const;
const starting={volume:91,start_page:69532,end_page:69534,document_number:'2026-22532'};
const spanning={volume:91,start_page:69531,end_page:69532,document_number:'2026-22523'};
const outside={volume:90,start_page:1,end_page:2};
const citCases:[unknown,typeof single|typeof batch,CitationOutcomeState,CitationRowState[]][]=[
  [{count:2,results:[starting,spanning]},single,'MATCHES_OBSERVED',['STARTING','SPANNING']],
  [{count:0,results:[],errors:{not_found:['91 FR 69532']}},single,'UPSTREAM_REPORTED_NOT_FOUND',[]],
  [{count:0,results:[]},single,'EMPTY_UNCONFIRMED',[]],
  [{count:1,results:[starting],errors:{not_found:['91 FR 69532']}},single,'CONFLICT',['STARTING']],
  [{count:2,results:[starting,{title:'x'}]},single,'INCOMPLETE',['STARTING','UNKNOWN']],
  [{count:1,results:[outside]},single,'CONFLICT',['CONFLICT']],
  [{count:1,results:[outside],errors:{not_found:['91 FR 69532']}},batch,'UPSTREAM_REPORTED_NOT_FOUND',['OUTSIDE_REQUEST']],
  [{count:1,results:[outside]},batch,'INCOMPLETE',['OUTSIDE_REQUEST']],
  [{count:2,results:[starting,starting]},batch,'MATCHES_OBSERVED',['STARTING','STARTING']],
  [{count:3,results:[spanning]},single,'CONFLICT',['SPANNING']],
  [{count:1,results:[{volume:91,start_page:69600,end_page:69500}]},single,'CONFLICT',['CONFLICT']],
  [{count:0,results:[],errors:{not_found:['91 FR 069532']}},single,'EMPTY_UNCONFIRMED',[]],
  [{count:0,results:[],errors:{not_found:'91 FR 69532'}},single,'UNKNOWN',[]],
  [{count:1},single,'UNKNOWN',[]],
  [{count:1,results:[{volume:91,start_page:69532,end_page:null}]},single,'INCOMPLETE',['UNKNOWN']],
  [{count:1,results:[{volume:'91',start_page:69532,end_page:69532}]},single,'INCOMPLETE',['UNKNOWN']],
];
describe('Discovery citation — all evidence preserved',()=>{
  test.each(['91 FR 69532',' 91 fr 69532\t','91 fR\t69532'])('parse %s',s=>expect(parse(s)).toEqual(q));
  test('parser returns a fresh mutable core request and analysis copies it',()=>{
    const a=parse('91 FR 69532');a.page=69533;expect(a.page).toBe(69533);
    expect(parse('91 FR 69532').page).toBe(69532);
    const result=cite({count:0,results:[]},a,single);a.page=69534;
    expect(result.citation.page).toBe(69533);expect(Object.isFrozen(result.citation)).toBe(true);
  });
  test('positive safe integer boundary',()=>expect(parse('9007199254740991 FR 1')).toEqual({volume:Number.MAX_SAFE_INTEGER,page:1}));
  test.each([123,'91 FR 069532','0 FR 1','9007199254740993 FR 1','91 FR 1e3','91 FR 1\n','91 FR -1','91\u00a0FR 1','9'.repeat(129)+' FR 1','91 FR 1.0','91 FR 1\0','91 FR +1','91 FR 1\r','91 FR 1\u2028'])('reject malformed %#',s=>{
    try{parse(s as string);throw Error('accepted');}catch(e){expect(e).toBeInstanceOf(RequestValidationError);expect((e as RequestValidationError).value).toBeUndefined();}
  });
  test.each(citCases)('state %#',(body,context,state,states)=>{
    const a=cite(body,q,context);expect(a.state).toBe(state);expect(a.matches.map(x=>x.state)).toEqual(states);
    expect(a.source).toBe(body);expect(a.semanticAbsenceEstablished).toBe(false);expect(a.completeCoverageEstablished).toBe(false);
  });
  test('partition retains same entry and raw duplicate identity, source never frozen',()=>{
    const src={count:3,results:[starting,spanning,starting]};const a=cite(src,q,batch);
    expect(a.matches.map(x=>x.index)).toEqual([0,1,2]);expect(a.starting[0]).toBe(a.matches[0]);expect(a.spanning[0]).toBe(a.matches[1]);
    expect(a.starting[1].row).toBe(starting);expect(Object.isFrozen(a.starting)).toBe(true);expect(Object.isFrozen(src.results)).toBe(false);
  });
  test('limit refuses oversized results without silent partial rows',()=>{
    const a=cite({count:10001,results:Array.from({length:10001},()=>starting)},q,single);
    expect(a.state).toBe('UNKNOWN');expect(a.matches).toEqual([]);expect(a.reasons).toContain('limit_exceeded');
  });
});
const provenance={kind:'caller-supplied'} as const, catalog=[{id:145,slug:'environmental-protection-agency',name:'Environmental Protection Agency',short_name:'EPA'},
  {id:145,name:'Environmental Policy Agency',short_name:'EPA'},{id:999,slug:'other'},{name:'EPA Foundation'},{name:null,id:null},{id:8,short_name:'EPA',name:42}];
describe('Local catalog ranking',()=>{
  test('duplicate identities, tie, total vs shown, exact original rows',()=>{
    const a=agencies(catalog,'EPA',{provenance,maxMatches:2});
    expect(a.scanned).toBe(6);expect(a.totalMatches).toBe(4);expect(a.truncated).toBe(true);expect(a.topRankTie).toBe(true);
    expect(a.matches.map(x=>x.index)).toEqual([0,1]);expect(a.matches[0].row).toBe(catalog[0]);expect(a.matches[0].kind).toBe('EXACT_SHORT_NAME');
    expect(a.duplicateResponseIds).toEqual([145]);expect(a.unidentifiableRows).toBe(2);expect(a.unusableRows).toBe(1);expect(a.partiallyUsableRows).toBe(1);
    expect(a.source).toBe(catalog);expect(a.completeCoverageEstablished).toBe(false);expect(Object.isFrozen(catalog)).toBe(false);
  });
  test.each([['environmental protection agency',[0]],['env prot',[0]],['ＥＰＡ',[0,1,5,3]],['epx',[]]])('bounded normalized search %s',(q,indices)=>{
    expect(agencies(catalog,q,{provenance}).matches.map(x=>x.index)).toEqual(indices);
  });
  test.each([' ','EPA\n','\ud800','a'.repeat(129),'___'])('reject malformed query %#',q=>expect(()=>agencies(catalog,q,{provenance})).toThrow(RequestValidationError));
  test.each([{provenance,maxRows:2},{provenance,maxRows:10001},{provenance,maxMatches:0},{provenance,maxMatches:1001},{provenance:{kind:'other'}},{provenance:{kind:'caller-supplied',observedAt:'2026-02-31T00:00:00Z'}},{provenance:{kind:'caller-supplied',sourceRef:'\n'}},{provenance,extra:1}])('reject malformed options %#',o=>expect(()=>agencies(catalog,'epa',o as AgencyCatalogOptions)).toThrow(RequestValidationError));
});
describe('Discovery security and no implicit IO',()=>{
  test('own accessors never invoked, provider invalid distinct from input rejection',()=>{
    let reads=0;const get=()=>{reads++;throw Error('do not call');};
    const source={count:0,meta:Object.defineProperty({},'pil_unavailability_message',{get,enumerable:true})};
    expect(pi(source,search).state).toBe('UNKNOWN');
    const row=Object.defineProperty({...starting},'start_page',{get,enumerable:true});
    expect(cite({count:1,results:[row]},q,single).unknown).toHaveLength(1);
    expect(()=>pi({},Object.defineProperty({},'mode',{get,enumerable:true}) as never)).toThrow(RequestValidationError);
    const cat=Object.defineProperty({id:1,name:'EPA'},'slug',{get,enumerable:true});
    expect(agencies([cat],'EPA',{provenance}).partiallyUsableRows).toBe(1);
    expect(reads).toBe(0);
  });
  test('sparse, extra symbol, inherited and accessor arrays fail closed',()=>{
    const sparse=Array(1);const symbol=Object.assign([starting],{[Symbol('extra')]:1});
    const getter=Object.defineProperty([starting],'0',{get(){throw Error('untrusted');},enumerable:true});
    for(const arr of [sparse,symbol,getter]){
      expect(pi({count:1,results:arr},search).state).toBe('UNKNOWN');
      expect(cite({count:1,results:arr},q,single).state).toBe('UNKNOWN');
      expect(()=>agencies(arr,'a',{provenance})).toThrow(RequestValidationError);
    }
    expect(()=>pi({},Object.create({mode:'search'}))).toThrow(RequestValidationError);
    expect(()=>cite({},Object.create(q),single)).toThrow(RequestValidationError);
  });
  test('null prototype supported and unknown own extra accessor never read',()=>{
    const x=Object.assign(Object.create(null),{count:0});Object.defineProperty(x,'extra',{get(){throw Error('no');},enumerable:true});
    expect(pi(x,Object.assign(Object.create(null),search)).state).toBe('PROVIDER_REPORTED_ZERO');
  });
  test('zero fetch/timer/clock and no mutating caller source',()=>{
    const fetch=jest.spyOn(globalThis,'fetch').mockImplementation(()=>{throw Error('unexpected fetch');});
    const now=jest.spyOn(Date,'now').mockImplementation(()=>{throw Error('unexpected clock');});
    const timer=jest.spyOn(globalThis,'setTimeout').mockImplementation(()=>{throw Error('unexpected timer');});
    const src=Object.freeze({count:2,results:Object.freeze([Object.freeze(starting),Object.freeze(spanning)])});
    let outputs:unknown[]=[];
    try{outputs=[pi({count:0},search),cite(src,q,single),agencies(catalog,'EPA',{provenance}),parse('91 FR 69532')];}
    finally{timer.mockRestore();now.mockRestore();fetch.mockRestore();}
    expect(outputs).toHaveLength(4);
  });
});
