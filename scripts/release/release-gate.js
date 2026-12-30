'use strict';
// Reusable, read-only qualification gate. No network, no publication, no shell execution.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const semver = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(?:0|[1-9]\d*|[\da-zA-Z-]*[a-zA-Z-][\da-zA-Z-]*)(?:\.(?:0|[1-9]\d*|[\da-zA-Z-]*[a-zA-Z-][\da-zA-Z-]*))*)?$/;
const targetPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-rc\.(0|[1-9]\d*))?$/;
const fail = message => { throw new Error(message); };
function compareVersion(a,b) {
  const split = v => {const i=v.indexOf('-'); return i<0?[v,undefined]:[v.slice(0,i),v.slice(i+1)];};
  const [av,ap] = split(a), [bv,bp] = split(b);
  const aa=av.split('.').map(BigInt), bb=bv.split('.').map(BigInt);
  for(let i=0;i<3;i++) if(aa[i]!==bb[i]) return aa[i]>bb[i]?1:-1;
  if(!ap || !bp) return ap===bp?0:ap?-1:1;
  const x=ap.split('.'),y=bp.split('.');
  for(let i=0;i<Math.max(x.length,y.length);i++){
    if(x[i]===y[i]) continue;
    if(x[i]===undefined || y[i]===undefined) return x[i]===undefined?-1:1;
    const xn=/^\d+$/.test(x[i]),yn=/^\d+$/.test(y[i]);
    if(xn&&yn) return BigInt(x[i])>BigInt(y[i])?1:-1;
    if(xn!==yn) return xn?-1:1;
    return x[i]>y[i]?1:-1;
  } return 0;
}
function validatePlan(env, metadata) {
  const target=env.TARGET_VERSION, tag=env.DIST_TAG;
  if(typeof target!=='string'||target.trim()!==target||!targetPattern.test(target)) fail('Invalid stable/rc target version');
  if(tag!==(target.includes('-rc.')?'rc':'latest')) fail('Target version and distribution tag disagree');
  if((env.EXPECTED_COMMIT||'').length!==40||!/^[0-9a-f]{40}$/.test(env.EXPECTED_COMMIT||'')||env.ACTUAL_COMMIT!==env.EXPECTED_COMMIT) fail('Commit mismatch');
  if((env.EXPECTED_SHA256||'').length!==64||!/^[0-9a-f]{64}$/.test(env.EXPECTED_SHA256||'')) fail('Invalid expected SHA256');
  for(const key of ['EXPECTED_LATEST','EXPECTED_RC']) {
    if(env[key]!=='ABSENT' && (typeof env[key]!=='string'||env[key].trim()!==env[key]||!semver.test(env[key]))) fail('Missing or invalid prior '+key);
  }
  if(env.EXPECTED_LATEST!=='ABSENT' && (env.EXPECTED_LATEST.includes('-')||compareVersion(target,env.EXPECTED_LATEST)<=0)) fail('Target is not newer than stable latest');
  if(tag==='rc' && env.EXPECTED_RC!=='ABSENT' && compareVersion(target,env.EXPECTED_RC)<=0) fail('Target is not newer than existing rc');
  if(!['true','false'].includes(env.PUBLISH_REQUESTED)) fail('Explicit publish mode required');
  if(env.PUBLISH_REQUESTED==='true' && env.ACTUAL_REF!=='refs/heads/main') fail('Publication must run from main');
  if(metadata.name!=='federal-register-ts'||metadata.version!==target||metadata.private===true) fail('Package metadata mismatch');
  return {target,tag,file:'federal-register-ts-'+target+'.tgz',sha256:env.EXPECTED_SHA256,commit:env.EXPECTED_COMMIT,latest:env.EXPECTED_LATEST,rc:env.EXPECTED_RC,publish:env.PUBLISH_REQUESTED==='true'};
}
function validateRegistry(plan,registry) {
  // npm CLI releases can return a single-element result array.
  if(Array.isArray(registry)) {
    if(registry.length!==1) fail('Registry response must contain one package');
    registry=registry[0];
  }
  const tags=registry && registry['dist-tags'], versions=registry && registry.versions;
  if(!tags||typeof tags!=='object'||Array.isArray(tags)||!Array.isArray(versions)||!versions.every(v=>typeof v==='string')) fail('Registry response incomplete');
  for(const [key,expected] of [['latest',plan.latest],['rc',plan.rc]]) {
    const actual=Object.hasOwn(tags,key)?tags[key]:'ABSENT';
    if(actual!==expected) fail('Registry pre-state mismatch: '+key);
    if(actual!=='ABSENT'&&!versions.includes(actual)) fail('Registry tag not in versions: '+key);
  }
  if(versions.includes(plan.target)) fail('Target version already exists');
  return true;
}
function validatePackMetadata(plan,data) {
  let record=data;
  if(Array.isArray(data)) {
    if(data.length!==1) fail('Pack metadata must contain one package');
    record=data[0];
  } else if(data && Object.hasOwn(data,'federal-register-ts')) {
    if(Object.keys(data).length!==1) fail('Pack metadata contains other packages');
    record=data['federal-register-ts'];
  }
  if(!record||record.name!=='federal-register-ts'||record.version!==plan.target||record.filename!==plan.file) fail('Pack metadata identity mismatch');
  return record.filename;
}
function validateArtifact(plan,file) {
  if(path.basename(file)!==plan.file||!fs.lstatSync(file).isFile()) fail('Unexpected artifact file');
  if(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')!==plan.sha256) fail('Artifact SHA256 mismatch');
  return true;
}
function main() {
  const args=process.argv.slice(2), mode=args[0];
  if(!['plan','registry','artifact','pack-meta'].includes(mode)||args.length!==(mode==='plan'?1:2)) fail('Usage: release-gate.js plan|registry <json>|pack-meta <json>|artifact <tgz>');
  const metadata=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../package.json'),'utf8'));
  const plan=validatePlan(process.env,metadata);
  if(mode==='registry') validateRegistry(plan,JSON.parse(fs.readFileSync(args[1],'utf8')));
  if(mode==='artifact') validateArtifact(plan,args[1]);
  if(mode==='pack-meta') { console.log(validatePackMetadata(plan,JSON.parse(fs.readFileSync(args[1],'utf8')))); return; }
  console.log(JSON.stringify({mode,status:'PASS',plan}));
}
if(require.main===module) {
  try { main(); } catch(error) { console.error('Release gate rejected: '+error.message); process.exitCode=1; }
}
module.exports={validatePlan,validateRegistry,validateArtifact,validatePackMetadata,compareVersion};
