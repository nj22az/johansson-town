// PREPARED ONLY. Do not execute until root reviews this file, manifest and exact source diffs.
// One natural opened-can resident fixture; no animator replacement, key/solver/audit edit or seeking.
import {registerHooks} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {dirname,resolve,relative,extname,sep} from 'node:path';

const BASE=dirname(fileURLToPath(import.meta.url)),SELF=fileURLToPath(import.meta.url);
const MANIFEST=resolve(BASE,'manifest.json'),MANIFEST_SHA='c811735aa2d44ef848025c5563792ccbada4ef693d24067346dde3f598629ed9';
const mode=process.argv[2];if(!['control','observe'].includes(mode)||process.argv.length!==3)throw Error('Expected one exact mode: control or observe');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const SELF_SHA=hash(readFileSync(SELF));
const manifestBytes=readFileSync(MANIFEST);if(hash(manifestBytes)!==MANIFEST_SHA)throw Error('Reviewed manifest changed');
const manifest=JSON.parse(manifestBytes),ROOT=manifest.root,kind=mode==='observe'?'evaluated':'raw';
const OUT=resolve(BASE,'results',mode);if(existsSync(OUT))throw Error('Fresh result directory required; do not overwrite previous evidence');
const files=manifest.files,loaded=[];
function assertInputs({current=true}={}){
 for(const [rel,pin]of Object.entries(files)){
  for(const k of ['raw','evaluated'])if(hash(readFileSync(resolve(BASE,'sources',k,rel)))!==pin[k+'Sha256'])throw Error('Pinned '+k+' source changed: '+rel);
  if(current&&hash(readFileSync(resolve(ROOT,rel)))!==pin.rawSha256)throw Error('Current product differs from prepared production graph: '+rel);
 }
 for(const [rel,pin]of Object.entries(manifest.identityOnly)){
  if(hash(readFileSync(resolve(BASE,'identity',rel)))!==pin||current&&hash(readFileSync(resolve(ROOT,rel)))!==pin)throw Error('Generator/baseline identity changed: '+rel);
 }
 if(hash(readFileSync(MANIFEST))!==MANIFEST_SHA)throw Error('Manifest changed during observation');
 if(hash(readFileSync(SELF))!==SELF_SHA)throw Error('Observer harness changed during observation');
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
  if(rel===''||rel.startsWith('..'+sep)||rel==='..')throw Error('Unexpected external file import after hook: '+url);
  const pin=files[rel];if(!pin)throw Error('Unlisted loaded product file: '+url);
  const bytes=readFileSync(resolve(BASE,'sources',kind,rel));if(hash(bytes)!==pin[kind+'Sha256'])throw Error('Loaded bytes changed: '+rel);
  loaded.push({url,path:rel,rawSha256:pin.rawSha256,evaluatedSha256:hash(bytes)});
  return {format:extname(rel)==='.json'?'json':'module',source:bytes,shortCircuit:true};
 }
});

// Host entropy is controlled, not the production constructor. Its normal lively=true and
// Math.random-derived initial time remain. Both fresh processes receive the same full sequence.
const originalRandom=Math.random,randomValues=[];let seed=7;
Math.random=()=>{seed=seed*16807%2147483647;const value=seed/2147483647;randomValues.push(value);return value;};
const clone=x=>x===undefined?null:x===null||typeof x!=='object'?x:x.isVector3||x.isQuaternion?x.toArray():x.isMatrix4?x.elements.slice():Array.isArray(x)?x.map(clone):Object.fromEntries(Object.entries(x).map(([k,v])=>[k,clone(v)]));
let actor=null,current=null,rawClipTime=null;const traces=[],constructors=[],frames=[];
// IMPORTANT: sampling NEVER calls getWorldPosition/getWorldQuaternion, localToWorld,
// updateMatrixWorld/updateWorldMatrix or geometry fitting. It copies cached/local data only.
function nodeState(node){return {position:node.position.toArray(),quaternion:node.quaternion.toArray(),scale:node.scale.toArray(),matrix:node.matrix.elements.slice(),matrixWorld:node.matrixWorld.elements.slice(),matrixAutoUpdate:node.matrixAutoUpdate,matrixWorldNeedsUpdate:node.matrixWorldNeedsUpdate};}
function stageState(avatar){
 return {nodes:Object.fromEntries(['spine','chest','neck','head','shoulderR','elbowR','handR','shoulderL','elbowL','handL'].map(name=>[name,nodeState(avatar.bones[name])])),
  root:nodeState(avatar.root),prop:actor?.heldProp?nodeState(actor.heldProp):null,
  cachePolicy:'Unrefreshed cached matrix elements; flags and event/program order retained. Reconstruct physical FK offline from locals when needed.'};
}
function canTrace(avatar,tag,event,data){
 if(tag==='play'&&event==='begin')rawClipTime=data.t;
 if(!current||avatar!==actor?.avatar||rawClipTime<6.25-1e-9||rawClipTime>6.95+1e-9)return;
 if(!['play','goals','main-R','R','wrist','lip'].includes(tag))return;
 traces.push({order:traces.length,frame:{...current},rawClipTime,tag,event,data:clone(data),...stageState(avatar)});
}
function adapterTrace(value,event,data){
 if(value!==actor||!current)return;
 const boundary=current.phase==='warm'&&current.index===89||current.phase==='play'&&current.index===1;
 if(!boundary&&!(rawClipTime>=6.25-1e-9&&rawClipTime<=6.95+1e-9))return;
 traces.push({order:traces.length,frame:{...current},rawClipTime,tag:'actual-adapter',event,data:clone(data),canCue:clone(actor.animator.canCue),...stageState(actor.avatar)});
}
if(mode==='observe'){
 globalThis.__canActorObserve=canTrace;globalThis.__actualCanAdapterObserve=adapterTrace;
 globalThis.__canActorConstructorObserve=(avatar,data)=>constructors.push({data:clone(data),randomDrawsAtConstructorRead:randomValues.length});
}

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
   canCue:clone(actor.animator.canCue),beerCue:clone(actor.animator.beerCue),gesture:actor.animator.gesture,
   heldKind:actor.heldKind,portion:actor.portion,heldPortion:actor.entity.userData.heldPortion,
   propGeometry:actor.heldProp?{rimHeight:actor.heldProp.userData.rimHeight??null,radius:actor.heldProp.userData.grip?.radius??null,sealed:!!actor.heldProp.userData.sealed}:null};
 }
 function step(phase,index,tick){
  current={phase,index,tick,dt:1/60,now:tick*1000/60};
  updateAvatarActor(actor,1/60,current.now);
  if(actor.heldKind!=='can'||!actor.heldProp||actor.heldProp.userData.sealed)throw Error('Actual resident factory did not preserve natural opened-can context');
  frames.push(capture());
 }
 for(let i=0;i<90;i++)step('warm',i,i+1);
 if(actor.animator.play('DrinkCanOpened')!==true)throw Error('Actual public animator rejected DrinkCanOpened');
 for(let i=1;i<=348;i++)step('play',i,90+i);
 if(!frames.some(f=>f.canCue?.w>.99&&f.canCue?.lip>.99))throw Error('No fully weighted actual lip contact was exercised');
 if(mode==='observe'&&(!constructors.length||!traces.some(e=>e.tag==='lip'&&e.event==='before-contact')))throw Error('Expected passive constructor/contact observations missing');
 assertInputs();
}catch(error){productError={name:error.name,message:error.message,stack:error.stack};}
finally{
 delete globalThis.__canActorObserve;delete globalThis.__actualCanAdapterObserve;delete globalThis.__canActorConstructorObserve;
 if(actor){if(actor.heldProp&&disposeServing)disposeServing(actor.heldProp);actor.avatar.dispose();actor.entity.removeFromParent();}
 Math.random=originalRandom;
}
const core={structure,frames,randomValues},coreBytes=Buffer.from(JSON.stringify(core));
writeFileSync(resolve(OUT,'core.json'),coreBytes);
const result={status:productError?'FAILED_RETAINED':'OBSERVATION_FINISHED_NOT_YET_COMPARED',mode,
 scope:'ONE normal Johansson opened resident fixture; bounded endpoint, not whole-cycle/game/render/audit acceptance',
 manifestSha256:MANIFEST_SHA,scriptSha256:SELF_SHA,loadedSources:loaded,
 constructorObservations:constructors,hostRandom:{generator:'Park-Miller seed7; original constructor and lively option untouched',draws:randomValues.length,sequenceSha256:hash(Buffer.from(JSON.stringify(randomValues)))},
 schedule:{warmFrames:90,playFrames:348,dt:1/60,explicitActorNow:'tick*1000/60',gesture:'DrinkCanOpened',captureRawClipWindow:[6.25,6.95],heldPortion:1},
 frames:frames.length,coreSha256:hash(coreBytes),traceEvents:traces.length,error:productError,
 limits:['No causal claim until uninstrumented real-actor core and RNG identity pass.',
         'Cached matrices are not refreshed by observers; derive physical FK offline with cache-age/order labels.',
         'Opened actor only; sealed player/early elbow and Vy are not newly replayed.',
         'No solver/key/FK/filter/recorder/baseline change; no official audit or render.']};
writeFileSync(resolve(OUT,'observations.json'),JSON.stringify(traces,null,2)+'\n');
writeFileSync(resolve(OUT,'result.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({status:result.status,mode,frames:result.frames,coreSha256:result.coreSha256,traceEvents:result.traceEvents,error:result.error}));
if(productError)process.exitCode=1;
