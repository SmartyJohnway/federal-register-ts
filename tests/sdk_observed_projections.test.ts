import { FederalRegisterClient } from '../src';
import { observedProjections } from '../src/projections';

describe('Phase 3A observed projections', () => {
  it('preserves requested fields, missing vs null, CFR strings and one wire call', async () => {
    const body = { document_number: '2025-12407', abstract: null, cfr_references: [{title: 40, part: '0123', chapter: null, citation_url: null}] };
    const fetch = jest.fn(async () => new Response(JSON.stringify(body), {status: 200, headers:{'content-type':'application/json'}}));
    const client = new FederalRegisterClient({fetch});
    const result = await observedProjections(client).documents.find({documentNumber:'2025-12407',fields:['document_number','abstract','cfr_references','explanation']});
    expect(result).toEqual(body);
    expect(result.abstract).toBeNull();
    expect(Object.hasOwnProperty.call(result,'explanation')).toBe(false);
    expect(result.cfr_references?.[0].part).toBe('0123');
    expect(fetch).toHaveBeenCalledTimes(1);
    const url = String((fetch.mock.calls as unknown as string[][])[0][0]);
    expect(new URL(url).searchParams.getAll('fields[]')).toEqual(['document_number','abstract','cfr_references','explanation']);
  });
  it('uses existing raw errors and no second fetch', async () => {
    const fetch = jest.fn(async () => new Response('',{status:404}));
    const client = new FederalRegisterClient({fetch});
    await expect(observedProjections(client).documents.find({documentNumber:'missing',fields:['title']})).rejects.toMatchObject({status:404});
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

describe('all 15 observed projection methods retain the original wire contract', () => {
  const id='2025-12407', date='2026-01-15', citation={volume:89,page:1};
  const doc={document_number:id, title:'Example', abstract:null};
  const search={count:1,description:'Example',total_pages:1,results:[doc]};
  const batch={count:1,results:[doc],errors:{not_found:['2025-00000']}};
  const pi={count:0,results:[]};
  const agency={id:1,slug:'epa'};
  const topic={slug:'air',name:'Air'};
  const cases: [string, string, object, unknown][] = [
    ['documents','search',{fields:['title','abstract']},search],
    ['documents','find',{documentNumber:id,fields:['title','abstract']},doc],
    ['documents','findMany',{documentNumbers:[id,'2025-00000'],fields:['title','abstract']},batch],
    ['documents','findByCitation',{citation,fields:['title']},{count:1,results:[{...doc,citation:'89 FR 1'}]}],
    ['documents','findManyByCitation',{citations:[citation],fields:['title']},{count:1,results:[{...doc,citation:'89 FR 1'}]}],
    ['publicInspection','search',{fields:['title']},search],
    ['publicInspection','availableOn',{availableOn:date,fields:['title']},pi],
    ['publicInspection','current',{fields:['title']},pi],
    ['publicInspection','find',{documentNumber:id,fields:['title']},doc],
    ['publicInspection','findMany',{documentNumbers:[id,'2025-00000'],fields:['title']},batch],
    ['agencies','list',{fields:['slug']},[agency]],
    ['agencies','find',{idOrSlug:'epa',fields:['slug']},agency],
    ['agencies','findMany',{ids:[1],fields:['slug']},[agency]],
    ['agencies','suggestions',{term:'env',fields:['slug']},[agency]],
    ['topics','suggestions',{term:'air',fields:['slug']},[topic]],
  ];
  it.each(cases)('%s.%s', async (service, method, params, body) => {
    const calls: unknown[][]=[];
    const fetch=async (...args: Parameters<typeof globalThis.fetch>)=>{calls.push(args);return new Response(JSON.stringify(body),{status:200,headers:{'content-type':'application/json'}});};
    const client=new FederalRegisterClient({fetch});
    const legacy=await (client as any)[service][method](params);
    const observed=await (observedProjections(client) as any)[service][method](params);
    expect(calls).toHaveLength(2);
    expect(calls[0]).toEqual(calls[1]);
    expect(calls[0]).toHaveLength(1);
    expect(observed).toEqual(legacy);
  });
});

it.each([null,'provider explanation',{value:1}])('keeps observed explanation present without pretending provider guarantees it %#',async explanation=>{const body={document_number:'2025-12407',explanation};const c=new FederalRegisterClient({responseValidation:'structural',fetch:async()=>new Response(JSON.stringify(body),{status:200})});const r=await observedProjections(c).documents.find({documentNumber:'2025-12407',fields:['explanation']});expect(Object.prototype.hasOwnProperty.call(r,'explanation')).toBe(true);expect(r.explanation).toEqual(explanation);});
