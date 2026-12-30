import {FederalRegisterClient,RequestValidationError} from '../src';
import {QuerySerializer} from '../src/request/serializer';
import {validateDateCondition,validateIsoDateString} from '../src/request/validation';
const value=(e: ReturnType<typeof QuerySerializer.serializeDocumentSearchParams>)=>e.find(x=>x.key==='per_page')?.value;
describe('Phase 3B additive paging and year contract',()=>{
  it.each([1,2,1000,1001,2000])('normal perPage %d is serialized without clamping',n=>{
    expect(value(QuerySerializer.serializeDocumentSearchParams({perPage:n}))).toBe(String(n));
    expect(value(QuerySerializer.serializePublicInspectionSearchParams({perPage:n}))).toBe(String(n));
    expect(value(QuerySerializer.serializeDocumentSearchCsvParams({perPage:n}))).toBe(String(n));
  });
  it.each([0,2001,1.5,-1,NaN,Infinity])('normal perPage %s is rejected',n=>{expect(()=>QuerySerializer.serializeDocumentSearchParams({perPage:n})).toThrow(RequestValidationError);expect(()=>QuerySerializer.serializePublicInspectionSearchParams({perPage:n})).toThrow(RequestValidationError);});
  it.each([1,2,2000,10000])('executive order CSV preserves SDK range %d',n=>expect(value(QuerySerializer.serializeDocumentSearchCsvParams({perPage:n,conditions:{presidentialDocumentType:'executive_order'}}))).toBe(String(n)));
  it.each([0,10001,2.5])('executive order CSV rejects %s',n=>expect(()=>QuerySerializer.serializeDocumentSearchCsvParams({perPage:n,conditions:{presidentialDocumentType:'executive_order'}})).toThrow(RequestValidationError));
  it.each([1700,1701,2200])('year %d accepted',year=>expect(validateDateCondition({year},'year')).toEqual({year}));
  it.each([1699,2201,9999,2026.5])('year %s rejected with actual bound',year=>expect(()=>validateDateCondition({year},'year')).toThrow('1700 and 2200'));
  it('ISO date validation independent of year selector',()=>{expect(validateIsoDateString('2024-02-29','date')).toBe('2024-02-29');expect(()=>validateIsoDateString('2025-02-29','date')).toThrow(RequestValidationError);});
  it('replays archived per_page=1 HTTP success at the actual request',async()=>{const body=require('./fixtures/observed-20261229/docs_search_per_page_1.json');const calls:string[]=[];const c=new FederalRegisterClient({responseValidation:'structural',fetch:async u=>{calls.push(String(u));return new Response(JSON.stringify(body),{status:200});}});const result=await c.documents.search({perPage:1,conditions:{term:'steel'}});expect(result).toEqual(body);expect(calls).toHaveLength(1);const u=new URL(calls[0]);expect(u.searchParams.get('per_page')).toBe('1');expect(u.searchParams.get('conditions[term]')).toBe('steel');});
});
