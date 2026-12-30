import { Client } from "../src/client";
import { Document } from "../src/document";
import { PublicInspectionDocument } from "../src/public_inspection_document";
import { Agency } from "../src/agency";
import { SuggestedSearch } from "../src/suggested_search";
import { RequestValidationError } from "../src/request/validation";

describe("legacy deep import — explicit URL vs SDK-built relative path",()=>{
  const originalBase=Client.BASE_URI;
  let fetchMock:jest.Mock;
  beforeEach(()=>{
    Client.overrideBaseUri("https://audit.invalid/api/v1");
    fetchMock=jest.fn(async()=>new Response(JSON.stringify({results:[]}),{status:200}));
    jest.spyOn(globalThis,"fetch").mockImplementation(fetchMock);
  });
  afterEach(()=>{jest.restoreAllMocks();Client.overrideBaseUri(originalBase);});
  const single=[["Document",Document.find],["PI",PublicInspectionDocument.find],["Agency",Agency.find],["SuggestedSearch",SuggestedSearch.find]] as const;
  for(const [name,fn] of single) test.each([".","..","\ud800"])(name+" rejects %p",async id=>{
    await expect(fn(id)).rejects.toBeInstanceOf(RequestValidationError);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  for(const [name,fn] of [["Document",(ids:string[])=>Document.find_all(ids)],["PI",(ids:string[])=>PublicInspectionDocument.find_all(ids)]] as const){
    test.each([".","..","a,b","\ud800"])(name+" rejects invalid entire batch %p",async id=>{
      await expect(fn(["2025-12345",id])).rejects.toBeInstanceOf(RequestValidationError);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  }
  test.each(["/documents/..","/documents/%2e%2e","/documents/a/../b","/documents/\\foo","/documents/a\nb"])("reject relative %p",async path=>{
    await expect(Client.get(path)).rejects.toBeInstanceOf(RequestValidationError);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  test.each(["?","#","?x=1","#foo"])("reject invalid base %p",marker=>{
    expect(()=>Client.overrideBaseUri("https://audit.invalid/api/v1"+marker)).toThrow(RequestValidationError);
    expect(Client.BASE_URI).toBe("https://audit.invalid/api/v1");
  });
  test("explicit absolute URL retained; query and existing base route retained",async()=>{
    await Client.get("https://other.invalid/explicit?page=2");
    await Client.get("/api/v1/documents?page=2");
    await Client.get("/documents?id=a%2Fb");
    expect(fetchMock.mock.calls.map(a=>a[0])).toEqual([
      "https://other.invalid/explicit?page=2",
      "https://audit.invalid/api/v1/documents?page=2",
      "https://audit.invalid/api/v1/documents?id=a%2Fb",
    ]);
  });
  test("similar base prefix is not mistaken for actual base route",async()=>{
    await Client.get("/api/v10/documents");
    expect(fetchMock).toHaveBeenCalledWith("https://audit.invalid/api/v1/api/v10/documents");
  });
});
