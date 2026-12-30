/** Strict HTTP-date parser (RFC 9110 §5.6.7); no implementation-defined Date.parse. */
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const longDays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function dateValue(y:number,m:number,d:number,h:number,min:number,s:number,weekday?:number):number|undefined{
  if(m<0||m>11||d<1||d>31||h>23||min>59||s>60||y<0||y>9999)return undefined;
  const dt=new Date(0);dt.setUTCFullYear(y,m,d);dt.setUTCHours(h,min,Math.min(s,59),0);
  if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==m||dt.getUTCDate()!==d||
    (weekday!==undefined&&dt.getUTCDay()!==weekday))return undefined;
  const n=dt.getTime()+(s===60?1000:0);return Number.isFinite(n)?n:undefined;
}
export function parseHttpDate(raw:string,nowMs:number):number|undefined{
  if(!Number.isFinite(nowMs)||raw.length>64)return undefined;
  const v=raw.trim();let a:RegExpExecArray|null;
  a=/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat), (\d{2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4}) (\d{2}):(\d{2}):(\d{2}) GMT$/.exec(v);
  if(a)return dateValue(+a[4],months.indexOf(a[3]),+a[2],+a[5],+a[6],+a[7],days.indexOf(a[1]));
  a=/^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday), (\d{2})-(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)-(\d{2}) (\d{2}):(\d{2}):(\d{2}) GMT$/.exec(v);
  if(a){
    const threshold=new Date(nowMs);if(!Number.isFinite(threshold.getTime()))return undefined;
    threshold.setUTCFullYear(threshold.getUTCFullYear()+50);
    let y=Math.floor(threshold.getUTCFullYear()/100)*100+Number(a[4]);
    // Resolve the two-digit year before checking weekday; never accept an arbitrary normalized date.
    const parts=[y,months.indexOf(a[3]),+a[2],+a[5],+a[6],+a[7]];
    const bound=[threshold.getUTCFullYear(),threshold.getUTCMonth(),threshold.getUTCDate(),threshold.getUTCHours(),threshold.getUTCMinutes(),threshold.getUTCSeconds()];
    const diff=parts.findIndex((x,i)=>x!==bound[i]);if(diff>=0&&parts[diff]>bound[diff])y-=100;
    return dateValue(y,months.indexOf(a[3]),+a[2],+a[5],+a[6],+a[7],longDays.indexOf(a[1]));
  }
  a=/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{2}| \d) (\d{2}):(\d{2}):(\d{2}) (\d{4})$/.exec(v);
  return a?dateValue(+a[7],months.indexOf(a[2]),+a[3],+a[4],+a[5],+a[6],days.indexOf(a[1])):undefined;
}
