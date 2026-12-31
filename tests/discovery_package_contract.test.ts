import fs from 'node:fs';
import path from 'node:path';
import * as discovery from '../src/discovery';
import * as root from '../src';
const base=path.resolve(__dirname,'..');
const pkg=JSON.parse(fs.readFileSync(path.join(base,'package.json'),'utf8'));
const docs=['docs/DISCOVERY.md','docs/DISCOVERY.zh-TW.md'];
const {PUBLIC_DOCS,REQUIRED_FILES,allowedEntry,validatePackageDocs}=require('../scripts/release/package-docs');
describe('Discovery public package contract',()=>{
  test('four pure helpers only, no root exports or namespace augmentation',()=>{
    expect(Object.keys(discovery).sort()).toEqual(['analyzeCitationMatches','analyzePublicInspection','filterAgencyCatalog','parseFrCitation']);
    for(const k of Object.keys(discovery))expect(Object.prototype.hasOwnProperty.call(root,k)).toBe(false);
    expect(Object.keys(root)).toHaveLength(16);
    const entries=Object.keys(pkg.exports).filter(x=>x.includes('discovery'));
    expect(entries.sort()).toEqual(['./discovery','./dist/discovery']);
    expect(pkg.exports['./discovery']).toEqual(pkg.exports['./dist/discovery']);
    expect(pkg.exports['./discovery'].require).toBe('./dist/discovery.js');
    expect(pkg.exports['./discovery'].types).toBe('./dist/discovery.d.ts');
  });
  test('explicit package allowlist and both guides reachable',()=>{
    const texts=new Map<string,string>(['README.md',...PUBLIC_DOCS].map((f:string)=>[f,fs.readFileSync(path.join(base,f),'utf8')]));
    const files=new Set<string>(REQUIRED_FILES);
    const links=validatePackageDocs(pkg,texts,files);
    for(const f of docs){
      expect(allowedEntry('package/'+f)).toBe(true);
      expect(links).toContainEqual({source:'README.md',target:f});
      const missing=new Set(files);missing.delete(f);
      expect(()=>validatePackageDocs(pkg,texts,missing)).toThrow(/Missing mandatory/);
    }
    const snippets=(f:string)=>texts.get(f)!.match(/\x60\x60\x60ts\n[\s\S]*?\x60\x60\x60/g);
    expect(snippets(docs[0])).toHaveLength(4);expect(snippets(docs[1])).toEqual(snippets(docs[0]));
  });
});
