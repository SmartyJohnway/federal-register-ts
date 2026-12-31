import {FederalRegisterClient, rawResponses, RequestValidationError, FederalRegisterResponseShapeError, FederalRegisterResponseLimitError, FederalRegisterTransportError} from '../src';
import {FederalRegisterResponseLimitError as LimitAlias, FederalRegisterTransportError as TransportAlias} from '../src/reliability';
import {FederalRegisterResponseShapeError as ShapeAlias} from '../src/validation';
const matrix: {op:string,args:unknown[],format:string,value:unknown,expected:unknown,url:string}[] = require('./fixtures/v2-operation-98.json');

function setup(body:string,format:string,options:object={}){
 const calls:unknown[][]=[];
 const c=new FederalRegisterClient({baseUrl:'https://audit.invalid/api/v1',...options,fetch:async(...args)=>{calls.push(args);return new Response(body,{status:200,headers:{'content-type':format==='json'?'application/json':'text/plain'}})}});
 return {c,calls};
}
function invoke(c:FederalRegisterClient,op:string,args:unknown[]):Promise<unknown>{
 const keys=op.split('.'),method=keys.pop()!;const target=keys.reduce<any>((v,k)=>v[k],c);
 return target[method](...args);
}
describe('v2 98-operation actual normal and explicit raw contracts',()=>{
 test.each(matrix)('$op typed result, exact URL and one Fetch argument',async row=>{
  const p=setup(row.format==='json'?JSON.stringify(row.value):String(row.value),row.format);
  expect(await invoke(p.c,row.op,row.args)).toEqual(row.expected);
  expect(p.calls).toEqual([[row.url]]);
 });
 test.each(matrix)('$op raw result and exact same request',async row=>{
  const value=row.format==='json'?{arbitrary:'unknown'}:' \r\nraw text \n';
  const p=setup(row.format==='json'?JSON.stringify(value):value as string,row.format);
  expect(await (rawResponses(p.c).request as (...a:any[])=>Promise<unknown>)(row.op,...row.args)).toEqual(value);
  expect(p.calls).toEqual([[row.url]]);
 });
 test.each(matrix.filter(row=>row.format==='json'))('$op typed rejection versus explicit raw primitive/null/array',async row=>{
  for(const value of [true,42,null,'text',[],{}]){
   const p=setup(JSON.stringify(value),'json');
   expect(await (rawResponses(p.c).request as (...a:any[])=>Promise<unknown>)(row.op,...row.args)).toEqual(value);
   expect(p.calls).toEqual([[row.url]]);
  }
  const bad=setup('{','json');await expect((rawResponses(bad.c).request as (...a:any[])=>Promise<unknown>)(row.op,...row.args)).rejects.toThrow();expect(bad.calls).toEqual([[row.url]]);
  const p=setup('true','json');await expect(invoke(p.c,row.op,row.args)).rejects.toThrow();expect(p.calls).toEqual([[row.url]]);
 });
 test('known unselected field invalid; concurrent explicit Raw does not affect typed gate',async()=>{
  const p=setup('{"title":42,"extra":{"arbitrary":true}}','json');
  const args={documentNumber:'2025-12407',fields:['abstract'] as const};
  const [typed,raw]=await Promise.allSettled([p.c.documents.find(args),rawResponses(p.c).request('documents.find',{documentNumber:'2025-12407',fields:['abstract']})]);
  expect(typed.status).toBe('rejected');if(typed.status==='rejected')expect(typed.reason).toBeInstanceOf(FederalRegisterResponseShapeError);
  expect(raw).toEqual({status:'fulfilled',value:{title:42,extra:{arbitrary:true}}});expect(p.calls).toHaveLength(2);
 });
 test('strict own-data constructor and root class identity',()=>{
  let accessed=0;const obj=Object.defineProperty({},'baseUrl',{enumerable:true,get(){accessed++;return 'https://audit.invalid'}});
  expect(()=>new FederalRegisterClient(obj)).toThrow(RequestValidationError);expect(accessed).toBe(0);
  expect(()=>new FederalRegisterClient({baseUrl:'https://user:secret@audit.invalid'})).toThrow(RequestValidationError);
  expect(()=>new FederalRegisterClient({strictOptions:false} as any)).toThrow(RequestValidationError);
  expect(FederalRegisterResponseShapeError).toBe(ShapeAlias);expect(FederalRegisterResponseLimitError).toBe(LimitAlias);expect(FederalRegisterTransportError).toBe(TransportAlias);
 });
});
