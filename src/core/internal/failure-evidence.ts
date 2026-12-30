import type {TransportFailureDetails} from '../reliability';
const failures=new WeakMap<object,TransportFailureDetails>();
export function getTransportFailureDetails(error:unknown):TransportFailureDetails|undefined{return error!==null&&(typeof error==='object'||typeof error==='function')?failures.get(error as object):undefined;}
export function attachTransportFailureDetails(error:unknown,details:TransportFailureDetails):void{if(error!==null&&(typeof error==='object'||typeof error==='function'))failures.set(error as object,Object.freeze(details));}
