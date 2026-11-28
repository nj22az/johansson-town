// UNRUN. Measure the actual unanimated made-body rest from the frozen7936 graph.
// No animator, play(), seek, reference implementation or solver call is used.
import {registerHooks} from 'node:module';
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,relative,sep,dirname,extname} from 'node:path';
const SNAP='/tmp/can-terminal-bias-owner-r1',SELF=fileURLToPath(import.meta.url),OUT=process.argv[2];
if(!OUT||process.argv.length!==3||existsSync(OUT))throw Error('One fresh output path required');
const sha=b=>createHash('sha256').update(b).digest('hex'),manifestBytes=readFileSync(resolve(SNAP,'manifest.json')),
 MANIFEST_SHA='6457d686e1c7f25626f2b01d9bc7c2f79bc989cad4faff9890d2e9c8d0db798c';
if(sha(manifestBytes)!==MANIFEST_SHA)throw Error('Frozen source manifest changed');
const M=JSON.parse(manifestBytes),ROOT=M.root,before=new Map(),loaded=[];
const pin=(path,expected)=>{const actual=sha(readFileSync(path));if(expected&&actual!==expected)throw Error('Changed source: '+path);if(before.has(path)&&before.get(path)!==actual)throw Error('Changed repeated source: '+path);before.set(path,actual);};
pin(SELF);pin(resolve(SNAP,'manifest.json'),MANIFEST_SHA);
for(const [rel,row]of Object.entries(M.files))pin(resolve(SNAP,'sources/candidate',rel),row.candidateSha256);
registerHooks({resolve(spec,context,next){
 if(context.parentURL?.startsWith('file:')&&(spec.startsWith('.')||spec.startsWith('file:'))){const url=new URL(spec,context.parentURL),rel=relative(ROOT,fileURLToPath(url));
  if(rel!==''&&!rel.startsWith('..'+sep)&&rel!=='..'){if(!M.files[rel])throw Error('Unlisted import '+url.href);return {url:url.href,format:extname(rel)==='.json'?'json':'module',shortCircuit:true};}}
 return next(spec,context);},load(url,context,next){
 if(!url.startsWith('file:'))return next(url,context);const rel=relative(ROOT,fileURLToPath(url));
 if(!M.files[rel])throw Error('Unlisted loaded file '+url);const bytes=readFileSync(resolve(SNAP,'sources/candidate',rel));
 if(sha(bytes)!==M.files[rel].candidateSha256)throw Error('Changed evaluated bytes '+rel);loaded.push({url,path:rel,sha256:sha(bytes)});
 return {format:extname(rel)==='.json'?'json':'module',source:bytes,shortCircuit:true};}});
const originalRandom=Math.random;let seed=7;Math.random=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
let avatar=null;
try{
 const {installDOM}=await import(pathToFileURL(resolve(ROOT,'tests/fixtures.mjs')).href);installDOM();
 const THREE=await import(pathToFileURL(resolve(ROOT,'vendor/three.module.js')).href),
  {buildAvatar}=await import(pathToFileURL(resolve(ROOT,'src/avatars/build.js')).href),
  {recipeFor}=await import(pathToFileURL(resolve(ROOT,'src/avatars/cast.js')).href),
  {lowerLip}=await import(pathToFileURL(resolve(ROOT,'src/avatars/consume.js')).href);
 avatar=buildAvatar(recipeFor('Johansson'),{shadows:false,eyes3d:false});avatar.root.rotation.set(0,0,0);avatar.root.updateMatrixWorld(true);
 const names=['root','hips','spine','chest','neck','head','shoulderR','elbowR','handR','shoulderL','elbowL','handL'],
  key=new Map(names.map(n=>[avatar.bones[n],n])),bones={},origins={};
 for(const n of names){const b=avatar.bones[n];bones[n]={parent:key.get(b.parent)??null,position:b.position.toArray(),quaternion:b.quaternion.toArray(),scale:b.scale.toArray()};origins[n]=b.getWorldPosition(new THREE.Vector3()).toArray();}
 const lip=lowerLip(avatar).lower.toArray();
 for(const [path,expected]of before)if(sha(readFileSync(path))!==expected)throw Error('Measurement input changed '+path);
 const report={status:'ACTUAL_FROZEN_RUNTIME_REST_READ_NOT_REFERENCE_ACCEPTANCE',frame:'johansson-game-y-up-z-forward',units:'metres',k:avatar.measure.k,
  bodyName:avatar.recipe.name,bones,origins,lowerLip:lip,rootGroupMatrix:avatar.root.matrix.toArray(),sourcePins:Object.fromEntries(before),loadedSources:loaded,inputsStable:true,
  noAnimatorReplayBakeOrReferenceImplementation:true,limits:['Fresh actual runtime rest only, from pinned selected7936 module graph.','No FK/cue/contact/animation result is inferred from rest measurement.']};
 mkdirSync(dirname(resolve(OUT)),{recursive:true});writeFileSync(OUT,JSON.stringify(report,null,2)+'\n');
}finally{avatar?.dispose();Math.random=originalRandom;}
