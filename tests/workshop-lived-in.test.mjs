import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {WORKSHOP_LIVED_IN,workshopLivedInColliders,CONSOLE_NOTE} from '../src/workshop/workshop-lived-in.js';
import {WORKSHOP_SOURCE_FILES} from '../src/studio/workshop-contract.js';

const root=new URL('../',import.meta.url);

test('the Blender-built details ship as one small GLB that matches its provenance',async()=>{
 const glb=await readFile(new URL('assets/'+WORKSHOP_LIVED_IN.path,root));
 const prov=JSON.parse(await readFile(new URL('assets/models/workshop/workshop-lived-in-provenance.json',root),'utf8'));
 assert.equal(createHash('sha256').update(glb).digest('hex'),prov.sha256);
 assert.ok(glb.length<1.5e6,'under 1.5 MB');
 assert.ok(prov.triangles<20000,'a light triangle budget');
 assert.match(prov.builder,/Blender/);
 assert.match(prov.brands,/invented/);
 for(const name of ['LW-console-bench','LW-corkboard','LW-whiteboard','LW-kitchenette'])assert.ok(prov.objects.includes(name),name);
});

test('the baked surfaces exist and are part of the Studio source',async()=>{
 for(const path of Object.values(WORKSHOP_LIVED_IN.surfaces)){
  assert.ok((await stat(new URL('assets/'+path,root))).size>1000,path);
  assert.ok(WORKSHOP_SOURCE_FILES.includes('assets/'+path),path);
 }
 assert.ok(WORKSHOP_SOURCE_FILES.includes('src/workshop/workshop-lived-in.js'));
});

test('the console bench stands against the back wall and keeps the middle floor open',()=>{
 for(const c of workshopLivedInColliders()){
  assert.ok(c.z-c.d/2>=-3.53&&c.z+c.d/2<=-2.8,'against the back wall');
  assert.ok(c.z+c.d/2< -2.0,'clear of the open floor');
 }
 assert.match(CONSOLE_NOTE.text,/Tanuki 16/);
});
