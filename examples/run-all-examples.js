/** Execute all five documented offline examples against an exact installed tarball. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const {spawnSync}=require('node:child_process');const root=path.resolve(__dirname,'..');
const args=process.argv.slice(2),opts={typescript:'5.9.3'};
for(let i=0;i<args.length;i+=2){const k=args[i];if(!['--tarball','--typescript'].includes(k)||!args[i+1]||(k==='--tarball'&&opts.tarball)||(k==='--typescript'&&opts.explicitCompiler))throw Error('Usage: npm run examples -- [--tarball PATH] [--typescript VERSION]');if(k==='--tarball')opts.tarball=path.resolve(args[i+1]);else{opts.typescript=args[i+1];opts.explicitCompiler=true;}}
const supported=['5.0.4','5.2.2','5.4.5','5.6.3','5.9.3','6.0.3','7.0.2'];if(!supported.includes(opts.typescript))throw Error('Use a supported exact compiler version');
const cli=[process.env.npm_execpath,process.env.NPM_CLI_PATH,path.join(path.dirname(process.execPath),'node_modules/npm/bin/npm-cli.js'),path.resolve(path.dirname(process.execPath),'../lib/node_modules/npm/bin/npm-cli.js'),'/usr/share/nodejs/npm/bin/npm-cli.js'].find(x=>x&&fs.existsSync(x)&&path.basename(x)==='npm-cli.js');
if(!cli)throw Error('Run via npm run examples, or set NPM_CLI_PATH to npm-cli.js');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'fr-ts-cookbook-'));
function run(cmd,argv,cwd){const p=spawnSync(cmd,argv,{cwd,encoding:'utf8',maxBuffer:8*1024*1024,env:{...process.env,npm_config_audit:'false',npm_config_fund:'false'}});if(p.status!==0)throw Error(`${cmd} ${argv.join(' ')} exit ${p.status}\n${p.stdout||''}\n${p.stderr||''}`);return p.stdout||'';}
const npm=(argv,cwd)=>run(process.execPath,[cli,...argv],cwd);
let passed=0;try{
 let tar=opts.tarball;
 if(!tar){npm(['run','build'],root);const packed=JSON.parse(npm(['pack','--json','--ignore-scripts','--pack-destination',temp],root));const meta=Array.isArray(packed)?packed[0]:packed['federal-register-ts']??packed;if(meta.name!=='federal-register-ts'||path.basename(meta.filename)!==meta.filename)throw Error('Unexpected pack metadata');tar=path.join(temp,meta.filename);}
 if(!fs.statSync(tar).isFile())throw Error('Expected tarball file');
 const digest=crypto.createHash('sha256').update(fs.readFileSync(tar)).digest('hex');console.log('Artifact SHA256: '+digest);
 fs.writeFileSync(path.join(temp,'package.json'),JSON.stringify({name:'isolated-cookbook-consumer',version:'1.0.0',private:true}));
 for(const f of ['mock-transport.js','commonjs/search-documents.js','commonjs/error-handling.js','esm-interop/search-documents.mjs','esm-interop/public-inspection.mjs','typescript/typed-queries.ts','typescript/tsconfig.json']){const dest=path.join(temp,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(__dirname,f),dest);}
 npm(['install','--ignore-scripts','--no-audit','--no-fund','--save-exact',tar,`typescript@${opts.typescript}`,'@types/node@22.10.2'],temp);
 const installed=JSON.parse(fs.readFileSync(path.join(temp,'node_modules/federal-register-ts/package.json'),'utf8'));console.log(`Installed SDK ${installed.version}; TypeScript ${opts.typescript}; Node ${process.version}`);

 for(const f of ['commonjs/search-documents.js','commonjs/error-handling.js','esm-interop/search-documents.mjs','esm-interop/public-inspection.mjs']){console.log(run(process.execPath,[f],temp));console.log(`PASS ${f}`);passed++;}
 npm(['exec','--','tsc','--project','typescript/tsconfig.json','--noEmit','false','--outDir','typescript/dist'],temp);console.log(run(process.execPath,['typescript/dist/typed-queries.js'],temp));console.log('PASS typescript/typed-queries.ts');passed++;
 console.log(`Cookbook Verification: ${passed} passed, 0 failed.`);
}catch(error){console.error(error.message);console.log(`Cookbook Verification: ${passed} passed, 1 failed.`);process.exitCode=1;}finally{fs.rmSync(temp,{recursive:true,force:true});}
