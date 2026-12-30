import type {BodyKind} from '../errors';
import type {DecodedResponse} from '../transport';
/** Internal decoded-text capture, read exactly once; not original HTTP wire bytes. */
export async function decodeResponseCaptured(res:Response):Promise<{decoded:DecodedResponse;text:string}>{
  const status=res.status;const contentType=res.headers?res.headers.get('content-type'):null;const rawText=await res.text();
  let bodyKind:BodyKind;let parsedJson:any=null;
  if(!rawText||rawText.trim().length===0)bodyKind='empty';else{try{parsedJson=JSON.parse(rawText);bodyKind='json';}catch{bodyKind='text';}}
  return {text:rawText,decoded:{status,contentType,bodyKind,parsedJson,rawText:bodyKind==='empty'?null:rawText}};
}
