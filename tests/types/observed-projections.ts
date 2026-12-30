import { FederalRegisterClient } from '../../src';
import { observedProjections } from '../../src/projections';
const c = observedProjections(new FederalRegisterClient());
type Assert<T extends true> = T;
type IsEqual<A,B> = (<T>()=>T extends A?1:2) extends (<T>()=>T extends B?1:2) ? true : false;
type Item<T> = T extends {results: readonly (infer I)[]} ? I : never;
type Elem<T> = T extends readonly (infer I)[] ? I : never;
type SearchKeys<T> = keyof Item<Awaited<T>>;
type OneKeys<T> = keyof Awaited<T>;
type ArrayKeys<T> = keyof Elem<Awaited<T>>;
const p0=c.documents.search({fields:['effective_on']});
type T0=Assert<IsEqual<SearchKeys<typeof p0>,'effective_on'>>;
const p1=c.documents.find({documentNumber:'x',fields:['effective_on']});
type T1=Assert<IsEqual<OneKeys<typeof p1>,'effective_on'>>;
const p2=c.documents.findMany({documentNumbers:['x'],fields:['effective_on']});
type T2=Assert<IsEqual<SearchKeys<typeof p2>,'effective_on'>>;
const p3=c.documents.findByCitation({citation:{volume:1,page:1},fields:['effective_on']});
type T3=Assert<IsEqual<SearchKeys<typeof p3>,'effective_on'|'citation'>>;
const p4=c.documents.findManyByCitation({citations:[{volume:1,page:1}],fields:['effective_on']});
type T4=Assert<IsEqual<SearchKeys<typeof p4>,'effective_on'|'citation'>>;
const p5=c.publicInspection.search({fields:['filed_at']});
type T5=Assert<IsEqual<SearchKeys<typeof p5>,'filed_at'>>;
const p6=c.publicInspection.availableOn({availableOn:'2026-01-01',fields:['filed_at']});
type T6=Assert<IsEqual<SearchKeys<typeof p6>,'filed_at'>>;
const p7=c.publicInspection.current({fields:['filed_at']});

type T7=Assert<IsEqual<SearchKeys<typeof p7>,'filed_at'>>;
const p8=c.publicInspection.find({documentNumber:'x',fields:['filed_at']});
type T8=Assert<IsEqual<OneKeys<typeof p8>,'filed_at'>>;
const p9=c.publicInspection.findMany({documentNumbers:['x'],fields:['filed_at']});
type T9=Assert<IsEqual<SearchKeys<typeof p9>,'filed_at'>>;
const p10=c.agencies.list({fields:['slug']});
type T10=Assert<IsEqual<ArrayKeys<typeof p10>,'slug'|'json_url'>>;
const p11=c.agencies.find({idOrSlug:'x',fields:['slug']});
type T11=Assert<IsEqual<OneKeys<typeof p11>,'slug'>>;
const p12=c.agencies.findMany({ids:[1],fields:['slug']});
type T12=Assert<IsEqual<ArrayKeys<typeof p12>,'slug'>>;
const p13=c.agencies.suggestions({term:'x',fields:['slug']});
type T13=Assert<IsEqual<ArrayKeys<typeof p13>,'slug'>>;
const p14=c.topics.suggestions({term:'x',fields:['slug']});
type T14=Assert<IsEqual<ArrayKeys<typeof p14>,'slug'>>;
async function check(){
const d=await p1;
const valid:string|null|undefined=d.effective_on;
// @ts-expect-error - field not requested
d.title;
// @ts-expect-error - unknown field
c.documents.find({documentNumber:'x',fields:['not_a_field']});
// @ts-expect-error - explicit generic mismatches selected field
c.documents.find<'title'>({documentNumber:'x',fields:['effective_on']});
const cf=await c.documents.find({documentNumber:'x',fields:['cfr_references']});

const part:string|number|null|undefined=cf.cfr_references?.[0].part;
const old=await new FederalRegisterClient().documents.find<'title'>({documentNumber:'x'});
const legacy:string=old.title;
void [valid,part,legacy];
}
