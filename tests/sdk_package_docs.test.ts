import * as fs from 'node:fs';
import * as path from 'node:path';
const {PUBLIC_DOCS,REQUIRED_FILES,allowedEntry,validatePackageDocs}=require('../scripts/release/package-docs');
const root=path.resolve(__dirname,'..');
const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
const texts=()=>new Map<string,string>(['README.md',...PUBLIC_DOCS].map(f=>[f,fs.readFileSync(path.join(root,f),'utf8')]));
const files=()=>new Set<string>(REQUIRED_FILES);
describe('package documentation contract',()=>{
 test('actual repository docs resolve within explicit package surface',()=>{
  expect(validatePackageDocs(pkg,texts(),files()).length).toBeGreaterThan(10);
 });
 test.each(['package/docs/noteformyself.md','package/docs/BACKEND_MIGRATION_PLAN.zh-TW.md','package/src/index.ts','package/.github/workflows/ci.yml','package/docs','package/CONTRIBUTING.md'])('forbidden release entry %s',f=>expect(allowedEntry(f)).toBe(false));
 test.each(['package/README.md','package/LICENSE','package/package.json','package/dist/index.js',...PUBLIC_DOCS.map((d:string)=>'package/'+d)])('allowed release entry %s',f=>expect(allowedEntry(f)).toBe(true));
 test('missing doc fails closed',()=>{const f=files();f.delete('docs/USAGE.md');expect(()=>validatePackageDocs(pkg,texts(),f)).toThrow(/Missing mandatory/);});
 test('unbounded docs glob fails closed',()=>expect(()=>validatePackageDocs({...pkg,files:['dist','docs']},texts(),files())).toThrow(/allowlist/));
 test('unknown extra public file fails closed',()=>expect(()=>validatePackageDocs({...pkg,files:[...pkg.files,'docs/PRIVATE.md']},texts(),files())).toThrow(/allowlist/));
 test('stale version marker fails closed',()=>{const t=texts();t.set('README.md',t.get('README.md')!.replace(pkg.version,'0.0.0'));expect(()=>validatePackageDocs(pkg,t,files())).toThrow(/identity mismatch/);});
 test.each(['federal-register-ts@rc','federal-register-ts@1.1.0','federal-register-ts'])('wrong or mutable install instruction %s fails closed',spec=>{const t=texts();t.set('README.md',t.get('README.md')!+'\nnpm install '+spec);expect(()=>validatePackageDocs(pkg,t,files())).toThrow(/ambiguous install/);});
 test('missing relative target fails closed',()=>{const t=texts();t.set('README.md',t.get('README.md')!+'\n[missing](docs/NOT_PRESENT.md)');expect(()=>validatePackageDocs(pkg,t,files())).toThrow(/Unresolved relative/);});
 test('traversal rejected',()=>{const t=texts();t.set('docs/USAGE.md',t.get('docs/USAGE.md')!+'\n[escape](../../secret.md)');expect(()=>validatePackageDocs(pkg,t,files())).toThrow(/Unresolved relative/);});
 test('main moving target rejected',()=>{const t=texts();t.set('README.md',t.get('README.md')!+'\n[stale](https://github.com/SmartyJohnway/federal-register-ts/blob/main/docs/USAGE.md)');expect(()=>validatePackageDocs(pkg,t,files())).toThrow(/Version-ambiguous/);});
 test('empty exact doc fails closed',()=>{const t=texts();t.set('docs/USAGE.md','');expect(()=>validatePackageDocs(pkg,t,files())).toThrow(/Empty or missing/);});
 test('CI and release use same package audit, no duplicated old leakage allowlist',()=>{
  const ci=fs.readFileSync(path.join(root,'.github/workflows/ci.yml'),'utf8');
  const release=fs.readFileSync(path.join(root,'.github/workflows/release.yml'),'utf8');
  expect(ci).toContain('node scripts/release/audit-tarball.js "$TARBALL_NAME"');
  expect(release.match(/node scripts\/release\/audit-tarball\.js/g)).toHaveLength(2);
  expect(ci).not.toContain('DISALLOWED=$(grep');
 });
});

describe('production guides',()=>{
 test('both exact guides are mandatory and reachable from README',()=>{
  const links=validatePackageDocs(pkg,texts(),files());
  for(const f of ['docs/PRODUCTION_GUIDE.md','docs/PRODUCTION_GUIDE.zh-TW.md']){
   expect(PUBLIC_DOCS).toContain(f);expect(links).toContainEqual({source:'README.md',target:f});
   const missing=files();missing.delete(f);
   expect(()=>validatePackageDocs(pkg,texts(),missing)).toThrow(/Missing mandatory/);
  }
 });
 test('translated TS snippets are identical',()=>{
  const t=texts(); const get=(f:string)=>t.get(f)!.match(/```ts\n[\s\S]*?```/g);
  expect(get('docs/PRODUCTION_GUIDE.md')).toHaveLength(3);
  expect(get('docs/PRODUCTION_GUIDE.zh-TW.md')).toEqual(get('docs/PRODUCTION_GUIDE.md'));
 });
});
