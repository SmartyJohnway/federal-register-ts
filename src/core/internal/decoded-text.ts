import type {BodyKind} from '../errors';
import type {DecodedResponse} from '../transport';
import {FederalRegisterResponseLimitError,FederalRegisterTransportError} from '../reliability';
/** Read decoded Fetch body bytes under an explicit cap; never trust Content-Length or synthesize partial text. */
async function limitedText(res:Response,limit:number,signal?:AbortSignal):Promise<string>{
  const status=typeof res.status==='number'&&Number.isFinite(res.status)?res.status:null;
  if(signal?.aborted)throw new FederalRegisterTransportError('aborted');
  if(res.body===null)return '';
  if(!res.body||typeof res.body.getReader!=='function')throw new FederalRegisterResponseLimitError('stream_unavailable',limit,null,status);
  let reader:ReadableStreamDefaultReader<Uint8Array>;try{reader=res.body.getReader();}catch{throw new FederalRegisterResponseLimitError('stream_unavailable',limit,null,status);}
  let read=0,complete=false;const text:string[]=[];const decoder=new TextDecoder('utf-8');
  const cancel=()=>{try{void reader.cancel().catch(()=>{});}catch{/* best effort */}};
  signal?.addEventListener('abort',cancel,{once:true});
  try{
    if(signal?.aborted){cancel();throw new FederalRegisterTransportError('aborted');}
    for(;;){
      const p=await reader.read();if(signal?.aborted)throw new FederalRegisterTransportError('aborted');
      if(p.done){complete=true;break;}
      if(!(p.value instanceof Uint8Array))throw new FederalRegisterResponseLimitError('stream_unavailable',limit,read,status);
      read+=p.value.byteLength;
      if(read>limit)throw new FederalRegisterResponseLimitError('limit_exceeded',limit,read,status);
      const fragment=decoder.decode(p.value,{stream:true});if(fragment)text.push(fragment);
    }
    text.push(decoder.decode());return text.join('');
  }finally{signal?.removeEventListener('abort',cancel);if(!complete)cancel();try{reader.releaseLock();}catch{/* best effort */}}
}
/** Internal decoded-text capture, read exactly once; not original HTTP wire bytes. */
export async function decodeResponseCaptured(res:Response,maxResponseBytes?:number,signal?:AbortSignal):Promise<{decoded:DecodedResponse;text:string}>{
  const status=res.status;const contentType=res.headers?res.headers.get('content-type'):null;const rawText=maxResponseBytes===undefined?await res.text():await limitedText(res,maxResponseBytes,signal);
  let bodyKind:BodyKind;let parsedJson:any=null;
  if(!rawText||rawText.trim().length===0)bodyKind='empty';else{try{parsedJson=JSON.parse(rawText);bodyKind='json';}catch{bodyKind='text';}}
  return {text:rawText,decoded:{status,contentType,bodyKind,parsedJson,rawText:bodyKind==='empty'?null:rawText,decodedText:rawText}};
}
