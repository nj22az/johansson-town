import * as THREE from '../../vendor/three.module.js';

// Gull POV physics only. The existing ocean deliberately flattens its vertices
// with camera distance; a fixed visible eye gives the bird one stable physical
// target without making entering observation move an actor. Ordinary distant
// views can have a different rendered surface; see the accompanying QA brief.
export const GULL_WATER_SOURCES=Object.freeze(['Island surrounding sea','Harbour basin']);
const CELL=8,UP=new THREE.Vector3(0,1,0),CONTACT_HEIGHT=.020;

function fragmentSurvives(x,z,u){
 const inside=(r,size)=>{const dx=x-r.x,dz=z-r.y;return size.x>0&&Math.abs(r.z*dx-r.w*dz)<size.x&&Math.abs(r.w*dx+r.z*dz)<size.y;};
 if(inside(u.uHole.value,u.uHoleSize.value))return false;
 for(let i=0;i<4;i++)if(inside(u.uPits.value[i],u.uPitSizes.value[i]))return false;
 return true;
}

/** Bind the authored full ocean geometry before render-only section selection.
 * An unsupported/missing source is an error, never an invented valid surface.
 * The current custom shader uses modelMatrix, not instanceMatrix. Physical
 * membership stays bound across temporary section/room visibility changes;
 * actual render visibility is checked separately by the independent QA oracle.
 */
export function createGullWaterSurface(group){
 const sources=GULL_WATER_SOURCES.map(name=>{
  const mesh=group.getObjectByName(name),material=mesh?.material,u=material?.uniforms;
  if(!mesh?.isMesh||mesh.isInstancedMesh||!material?.isShaderMaterial||!mesh.geometry?.index||mesh.geometry.attributes.position?.itemSize!==3||!u?.uWaveDir||!u.uWaveAmp||!u.uWaveLen||!u.uWaveSpeed||!u.uWaveSteep||!u.uHole||!u.uHoleSize||!u.uPits||!u.uPitSizes)throw Error('Unsupported gull water source: '+name);
  if(!mesh.visible||!material.visible||!(mesh.layers.mask&1))throw Error('Gull water must bind enabled authored main-layer sources: '+name);
  return {mesh,geometry:mesh.geometry,material,cache:null};
 });
 function prepare(source){
  const {mesh,geometry:g,material}=source;mesh.updateWorldMatrix(true,false);
  if(mesh.isInstancedMesh||!g.index||g.attributes.position?.itemSize!==3)throw Error('Unsupported changed gull water source: '+mesh.name);
  // Mirrored draws need renderer front-face correction; a singular transform
  // has no physical upward surface. Neither is part of this bounded contract.
  const determinant=mesh.matrixWorld.determinant();
  if(!Number.isFinite(determinant)||determinant<=0)throw Error('Unsupported gull water transform: '+mesh.name+' requires a positive finite world determinant');
  const position=g.attributes.position,index=g.index,u=material.uniforms,key=[position.version,index.version,g.drawRange.start,g.drawRange.count,...mesh.matrixWorld.elements,...u.uWaveAmp.value,...u.uWaveSteep.value].join(','),previous=source.cache;
  // Attribute identity matters even when a replacement starts at version zero.
  if(previous&&previous.key===key&&previous.position===position&&previous.index===index)return previous;
  const world=Array.from({length:position.count},(_,i)=>new THREE.Vector3().fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld)),grid=new Map(),drift=u.uWaveAmp.value.reduce((n,a,i)=>n+Math.abs(a*u.uWaveSteep.value[i]),0);
  const end=Math.min(index.count,g.drawRange.start+g.drawRange.count);
  for(let offset=g.drawRange.start;offset<end;offset+=3){
   const ids=[index.getX(offset),index.getX(offset+1),index.getX(offset+2)],p=ids.map(i=>world[i]);
   const x0=Math.floor((Math.min(...p.map(v=>v.x))-drift)/CELL),x1=Math.floor((Math.max(...p.map(v=>v.x))+drift)/CELL),z0=Math.floor((Math.min(...p.map(v=>v.z))-drift)/CELL),z1=Math.floor((Math.max(...p.map(v=>v.z))+drift)/CELL);
   for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const cell=x+':'+z;if(!grid.has(cell))grid.set(cell,[]);grid.get(cell).push(ids);}
  }
  return source.cache={key,position,index,world,grid};
 }
 // Pay topology/index cost during construction, not the first visible catch.
 for(const source of sources)prepare(source);
 return {mode:'fixed-gull-eye-drawn-water',sources:GULL_WATER_SOURCES,
  sample(x,z,time,rightEye){
   let top=null;
   for(const source of sources){
    const {mesh,material}=source,{world,grid}=prepare(source),u=material.uniforms;
    if(!fragmentSurvives(x,z,u))continue;
    const candidates=grid.get(Math.floor(x/CELL)+':'+Math.floor(z/CELL))||[],vertices=new Map();
    const vertex=id=>{
     if(vertices.has(id))return vertices.get(id);
     const base=world[id],p=base.clone(),calm=1-THREE.MathUtils.smoothstep(Math.hypot(base.x-rightEye.x,base.z-rightEye.z),14,42);
     for(let i=0;i<4;i++){
      const direction=u.uWaveDir.value[i],length=Math.hypot(direction.x,direction.y),dx=direction.x/length,dz=direction.y/length,k=2*Math.PI/Math.max(u.uWaveLen.value[i],.001),phase=k*(dx*base.x+dz*base.z-u.uWaveSpeed.value[i]*time),amplitude=u.uWaveAmp.value[i]*calm;
      p.x+=u.uWaveSteep.value[i]*amplitude*dx*Math.cos(phase);p.y+=amplitude*Math.sin(phase);p.z+=u.uWaveSteep.value[i]*amplitude*dz*Math.cos(phase);
     }
     vertices.set(id,p);return p;
    };
    for(const ids of candidates){
     const [a,b,c]=ids.map(vertex),normal=b.clone().sub(a).cross(c.clone().sub(a));
     if(Math.abs(normal.y)<1e-10||material.side===THREE.FrontSide&&normal.y<=0||material.side===THREE.BackSide&&normal.y>=0)continue;
     const denominator=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z),A=((b.z-c.z)*(x-c.x)+(c.x-b.x)*(z-c.z))/denominator,B=((c.z-a.z)*(x-c.x)+(a.x-c.x)*(z-c.z))/denominator;
     if(A< -1e-9||B< -1e-9||A+B>1+1e-9)continue;
     const y=A*a.y+B*b.y+(1-A-B)*c.y;
     if(Number.isFinite(y)&&(!top||y>top.y))top={y,source:mesh.name};
    }
   }
   return top;
  }
 };
}

/** Align only the existing dive/loose fish's height. All XZ anchors,6.8s
 * timing, exact midpoint contact, object identities and the two
 * fixed flight endpoints remain owned by the original life sampler.
 */
export function alignGullSeaCatch(state,bird,time,surface){
 if(state.id!=='sea-catch')return;
 // This authored dive has a fixed local eye. A later gaze animation must update
 // this rig contract and its actual-eye regression rather than use a stale eye.
 if(state.eyeLook)throw Error('Gull sea-catch gaze changed its fixed-eye contract');
 const basis=bird.waterEyeBasis,reference=basis.eye.clone().applyEuler(new THREE.Euler(state.headPitch,state.headYaw,0)).add(basis.joint);
 reference.x+=state.headSide||0;reference.z+=state.headReach||0;
 reference.applyEuler(new THREE.Euler(state.pitch,0,bird.bank));reference.y-=state.crouch||0;reference.z+=state.bodyLean||0;
 reference.applyAxisAngle(UP,state.yaw).add(state.position);
 const point=state.foodAt.sea,target=surface.sample(point[0],point[2],time,reference);
 if(!target)throw Error('No unmasked upward water at the authored gull catch');
 const previousWater=point[1]-CONTACT_HEIGHT;
 state.position.y+=(target.y-previousWater)*Math.sin(Math.PI*state.phase)**4;
 point[1]=target.y+CONTACT_HEIGHT;
}
