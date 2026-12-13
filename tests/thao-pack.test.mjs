import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {unpackOutfit} from '../src/avatars/thao-pack.js';

const asset=name=>readFile(new URL('../assets/avatars/island/'+name,import.meta.url));
const packed=await asset('thao-outfits.bin');
const bytes=packed.buffer.slice(packed.byteOffset,packed.byteOffset+packed.length);
const codes=[];
for(let s=1;s<=3;s++){
 for(let d=1;d<=3;d++)codes.push('D'+d+'-S'+s);
 for(let t=1;t<=5;t++)for(let b=1;b<=5;b++)codes.push('T'+t+'-B'+b+'-S'+s);
}
const activity={swim:'T1-B2',towel:'D1',afterbath:'D2'};

test('Only dressed Thao exports are shipped, all on the same 53-bone rig with the original 9 face controls',async()=>{
 const data=gunzipSync(packed.subarray(4));
 const manifest=JSON.parse(data.toString('utf8',4,4+data.readUInt32LE(0)));
 const allowed=codes.concat(Object.keys(activity)).sort();
 assert.deepEqual(Object.keys(manifest).sort(),allowed);
 const hash=createHash('sha256');
 let bones;
 for(const code of allowed){
  const glb=Buffer.from(await unpackOutfit(bytes,code));
  assert.equal(glb.toString('ascii',0,4),'glTF');
  assert.equal(glb.readUInt32LE(8),glb.length);
  const doc=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
  const scene=activity[code]||code;
  assert.equal(doc.scenes[0].name,scene);
  const slots=scene.split('-');
  if(scene.startsWith('D'))slots.unshift(slots[0]);
  assert.deepEqual(doc.meshes.slice(10).map(p=>p.name.split(/\s+/)[1]),slots);
  assert.equal(doc.skins.length,1);
  const joints=doc.skins[0].joints.map(i=>doc.nodes[i].name);
  assert.equal(joints.length,53);
  bones??=joints;
  assert.deepEqual(joints,bones);
  assert.ok(doc.nodes.filter(n=>n.mesh!==undefined).every(n=>n.skin===0));
  assert.equal(doc.meshes.flatMap(m=>m.extras?.targetNames||[]).length,9);
  if(code==='T1-B2-S1')assert.deepEqual(glb,await asset('thao.glb'));
  hash.update(glb);
 }
 // SHA-256 over all original GLBs concatenated in code order, before packing.
 assert.equal(hash.digest('hex'),'b792d8161a186ea350274197a6411d8aa779b950b54aae73ca3dff2bb96834cf');
});

test('Bad packs and unknown looks reject without changing the next wardrobe selection',async()=>{
 for(const bad of ['Rose-Base','T1-B1-S0','T1-B6-S1','D4-S2','__proto__',null]){
  await assert.rejects(unpackOutfit(bytes,bad),/Unknown Thao outfit/);
 }
 await assert.rejects(unpackOutfit(bytes.slice(4),'D1-S2'));
 await assert.rejects(unpackOutfit(bytes.slice(0,-12),'T1-B2-S1'));
 const [a,b]=await Promise.all([unpackOutfit(bytes,'D1-S2'),unpackOutfit(bytes,'D1-S2')]);
 assert.notEqual(a,b);
 new Uint8Array(a).fill(0);
 assert.equal(Buffer.from(b).toString('ascii',0,4),'glTF');
});
