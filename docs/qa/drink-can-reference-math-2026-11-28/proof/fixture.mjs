// PREPARED ONLY. No candidate import/parse/test has been run during preparation.
import * as assert from 'node:assert/strict';
import {after} from 'node:test';
import {registerHooks} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {dirname,resolve,relative,sep,extname,basename} from 'node:path';
export {assert};

const BASE=dirname(fileURLToPath(import.meta.url)),SELF=fileURLToPath(import.meta.url),
 MANIFEST_SHA='8243755efcebd8773f5377077c1d950a1c98518acd3c5c7b8fa5162cbde32bea',
 hash=b=>createHash('sha256').update(b).digest('hex'),manifestBytes=readFileSync(resolve(BASE,'manifest.json'));
assert.equal(hash(manifestBytes),MANIFEST_SHA);
const reviewPath=resolve(BASE,'review-input-pins.json'),reviewBytes=readFileSync(reviewPath),reviewSha256=hash(reviewBytes),
 manifest=JSON.parse(manifestBytes),ROOT=manifest.root,loaded=[],review=JSON.parse(reviewBytes),
 entry=basename(process.argv[1]||''),OUT=resolve(BASE,'results',entry.replace('.test.mjs',''));
assert.ok(['format-legacy.test.mjs','reference-math.test.mjs'].includes(entry),'Reviewed test entry required');
assert.ok(!existsSync(OUT),'Fresh proof output required; preserve first run');
mkdirSync(OUT,{recursive:true});
writeFileSync(resolve(OUT,'review-input-pins.json'),reviewBytes); // Exact initial review bytes retained, not reconstructed.
function checkFile(path,want){assert.equal(hash(readFileSync(path)),want,'Unchanged input '+path);}
function assertInputs(){
 checkFile(reviewPath,reviewSha256);
 checkFile(resolve(BASE,'manifest.json'),MANIFEST_SHA);
 for(const [rel,pin]of Object.entries(manifest.files)){
  checkFile(resolve(BASE,'sources/raw',rel),pin.rawSha256);
  checkFile(resolve(BASE,'sources/exposed',rel),pin.servedSha256);
  checkFile(resolve(ROOT,rel),pin.diskInputSha256);
 }
 const raw=readFileSync(resolve(BASE,'sources/raw/src/avatars/drink-can.js')),
  exposed=readFileSync(resolve(BASE,'sources/exposed/src/avatars/drink-can.js'));
 assert.ok(exposed.equals(Buffer.concat([raw,Buffer.from(manifest.runtimeExportSuffix)])),'Only reviewed export suffix appended');
 for(const [name,pin]of Object.entries(manifest.originals)){
  checkFile(resolve(BASE,'originals',name),pin.sha256);checkFile(pin.source,pin.sha256);
 }
 checkFile(manifest.normalizerRevision.path,manifest.normalizerRevision.sha256);
 checkFile(manifest.normalizerRevision.originalFrozenSource,manifest.normalizerRevision.originalSha256);
 checkFile(manifest.postcheckReceipt,manifest.postcheckReceiptSha256);
 checkFile(manifest.sourceProposalPins,manifest.sourceProposalPinsSha256);
 for(const [path,sha]of Object.entries(manifest.nativeSourceOutputs))checkFile(path,sha);
 for(const [path,pin]of Object.entries(review.files))checkFile(path,pin.sha256);
}
assertInputs();
registerHooks({
 resolve(specifier,context,next){
  if(context.parentURL===pathToFileURL(resolve(BASE,'originals/legacy-normalizer.mjs')).href&&specifier==='../../vendor/three.module.js'){
   return {url:pathToFileURL(resolve(ROOT,'vendor/three.module.js')).href,format:'module',shortCircuit:true};
  }
  if(context.parentURL?.startsWith('file:')&&(specifier.startsWith('.')||specifier.startsWith('file:'))){
   const url=new URL(specifier,context.parentURL),rel=relative(ROOT,fileURLToPath(url));
   if(rel!==''&&!rel.startsWith('..'+sep)&&rel!=='..'){
    assert.ok(manifest.files[rel],'Unlisted application import '+url.href);
    return {url:url.href,format:extname(rel)==='.json'?'json':'module',shortCircuit:true};
   }
  }
  return next(specifier,context);
 },
 load(url,context,next){
  if(!url.startsWith('file:'))return next(url,context);
  const path=fileURLToPath(url),rel=relative(ROOT,path);
  if(rel!==''&&!rel.startsWith('..'+sep)&&rel!=='..'){
   const pin=manifest.files[rel];assert.ok(pin,'Unlisted application file '+url);
   const bytes=readFileSync(resolve(BASE,'sources/exposed',rel));assert.equal(hash(bytes),pin.servedSha256);
   loaded.push({url,path:rel,rawSha256:pin.rawSha256,servedSha256:pin.servedSha256});
   return {format:extname(rel)==='.json'?'json':'module',source:bytes,shortCircuit:true};
  }
  if(path===resolve(BASE,'originals/legacy-normalizer.mjs')){
   const bytes=readFileSync(path);assert.equal(hash(bytes),manifest.originals['legacy-normalizer.mjs'].sha256);
   loaded.push({url,path,servedSha256:hash(bytes)});
   return {format:'module',source:bytes,shortCircuit:true};
  }
  // Only the reviewed test/oracle/fixture modules may load outside the app.
  assert.ok(review.files[path],'Unlisted external proof module '+url);
  const bytes=readFileSync(path);assert.equal(hash(bytes),review.files[path].sha256);
  return {format:'module',source:bytes,shortCircuit:true};
 }
});
const appURL=rel=>pathToFileURL(resolve(ROOT,rel)).href;
export const actualFormat=await import(appURL('src/avatars/motion.js'));
export const legacyFormat=await import(pathToFileURL(resolve(BASE,'originals/legacy-normalizer.mjs')).href);
function rawMotion(path){
 const s=readFileSync(path,'utf8'),mark='export default ',i=s.indexOf(mark);
 assert.ok(i>=0&&i===s.lastIndexOf(mark)&&s.endsWith(';\n'));
 return JSON.parse(s.slice(i+mark.length,-2)); // Generated JSON data only; never JS eval.
}
const legacyRaw=rawMotion(resolve(BASE,'originals/legacy-motion.js')),
 metadataRaw=rawMotion(resolve(BASE,'sources/raw/src/avatars/motions/drink-can.js'));
export const legacyMotion=()=>structuredClone(legacyRaw);
export const metadataMotion=()=>structuredClone(metadataRaw);
let runtimePromise;
export function runtimeModules(){
 return runtimePromise??=(async()=>{
  const {installDOM}=await import(appURL('tests/fixtures.mjs'));installDOM();
  const THREE=await import(appURL('vendor/three.module.js')),
   runtime=await import(appURL('src/avatars/drink-can.js'));
  return {THREE,runtime};
 })();
}
export function saveProof(name,data){
 assert.match(name,/^[a-z0-9-]+$/);const path=resolve(OUT,name+'.json');
 assert.ok(!existsSync(path),'Do not overwrite proof '+name);
 writeFileSync(path,JSON.stringify(data,null,2)+'\n');
}
after(()=>{
 let error=null;try{assertInputs();}catch(e){error={name:e.name,message:e.message};}
 saveProof('provenance',{manifestSha256:MANIFEST_SHA,reviewInputPinsSha256:reviewSha256,reviewInputPinsBytes:reviewBytes.length,fixtureSha256:hash(readFileSync(SELF)),loadedSources:loaded,
  sourceStable:error===null,error,scope:manifest.scope,noActorModelReplayRendererOrContactClaim:true});
 if(error)assert.fail(error.message);
});
