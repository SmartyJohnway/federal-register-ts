'use strict';
const path = require('node:path').posix;
const PUBLIC_DOCS = Object.freeze([
  'docs/API_REFERENCE.md','docs/CAPABILITIES.md','docs/COMPATIBILITY.md',
  'docs/EVIDENCE_RESEARCH.md','docs/OBSERVED_PROJECTIONS.md',
  'docs/RESPONSE_VALIDATION.md','docs/SEARCH.md','docs/TRANSPORT_RELIABILITY.md',
  'docs/USAGE.md','docs/USAGE.zh-TW.md','docs/MIGRATION_2_0.md','docs/V2_CONTRACT.md',
  'docs/PRODUCTION_GUIDE.md','docs/PRODUCTION_GUIDE.zh-TW.md',
  'docs/DISCOVERY.md','docs/DISCOVERY.zh-TW.md'
]);
const REQUIRED_FILES = Object.freeze(['package.json','README.md','LICENSE',...PUBLIC_DOCS]);
const allowedEntry = entry => /^package\/(?:README\.md|LICENSE|package\.json|dist\/.+)$/.test(entry) || PUBLIC_DOCS.some(doc => entry === 'package/'+doc);
function validatePackageDocs(pkg, texts, files) {
  const expected = ['dist', ...PUBLIC_DOCS].sort();
  if (!Array.isArray(pkg.files) || JSON.stringify([...pkg.files].sort())!==JSON.stringify(expected)) throw Error('Package files do not match exact public docs allowlist');
  if (REQUIRED_FILES.some(f=>!files.has(f))) throw Error('Missing mandatory package documentation/root file');
  if (pkg.name!=='federal-register-ts' || typeof pkg.version!=='string') throw Error('Missing package version identity');
  const readme=texts.get('README.md');
  if (typeof readme!=='string' || !readme.includes('This package documentation targets exact version `'+pkg.version+'`.')) throw Error('README package version identity mismatch');
  if (!readme.includes('./federal-register-ts-'+pkg.version+'.tgz') || !readme.includes('npm install federal-register-ts@'+pkg.version)) throw Error('README exact install example mismatch');
  for (const m of readme.matchAll(/npm install federal-register-ts(?:@([^\s`"'<>;]+))?(?=\s|`|["'<>;]|$)/g)) {
    if (m[1] !== pkg.version) throw Error('README contains ambiguous install instruction or wrong exact version');
  }
  const links=[];
  for(const f of ['README.md',...PUBLIC_DOCS]){
    const body=texts.get(f);if(typeof body!=='string'||!body.trim())throw Error('Empty or missing public doc: '+f);
    for(const m of body.matchAll(/!?\[[^\]\n]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)){
      const url=m[1].replace(/^<|>$/g,'');
      if (/^https?:\/\/github\.com\/SmartyJohnway\/federal-register-ts\/(?:blob|tree)\/main(?:\/|$)/i.test(url)) throw Error('Version-ambiguous repository document link: '+f);
      if (/^[a-z][a-z0-9+.-]*:/i.test(url)||url.startsWith('#'))continue;
      const raw=decodeURIComponent(url.split(/[?#]/)[0]);if(!raw||raw.startsWith('/')||raw.includes('\\'))throw Error('Unsafe relative doc link: '+f);
      const dest=path.normalize(path.join(path.dirname(f),raw));if(dest.startsWith('../')||!files.has(dest))throw Error('Unresolved relative doc link: '+f+' -> '+dest);
      links.push({source:f,target:dest});
    }
  }
  return links;
}
module.exports={PUBLIC_DOCS,REQUIRED_FILES,allowedEntry,validatePackageDocs};
