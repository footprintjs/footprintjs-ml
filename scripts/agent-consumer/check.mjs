// A separate development install. Keep both the published beta and its Python helper on their own pins.
import {execFileSync} from 'node:child_process';
import {cp,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {versions,verifyCandidateLock,verifyCandidateInstall} from './candidate.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const read=async dir=>JSON.parse(await readFile(join(dir,'package-lock.json'),'utf8'));
const base=await read(root);
const pkg=JSON.parse(await readFile(join(root,'package.json'),'utf8'));
Object.assign(pkg.devDependencies,versions);
const work=await mkdtemp(join(tmpdir(),'ml-headless-agent-'));
const env={...process.env,NODE_PATH:'',FOOTPRINT_ML_TSC:''};
const run=(cmd,...args)=>execFileSync(cmd,args,{cwd:work,env,stdio:'inherit'});
const npm=(...args)=>run('npm',...args,'--strict-peer-deps','--ignore-scripts','--include=dev','--no-audit','--no-fund');
try {
 await writeFile(join(work,'package.json'),JSON.stringify(pkg));
 await cp(join(root,'package-lock.json'),join(work,'package-lock.json'));
 npm('install','--package-lock-only');
 verifyCandidateLock(base,await read(work));
 npm('ci');
 await verifyCandidateInstall(work);
 for(const path of ['src','tsconfig.json','build.mjs','lens','examples/quickstart','tests/headless-investigation.test.mjs'])
  await cp(join(root,path),join(work,path),{recursive:true});
 console.log('Testing the headless reader with',versions);
 run(process.execPath,'build.mjs');
 run(process.execPath,'--test','tests/headless-investigation.test.mjs');
} finally {
 await rm(work,{recursive:true,force:true});
}
