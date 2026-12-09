// Pack the owner's Electrical Workshop library (the 81 rigged Blender models of the "Electrical Workshop" project,
// built to Swedish rules: SS 436 40 00, 400/230 V 3N~ 50 Hz) into the dock workshop as one static, cel-ready GLB.
// Reproduce: node tools/pack-electrical-workshop.mjs <models dir> <room_layout.json>   (after `npm ci`; no browser)
//   <models dir>       holds <TAG>/<TAG>.glb and <TAG>/<TAG>.json, as the library publishes them
//   <room_layout.json> the library's own room (4.2 x 3.4 m, Blender Z-up), from its room.py
//
// The library's room is a quarter of the dock workshop's floor (8.4 x 7 m). Its four walls are spread to the dock room's
// four walls, each group keeping its own distance from its wall: the main bench row to the back wall, the rework bench to
// the west wall, the distribution board and safety wall to the east wall, the cabinets, computer desk and sink to the
// street wall (clear of the door and the window), and the trolley, pallet truck and toolbox to the floor between. The
// ceiling services rise to the dock room's 2.75 m ceiling. Each placed model becomes one vertex-coloured mesh (one draw
// call, its own Kikkou ink ID), simplified with meshoptimizer and quantised like motor-90l-display.glb. Glass is left out
// (it has no meaning in flat vertex colour); the library's own door is left out (the dock room keeps its street door).
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {MeshoptSimplifier} from 'meshoptimizer';
import * as THREE from '../vendor/three.module.js';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {mergeGeometries,mergeVertices,toCreasedNormals} from '../vendor/BufferGeometryUtils.js';
import {installDOM} from '../tests/fixtures.mjs';

const [modelsDir,layoutPath]=process.argv.slice(2);
if(!modelsDir||!layoutPath)throw Error('usage: node tools/pack-electrical-workshop.mjs <models dir> <room_layout.json>');
installDOM();
await MeshoptSimplifier.ready;

const ERROR=.006,CREASE=40*Math.PI/180,LIFT=.15;// the dock room's ceiling is 2.75 m, the library's 2.6 m
// Left out (the owner, 9 December 2026: "the room should be traversable ... not have junk everywere"): the library's
// door, and everything it kept on the floor between the benches: the pallet truck, the floor toolbox, the cable coils,
// the cable drum, the extension lead and the cable reel whose lead crossed the floor. What stays stands on a bench, a shelf, a wall or against one.
const SKIP=new Set(['C-DOR-01','P-PLT-01','P-TBX-01','P-CCL-01','P-CDR-01','P-EXL-01','E-CRD-01']);
// The tool trolley and what lies on it are parked against the west wall, beside the rework bench, out of the aisle.
const TROLLEY=new Set(['B-TRL-01','P-LAP-01','S-STR-01','S-CRP-01']),PARK={from:[2.52,2.22],to:[-3.9,1.55],turn:-90};
// Which wall each placed model belongs to, in the library room's own coordinates (bx along its x, by along its y).
function cluster({tag,pos:[bx,by,bz]}){
 if(tag==='B-CHR-01')return 'west';// the rework bench's chair
 if((bz>2.3&&bx>.8)||tag==='V-LUM-01')return 'ceiling';
 if(bx>3.9)return 'east';
 if(by<.6)return 'street';
 if(bx<.8)return 'west';
 if(by>=2.3)return 'back';
 return 'floor';
}
// Library (three.js: x = bx, z = -by) to dock room, per wall group.
const SHIFT={back:[-2.1,0,-.1],west:[-4.2,0,1.8],east:[0,0,1.7],street:[.8,0,3.5],floor:[-2.1,0,1.7],ceiling:[-2.1,LIFT,1.7]};
// What the dock room adds: the Form 3D printer's bench (Chin's, by the street window), two more shelving units in the
// back-left corner, and three more luminaires so the bigger room is lit end to end. The back-right corner is left for
// the frequency converter and transformer (src/workshop/electrical-workshop.js buildGridConverter).
const EXTRA=[
 {tag:'B-WB-01',i:'form3d',at:[-3.2,0,3.05],rotY:180,group:'form3d',note:'Chin’s Form 3D bench'},
 {tag:'B-SHF-01',i:'x0',at:[-3.6,0,-3.28],rotY:0,group:'back'},
 {tag:'B-SHF-01',i:'x1',at:[-2.6,0,-3.28],rotY:0,group:'back'},
 {tag:'V-LUM-01',i:'x0',at:[-3.1,1.74+LIFT,-1.6],rotY:90,group:'ceiling'},
 {tag:'V-LUM-01',i:'x1',at:[3.1,1.74+LIFT,-1.2],rotY:90,group:'ceiling'},
 {tag:'V-LUM-01',i:'x2',at:[-.1,1.74+LIFT,2.2],rotY:0,group:'ceiling'},
];

const layout=JSON.parse(await readFile(layoutPath,'utf8'));
const loader=new GLTFLoader(),templates=new Map(),meta=new Map(),sourceHash={};
const hash=b=>createHash('sha256').update(b).digest('hex');
async function template(tag){
 if(!templates.has(tag)){
  const bytes=await readFile(`${modelsDir}/${tag}/${tag}.glb`);sourceHash[tag+'.glb']=hash(bytes);
  meta.set(tag,JSON.parse(await readFile(`${modelsDir}/${tag}/${tag}.json`,'utf8')));
  const gltf=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  templates.set(tag,gltf.scene);
 }
 return templates.get(tag);
}
const colourOf=m=>{const c=(m.color||new THREE.Color(1,1,1)).clone();if(m.emissive&&m.emissiveIntensity>0){const e=m.emissive.clone().multiplyScalar(Math.min(1,m.emissiveIntensity));if(e.r+e.g+e.b>c.r+c.g+c.b)c.copy(e);}return c;};
const glassy=m=>(m.transparent&&m.opacity<.6)||(m.transmission??0)>.4;

/** One placed model, baked to the dock room: world matrix, vertex colours, simplified, creased. */
async function bake(item){
 const scene=await template(item.tag);scene.updateMatrixWorld(true);
 const place=new THREE.Matrix4().compose(new THREE.Vector3(...item.at),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),THREE.MathUtils.degToRad(item.rotY)),new THREE.Vector3(1,1,1));
 const pieces=[];let before=0,after=0,glass=0;
 scene.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
  const src=mesh.geometry;const groups=src.groups.length?src.groups:[{start:0,count:src.index?src.index.count:src.attributes.position.count,materialIndex:0}];
  for(const group of groups){
   const material=materials[group.materialIndex??0];if(glassy(material)){glass++;continue;}
   let g=src.index?src.clone():src.clone();
   if(src.index){g.setIndex(Array.from(src.index.array.slice(group.start,group.start+group.count)));}
   else if(groups.length>1)continue;
   for(const name of Object.keys(g.attributes))if(name!=='position')g.deleteAttribute(name);
   g.morphAttributes={};g.clearGroups();
   g.applyMatrix4(mesh.matrixWorld);g.applyMatrix4(place);
   g=g.index?mergeVertices(g,1e-6):mergeVertices(g,1e-6);
   const positions=g.attributes.position.array,source=Uint32Array.from(g.index.array);before+=source.length/3;
   const size=new THREE.Box3().setFromBufferAttribute(g.attributes.position).getSize(new THREE.Vector3()).length();
   const [indices]=source.length>36?MeshoptSimplifier.simplify(source,positions,3,0,ERROR*Math.max(1,.4/Math.max(size,.01))):[source];
   if(!indices.length)continue;after+=indices.length/3;
   const simple=new THREE.BufferGeometry();simple.setAttribute('position',g.attributes.position);simple.setIndex(Array.from(indices));
   const creased=toCreasedNormals(simple,CREASE),count=creased.attributes.position.count,colour=colourOf(material),rgb=new Float32Array(count*3);
   for(let i=0;i<count;i++)colour.toArray(rgb,i*3);
   creased.setAttribute('color',new THREE.BufferAttribute(rgb,3));pieces.push(creased);
  }
 });
 assert.ok(pieces.length,item.tag+' has geometry');
 const merged=mergeVertices(mergeGeometries(pieces,false),1e-6);
 return {merged,before,after,glass};
}

const placed=[];
for(const it of layout.items){
 if(SKIP.has(it.tag))continue;
 if(TROLLEY.has(it.tag)){
  // Library (x = bx, z = -by) about the trolley's centre, turned, then set down at its parking place.
  const a=THREE.MathUtils.degToRad(PARK.turn),rx=it.pos[0]-PARK.from[0],rz=-(it.pos[1]-PARK.from[1]),c=Math.cos(a),s=Math.sin(a);
  placed.push({tag:it.tag,i:String(it.i),group:'west',at:[+(PARK.to[0]+rx*c+rz*s).toFixed(4),+it.pos[2].toFixed(4),+(PARK.to[1]-rx*s+rz*c).toFixed(4)],rotY:it.rotZ+PARK.turn});
  continue;
 }
 const group=cluster(it),[dx,dy,dz]=SHIFT[group];
 placed.push({tag:it.tag,i:String(it.i),group,at:[+(it.pos[0]+dx).toFixed(4),+(it.pos[2]+dy).toFixed(4),+(-it.pos[1]+dz).toFixed(4)],rotY:it.rotZ});
}
placed.push(...EXTRA);

// glTF 2.0 with KHR_mesh_quantization (three's GLTFLoader reads it natively): one node per model.
const chunks=[],views=[],accessors=[],nodes=[],meshes=[],items=[];let offset=0,sourceTriangles=0,triangles=0,vertices=0;
const append=(bytes,target,byteStride)=>{const data=Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength),pad=Buffer.alloc((4-data.length%4)%4);views.push({buffer:0,byteOffset:offset,byteLength:data.length,target,...(byteStride?{byteStride}:{})});chunks.push(data,pad);offset+=data.length+pad.length;return views.length-1;};
const TYPE=new Map([[Int8Array,5120],[Uint8Array,5121],[Int16Array,5122],[Uint16Array,5123],[Uint32Array,5125]]);
for(const item of placed){
 const {merged,before,after,glass}=await bake(item);
 const indexArray=Uint32Array.from(merged.index.array),[remap,unique]=MeshoptSimplifier.compactMesh(indexArray);
 const compact=a=>{const w=a.itemSize,out=new Float32Array(unique*w);for(let i=0;i<remap.length;i++)if(remap[i]!==0xffffffff&&remap[i]<unique)out.set(a.array.subarray(i*w,i*w+w),remap[i]*w);return out;};
 const p=compact(merged.attributes.position),n=compact(merged.attributes.normal),c=compact(merged.attributes.color);
 const bounds=new THREE.Box3();for(let i=0;i<unique;i++)bounds.expandByPoint(new THREE.Vector3().fromArray(p,i*3));
 // A cable or a drum that ran through the library room's wall is stood back inside the dock room's.
 const W=[4.2-.005,3.5-.005],push=new THREE.Vector3(Math.max(0,-W[0]-bounds.min.x)-Math.max(0,bounds.max.x-W[0]),0,Math.max(0,-W[1]-bounds.min.z)-Math.max(0,bounds.max.z-W[1]));
 if(push.lengthSq()){for(let i=0;i<unique;i++){p[i*3]+=push.x;p[i*3+2]+=push.z;}bounds.translate(push);console.log(item.tag,'stood in from the wall by',push.toArray().map(v=>+v.toFixed(3)));}
 const centre=bounds.getCenter(new THREE.Vector3()),half=Math.max(...bounds.getSize(new THREE.Vector3()).toArray())/2||1;
 const qp=new Int16Array(unique*4),qn=new Int8Array(unique*4),qc=new Uint8Array(unique*4),qmin=[32767,32767,32767],qmax=[-32767,-32767,-32767];
 for(let i=0;i<unique;i++)for(let k=0;k<3;k++){
  const v=Math.round((p[i*3+k]-centre.getComponent(k))/half*32767);qp[i*4+k]=v;qmin[k]=Math.min(qmin[k],v);qmax[k]=Math.max(qmax[k],v);
  qn[i*4+k]=Math.round(Math.max(-1,Math.min(1,n[i*3+k]))*127);qc[i*4+k]=Math.round(Math.max(0,Math.min(1,c[i*3+k]))*255);
 }
 const index=unique<65536?Uint16Array.from(indexArray):indexArray;
 const va=(array,extra={})=>{accessors.push({bufferView:append(array,34962,4*array.BYTES_PER_ELEMENT),componentType:TYPE.get(array.constructor),count:unique,type:'VEC3',...extra});return accessors.length-1;};
 const POSITION=va(qp,{normalized:true,min:qmin,max:qmax}),NORMAL=va(qn,{normalized:true}),COLOR_0=va(qc,{normalized:true});
 accessors.push({bufferView:append(index,34963),componentType:TYPE.get(index.constructor),count:index.length,type:'SCALAR'});
 const id=item.tag+(item.i==='0'?'':'#'+item.i),title=meta.get(item.tag).title;
 meshes.push({name:id,primitives:[{attributes:{POSITION,NORMAL,COLOR_0},indices:accessors.length-1,material:0}]});
 nodes.push({name:id,mesh:meshes.length-1,translation:centre.toArray().map(v=>+v.toFixed(5)),scale:[half,half,half],extras:{tag:item.tag,title}});
 const r=v=>+v.toFixed(3);
 items.push({id,tag:item.tag,title,group:item.group,min:bounds.min.toArray().map(r),max:bounds.max.toArray().map(r)});
 sourceTriangles+=before;triangles+=after;vertices+=unique;
 if(glass)console.log(id,'glass parts left out:',glass);
}
const gltf={asset:{version:'2.0',generator:'Johansson Town tools/pack-electrical-workshop.mjs / meshoptimizer 1.2.0'},extensionsUsed:['KHR_mesh_quantization'],extensionsRequired:['KHR_mesh_quantization'],scene:0,
 scenes:[{nodes:nodes.map((_,i)=>i)}],nodes,meshes,
 materials:[{name:'Electrical workshop paint and steel',pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:.1,roughnessFactor:.6}}],
 accessors,bufferViews:views,buffers:[{byteLength:offset}]};
const json=Buffer.from(JSON.stringify(gltf)),jsonPad=Buffer.alloc((4-json.length%4)%4,32),binary=Buffer.concat(chunks),header=Buffer.alloc(12),jsonHeader=Buffer.alloc(8),binHeader=Buffer.alloc(8);
header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+json.length+jsonPad.length+binary.length,8);
jsonHeader.writeUInt32LE(json.length+jsonPad.length);jsonHeader.write('JSON',4);binHeader.writeUInt32LE(binary.length);binHeader.writeUInt32LE(0x004e4942,4);
const result=Buffer.concat([header,jsonHeader,json,jsonPad,binHeader,binary]);
assert.ok(triangles<200000,'Within the room budget: '+triangles);
const out=new URL('../assets/models/workshop/',import.meta.url);
await writeFile(new URL('electrical-workshop.glb',out),result);
const provenance={purpose:'The dock workshop (Chin & Tetsuo’s) refitted as the owner’s Swedish-standard electrical workshop',
 source:'The owner’s Electrical Workshop 3D library (project “Electrical Workshop”, rev C, 9 December 2026): models/<TAG>/<TAG>.glb and room/room_layout.json',
 sourceSha256:{...sourceHash,'room_layout.json':hash(await readFile(layoutPath))},
 licence:'Original project content by the owner; every model an original, unbranded design; no third-party geometry or textures',
 units:'metres, true size, placed in the dock workshop room (x -4.2..4.2, z -3.5..3.5, floor y = 0)',
 file:'electrical-workshop.glb',sha256:hash(result),bytes:result.length,models:items.length,drawCalls:items.length,sourceTriangles,triangles,vertices,
 method:'Per model: rest pose, glass left out, per-part weld and meshoptimizer 1.2.0 simplify (error '+ERROR+'), '+Math.round(CREASE*180/Math.PI)+'° creased normals, one vertex-coloured mesh; KHR_mesh_quantization'};
await writeFile(new URL('electrical-workshop-provenance.json',out),JSON.stringify(provenance,null,1)+'\n');
// The room's data: every model's box in the room, for colliders, the look prompts and the tests.
await writeFile(new URL('../src/workshop/electrical-workshop-items.js',import.meta.url),
 '// Generated by tools/pack-electrical-workshop.mjs: do not edit by hand. Each placed model of the electrical workshop,\n// its library tag and title, and its box in the dock workshop room (metres).\nexport const ELECTRICAL_WORKSHOP_ITEMS=Object.freeze('+JSON.stringify(items).replaceAll('},{','},\n {')+');\n');
console.log(JSON.stringify({bytes:result.length,models:items.length,sourceTriangles,triangles,vertices}));
