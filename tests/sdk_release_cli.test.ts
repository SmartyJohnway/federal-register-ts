import {spawnSync} from "node:child_process";
import * as path from "node:path";
const cli=path.resolve(__dirname,"../scripts/release/verify-release-candidate.js");
const run=(args:string[])=>spawnSync(process.execPath,[cli,...args],{encoding:"utf8"});
const version=require("../package.json").version;
describe("release verification CLI argument closure",()=>{
 test("metadata only and exact version within intended track",()=>{
  expect(run([]).status).toBe(0);
  expect(run(["--target-version",version,"--dist-tag",version.includes("-")?"rc":"latest"]).status).toBe(0);
  expect(run(["--allow-dirty"]).status).toBe(0);
 });
 test.each([
  ["--target-versoin","9.9.9"],["--target-version"],["--dist-tag"],
  ["--target-version","--dist-tag","latest"],["--dist-tag",""],
  ["--target-version",version,"--target-version",version],
  ["--dist-tag","latest","--dist-tag","latest"],["--allow-dirty","--allow-dirty"],
  ["--target-version","9.9.9"],["--dist-tag","invalid"],
  ["--target-version"," "+version],["unrecognized"],
 ].map(args=>({args})))("reject malformed or mismatched invocation %p",({args})=>{
  const result=run(args);expect(result.status).toBe(1);expect(result.stderr).not.toBe("");
  expect(result.stdout).not.toContain("Release Candidate Verification: PASS");
 });
});
