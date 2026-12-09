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
// The library room (rev D, 7.2 x 5.4 m, the owner's bigger, clear-floored land workshop) into the dock room (8.4 x 7 m):
// each half keeps its distance from its own walls, so the four walls meet the dock room's four walls and the open floor
// between them grows by 1.2 m and 1.6 m. The library's north (window) wall is the dock room's back wall, its door wall
// the street wall.
const LIB={w:7.2,d:5.4};
const mapX=bx=>bx<LIB.w/2?bx-4.2:bx-(LIB.w-4.2),mapZ=by=>by<LIB.d/2?3.5-by:(LIB.d-3.5)-by;
// Left out: the library's own door (the dock room keeps its street door) and what stood on the floor: the cable drum on
// its stand and the cable reel by the main bench (the owner, 9 December 2026: "the room should be traversable ... not have junk everywere").
const SKIP=new Set(['C-DOR-01','P-CDR-01','P-PLT-01','P-TBX-01','P-EXL-01','E-CRD-01']);
function cluster({tag,pos:[bx,by,bz]}){
 if((bz>2.3&&bx>.8)||tag==='V-LUM-01')return 'ceiling';
 if(bx>6.6)return 'east';if(bx<.8)return 'west';if(by<.7)return 'street';if(by>4.2)return 'back';return 'floor';
}
// Storage (the owner: "have proper shelves for all equipment no one keeps everything on the table like that"): the
// benches keep their working set; everything else goes on steel instrument shelving, labelled by level.
//  - main bench: the scope, its probe, the board, the boards under work, the wrist strap, the handheld meter, the mug,
//    and the bench instruments on its riser shelf; the logic analyser, current probe, thermal camera and LCR meter go up.
//  - HV bench: isolation transformer, variac, lamp limiter, power rail and the differential probe; the clamp meter,
//    installation tester and two-pole tester go on the rack by the HV bench.
//  - rework bench: station, microscope, holder, fume extractor, magnifier, reels; the ultrasonic cleaner and the hot-air
//    station are put away. The cable reel and the drum are not kept in the room.
const STORE=new Map(Object.entries({
 'T-LGA-01#0':'rack-back','T-PRB-03#0':'rack-back','T-TIC-01#0':'rack-back','T-LCR-01#0':'rack-back',
 'T-CLM-01#0':'rack-east','T-IRT-01#0':'rack-east','T-VPT-01#0':'rack-east',
 'S-UCL-01#0':'rack-east','S-HAR-01#0':'rack-east',
}));
// Steel instrument shelving, built here: uprights, five shelves with a lip, a level label strip. at = centre on the floor.
const RACKS={
 'rack-back':{title:'Instrument shelving 1000 (back wall, by the HV bench)',at:[3.62,0,-3.27],rotY:0,w:1.0,d:.44,levels:[.12,.56,1.0,1.44,1.88]},
 'rack-east':{title:'Instrument shelving 1600 (east wall)',at:[3.97,0,-.05],rotY:-90,w:1.6,d:.44,levels:[.12,.56,1.0,1.44,1.88]},
 // Chin's Form 3D printer in a rack of its own (the owner: "The 3d printer in a rack too"): printer at bench height on the
 // middle shelf, its prints and filament below, on the street wall right of the door.
 'rack-printer':{title:'Printer rack 1200 (Chin’s Form 3D printer)',at:[2.62,0,3.18],rotY:180,w:1.2,d:.62,levels:[.1,.468,.888,1.95]},
};
const EXTRA=[];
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
function rackGeometry(rack){
 const parts=[],add=(size,pos,colour)=>{const g=new THREE.BoxGeometry(...size).toNonIndexed();g.deleteAttribute('uv');g.translate(...pos);const col=new THREE.Color(colour),rgb=new Float32Array(g.attributes.position.count*3);for(let i=0;i<rgb.length;i+=3)col.toArray(rgb,i);g.setAttribute('color',new THREE.BufferAttribute(rgb,3));parts.push(g);};
 const {w,d,levels}=rack,top=levels.at(-1)+.04,STEEL=0x55606a,SHELF=0x9aa5ab,LIP=0x7d878d,LABEL=0xe8e2cf;
 for(const sx of [-1,1])for(const sz of [-1,1])add([.035,top,.035],[sx*(w/2-.018),top/2,sz*(d/2-.018)],STEEL);
 for(const y of levels){add([w,.022,d],[0,y+.011,0],SHELF);add([w,.05,.012],[0,y+.01,d/2-.006],LIP);add([w*.6,.022,.004],[0,y+.012,d/2+.002],LABEL);}
 for(const sx of [-1,1])add([.012,top*.9,d-.05],[sx*(w/2-.018),top*.48,0],0x6a747c);// side bracing
 add([w-.04,top*.9,.01],[0,top*.48,-d/2+.006],0x6a747c);// back panel
 // Stock that real shelving carries: archive boxes on the bottom board, small blue parts bins along the top board.
 const boxes=Math.floor((w-.06)/.34),bins=Math.floor((w-.06)/.16);
 for(let i=0;i<boxes;i++){const x=-w/2+.05+.17+i*.34;add([.3,.26,Math.min(.36,d-.08)],[x,levels[0]+.022+.13,-.02],i%3===1?0xb8956a:0xc9a877);add([.1,.06,.004],[x,levels[0]+.022+.16,Math.min(.36,d-.08)/2-.018],LABEL);}
 const ty=levels.at(-1)+.022;
 for(let i=0;i<bins;i++){const x=-w/2+.04+.08+i*.16;add([.14,.11,.26],[x,ty+.055,-.02],i%4===3?0xd8b13a:0x2f6fae);add([.09,.035,.004],[x,ty+.07,.112],LABEL);}
 const m=new THREE.Matrix4().compose(new THREE.Vector3(...rack.at),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),THREE.MathUtils.degToRad(rack.rotY)),new THREE.Vector3(1,1,1));
 const g=mergeGeometries(parts,false);g.applyMatrix4(m);g.computeVertexNormals();return mergeVertices(g,1e-6);
}
async function bake(item){
 if(item.rack){const g=rackGeometry(RACKS[item.rack]);return {merged:g,before:g.index.count/3,after:g.index.count/3,glass:0};}
 const scene=await template(item.tag);scene.updateMatrixWorld(true);
 const place=new THREE.Matrix4().compose(new THREE.Vector3(...(item.at||[0,0,0])),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),THREE.MathUtils.degToRad(item.rotY)),new THREE.Vector3(1,1,1));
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
 if(item.fit){// stood on its shelf: bottom on the board, centred on its slot
  const box=new THREE.Box3().setFromBufferAttribute(merged.attributes.position),c=box.getCenter(new THREE.Vector3());
  merged.translate(item.fit.x-c.x,item.fit.y-box.min.y,item.fit.z-c.z);
 }
 return {merged,before,after,glass};
}

const placed=[],stored=new Map(Object.keys(RACKS).map(k=>[k,[]]));
for(const it of layout.items){
 if(SKIP.has(it.tag))continue;
 const key=it.tag+'#'+it.i;if(STORE.has(key)){stored.get(STORE.get(key)).push(it);continue;}
 const group=cluster(it),lift=group==='ceiling'?LIFT:0;
 placed.push({tag:it.tag,i:String(it.i),group,at:[+mapX(it.pos[0]).toFixed(4),+(it.pos[2]+lift).toFixed(4),+mapZ(it.pos[1]).toFixed(4)],rotY:it.rotZ});
}
// Stored things, front to the room, packed left to right from eye level (1.00 m), then 1.44, 0.56; heavy ones low.
for(const [id,rack] of Object.entries(RACKS)){
 placed.push({rack:id,tag:'X-SHV-01',i:id,group:'storage',title:rack.title});
 const order=[2,3,1],used=rack.levels.map(()=>0),a=THREE.MathUtils.degToRad(rack.rotY),c=Math.cos(a),sn=Math.sin(a);
 for(const it of stored.get(id)){
  const size=JSON.parse(await readFile(`${modelsDir}/${it.tag}/${it.tag}.json`,'utf8')).size_m,width=size[0]+.05,tall=size[2];
  const heavy=it.tag==='E-CRD-01',levels=heavy?[1]:order;let level=-1;
  for(const l of [...levels].sort((p,q)=>used[p]-used[q])){const gap=(rack.levels[l+1]??2.3)-rack.levels[l]-.04;if(used[l]+width<=rack.w-.04&&tall<gap){level=l;break;}}
  assert.ok(level>=0,it.tag+' fits on '+id);
  const u=-rack.w/2+.02+used[level]+width/2;used[level]+=width;
  placed.push({tag:it.tag,i:String(it.i),group:'storage',fit:{x:rack.at[0]+u*c,y:rack.levels[level]+.02,z:rack.at[2]-u*sn},rotY:rack.rotY,on:id});
 }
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
 const id=item.rack?'X-SHV-01#'+item.rack:item.tag+(item.i==='0'?'':'#'+item.i),title=item.title||meta.get(item.tag).title;
 meshes.push({name:id,primitives:[{attributes:{POSITION,NORMAL,COLOR_0},indices:accessors.length-1,material:0}]});
 nodes.push({name:id,mesh:meshes.length-1,translation:centre.toArray().map(v=>+v.toFixed(5)),scale:[half,half,half],extras:{tag:item.tag,title}});
 const r=v=>+v.toFixed(3);
 items.push({id,tag:item.tag,title,group:item.group,...(item.on?{on:item.on}:{}),min:bounds.min.toArray().map(r),max:bounds.max.toArray().map(r)});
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
