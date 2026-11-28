// SOURCE PREPARED ONLY: no execution before root reviews this exact package.
// Public canonical recorder exports remain byte-exact, with their original inputs/clocks.
import {registerHooks} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {dirname,resolve,relative,extname,sep} from 'node:path';
const BASE=dirname(fileURLToPath(import.meta.url)),SELF=fileURLToPath(import.meta.url),
 MANIFEST=resolve(BASE,'manifest.json'),MANIFEST_SHA='9d43dc4cab6bb400da0dc1215befad658cc83114562e30737906abb7b51a3af9';
const mode=process.argv[2];if(!['control','observe'].includes(mode)||process.argv.length!==3)throw Error('One exact mode required');
const hash=x=>createHash('sha256').update(x).digest('hex'),selfSha=hash(readFileSync(SELF)),manifestBytes=readFileSync(MANIFEST);
if(hash(manifestBytes)!==MANIFEST_SHA)throw Error('Reviewed manifest changed');
const manifest=JSON.parse(manifestBytes),ROOT=manifest.root,files=manifest.files,OUT=resolve(BASE,'results',mode),loaded=[],edges=[];
if(existsSync(OUT))throw Error('Fresh result directory required; retain every prior take');
function assertInputs(){
 if(hash(readFileSync(MANIFEST))!==MANIFEST_SHA||hash(readFileSync(SELF))!==selfSha)throw Error('Harness/manifest changed');
 if(hash(readFileSync(manifest.sourcePreflight))!==manifest.sourcePreflightSha256)throw Error('Active base preflight changed');
 for(const[rel,pin]of Object.entries(manifest.expectedSourceHashes))if(hash(readFileSync(resolve(ROOT,rel)))!==pin)throw Error('Active base source changed: '+rel);
 for(const[rel,pin]of Object.entries(files)){
  if(hash(readFileSync(resolve(ROOT,rel)))!==pin.sha256)throw Error('Original canonical graph changed: '+rel);
  for(const kind of['control','observe'])if(hash(readFileSync(resolve(BASE,'sources',kind,rel)))!==pin[kind+'Sha256'])throw Error('Copied graph changed: '+kind+'/'+rel);
 }
 if(hash(readFileSync(manifest.expectedReport))!==manifest.expectedReportSha256||hash(readFileSync(manifest.baseline))!==manifest.fixedBaselineSha256)throw Error('Closed report/fixed baseline changed');
 if(hash(readFileSync(resolve(BASE,'runtime-observer.diff')))!==manifest.observerDiffSha256)throw Error('Observer diff changed');
}
assertInputs();mkdirSync(OUT,{recursive:true});
registerHooks({resolve(specifier,context,next){
 if(context.parentURL?.startsWith('file:')&&(specifier.startsWith('.')||specifier.startsWith('file:'))){
  const url=new URL(specifier,context.parentURL),rel=relative(ROOT,fileURLToPath(url));
  if(rel!==''&&!rel.startsWith('..'+sep)&&rel!=='..'){
   if(!files[rel])throw Error('Unlisted canonical import: '+url.href);
   edges.push({from:context.parentURL,specifier,to:url.href});
   return{url:url.href,format:extname(rel)==='.json'?'json':'module',shortCircuit:true};
  }
 }
 return next(specifier,context);
},load(url,context,next){
 if(!url.startsWith('file:'))return next(url,context);
 const rel=relative(ROOT,fileURLToPath(url));if(!files[rel])throw Error('Unlisted loaded source: '+url);
 const bytes=readFileSync(resolve(BASE,'sources',mode,rel));if(hash(bytes)!==files[rel][mode+'Sha256'])throw Error('Evaluated source changed: '+rel);
 loaded.push({url,path:rel,rawSha256:files[rel].controlSha256,servedSha256:hash(bytes)});
 return{format:extname(rel)==='.json'?'json':'module',source:bytes,shortCircuit:true};
}});

// Copy only existing scalars/local/cached fields. No matrix refresh/world getter,
// physics/model helper, track evaluation, random draw or source geometry is added.
function clone(v){
 if(v===undefined)return{$undefined:true};
 if(v===null||typeof v==='string'||typeof v==='boolean')return v;
 if(typeof v==='number'){if(!Number.isFinite(v))throw Error('Nonfinite passive scalar');return Object.is(v,-0)?{$negativeZero:true}:v;}
 if(Array.isArray(v))return v.map(clone);
 if(v.isVector3)return{type:'Vector3',components:[v.x,v.y,v.z].map(clone)};
 if(v.isQuaternion)return{type:'Quaternion',components:[v.x,v.y,v.z,v.w].map(clone)};
 if(v.isMatrix4)return{type:'Matrix4',elements:v.elements.map(clone)};
 if(Object.getPrototypeOf(v)!==Object.prototype)throw Error('Unreviewed passive object type');
 return Object.fromEntries(Object.entries(v).map(([key,value])=>[key,clone(value)]));
}
function nodeState(node){return node?{name:node.name,parentName:node.parent?.name??null,
 position:clone(node.position),quaternion:clone(node.quaternion),scale:clone(node.scale),
 matrix:clone(node.matrix),matrixWorld:clone(node.matrixWorld),matrixAutoUpdate:node.matrixAutoUpdate,
 matrixWorldAutoUpdate:node.matrixWorldAutoUpdate,matrixWorldNeedsUpdate:node.matrixWorldNeedsUpdate}:null;}
const STAGE_BONES=['root','hips','spine','chest','neck','head','shoulderR','elbowR','handR','shoulderL','elbowL','handL'];
function snapshot(avatar,prop){
 const sealed=prop?.userData?.sealed;
 return{avatarRoot:nodeState(avatar.root),bones:Object.fromEntries(STAGE_BONES.map(name=>[name,nodeState(avatar.bones[name])])),
  prop:nodeState(prop),can:prop?{rimHeight:clone(prop.userData.rimHeight),grip:clone(prop.userData.grip),
   sealed:sealed?{off:clone(sealed.off),done:clone(sealed.done),ring:clone(sealed.ring),lastFix:clone(sealed.lastFix),lastFixAt:clone(sealed.lastFixAt),tab:nodeState(sealed.tab)}:null}:null};
}
let currentCase=null,activeCall=null,callCount=0;const traces=[],eligibleInputs=[];
const namespace='__canCanonicalProbe';if(Object.hasOwn(globalThis,namespace))throw Error('Observer namespace already occupied');
if(mode==='observe')globalThis[namespace]=(avatar,prop,t,event,data)=>{
 if(event==='can-input'){
  const bin=Math.round(t*1e12)/1e12;
  activeCall={id:++callCount,avatar,prop,t,bin,eligible:!!currentCase&&currentCase.avatar===avatar&&currentCase.move==='DrinkCan'&&['Johansson','Sverker'].includes(currentCase.body)&&bin>=.55&&bin<=1};
 }
 const call=activeCall;if(event==='can-return')activeCall=null;
 if(!call?.eligible)return;
 if(!currentCase||currentCase.avatar!==avatar||call.avatar!==avatar)throw Error('Observer caller escaped canonical case');
 if(t!==null&&t!==call.t)throw Error('Helper stage time differs from enclosing original can time');
 if(event==='can-input'){
  if(!call.prop?.userData?.sealed||!data.sampled||!data.reference)throw Error('Expected active-reference sealed context missing');
  eligibleInputs.push({body:currentCase.body,move:currentCase.move,actualRawTime:t,eligibilityBin:call.bin,callId:call.id});
 }
 traces.push({order:traces.length,caseIndex:currentCase.index,body:currentCase.body,move:currentCase.move,callId:call.id,
  actualRawTime:call.t,eligibilityBin:call.bin,event,data:clone(data),state:snapshot(avatar,call.prop)});
};

// Lossless typed-array bytes preserve signs of zero and every original FP bit.
// The returned recording is copied BEFORE analyse, never altered or resampled.
function pack(value){
 if(ArrayBuffer.isView(value)){
  const bytes=Buffer.from(value.buffer,value.byteOffset,value.byteLength);
  return{type:value.constructor.name,length:value.length,byteLength:value.byteLength,sha256:hash(bytes),base64:bytes.toString('base64')};
 }
 if(Array.isArray(value))return value.map(pack);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,v])=>[key,pack(v)]));
 return Object.is(value,-0)?{$negativeZero:true}:value;
}
const records=[],caseMetadata=[];let report=null,error=null;
try{
 const api=await import(pathToFileURL(resolve(ROOT,'tools/animation-audit.mjs')).href),
  {pickBodies,createBody,recordMove,analyse,combine,registerOf,FPS,THRESHOLDS,EXCLUDED}=api;
 const started=Date.now();
 const bodies=pickBodies();if(JSON.stringify(bodies)!==JSON.stringify(manifest.bodies))throw Error('Original canonical body selection changed');
 // Same build-once order and nested move/body order as original audit(). The
 // only additions are external case metadata and copying its returned arrays.
 const built=bodies.map(createBody);report={generated:new Date().toISOString(),bodies,fps:FPS,thresholds:THRESHOLDS,excluded:EXCLUDED,moves:{}};
 for(const move of manifest.moves){
  const per=built.map(body=>{
   currentCase={index:records.length,body:body.name,move,avatar:body.avatar};activeCall=null;
   const rec=recordMove(body,move);records.push(pack(rec));
   caseMetadata.push({index:records.length-1,body:rec.body,move:rec.move,n:rec.n,start:rec.start,end:rec.end,held:rec.held});
   const analysed=analyse(rec);currentCase=null;activeCall=null;return analysed;
  });
  report.moves[move]={register:registerOf(move),checks:combine(per),bodies:Object.fromEntries(per.map(p=>[p.body,{primary:p.primary,checks:p.checks}]))};
 }
 report.seconds=Math.round((Date.now()-started)/1000);
 const expected=JSON.parse(readFileSync(manifest.expectedReport)),payload=x=>JSON.stringify(Object.fromEntries(Object.entries(x).filter(([k])=>!['generated','seconds'].includes(k))));
 if(payload(report)!==payload(expected))throw Error('Canonical42payload differs from CLOSED active037cb report');
 assertInputs();
}catch(e){error={name:e.name,message:e.message,stack:e.stack};}
finally{if(mode==='observe')delete globalThis[namespace];}
const recordBytes=Buffer.from(JSON.stringify({typedArrayEncoding:'native-endian raw bytes, dtype/length/byteLength/SHA256 +base64; no numeric array normalization',architecture:process.arch,records}));
writeFileSync(resolve(OUT,'records.json'),recordBytes);
if(report)writeFileSync(resolve(OUT,'animation-audit.json'),JSON.stringify(report,null,1));
if(mode==='observe')writeFileSync(resolve(OUT,'observations.json'),JSON.stringify({scope:'Canonical direct animator only; existing locals/cached matrices cloned at declared source stages',eligibleInputs,traces}));
const result={status:error?'FAILED_RETAINED':'CANONICAL_SOURCE_TAKE_FINISHED_NEUTRALITY_UNCHECKED',mode,
 manifestSha256:MANIFEST_SHA,scriptSha256:selfSha,loadedSources:loaded,importEdges:edges,caseMetadata,
 recordsSha256:hash(recordBytes),reportSha256:report?hash(readFileSync(resolve(OUT,'animation-audit.json'))):null,
 observerInstalled:mode==='observe',traceEvents:traces.length,eligibleInputs:eligibleInputs.length,error,
 inputPolicy:'Original canonical seeded animator7/initialTime0,60 warm/30 preroll/default clocks and original host RNG behavior. No actor/player/fitter/seek/extra update.',
 limits:['Canonical record arrays and42payload equality must pass before causal reading.','Cached matrices are copied with flags; stage age/order is not repaired.','No full active-reference actual caller, full audit/guard, rendered or publication acceptance.']};
writeFileSync(resolve(OUT,'result.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({status:result.status,mode,records:records.length,recordsSha256:result.recordsSha256,traceEvents:traces.length,eligibleInputs:eligibleInputs.length,error}));
if(error)process.exitCode=1;
