/** Single generated registry. Never coerce wire values or disclose arbitrary map keys. */
import {wireModels,wireOperations,type Schema} from "./wire-registry";
export type WireFailure={location:string;expected:string};
export type WireObject=Record<string,unknown>;
export const isWireObject=(v:unknown):v is WireObject=>v!==null&&typeof v==="object"&&!Array.isArray(v);
export const wireHas=(o:object,k:string)=>Object.prototype.hasOwnProperty.call(o,k);
const bad=(location:string,expected:string):WireFailure=>({location,expected});
export function checkWireSchema(s:Schema,v:unknown,p="$",depth=0):WireFailure|null {
  if(depth>100)return bad(p,"bounded nesting");
  if(typeof s==="string"){
    if(s==="unknown")return null;
    if(s==="null")return v===null?null:bad(p,"null");
    return typeof v===s&&(s!=="number"||Number.isFinite(v))?null:bad(p,s);
  }
  if("literal" in s)return s.literal.some(x=>Object.is(x,v))?null:bad(p,"registered literal");
  if("ref" in s){const m=wireModels[s.ref];if(!m)throw Error("Unregistered wire model");return checkWireSchema("alias" in m?m.alias:m,v,p,depth+1);}
  if("union" in s){let deepest:WireFailure|undefined;for(const a of s.union){const f=checkWireSchema(a,v,p,depth+1);if(!f)return null;if(!deepest||f.location.length>deepest.location.length)deepest=f;}return deepest??bad(p,"registered union");}
  if("array" in s){if(!Array.isArray(v))return bad(p,"array");for(let i=0;i<v.length;i++){const f=checkWireSchema(s.array,v[i],p+"["+i+"]",depth+1);if(f)return f;}return null;}
  if("map" in s){if(!isWireObject(v))return bad(p,"map object");let i=0;for(const x of Object.values(v)){const f=checkWireSchema(s.map,x,p+"{"+i+++"}",depth+1);if(f)return f;}return null;}
  if(!isWireObject(v))return bad(p,"object");
  for(const k of s.required??[])if(!wireHas(v,k))return bad(p+"."+k,"present field");
  for(const [k,q] of Object.entries(s.object))if(wireHas(v,k)){const f=checkWireSchema(q,v[k],p+"."+k,depth+1);if(f)return f;}
  return null;
}
export function checkWirePayload(operation:string,v:unknown,query?:string,normalized=false):WireFailure|null{
 const o=wireOperations[operation];if(!o)return bad("$","registered operation");
 const name=operation.endsWith("Jsonp")?operation.slice(0,-5):operation,canonical=wireOperations[name]??o;
 if(isWireObject(v)&&typeof v.status==="number"&&v.status>=400&&(typeof v.message==="string"||typeof v.error==="string"||typeof v.errors==="string"))return bad("$","successful response rather than provider error envelope");
 if(name==="documents.findByCitation"||name==="documents.findManyByCitation"){
  if(!isWireObject(v)||typeof v.count!=="number"||!Number.isFinite(v.count)||!Array.isArray(v.results))return bad("$","citation count/results envelope");
 }
 if((name==="documents.search"||name==="publicInspection.search")&&new URLSearchParams(query??"").get("metadata_only")==="1"&&isWireObject(v)&&wireHas(v,"results"))return bad("$.results","absent for metadata-only");
 let schema=normalized?o.result_schema:o.format==="jsonp"?o.payload_schema??o.raw_schema:o.raw_schema;
 if(!normalized&&canonical.normalizer==="batch_envelope_or_single"&&isWireObject(v)){
  const envelope=["count","results","errors"].some(k=>wireHas(v,k));schema={ref:envelope?(canonical.shape==="document-batch"?"DocumentBatchEnvelope":"PIBatchEnvelope"):(canonical.shape==="document-batch"?"DocumentRecord":"PublicInspectionRecord")};
 }
 return checkWireSchema(schema,v);
}
