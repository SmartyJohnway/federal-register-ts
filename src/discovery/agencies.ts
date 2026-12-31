import type { AgencyCatalogMatch, AgencyCatalogOptions, AgencyCatalogProvenance, AgencyCatalogResult, AgencyMatchKind } from './types';
import { exactInput, inspectArray, invalidInput, MAX_ROWS, observe, own, plainObject, positive, validText, validTimestamp, valueOf } from './observations';

const fields = ['slug','short_name','name'] as const;
type Field = typeof fields[number];
const kinds: readonly AgencyMatchKind[] = ['EXACT_SLUG','EXACT_SHORT_NAME','EXACT_NAME','PREFIX','TOKEN_PREFIX'];
function normalize(value:string): string {
  return value.normalize('NFKC').toLowerCase().replace(/[\s_-]+/g,' ').trim();
}
function normalized(value:unknown, maximum:number): string|undefined {
  if (!validText(value,maximum)) return undefined;
  const form=normalize(value);
  return validText(form,maximum) ? form : undefined;
}
function copyOptions(options:unknown): {provenance:AgencyCatalogProvenance; maxRows:number; maxMatches:number} {
  const x=exactInput(options,['provenance','maxRows','maxMatches'],'options');
  const p=exactInput(x.provenance,['kind','observedAt','sourceRef'],'options.provenance');
  if (p.kind!=='caller-supplied' && p.kind!=='agencies.list' && p.kind!=='agencies.suggestions') return invalidInput('options.provenance.kind');
  if ('observedAt' in p && !validTimestamp(p.observedAt)) return invalidInput('options.provenance.observedAt');
  if ('sourceRef' in p && !validText(p.sourceRef,1024)) return invalidInput('options.provenance.sourceRef');
  const maxRows='maxRows' in x ? x.maxRows : MAX_ROWS, maxMatches='maxMatches' in x ? x.maxMatches : 20;
  if (!positive(maxRows) || maxRows>MAX_ROWS) return invalidInput('options.maxRows');
  if (!positive(maxMatches) || maxMatches>1000) return invalidInput('options.maxMatches');
  const provenance:AgencyCatalogProvenance=Object.freeze({kind:p.kind,
    ...(typeof p.observedAt==='string'?{observedAt:p.observedAt}:{}),
    ...(typeof p.sourceRef==='string'?{sourceRef:p.sourceRef}:{})});
  return {provenance,maxRows,maxMatches};
}
function rank(form:string,q:string,terms:readonly string[],fieldRank:number):number|undefined {
  if (form===q) return fieldRank;
  if (form.startsWith(q)) return 3;
  const tokens=form.split(' ');
  if (terms.every(t=>tokens.some(x=>x.startsWith(t)))) return 4;
  return undefined;
}

export function filterAgencyCatalog<const C extends readonly unknown[]>(catalog:C, query:string, options:AgencyCatalogOptions):AgencyCatalogResult<C> {
  const q=normalized(query,128);
  if (q===undefined) return invalidInput('query');
  const opt=copyOptions(options);
  const a=inspectArray(catalog,opt.maxRows);
  if (a.state!=='present') return invalidInput('catalog');
  let unidentifiableRows=0,unusableRows=0,partiallyUsableRows=0;
  const ids=new Map<number,number>(), ranked:{score:number; match:AgencyCatalogMatch<C[number]>}[]=[];
  const terms=q.split(' ');
  for(const [index,row] of a.values.entries()){
    const id=observe(row,'id',positive),n=valueOf(id);
    if(n===undefined) unidentifiableRows++;
    else ids.set(n,(ids.get(n)??0)+1);
    if(!plainObject(row)){unusableRows++;continue;}
    let valid=0,bad=false,best:{score:number;field:Field}|undefined;
    for(const [priority,field] of fields.entries()){
      const v=own(row,field);
      if(v.state==='absent'||(v.state==='present'&&v.value===null)) continue;
      const f=v.state==='present'?normalized(v.value,1024):undefined;
      if(f===undefined){bad=true;continue;}
      valid++;
      const score=rank(f,q,terms,priority);
      if(score!==undefined&&(!best||score<best.score))best={score,field};
    }
    if(valid===0)unusableRows++;
    else if(bad)partiallyUsableRows++;
    if(best)ranked.push({score:best.score,match:Object.freeze({index,row:row as C[number],kind:kinds[best.score],matchedField:best.field,id})});
  }
  ranked.sort((x,y)=>x.score-y.score || x.match.index-y.match.index);
  const matches=Object.freeze(ranked.slice(0,opt.maxMatches).map(x=>x.match));
  const duplicateResponseIds=Object.freeze([...ids.entries()].filter(([,n])=>n>1).map(([id])=>id));
  return Object.freeze({schemaVersion:1,source:catalog,provenance:opt.provenance,scanned:a.length,totalMatches:ranked.length,matches,
    truncated:matches.length<ranked.length,unidentifiableRows,unusableRows,partiallyUsableRows,duplicateResponseIds,
    topRankTie:ranked.length>1&&ranked[0].score===ranked[1].score,completeCoverageEstablished:false});
}
