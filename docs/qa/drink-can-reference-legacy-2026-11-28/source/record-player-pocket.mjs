// SOURCE PREPARED ONLY. Root/peer must review exact pins and protocol before any run.
// Genuine PLAYER adapter + normal bought-can factory, NOT a resident heldItem can.
import {registerHooks} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {dirname,resolve,relative,extname,sep} from 'node:path';

const BASE=dirname(fileURLToPath(import.meta.url)),SELF=fileURLToPath(import.meta.url),
 MANIFEST=resolve(BASE,'manifest.json'),MANIFEST_SHA='4694a4387d25cfe501e6ec86b4032afda4ed1793a65804a9d93e2f68fcb29a7f';
const mode=process.argv[2];if(!['control','observe'].includes(mode)||process.argv.length!==3)throw Error('One exact mode required: control or observe');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex'),
 manifestBytes=readFileSync(MANIFEST),REVIEW=resolve(BASE,'review-input-pins.json'),reviewBytes=readFileSync(REVIEW);
if(hash(manifestBytes)!==MANIFEST_SHA)throw Error('Reviewed manifest changed');
const manifest=JSON.parse(manifestBytes),review=JSON.parse(reviewBytes),ROOT=manifest.root,
 kind=mode==='observe'?'evaluated':'raw',OUT=resolve(BASE,'results',mode),files=manifest.files,loaded=[];
if(existsSync(OUT))throw Error('Fresh output required; preserve every prior take');
function assertInputs(){
 if(hash(readFileSync(MANIFEST))!==MANIFEST_SHA||hash(readFileSync(REVIEW))!==hash(reviewBytes))throw Error('Manifest/review pins changed');
 for(const [name,pin]of Object.entries(review.files))if(hash(readFileSync(resolve(BASE,name)))!==pin)throw Error('Reviewed source changed: '+name);
 const context=JSON.parse(readFileSync(resolve(BASE,'context-source-pins.json')));
 for(const [rel,pin]of Object.entries(context.files)){
  if(hash(readFileSync(resolve(BASE,'context-sources',rel)))!==pin.sha256||hash(readFileSync(pin.source))!==pin.sha256)throw Error('Real caller/audit context source changed: '+rel);
 }
 if(hash(readFileSync(manifest.baseFrozenManifest))!==manifest.baseFrozenManifestSha256)throw Error('Frozen selected7936 graph manifest changed');
 for(const [rel,pin]of Object.entries(files)){
  for(const k of['raw','evaluated'])if(hash(readFileSync(resolve(BASE,'sources',k,rel)))!==pin[k+'Sha256'])throw Error('Copied '+k+' source changed: '+rel);
  if(hash(readFileSync(pin.origin))!==pin.originSha256)throw Error('Closed selected origin changed: '+rel);
  if(hash(readFileSync(resolve(ROOT,rel)))!==pin.productionSha256)throw Error('Protected current product changed: '+rel);
 }
 for(const [rel,pin]of Object.entries(manifest.selectedIdentity)){
  if(hash(readFileSync(resolve(BASE,'selected-identity',rel)))!==pin.sha256||hash(readFileSync(pin.source))!==pin.sha256)throw Error('Selected source/native identity changed: '+rel);
 }
 for(const [rel,pin]of Object.entries(manifest.protectedProduction))if(hash(readFileSync(resolve(ROOT,rel)))!==pin)throw Error('Protected live generator/motion/verify/baseline changed: '+rel);
}
assertInputs();mkdirSync(OUT,{recursive:true});
registerHooks({resolve(specifier,context,next){
 if(context.parentURL?.startsWith('file:')&&(specifier.startsWith('.')||specifier.startsWith('file:'))){
  const url=new URL(specifier,context.parentURL),rel=relative(ROOT,fileURLToPath(url));
  if(rel!==''&&!rel.startsWith('..'+sep)&&rel!=='..'){
   if(!files[rel])throw Error('Unlisted product import: '+url.href);
   return{url:url.href,format:extname(rel)==='.json'?'json':'module',shortCircuit:true};}}
 return next(specifier,context);
},load(url,context,next){
 if(!url.startsWith('file:'))return next(url,context);
 const rel=relative(ROOT,fileURLToPath(url));if(!files[rel])throw Error('Unlisted evaluated file: '+url);
 const bytes=readFileSync(resolve(BASE,'sources',kind,rel));if(hash(bytes)!==files[rel][kind+'Sha256'])throw Error('Evaluated source changed: '+rel);
 loaded.push({url,path:rel,rawSha256:files[rel].rawSha256,servedSha256:hash(bytes)});
 return{format:extname(rel)==='.json'?'json':'module',source:bytes,shortCircuit:true};
}});

const originalRandom=Math.random,randomValues=[];let entropy=7;
Math.random=()=>{entropy=entropy*16807%2147483647;const value=entropy/2147483647;randomValues.push(value);return value;};
const clone=x=>x===undefined?null:x===null||typeof x!=='object'?x:x.isVector3||x.isQuaternion?x.toArray():x.isMatrix4?x.elements.slice():Array.isArray(x)?x.map(clone):Object.fromEntries(Object.entries(x).map(([k,v])=>[k,clone(v)]));
let api=null,prop=null,current=null,scene=null,definitions=[],measure=null,handMiddleDefinition=null,purchase=null,productError=null;
const frames=[],traces=[],nodes=new Map(),integrityErrors=[];
// All node copies read existing local/cached properties only. Never refresh a
// matrix, call a world getter, fit/solve, touch geometry or sample another clock.
function add(node,key){if(node&&!nodes.has(node))nodes.set(node,key);}
function registerNodes(){
 add(scene,'scene');add(api.root,'player.root');add(api.avatar.root,'avatar.root');
 for(const[name,node]of Object.entries(api.avatar.bones))add(node,'bone:'+name);
 if(prop){add(prop,'can');add(prop.userData.sealed?.tab,'tab');add(prop.userData.sealed?.opening,'opening');let n=0;prop.traverse(node=>add(node,'can.child:'+(n++)+':'+node.name));}
 for(const node of[...nodes.keys()])for(let p=node.parent;p;p=p.parent)add(p,'ancestor:'+nodes.size+':'+p.name);
 definitions=[...nodes].map(([node,key])=>({key,name:node.name,type:node.type,uuid:node.uuid}));
}
function nodeState(node){return{parent:node.parent?nodes.get(node.parent)||'UNREGISTERED:'+node.parent.uuid:null,
 children:node.children.map(n=>nodes.get(n)||'UNREGISTERED:'+n.uuid),visible:node.visible,
 position:node.position.toArray(),quaternion:node.quaternion.toArray(),scale:node.scale.toArray(),
 matrix:node.matrix.elements.slice(),matrixWorld:node.matrixWorld.elements.slice(),
 matrixAutoUpdate:node.matrixAutoUpdate,matrixWorldNeedsUpdate:node.matrixWorldNeedsUpdate};}
function canState(){
 if(!prop)return null;const S=prop.userData.sealed;
 return{name:prop.name,uuid:prop.uuid,isHeld:prop.parent===api.avatar.bones.handR,
  parent:prop.parent?nodes.get(prop.parent)||'UNREGISTERED:'+prop.parent.uuid:null,
  kind:prop.userData.drinkKind,bought:prop.userData.bought,portion:prop.userData.portion??null,targetPortion:prop.userData.targetPortion??null,
  startPortion:prop.userData.startPortion??null,finishPortion:prop.userData.finishPortion??null,
  grip:clone(prop.userData.grip),rimHeight:prop.userData.rimHeight??null,
  sealed:S?{off:S.off??null,offPresent:Object.hasOwn(S,'off'),done:S.done??null,donePresent:Object.hasOwn(S,'done'),
   tab: nodes.get(S.tab),tabParent:S.tab.parent?nodes.get(S.tab.parent)||'UNREGISTERED:'+S.tab.parent.uuid:null,
   openingVisible:S.opening.visible,ring:S.ring.toArray(),lastFix:clone(S.lastFix),lastFixAt:S.lastFixAt??null}:null};
}
function stageState(){return{nodes:Object.fromEntries([...nodes].map(([node,key])=>[key,nodeState(node)])),can:canState()};}
function capture(){registerNodes();return{frame:{...current},...stageState(),public:{move:api.move,bought:api.bought,canCue:clone(api.canCue)},rngDraws:randomValues.length};}
if(Object.hasOwn(globalThis,'__vyPocketObserve'))throw Error('Observer namespace already occupied');
if(mode==='observe')globalThis.__vyPocketObserve=(avatar,event,data)=>{
 if(!api||avatar!==api.avatar||!current||current.phase!=='play')return;
 const rawTime=data.t,bin=Math.round(rawTime*1e12)/1e12;
 if(bin<1.9||bin>2.45)return;
 traces.push({order:traces.length,frame:{...current},actualRawTime:rawTime,event,data:clone(data),...stageState()});
};

let expectedExpiryPlayFrame=null,naturalExpiryPlayFrame=null,part=null,events=null;
try{
 const{installDOM}=await import(pathToFileURL(resolve(ROOT,'tests/fixtures.mjs')).href);installDOM();
 const THREE=await import(pathToFileURL(resolve(ROOT,'vendor/three.module.js')).href),
  {createAvatarJohansson}=await import(pathToFileURL(resolve(ROOT,'src/avatars/actors.js')).href),
  {recipeFor}=await import(pathToFileURL(resolve(ROOT,'src/avatars/cast.js')).href),
  {HAND,MITTEN}=await import(pathToFileURL(resolve(ROOT,'src/avatars/build.js')).href),
  {createBoughtCan}=await import(pathToFileURL(resolve(ROOT,'src/commerce/bought-can.js')).href),
  {vendingProductOf}=await import(pathToFileURL(resolve(ROOT,'src/commerce/vending-catalogue.js')).href),
  {VENDING_MACHINE}=await import(pathToFileURL(resolve(ROOT,'src/world/vending.js')).href),
  {setPropPortion}=await import(pathToFileURL(resolve(ROOT,'src/people/izakaya-beer.js')).href),
  {CAN_PARTS,DRINK_CAN}=await import(pathToFileURL(resolve(ROOT,'src/avatars/drink-can.js')).href);
 part=CAN_PARTS.open.slice();events=clone(DRINK_CAN.events);
 if(part[0]!==0||part[1]!==10.08)throw Error('Reviewed sealed part changed');
 scene=new THREE.Group();scene.name='Vy genuine player-adapter sealed-can diagnostic';
 // Normal player factory defaults remain: no lively override, initialTime,
 // animator replacement, injected closed-tab state or forced source pose.
 api=createAvatarJohansson({scene,recipe:recipeFor('Vy')});measure=clone(api.measure);
 if(api.avatar.pixar)throw Error('Reviewed cartoon Vy keyed-can context changed');
 // Same no-fist HAND/MITTEN constant selection as handShape(m) in the official
 // audit. Metadata only, once before warming; no helper or world query is added.
 const handForm=api.measure.realHand?MITTEN:HAND;
 handMiddleDefinition={expression:'[0,m.hand*handShape(m).middle[1],0]',realHand:!!api.measure.realHand,
  local:[0,api.measure.hand*handForm.middle[1],0],source:'frozen tools/animation-audit.mjs + build.js handShape(m), no fist'};
 const state={speed:0,running:false,seated:false,visible:true,firstPersonDrinking:false};
 const step=(phase,index,tick,elapsed)=>{
  current={phase,index,tick,dt:1/60,nominalElapsedFromRepeatedAdd:elapsed};api.update(1/60,state);
  const row=capture();frames.push(row);
  if(phase==='play'&&naturalExpiryPlayFrame===null&&api.bought===null&&api.canCue===null&&!prop.parent)naturalExpiryPlayFrame=index;
 };
 for(let i=0;i<90;i++)step('warm',i,i+1,null);
 current={phase:'purchase-boundary',index:0,tick:90,dt:0,nominalElapsedFromRepeatedAdd:0};
 const before=capture();
 // The real game.js onDrink body sequence for a legal child soft drink. The
 // inventory transaction/first-person hand timer is outside this isolated API fixture.
 const product=vendingProductOf('Shikuwasa soda');
 if(product?.id!=='shikuwasa'||product.size!==350||product.alcohol||VENDING_MACHINE.cans[350].diameter!==.066||VENDING_MACHINE.cans[350].height!==.122)throw Error('Actual child soft-drink catalogue/dimensions changed');
 prop=createBoughtCan('Shikuwasa soda');
 prop.userData.startPortion=1;prop.userData.finishPortion=0;setPropPortion(prop,1,{immediate:true});
 api.drinkBought(prop,{seated:false});
 const after=capture();purchase={before,after};
 if(api.move!=='DrinkCan'||api.bought!=='drink'||!prop.userData.sealed||prop.parent!==api.avatar.bones.handR)throw Error('Public sealed bought-can context not established');
 if(prop.userData.grip.radius!==.033||prop.userData.grip.height!==.06||prop.userData.rimHeight!==.124||prop.children.some(n=>n.name==='Can at its size'))throw Error('Reviewed original350ml can dimensions changed');
 if(prop.userData.sealed.off||prop.userData.sealed.done||prop.userData.sealed.tab.parent!==prop)throw Error('Factory did not supply a naturally closed tab');
 let accumulated=0;expectedExpiryPlayFrame=0;
 while(accumulated<part[1]-part[0]){accumulated+=1/60;expectedExpiryPlayFrame++;}
 let elapsed=0;for(let i=1;i<=720;i++){elapsed+=1/60;step('play',i,90+i,elapsed);}
 if(naturalExpiryPlayFrame!==expectedExpiryPlayFrame)throw Error('Natural public expiry differs from the original repeated-add schedule');
 if(api.move!==null||api.bought!==null||api.canCue!==null||prop.parent!==null)throw Error('Ordinary disposed-can tail not exercised');
 const active=frames.filter(f=>f.frame.phase==='play');
 if(!active.some(f=>f.public.canCue?.w===1&&f.public.canCue?.lip===1))throw Error('No actual full-lip-owned frame');
 if(!active.some(f=>f.can?.sealed?.off===true&&f.can.sealed.done!==true&&f.can.sealed.tabParent==='bone:handL'))throw Error('Normal tear-to-left-hand lifecycle missing');
 if(!active.some(f=>f.can?.sealed?.done===true&&f.can.sealed.tabParent===null))throw Error('Normal pocketed-tab disposal missing');
 assertInputs();
}catch(error){productError={name:error.name,message:error.message,stack:error.stack};}
finally{
 if(mode==='observe')delete globalThis.__vyPocketObserve;
 if(api){api.hold(null);api.avatar.dispose();api.root.removeFromParent();}
 Math.random=originalRandom;
 try{assertInputs();}catch(error){integrityErrors.push({name:error.name,message:error.message});}
}
const core={definitions,measure,handMiddleDefinition,purchase,frames,randomValues},coreBytes=Buffer.from(JSON.stringify(core));
writeFileSync(resolve(OUT,'core.json'),coreBytes);
if(mode==='observe')writeFileSync(resolve(OUT,'observations.json'),JSON.stringify(traces));
const result={status:productError||integrityErrors.length?'FAILED_RETAINED':'GENUINE_PLAYER_FACTORY_TAKE_FINISHED_NOT_YET_COMPARED',mode,
 scope:'One standing Vy-recipe PLAYER adapter, actual Shikuwasa bought-can factory/public drinkBought; not resident AI, inventory transaction, whole game or render',
 manifestSha256:MANIFEST_SHA,scriptSha256:hash(readFileSync(SELF)),reviewPinsSha256:hash(reviewBytes),loadedSources:loaded,
 schedule:{warmFrames:90,playFrames:720,dt:1/60,inputState:{speed:0,running:false,seated:false,visible:true,firstPersonDrinking:false},
  publicCalls:['createAvatarJohansson({scene,recipe:recipeFor(Vy)})','createBoughtCan(Shikuwasa soda)','startPortion=1;finishPortion=0;setPropPortion(1,immediate)','drinkBought(prop,{seated:false})','update(dt,state)'],part,events},
 expectedExpiryPlayFrame,naturalExpiryPlayFrame,frames:frames.length,coreSha256:hash(coreBytes),observerInstalled:mode==='observe',observerEvents:traces.length,
 rng:{generator:'Park-Miller host seed7 before imports; normal player constructor/random initial clock untouched',draws:randomValues.length,sha256:hash(Buffer.from(JSON.stringify(randomValues)))},
 error:productError,integrityErrors,
 limits:['Actual private gesture clock is not exposed by the unmodified player API; direct t/w/blend/cues are observed only in the declared narrow source window.',
  'Core nominalElapsed is independent repeated dt bookkeeping, not a private clock override or claimed private observation.',
  'Full core equality means this defined local/cached/API/lifecycle/RNG record, not every geometry buffer in the World.',
  'Local/cached matrices retain their age; offline FK must respect manual can.matrix and per-frame parents.',
  'Hand-middle point must use the frozen official audit definition handShape(m).middle[1], not a wrist-only substitute.',
  'No new baked data, solver variant, new reference-FK activation, test/audit/renderer/full guard or publication.']};
writeFileSync(resolve(OUT,'result.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({status:result.status,mode,frames:result.frames,observerEvents:result.observerEvents,coreSha256:result.coreSha256,error:result.error,integrityErrors}));
if(productError||integrityErrors.length)process.exitCode=1;
