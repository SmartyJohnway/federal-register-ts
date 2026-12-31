import { FederalRegisterClient } from "../src/core/client";
import { getInternalClientRuntime } from "../src/core/internal/runtime";
import { RequestValidationError, validateClientOptions } from "../src/request/validation";

const baseUrl = "https://audit.invalid/api/v1";
const opaque = [
  ["documents","find","documentNumber","/documents/",false],
  ["documents","findMany","documentNumbers","/documents/",true],
  ["documents","findCsv","documentNumbers","/documents/",true],
  ["publicInspection","find","documentNumber","/public-inspection-documents/",false],
  ["publicInspection","findMany","documentNumbers","/public-inspection-documents/",true],
  ["agencies","find","idOrSlug","/agencies/",false],
  ["images","find","identifier","/images/",false],
  ["siteNotifications","find","identifier","/site_notifications/",false],
  ["suggestedSearches","find","slug","/suggested_searches/",false],
] as const;
const methods = opaque.flatMap(([service,method,key,prefix,multi]) =>
  (method === "findCsv" ? [""] : ["","Jsonp"]).map(suffix =>
    ({service,method:method+suffix,key,prefix,multi,jsonp:suffix==="Jsonp",csv:method==="findCsv"})));
function clientFor(jsonp=false,csv=false,base=baseUrl) {
  const fetchMock = jest.fn(async (_url: string) => new Response(
    jsonp ? "cb({});" : csv ? "a,b\n" : "{}",
    {status:200,headers:{"content-type":jsonp?"application/javascript":csv?"text/csv":"application/json"}}
  ));
  const client = new FederalRegisterClient({baseUrl:base,fetch:fetchMock as unknown as typeof fetch});
  return {client,fetchMock};
}
describe("rc.2 all canonical opaque paths — strict offline fetch spy", () => {
  for(const m of methods) {
    const invoke=(c:FederalRegisterClient,id:string,extra=false)=> (c as any)[m.service][m.method]({
      [m.key]:m.multi?(extra?["2025-12345",id]:[id]):id,...(m.jsonp?{callback:"cb"}:{})
    });
    describe(m.service+"."+m.method,()=>{
      test.each([".","..","\ud800","\udc00"])("reject invalid %p before fetch",async id=>{
        const {client,fetchMock}=clientFor(m.jsonp,m.csv);
        await expect(invoke(client,id)).rejects.toBeInstanceOf(RequestValidationError);
        expect(fetchMock).toHaveBeenCalledTimes(0);
      });
      if(m.multi) test.each([".","..","a,b","\ud800"])("reject mixed batch %p before any fetch",async id=>{
        const {client,fetchMock}=clientFor(m.jsonp,m.csv);
        await expect(invoke(client,id,true)).rejects.toBeInstanceOf(RequestValidationError);
        expect(fetchMock).toHaveBeenCalledTimes(0);
      });
      test.each(["2025-12345","a/b","a\\b","a?x=1#frag","%2e%2e","%2F","..\/resource","space value","日付","a..b","a%2Cb","a\u0009b","a\u0000b"])(
        "preserves separate encoded identifier %p",async id=>{
        const {client,fetchMock}=clientFor(m.jsonp,m.csv);
        await invoke(client,id).catch((e:unknown)=>{if(!fetchMock.mock.calls.length)throw e;});
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const url=new URL(fetchMock.mock.calls[0][0]);
        expect(url.origin).toBe("https://audit.invalid");
        expect(url.pathname).toBe("/api/v1"+m.prefix+encodeURIComponent(id)+(m.csv?".csv":""));
        expect(url.hash).toBe("");
        expect(url.searchParams.get("callback")).toEqual(m.jsonp?"cb":null);
      });
    });
  }
});
describe("base URL markers and internal path normalization",()=>{
  test.each(["?","#","?x=1","#section","?#"])("reject raw base marker %p",marker=>{
    const fetchMock=jest.fn();
    const value=baseUrl+marker;
    expect(()=>new FederalRegisterClient({baseUrl:value,fetch:fetchMock})).toThrow(RequestValidationError);
    expect(()=>validateClientOptions({baseUrl:value,fetch:fetchMock})).toThrow(RequestValidationError);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  test.each(["https://audit.invalid","https://audit.invalid/api/v1///","https://audit.invalid/api%3Fv1","http://localhost:8080/"])("valid base %p",async base=>{
    const {client,fetchMock}=clientFor(false,false,base);
    await client.documents.find({documentNumber:"2025-12345"});
    expect(fetchMock).toHaveBeenCalledWith(base.trim().replace(/\/+$/,"")+"/documents/2025-12345");
  });
  test("default rejects noncanonical base",()=>{expect(()=>clientFor(false,false,"https://audit.invalid/a/../api/v1")).toThrow(RequestValidationError);});
  test.each(["/documents/..","/documents/.","/documents/%2e%2E","/documents/x/../foo","/documents/\\foo","/documents/abc?bad=1","/documents/abc#frag"])("reject non-canonical internal path %p",async path=>{
    const {client,fetchMock}=clientFor();
    await expect(getInternalClientRuntime(client).execute(path)).rejects.toBeInstanceOf(RequestValidationError);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  test("opaque explicit next link remains unmodified",async ()=>{
    const {client,fetchMock}=clientFor();
    const url=baseUrl+"/documents?page=2&fields%5B%5D=title";
    await getInternalClientRuntime(client).fetchUrl(url);
    expect(fetchMock).toHaveBeenCalledWith(url);
  });
});

describe("validated typed dynamic routes",()=>{
  const cases = [
    ["agencies","findMany",{ids:[1,2]},{ids:[1,".."]},"/agencies/1,2"],
    ["documents","findByCitation",{citation:{volume:88,page:1}},{citation:{volume:"..",page:1}},"/documents/88%20FR%201"],
    ["documents","findManyByCitation",{citations:[{volume:88,page:1},{volume:89,page:2}]},{citations:[{volume:88,page:".."}]},"/documents/88%20FR%201,89%20FR%202"],
    ["issues","find",{publicationDate:"2026-12-29"},{publicationDate:".."},"/issues/2026-12-29.json"],
  ] as const;
  for(const [service,method,valid,invalid,path] of cases) for(const jsonp of [false,true]){
    test(service+"."+method+(jsonp?"Jsonp":"")+" validates before canonical wire",async()=>{
      const {client,fetchMock}=clientFor(jsonp);
      const call=(v:object)=>(client as any)[service][method+(jsonp?"Jsonp":"")]({...v,...(jsonp?{callback:"cb"}:{})});
      await expect(call(invalid)).rejects.toBeInstanceOf(RequestValidationError);
      expect(fetchMock).not.toHaveBeenCalled();
      await call(valid).catch((e:unknown)=>{if(!fetchMock.mock.calls.length)throw e;});
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(new URL(fetchMock.mock.calls[0][0]).pathname).toBe("/api/v1"+path);
    });
  }
});
