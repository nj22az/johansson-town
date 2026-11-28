// PREPARED ONLY. Root must review the exact source/manifest/protocol before execution.
// Uninstrumented real resident A/B: no observer callbacks, seeking or animator replacement.
import {registerHooks} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {dirname,resolve,relative,extname,sep} from 'node:path';

const BASE=dirname(fileURLToPath(import.meta.url)),SELF=fileURLToPath(import.meta.url);
const MANIFEST=resolve(BASE,'manifest.json'),MANIFEST_SHA='9c49ebcff1fe1adb7f952ad92f532e11cd5a135af424c9e538117d076e68a7b0';
const variant=process.argv[2];if(!['control','candidate'].includes(variant)||process.argv.length!==3)throw Error('Expected one exact variant: control or candidate');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const SELF_SHA=hash(readFileSync(SELF));
const manifestBytes=readFileSync(MANIFEST);if(hash(manifestBytes)!==MANIFEST_SHA)throw Error('Reviewed manifest changed');
const manifest=JSON.parse(manifestBytes),ROOT=manifest.root;
const OUT=resolve(BASE,'results',variant);if(existsSync(OUT))throw Error('Fresh result directory required; preserve previous evidence');
const files=manifest.files,loaded=[];
function assertInputs(){
 for(const [rel,pin]of Object.entries(files)){
  for(const kind of ['control','candidate'])if(hash(readFileSync(resolve(BASE,'sources',kind,rel)))!==pin[kind+'Sha256'])throw Error('Pinned '+kind+' source changed: '+rel);
  if(hash(readFileSync(resolve(ROOT,rel)))!==pin.productionSha256)throw Error('Current production identity changed: '+rel);
  if(hash(readFileSync(resolve(manifest.selectedRoot,rel)))!==pin.controlSha256)throw Error('Closed selected source changed: '+rel);
 }
 for(const [rel,pin]of Object.entries(manifest.selectedIdentity)){
  if(hash(readFileSync(resolve(BASE,'selected-identity',rel)))!==pin.sha256||hash(readFileSync(pin.source))!==pin.sha256)throw Error('Selected generator/verify/receipt changed: '+rel);
 }
 for(const [rel,pin]of Object.entries(manifest.protectedProduction))if(hash(readFileSync(resolve(ROOT,rel)))!==pin)throw Error('Protected live generator/motion/verify/baseline changed: '+rel);
 if(hash(readFileSync(resolve(BASE,'contact-reference.json')))!==manifest.contactReferenceSha256)throw Error('Fixed physical lip reference changed');
 if(hash(readFileSync(resolve(BASE,'candidate.diff')))!==manifest.candidateDiffSha256)throw Error('Reviewed candidate diff changed');
 if(hash(readFileSync(MANIFEST))!==MANIFEST_SHA||hash(readFileSync(SELF))!==SELF_SHA)throw Error('Harness or manifest changed');
}
assertInputs();mkdirSync(OUT,{recursive:true});
registerHooks({
 resolve(specifier,context,next){
  if(context.parentURL?.startsWith('file:')&&(specifier.startsWith('.')||specifier.startsWith('file:'))){
   const url=new URL(specifier,context.parentURL),path=fileURLToPath(url),rel=relative(ROOT,path);
   if(rel!==''&&!rel.startsWith('..'+sep)&&rel!=='..'){
    if(!files[rel])throw Error('Unlisted product import: '+url.href);
    return {url:url.href,format:extname(rel)==='.json'?'json':'module',shortCircuit:true};
   }
  }
  return next(specifier,context);
 },
 load(url,context,next){
  if(!url.startsWith('file:'))return next(url,context);
  const path=fileURLToPath(url),rel=relative(ROOT,path);
  if(rel===''||rel.startsWith('..'+sep)||rel==='..')throw Error('Unexpected external import after hook: '+url);
  const pin=files[rel];if(!pin)throw Error('Unlisted loaded product file: '+url);
  const bytes=readFileSync(resolve(BASE,'sources',variant,rel));if(hash(bytes)!==pin[variant+'Sha256'])throw Error('Loaded bytes changed: '+rel);
  loaded.push({url,path:rel,productionSha256:pin.productionSha256,servedSha256:hash(bytes)});
  return {format:extname(rel)==='.json'?'json':'module',source:bytes,shortCircuit:true};
 }
});

// Control host entropy, preserving the normal lively constructor and its original
// Math.random-based initial clock. Both fresh processes receive the same sequence.
const originalRandom=Math.random,randomValues=[];let seed=7;
Math.random=()=>{seed=seed*16807%2147483647;const value=seed/2147483647;randomValues.push(value);return value;};
const clone=x=>x===undefined?null:x===null||typeof x!=='object'?x:x.isVector3||x.isQuaternion?x.toArray():x.isMatrix4?x.elements.slice():Array.isArray(x)?x.map(clone):Object.fromEntries(Object.entries(x).map(([k,v])=>[k,clone(v)]));
let actor=null,current=null;const frames=[];
// Copies only local/cached values. No getWorldPosition/getWorldQuaternion,
// localToWorld, updateMatrixWorld/updateWorldMatrix, fitting or geometry helpers.
function nodeState(node){return {position:node.position.toArray(),quaternion:node.quaternion.toArray(),scale:node.scale.toArray(),matrix:node.matrix.elements.slice(),matrixWorld:node.matrixWorld.elements.slice(),matrixAutoUpdate:node.matrixAutoUpdate,matrixWorldNeedsUpdate:node.matrixWorldNeedsUpdate};}

let productError=null,THREE,disposeServing,structure=null;
try{
 const {installDOM}=await import(pathToFileURL(resolve(ROOT,'tests/fixtures.mjs')).href);installDOM();
 THREE=await import(pathToFileURL(resolve(ROOT,'vendor/three.module.js')).href);
 const {createAvatarActor,updateAvatarActor}=await import(pathToFileURL(resolve(ROOT,'src/avatars/actors.js')).href);
 ({disposeServing}=await import(pathToFileURL(resolve(ROOT,'src/people/izakaya-beer.js')).href));
 const entity=new THREE.Group();entity.name='Actual Johansson opened-can fixture';
 Object.assign(entity.userData,{heldItem:'can',heldPortion:1});
 actor=createAvatarActor(entity,'Johansson',{shadows:false});
 const nodes=new Map();
 function registerNodes(){
  const add=(node,key)=>{if(!nodes.has(node))nodes.set(node,key);};
  add(entity,'entity');add(actor.avatar.root,'avatar.root');
  for(const [name,node]of Object.entries(actor.avatar.bones))add(node,'bone:'+name);
  if(actor.heldProp)add(actor.heldProp,'heldProp');
  for(const node of [...nodes.keys()])for(let p=node.parent;p;p=p.parent)add(p,'ancestor:'+nodes.size+':'+p.name);
  structure=[...nodes].map(([node,key])=>({key,parent:node.parent?nodes.get(node.parent):null,name:node.name}));
 }
 function capture(){
  registerNodes();
  return {frame:{...current},nodes:Object.fromEntries([...nodes].map(([node,key])=>[key,nodeState(node)])),
   canCue:clone(actor.animator.canCue),beerCue:clone(actor.animator.beerCue),gesture:actor.animator.gesture,gestureTime:actor.animator.gestureTime,
   heldKind:actor.heldKind,portion:actor.portion,heldPortion:actor.entity.userData.heldPortion,
   propGeometry:actor.heldProp?{rimHeight:actor.heldProp.userData.rimHeight??null,radius:actor.heldProp.userData.grip?.radius??null,sealed:!!actor.heldProp.userData.sealed}:null};
 }
 function step(phase,index,tick){
  current={phase,index,tick,dt:1/60,now:tick*1000/60};
  updateAvatarActor(actor,1/60,current.now);
  if(actor.heldKind!=='can'||!actor.heldProp||actor.heldProp.userData.sealed)throw Error('Natural opened-can resident context changed');
  frames.push(capture());
 }
 for(let i=0;i<90;i++)step('warm',i,i+1);
 if(actor.animator.play('DrinkCanOpened')!==true)throw Error('Public animator rejected DrinkCanOpened');
 for(let i=1;i<=480;i++)step('play',i,90+i);
 if(!frames.some(f=>f.canCue?.w===1&&f.canCue?.lip===1))throw Error('No exact full lip contact exercised');
 if(actor.animator.gesture!==null||actor.animator.canCue!==null)throw Error('Fixed 8 s schedule did not exercise ordinary gesture/canCue expiry and held-can tail');
 assertInputs();
}catch(error){productError={name:error.name,message:error.message,stack:error.stack};}
finally{
 if(actor){if(actor.heldProp&&disposeServing)disposeServing(actor.heldProp);actor.avatar.dispose();actor.entity.removeFromParent();}
 Math.random=originalRandom;
}
const core={structure,frames,randomValues},coreBytes=Buffer.from(JSON.stringify(core));
writeFileSync(resolve(OUT,'core.json'),coreBytes);
const result={status:productError?'FAILED_RETAINED':'ACTUAL_ACTOR_AB_RUN_FINISHED_NOT_YET_COMPARED',variant,
 scope:'One natural Johansson standing opened resident: full opened clip plus fixed held-can tail; no sealed/other-body/player/game/render acceptance',
 manifestSha256:MANIFEST_SHA,scriptSha256:SELF_SHA,loadedSources:loaded,observerCallbacksInstalled:false,
 hostRandom:{generator:'Park-Miller seed7; natural lively constructor and initial clock unchanged',draws:randomValues.length,sequenceSha256:hash(Buffer.from(JSON.stringify(randomValues)))},
 schedule:{warmFrames:90,playFrames:480,dt:1/60,explicitActorNow:'tick*1000/60',gesture:'DrinkCanOpened',heldPortion:1,rawStart:3.2,rawEnd:10.08},
 frames:frames.length,coreSha256:hash(coreBytes),error:productError,
 limits:['These are two uninstrumented actual actor runs, not observer neutrality or an official recorder.',
         'No old73945 core is used as the selected-ed4 control.',
         'Full-contact pose equality must be measured across history, not inferred from unchanged contact-one equations.',
         'Cached matrices remain unrefreshed; physical FK is reconstructed offline from local hierarchy and manual prop.matrix.',
         'No authored/native M/generator/verify change, baseline edit, Blender, official audit or render.']};
writeFileSync(resolve(OUT,'result.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({status:result.status,variant,frames:result.frames,coreSha256:result.coreSha256,error:result.error}));
if(productError)process.exitCode=1;
