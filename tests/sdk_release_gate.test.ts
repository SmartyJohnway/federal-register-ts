const {validatePlan,validateRegistry,validateArtifact,compareVersion}=require("../scripts/release/release-gate");
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import {createHash} from "node:crypto";
const env={
 TARGET_VERSION:"1.1.1-rc.2",DIST_TAG:"rc",
 EXPECTED_COMMIT:"a".repeat(40),ACTUAL_COMMIT:"a".repeat(40),
 EXPECTED_SHA256:"b".repeat(64),EXPECTED_LATEST:"1.1.0",EXPECTED_RC:"1.1.0-rc.3",
 PUBLISH_REQUESTED:"false",ACTUAL_REF:"refs/heads/candidate",
};
const metadata={name:"federal-register-ts",version:"1.1.1-rc.2"};
const plan=()=>validatePlan(env,metadata);
describe("reusable release gate (pure offline)",()=>{
 test("rc and stable plans, no publication side effects",()=>{
   expect(plan()).toMatchObject({target:"1.1.1-rc.2",tag:"rc",publish:false,file:"federal-register-ts-1.1.1-rc.2.tgz"});
   expect(validatePlan({...env,TARGET_VERSION:"1.1.1",DIST_TAG:"latest"}, {...metadata,version:"1.1.1"})).toMatchObject({tag:"latest",publish:false});
 });
 test.each([
  {TARGET_VERSION:"1.1.1; echo injected"},{TARGET_VERSION:"01.1.1"},{TARGET_VERSION:"1.1.1-rc.02"},
  {TARGET_VERSION:"1.1.1-rc.2\n"},{DIST_TAG:"latest"},{DIST_TAG:"next"},
  {EXPECTED_COMMIT:"bad"},{ACTUAL_COMMIT:"c".repeat(40)},{EXPECTED_SHA256:"bad"},
  {EXPECTED_LATEST:""},{EXPECTED_RC:""},{EXPECTED_LATEST:"1.1.2"},{EXPECTED_RC:"1.1.1-rc.10"},
  {PUBLISH_REQUESTED:"true"},{PUBLISH_REQUESTED:"yes"},
 ])("reject unsafe/stale plan %p",changes=>expect(()=>validatePlan({...env,...changes},metadata)).toThrow());
 test("reject metadata/version/private mismatch",()=>{
    for(const changes of [{version:"1.1.1"},{name:"other"},{private:true}])expect(()=>validatePlan(env,{...metadata,...changes})).toThrow();
 });
 test("publish mode requires main; validates plan only",()=>{
   expect(validatePlan({...env,PUBLISH_REQUESTED:"true",ACTUAL_REF:"refs/heads/main"},metadata).publish).toBe(true);
 });
 test("semver numeric and prerelease order",()=>{
  expect(compareVersion("1.1.1-rc.10","1.1.1-rc.2")).toBe(1);
  expect(compareVersion("1.1.1","1.1.1-rc.99")).toBe(1);
  expect(compareVersion("1.1.0","1.2.0")).toBe(-1);
 });
 const reg={"dist-tags":{latest:"1.1.0",rc:"1.1.0-rc.3"},versions:["1.1.0","1.1.0-rc.3"]};
 test("exact registry pre-state accepted; target absent",()=>expect(validateRegistry(plan(),reg)).toBe(true));
 test.each([null,{},{"dist-tags":reg["dist-tags"]},{"dist-tags":{latest:"1.1.0"},versions:reg.versions},
  {"dist-tags":{...reg["dist-tags"],latest:"1.1.1"},versions:reg.versions},
  {...reg,versions:["1.1.0"]},{...reg,versions:[...reg.versions,env.TARGET_VERSION]}])("reject unknown, corrupt or drifted registry %p",payload=>expect(()=>validateRegistry(plan(),payload)).toThrow());
 test("explicit absent rc works, unexpected tag rejects",()=>{
   const p=validatePlan({...env,EXPECTED_RC:"ABSENT"},metadata);
   expect(validateRegistry(p,{"dist-tags":{latest:"1.1.0"},versions:["1.1.0"]})).toBe(true);
   expect(()=>validateRegistry(p,reg)).toThrow();
 });
 test("artifact exact filename and digest, fail closed on changed bytes",()=>{
   const dir=fs.mkdtempSync(path.join(os.tmpdir(),"fr-release-gate-"));
   try {
     const data=Buffer.from("mock artifact"); const sha=createHash("sha256").update(data).digest("hex");
     const p=validatePlan({...env,EXPECTED_SHA256:sha},metadata);
     const file=path.join(dir,p.file);fs.writeFileSync(file,data);
     expect(validateArtifact(p,file)).toBe(true);
     const wrong=path.join(dir,"wrong.tgz");fs.writeFileSync(wrong,data);
     expect(()=>validateArtifact(p,wrong)).toThrow();
     fs.appendFileSync(file,"tampered");expect(()=>validateArtifact(p,file)).toThrow();
   } finally {fs.rmSync(dir,{recursive:true,force:true});}
 });
});

describe("observed npm CLI output variants",()=>{
 const {validatePackMetadata}=require("../scripts/release/release-gate");
 const record={name:metadata.name,version:metadata.version,filename:plan().file};
 test.each([[record],record,{"federal-register-ts":record}].map(data=>({data})))("one exact package metadata %p",({data})=>expect(validatePackMetadata(plan(),data)).toBe(plan().file));
 test.each([[],[record,record],{"federal-register-ts":record,other:record},{...record,filename:"../bad.tgz"},{...record,name:"other"},{...record,version:"1.1.0"}].map(data=>({data})))("reject ambiguous metadata %p",({data})=>expect(()=>validatePackMetadata(plan(),data)).toThrow());
 const registry={"dist-tags":{latest:"1.1.0",rc:"1.1.0-rc.3"},versions:["1.1.0","1.1.0-rc.3"]};
 test("observed npm12 one-element registry output",()=>expect(validateRegistry(plan(),[registry])).toBe(true));
 test.each([[],[registry,registry]].map(data=>({data})))("reject ambiguous registry list",({data})=>expect(()=>validateRegistry(plan(),data)).toThrow());
});
