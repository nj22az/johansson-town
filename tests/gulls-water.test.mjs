import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {createTown} from '../src/world/town.js';
import {createIslandBusinesses} from '../src/world/businesses.js';
import {buildGulls} from '../src/world/gulls.js';
import {createGullWaterSurface,GULL_WATER_SOURCES} from '../src/world/gull-water.js';
import {createSeagullLens} from '../src/input/seagull-camera.js';
import {tickOcean} from '../src/world/ocean.js';
import {GULL_LIFE} from '../src/world/gull-life.js';
import {FERRY_SAILINGS} from '../src/world/airport-ferry.js';
import {FERRY_HULL} from '../src/world/ferry-model.js';
import {independentOceanOracle} from './gull-water-drawn-fixture.mjs';

let town;
function actualTown(){if(!town){installDOM();town=createTown({scene:new THREE.Scene(),sites:createIslandBusinesses(),mobile:true,shadows:false,register(){},enter(){},onAction(){}});}return town;}
function waterMeshes(world=actualTown()){return GULL_WATER_SOURCES.map(name=>world.group.getObjectByName(name));}
function clones(){const group=new THREE.Group();actualTown().group.updateWorldMatrix(true,true);for(const mesh of waterMeshes()){const clone=mesh.clone();clone.geometry=mesh.geometry.clone();clone.material=mesh.material.clone();mesh.matrixWorld.decompose(clone.position,clone.quaternion,clone.scale);group.add(clone);}group.updateWorldMatrix(true,true);return group;}
const eye=new THREE.Vector3(20,2,-90.95),point=new THREE.Vector3(20,0,-91);
function truth(group,x=20,z=-91){return independentOceanOracle(GULL_WATER_SOURCES.map(name=>group.getObjectByName(name))).sampleBatch([new THREE.Vector3(x,0,z)],0,new THREE.Vector3(x,2,z+.05))[0];}

test('the real town requires both drawn ocean sources; missing, unsupported and masked sources never invent valid water',()=>{
 assert.equal(actualTown().quietLife.gulls.waterSurface.mode,'fixed-gull-eye-drawn-water');
 assert.throws(()=>createGullWaterSurface(new THREE.Group()),/Unsupported gull water source/);
 const group=clones(),surface=createGullWaterSurface(group);assert.ok(surface.sample(20,-91,0,eye));
 for(const mesh of waterMeshes({group})){mesh.material.uniforms.uHole.value.set(20,-91,Math.cos(.4),Math.sin(.4));mesh.material.uniforms.uHoleSize.value.set(.7,.4);}
 assert.equal(surface.sample(20,-91,0,eye),null);assert.equal(truth(group).visible,null);
 const rig=buildGulls({group:new THREE.Group()},{waterSurface:surface}),bird=rig.birds[0];bird.elapsed=bird.life.phases.find(p=>p.id==='sea-catch').from+3.4;
 assert.throws(()=>rig.update(0,720),/No unmasked upward water/,'a bound invalid surface cannot fall back to the old theoretical sea level');
 const bad=clones(),ordinary=bad.getObjectByName(GULL_WATER_SOURCES[0]),instanced=new THREE.InstancedMesh(ordinary.geometry,ordinary.material,1);instanced.name=ordinary.name;bad.remove(ordinary);bad.add(instanced);assert.throws(()=>createGullWaterSurface(bad),/Unsupported gull water source/);
});

test('actual current pit discard and real FrontSide culling agree with independent drawn triangles',()=>{
 const world=actualTown(),surface=createGullWaterSurface(world.group),u=waterMeshes()[0].material.uniforms;let pits=0;
 for(let i=0;i<4;i++)if(u.uPitSizes.value[i].x>0){const p=u.uPits.value[i],view=new THREE.Vector3(p.x,2,p.y+.05);assert.equal(surface.sample(p.x,p.y,0,view),null);assert.equal(truth(world.group,p.x,p.y).visible,null);pits++;}
 assert.ok(pits>=2);const group=clones();for(const mesh of waterMeshes({group}))mesh.material.side=THREE.BackSide;assert.equal(createGullWaterSurface(group).sample(20,-91,0,eye),null);assert.equal(truth(group).visible,null);
});

test('the actual shader wavelength floor has an independently known quarter-wave height',()=>{
 // Each vertex is at a quarter-wave crest for the shader's fixed1mm minimum:
 // x=.25mm or1.25mm. With no horizontal drift and constant amplitude40mm,
 // the upper triangle surface must be240mm, independently of either sampler.
 for(const wavelength of [-.25,0,.00025,.001]){
  const group=clones();for(const [i,mesh]of waterMeshes({group}).entries()){
   const y=i===0?.2:.1;mesh.geometry=new THREE.BufferGeometry();mesh.geometry.setAttribute('position',new THREE.Float32BufferAttribute([.00025,y,0,.00025,y,.001,.00125,y,0,.00125,y,.001],3));mesh.geometry.setIndex([0,1,2,2,1,3]);
   mesh.position.set(0,0,0);mesh.quaternion.identity();mesh.scale.set(1,1,1);mesh.material.side=THREE.FrontSide;
   const u=mesh.material.uniforms;u.uHoleSize.value.set(0,0);for(const size of u.uPitSizes.value)size.set(0,0);for(const direction of u.uWaveDir.value)direction.set(1,0);
   u.uWaveAmp.value=[.04,0,0,0];u.uWaveSteep.value=[0,0,0,0];u.uWaveSpeed.value=[0,0,0,0];u.uWaveLen.value=[wavelength,1,1,1];
  }
  group.updateWorldMatrix(true,true);const camera=new THREE.Vector3(.00075,2,.0005),surface=createGullWaterSurface(group).sample(.00075,.0005,0,camera),drawn=independentOceanOracle(waterMeshes({group})).sampleBatch([new THREE.Vector3(.00075,0,.0005)],0,camera)[0];
  assert.ok(surface&&drawn.fromAbove&&drawn.visible);assert.ok(Math.abs(surface.y-.24)<1e-8,'production must match the independently known240mm crest at wavelength '+wavelength);assert.ok(Math.abs(drawn.visible.y-.24)<1e-8,'independent shader triangles must match that same known height');
 }
});

test('mirrored, singular and nonfinite world transforms are explicitly unsupported at binding and after changes',()=>{
 for(const xScale of [-1,0,NaN]){
  const atBind=clones();atBind.scale.x=xScale;assert.throws(()=>createGullWaterSurface(atBind),/Unsupported gull water transform/);
  assert.throws(()=>independentOceanOracle(waterMeshes({group:atBind})),/positive finite world determinant/,'the independent oracle must not pretend to cover unsupported renderer front-face semantics');
  const changed=clones(),surface=createGullWaterSurface(changed);assert.ok(surface.sample(20,-91,0,eye));changed.scale.x=xScale;
  assert.throws(()=>surface.sample(20,-91,0,eye),/Unsupported gull water transform/,'changed ancestor transforms must be checked before accepting a cached surface');
 }
});

test('position and index replacements at equal versions invalidate the original geometry cache',()=>{
 const group=clones(),surface=createGullWaterSurface(group),before=surface.sample(20,-91,0,eye);
 for(const mesh of waterMeshes({group})){const old=mesh.geometry.attributes.position,values=old.array.slice();for(let i=1;i<values.length;i+=3)values[i]+=.1;const replacement=new THREE.BufferAttribute(values,3);assert.equal(replacement.version,old.version);mesh.geometry.setAttribute('position',replacement);}
 const moved=surface.sample(20,-91,0,eye);assert.ok(Math.abs(moved.y-before.y-.1)<1e-7);assert.ok(Math.abs(moved.y-truth(group).visible.y)<1e-8);
 for(const mesh of waterMeshes({group})){const old=mesh.geometry.index,values=old.array.slice();for(let i=0;i<values.length;i+=3)[values[i+1],values[i+2]]=[values[i+2],values[i+1]];const replacement=new THREE.BufferAttribute(values,1);assert.equal(replacement.version,old.version);mesh.geometry.setIndex(replacement);}
 assert.equal(surface.sample(20,-91,0,eye),null);assert.equal(truth(group).visible,null,'reversed original triangle winding is actually culled from above');
});

test('original attribute versions, draw range, world matrices and drift parameters remain live',()=>{
 const group=clones(),surface=createGullWaterSurface(group),before=surface.sample(20,-91,0,eye);
 for(const mesh of waterMeshes({group}))mesh.geometry.translate(0,.1,0);assert.ok(Math.abs(surface.sample(20,-91,0,eye).y-before.y-.1)<1e-7);
 for(const mesh of waterMeshes({group})){mesh.position.y+=.1;mesh.material.uniforms.uWaveAmp.value=mesh.material.uniforms.uWaveAmp.value.map(a=>a*1.2);mesh.material.uniforms.uWaveSteep.value=mesh.material.uniforms.uWaveSteep.value.map(a=>a*1.2);}group.updateWorldMatrix(true,true);
 assert.ok(Math.abs(surface.sample(20,-91,0,eye).y-truth(group).visible.y)<1e-8);
 for(const mesh of waterMeshes({group}))mesh.geometry.setDrawRange(0,0);assert.equal(surface.sample(20,-91,0,eye),null);assert.equal(truth(group).visible,null);
});

test('section geometry/material and ancestor visibility never redefine the bound physical source',()=>{
 const group=clones(),surface=createGullWaterSurface(group),before=surface.sample(20,-91,0,eye),saved=waterMeshes({group}).map(mesh=>({mesh,geometry:mesh.geometry,material:mesh.material}));
 for(const {mesh}of saved){mesh.geometry=new THREE.PlaneGeometry(1,1);mesh.material=new THREE.MeshNormalMaterial();}assert.equal(surface.sample(20,-91,0,eye).y,before.y,'temporary renderer-owned buffers/materials are not adopted');
 for(const state of saved){state.mesh.geometry=state.geometry;state.mesh.material=state.material;}group.visible=false;
 assert.equal(surface.sample(20,-91,0,eye).y,before.y);assert.equal(truth(group).visible,null);assert.ok(truth(group).fromAbove,'hidden world remains physical, not falsely claimed visible');
});

test('the current ferry swept water hole never covers any authored gull catch anchor',()=>{
 const points=Array.from({length:4},(_,i)=>[GULL_LIFE.seaFish[0]+i*.7,GULL_LIFE.seaFish[1]]),halfX=FERRY_HULL.beam/2-.15;let samples=0;
 for(const passage of Object.values(FERRY_SAILINGS))for(let second=0;second<=Math.ceil(passage.duration);second++){const pose=passage.pose(Math.min(second,passage.duration)),c=Math.cos(pose.yaw),s=Math.sin(pose.yaw),hx=pose.x+s*(-.25),hz=pose.z+c*(-.25);for(const [x,z]of points){const dx=x-hx,dz=z-hz;assert.ok(Math.abs(c*dx-s*dz)>=halfX||Math.abs(s*dx+c*dz)>=11,'a valid authored catch must not be inside the actual travelling ferry cutout');samples++;}}
 assert.ok(samples>1000);
});

test('all four actual catches keep real contact and complete body/eye/lens clearance at actual render cadences',t=>{
 const world=actualTown(),gulls=world.quietLife.gulls,meshes=waterMeshes(world),oracle=independentOceanOracle(meshes),surface=gulls.waterSurface,originalSample=surface.sample,references=new Map(),views=[],last=new Map(),results=[];
 surface.sample=function(...args){const result=Reflect.apply(originalSample,this,args);references.set(args[2]+':'+args[0],args[3].clone());return result;};
 for(const b of gulls.birds)for(const hz of [10,20,60]){const data={bird:b.id,hz,renderSamples:0,eventOnlySamples:0,maxPovError:0,maxResetError:0,minEye:Infinity,minLens:Infinity,minBody:Infinity,contact:null},view={b,hz,data,lens:createSeagullLens(),camera:new THREE.PerspectiveCamera(60,1.6,.025,250)};views.push(view);results.push(data);view.lens.apply(view.camera,b.observed,0);}
 const maximumCrest=Math.max(...meshes.map(mesh=>{mesh.geometry.computeBoundingBox();return mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld).max.y+mesh.material.uniforms.uWaveAmp.value.reduce((sum,a)=>sum+Math.abs(a),0);}));let bodyVertices=0,maxStep=0;
 try{for(let tick=0;tick<=60*300;tick++){const time=tick/60;tickOcean(time);gulls.update(time,720);const events=new Set();for(const b of gulls.birds){const previous=last.get(b);if(previous){maxStep=Math.max(maxStep,b.root.position.distanceTo(previous.position));if(b.state.id==='sea-catch'&&b.state.seaFish&&!previous.held)events.add(b);}last.set(b,{position:b.root.position.clone(),held:b.state.seaFish});}
  for(const view of views){const {b,data}=view,due=tick%(60/view.hz)===0;if(due)view.lens.apply(view.camera,b.observed,tick?1/view.hz:0);if(!due&&!events.has(b)||b.state.id!=='sea-catch')continue;if(due)data.renderSamples++;else data.eventOnlySamples++;
   const ref=references.get(time+':'+b.state.foodAt.sea[0]);assert.ok(ref&&Math.hypot(ref.x-b.observed.eye.x,ref.z-b.observed.eye.z)<1e-8,'sampler reference is the actual visible right-eye XZ, independent of user mode');const target=new THREE.Vector3(b.state.foodAt.sea[0],b.state.foodAt.sea[1]-.020,b.state.foodAt.sea[2]),points=[target,b.observed.eye,view.camera.position],body=[];
   if(b.root.position.y<.8)b.root.traverse(mesh=>{if(!mesh.isMesh||mesh.name==='Gull bill')return;const p=mesh.geometry.attributes.position;for(let i=0;i<p.count;i++)body.push(mesh.localToWorld(new THREE.Vector3().fromBufferAttribute(p,i)));});else assert.ok(new THREE.Box3().setFromObject(b.root).min.y>maximumCrest,'higher full body clears the maximum possible crest');
   const rows=oracle.sampleBatch([...points,...body],time,view.camera.position);assert.ok(rows.every(row=>row.fromAbove));const error=Math.abs(target.y-rows[0].fromAbove.y);data.maxPovError=Math.max(data.maxPovError,error);assert.ok(error<=.006,'POV LOD error cannot exceed the original6mm contact budget');assert.ok(rows[0].visible&&Math.abs(rows[0].visible.y-rows[0].fromAbove.y)<1e-8);
   data.minEye=Math.min(data.minEye,b.observed.eye.y-rows[1].fromAbove.y);data.minLens=Math.min(data.minLens,view.camera.position.y-rows[2].fromAbove.y);assert.ok(data.minEye>=.025&&data.minLens>=.025);
   for(let i=0;i<body.length;i++){const gap=body[i].y-rows[i+3].fromAbove.y;data.minBody=Math.min(data.minBody,gap);assert.ok(gap>=-1e-5,'a real noncontact body vertex cannot enter rendered water');}bodyVertices+=body.length;
   const reset=createSeagullLens(),camera=new THREE.PerspectiveCamera(60,1.6,.025,250),position=b.root.position.clone();reset.apply(camera,b.observed,0);const resetTop=oracle.sampleBatch([target],time,camera.position)[0].fromAbove;assert.ok(resetTop);data.maxResetError=Math.max(data.maxResetError,Math.abs(target.y-resetTop.y));assert.ok(data.maxResetError<=.006);assert.ok(b.root.position.equals(position),'mode-entry lens reset does not move the actor');
   if(events.has(b)){const bill=b.bill.getWorldPosition(new THREE.Vector3()),fish=b.seaFish.getWorldPosition(new THREE.Vector3()),offsetError=bill.y-rows[0].fromAbove.y-.020;assert.ok(fish.distanceTo(bill)<1e-8);assert.ok(Math.abs(offsetError)<=.006);data.contact={time,phase:b.state.phase,offsetError,fishUuid:b.seaFish.uuid,renderAtEvent:due};}
  }
 }}finally{surface.sample=originalSample;}
 assert.ok(results.every(r=>r.contact&&r.renderSamples>50));assert.ok(maxStep<.12);t.diagnostic(JSON.stringify({method:'Actual production-bound gulls; independent original shader/triangles;60Hz town ticks and10/20/60Hz lenses plus reset entry. Exact transfer is separated from later rendered pickup. Normal/far camera-dependent LOD remains documented, not claimed solved.',bodyVertices,maxStep,results}));
});
