import * as THREE from '../../vendor/three.module.js';
import {mergeGeometries} from '../../vendor/BufferGeometryUtils.js';
import {SEA_LEVEL,shoreDistance,waveHeight} from './ocean.js';
import {BREAKWATER,OUTER_PIER} from './layout.js';
import {CARGO_BERTH,QUAY_FISHING_BOAT} from './minato-berth.js';

export const MINATO_SKIFF=Object.freeze({
 // Outboard end of the pier, beyond the launch's inbound passenger brow.
 board:Object.freeze([2.6,.098,-85.75]),mooring:Object.freeze([5.15,SEA_LEVEL,-84.9]),yaw:0,
 length:4.19,beam:1.55,forward:4.8,astern:1.35,sole:.268,
 // Circle sweeps at each of these longitudinal stations approximate the projected hull.
 sweep:Object.freeze([[-1.59,.48],[-.83,.75],[.08,.82],[.90,.69],[1.56,.60]].map(Object.freeze)),
});
const S=MINATO_SKIFF;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=v=>Number.isFinite(v)?v:0;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const approach=(a,b,d)=>a+clamp(b-a,-d,d);
function boxNear(x,z,r,cx,cz,w,d,yaw=0){
 const X=x-cx,Z=z-cz,c=Math.cos(yaw),s=Math.sin(yaw);
 const dx=Math.max(0,Math.abs(X*c-Z*s)-w/2),dz=Math.max(0,Math.abs(X*s+Z*c)-d/2);
 return dx*dx+dz*dz<r*r;
}
export function minatoSkiffBlocked(x,z,r){
 if(!Number.isFinite(x)||!Number.isFinite(z))return true;
 if(shoreDistance(x,z)<r+.35)return true;
 const {minX,maxX,z:coast,thickness}=BREAKWATER;
 if(boxNear(x,z,r,(minX+maxX)/2,coast,maxX-minX+1.55,thickness+1.75))return true;
 const p=OUTER_PIER,c=CARGO_BERTH,q=QUAY_FISHING_BOAT;
 if(boxNear(x,z,r,p.x,p.z,p.width+.13,p.length+.13))return true;
 if(boxNear(x,z,r,c.x,c.z,c.boat.beam+.30,c.boat.length+.25,c.yaw))return true;
 if(boxNear(x,z,r,q.x,q.z,q.beam+.30,q.length+.3,q.yaw))return true;
 // The marked local pilotage route uses the east entrance. Keep the outside sea
 // open, but do not admit the skiff into the serviced west basin behind the wall.
 return x<-.15-r&&x>-52&&z<-49&&z>-108;
}
export function newMinatoSkiffMotion(){
 return {x:S.mooring[0],z:S.mooring[2],yaw:S.yaw,speed:0,rudder:0,turn:0,blocked:false};
}
function sweep(x,z,yaw,blocked){
 const sn=Math.sin(yaw),cs=Math.cos(yaw);
 return S.sweep.some(([along,r])=>blocked(x+sn*along,z+cs*along,r));
}
/** Integrated speed and turn response. Positive steer is starboard; reverse
 * turns the other way. Small substeps prevent crossing a wall after a long frame.
 * This module never reads input state or writes a save. */
export function steerMinatoSkiff(state,dt,{throttle=0,steer=0,brake=false}={},blocked=minatoSkiffBlocked){
 const t=brake?0:clamp(finite(throttle),-1,1);
 const r=clamp(finite(steer),-1,1);
 let left=clamp(finite(dt),0,.2);state.blocked=false;
 while(left>1e-6){
  const h=Math.min(left,1/60);left-=h;
  const target=t>=0?t*S.forward:t*S.astern;
  const reversing=target*state.speed<0;
  const acceleration=brake?3.5:reversing?2.45:t===0?1.06:1.46;
  state.rudder=approach(state.rudder,r,2.7*h);
  const next=approach(state.speed,target,acceleration*h);
  const rate=-(.22+.75*clamp(Math.abs(next)/S.forward,0,1))*state.rudder*Math.sign(next)*clamp(Math.abs(next)/.78,0,1);
  const turn=approach(state.turn,rate,3.8*h);
  const yaw=wrap(state.yaw+turn*h);
  const x=state.x-Math.sin(yaw)*next*h,z=state.z-Math.cos(yaw)*next*h;
  if(sweep(x,z,yaw,blocked)){
   state.speed=0;state.turn=0;state.blocked=true;
  }else{
   state.speed=next;state.turn=turn;state.yaw=yaw;state.x=x;state.z=z;
  }
 }
 return state;
}
const station=Object.freeze([
 [-2.08,.041,.65,-.020],[-1.72,.35,.581,-.115],[-1.17,.65,.524,-.228],[-.47,.775,.49,-.285],
 [.38,.765,.455,-.266],[1.21,.651,.432,-.237],[1.84,.555,.437,-.193],
]);
function hullPatch(palette,{interior=false}={}){
 const positions=[],colors=[];
 function face(v0,v1,v2,c){positions.push(...v0,...v1,...v2);for(let n=0;n<3;n++)colors.push(c.r,c.g,c.b);}
 const sample=([z,w,top,keel],h,s)=>{
  const y=keel+(top-keel)*h;
  const beam=w*(h===0?.12:h===.24?.53:h===.53?.82:h===.80?.94:1);
  return [s*(beam-(interior?.019:0)),y+(interior?.015:0),z];
 };
 const fs=[0,.24,.53,.80,1];
 for(const side of [-1,1])for(let i=1;i<station.length;i++)for(let row=1;row<fs.length;row++){
  const a=sample(station[i-1],fs[row-1],side),b=sample(station[i-1],fs[row],side);
  const c=sample(station[i],fs[row],side),d=sample(station[i],fs[row-1],side);
  const paint=new THREE.Color(palette[row-1]);
  if((side===1)!==interior){face(a,b,c,paint);face(a,c,d,paint);}
  else{face(a,c,b,paint);face(a,d,c,paint);}
 }
 for(const [section,bow] of [[station[0],true],[station.at(-1),false]])for(let row=1;row<fs.length;row++){
  const a=sample(section,fs[row-1],-1),b=sample(section,fs[row-1],1),c=sample(section,fs[row],1),d=sample(section,fs[row],-1);
  if(interior)for(const p of [a,b,c,d])p[2]+=bow?.018:-.018;
  const tint=new THREE.Color(palette[row-1]);
  if(bow!==interior){face(a,c,b,tint);face(a,d,c,tint);}else{face(a,b,c,tint);face(a,c,d,tint);}
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}

export function buildMinatoSkiff(){
 const group=new THREE.Group(),painted=new THREE.Group();
 group.name='Minato skiff · Shirahama';group.userData.dynamicProp=true;group.add(painted);
 const addMesh=(name,g,m)=>{
  const o=new THREE.Mesh(g,m);o.name=name;o.castShadow=o.receiveShadow=true;painted.add(o);return o;
 };
 addMesh('Blue-painted lapstrake hull',hullPatch([0x303f40,0x346168,0x4c8791,0x60a0a9]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88}));
 addMesh('Unpainted sides and stern timbers',hullPatch([0x997d54,0xb29769,0xbda577,0xc3ac7f],{interior:true}),
  new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96}));
 const paints=new Map();
 function solid(name,g,colour,x,y,z,rx=0,ry=0,rz=0){
  if(!paints.has(colour))paints.set(colour,[]);
  const plain=g.index?g.toNonIndexed():g;
  if(plain!==g)g.dispose();
  const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz));
  plain.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(1,1,1)));
  if(!plain.attributes.uv)plain.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(plain.attributes.position.count*2),2));
  paints.get(colour).push(plain);
 }
 const box=(name,w,h,d,c,x,y,z,rz=0)=>solid(name,new THREE.BoxGeometry(w,h,d),c,x,y,z,0,0,rz);
 function wood(a,b,r,c){
  const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),diff=vb.clone().sub(va);
  const rot=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),diff.clone().normalize()));
  const p=va.add(vb).multiplyScalar(.5);
  solid('Cap rail',new THREE.CylinderGeometry(r,r,diff.length()+.045,7),c,p.x,p.y,p.z,rot.x,rot.y,rot.z);
 }
 for(const s of [-1,1])for(let i=1;i<station.length;i++){
  const [z,w,h]=station[i-1],[Z,W,H]=station[i];wood([s*w,h,z],[s*W,H,Z],.035,0x765633);
 }
 // Closed sole panels sit above the water surface even near the swell.
 for(let i=0;i<5;i++)box('Cedar sole plank',.19,.052,2.86-(i%2===0?.30:.02),i%2?0xa48960:0xb49b71,(i-2)*.195,.240,.24);
 box('Forward braced thwart',1.22,.092,.27,0xc0a276,0,.411,-.91);
 box('Aft helm thwart',1.25,.090,.33,0xbd9866,0,.408,.94);
 box('Closed bow locker',.69,.13,.43,0x957957,0,.37,-1.47);
 for(const x of [-.54,.54])for(const z of [-.91,.94])box('Thwart bracket',.13,.14,.12,0x806547,x,.328,z);
 // 1990s-style short-shaft outboard and tiller; the player steers from the aft bench.
 box('Outboard cowling',.32,.30,.42,0x46534d,0,.572,1.98);
 box('Outboard stripe',.326,.054,.426,0xddb388,0,.582,1.98);
 box('Outboard leg',.104,.40,.12,0x384442,0,.26,2.09);
 box('Lower drive case',.111,.09,.26,0x384442,0,.071,2.05);
 wood([0,.52,1.80],[-.30,.53,1.20],.025,0x334541);
 box('Stern rub guard',1.1,.07,.092,0x725335,0,.428,1.86);
 for(const side of [-1,1]){
  const x=side*.684;
  solid('Rowlock',new THREE.TorusGeometry(.045,.018,6,9),0x726f5a,x,.515,-.32,Math.PI/2);
 }
 // Six original standing shapes; no brand decals, skiff remains distinguishable from the harbour workboat.
 for(const [colour,parts] of paints){
  const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());addMesh('Skiff equipment',g,new THREE.MeshStandardMaterial({color:colour,roughness:.88}));
 }
 const wakeGroup=new THREE.Group();wakeGroup.name='Skiff foamy wake';group.add(wakeGroup);wakeGroup.position.z=2.03;
 const uv=[],pos=[];
 for(const side of [-1,1])for(let i=0;i<20;i++){
  const a=i/20,b=(i+1)/20;
  const edge=(t,w)=>[side*(.14+t*1.4+w),.005,t*7.7];
  const draw=p=>{pos.push(...p[0]);uv.push(p[1],p[2]);};
  const u=[edge(a,0),a,0],v=[edge(a,.14+a*.27),a,1],w=[edge(b,.14+b*.27),b,1],k=[edge(b,0),b,0];
  for(const p of [u,v,w,u,w,k])draw(p);
 }
 const wake=new THREE.BufferGeometry();wake.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 wake.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 const foam=new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,side:THREE.DoubleSide,
  uniforms:{intensity:{value:0},elapsed:{value:0},waterClock:{value:0},
   waveDir:{value:[new THREE.Vector2(.91,.41),new THREE.Vector2(-.58,.81),new THREE.Vector2(.2,-.98),new THREE.Vector2(-.86,-.5)]},
   waveLen:{value:[22,12,6.5,3.4]},waveAmp:{value:[.11,.055,.028,.012]},waveSpeed:{value:[.82,1.05,1.35,1.7]}},
  vertexShader:`
   varying vec2 u;
   uniform float waterClock;
   uniform vec2 waveDir[4];uniform float waveLen[4];uniform float waveAmp[4];uniform float waveSpeed[4];
   void main(){
    u=uv;vec4 p=modelMatrix*vec4(position,1.);
    float calm=1.-smoothstep(14.,42.,distance(p.xz,cameraPosition.xz));
    for(int i=0;i<4;i++){float k=6.2831853/waveLen[i],v=k*(dot(normalize(waveDir[i]),p.xz)-waveSpeed[i]*waterClock);p.y+=waveAmp[i]*sin(v)*calm;}
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:'varying vec2 u;uniform float intensity;uniform float elapsed; void main(){float v=sin(u.x*111.-elapsed*8.)*.14+.86;float a=sin(u.y*3.14159)*smoothstep(.0,.08,u.x)*pow(1.-u.x,1.62)*v*intensity;gl_FragColor=vec4(.76,.92,.89,a);}',
 });
 const water=new THREE.Mesh(wake,foam);foam.userData.noInk=true;wakeGroup.add(water);wakeGroup.visible=false;
 return {group,painted,wakeGroup,foam,dispose(){
  group.removeFromParent();group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
 }};
}

export function createMinatoSkiff({parent,register=()=>{},ocean=null,blocked=()=>false,onBoard=()=>{},onDismount=()=>{},allowBoard=()=>true}={}){
 const ship=buildMinatoSkiff();parent?.add(ship.group);
 const shore=ocean??parent?.getObjectByName('Island surrounding sea')??null;
 const originalOcean=shore?.position.clone(),waves=shore?.material?.uniforms;
 for(const [from,to] of [['uTime','waterClock'],['uWaveDir','waveDir'],['uWaveLen','waveLen'],['uWaveAmp','waveAmp'],['uWaveSpeed','waveSpeed']]){
  if(waves?.[from])ship.foam.uniforms[to]=waves[from];
 }
 const tie=new THREE.Group();tie.name='Skiff’s east pier cleat and mooring line';tie.userData.dynamicProp=true;parent?.add(tie);
 const iron=new THREE.MeshStandardMaterial({color:0x454943,roughness:.79}),ropeMat=new THREE.MeshStandardMaterial({color:0x9b8a65,roughness:.94});
 function cleatPart(geo,x,y,z){const o=new THREE.Mesh(geo,iron);o.position.set(x,y,z);o.castShadow=true;tie.add(o);return o;}
 const [mx,,mz]=S.mooring,cleatZ=mz+.65;
 cleatPart(new THREE.BoxGeometry(.115,.023,.24),3.913,.108,cleatZ);
 for(const z of [cleatZ-.1,cleatZ+.1])cleatPart(new THREE.CylinderGeometry(.032,.039,.096,9),3.913,.149,z);
 cleatPart(new THREE.CylinderGeometry(.025,.025,.27,9),3.913,.20,cleatZ).rotation.x=Math.PI/2;
 const linePath=new THREE.CatmullRomCurve3([
  new THREE.Vector3(3.91,.197,cleatZ),new THREE.Vector3(4.14,.14,mz+.83),new THREE.Vector3(mx-.76,-.06,mz+1.09),
  new THREE.Vector3(mx-.66,-.052,mz+1.31)]);
 const towline=new THREE.Mesh(new THREE.TubeGeometry(linePath,13,.017,5,false),ropeMat);towline.name='Short secured mooring';tie.add(towline);
 const dock=new THREE.Object3D();dock.name='Minato pier · Board the skiff';dock.position.set(S.board[0],S.board[1]+1,S.board[2]);
 dock.userData.sameLevel=true;dock.userData.reach=1.84;parent?.add(dock);
 let motion=newMinatoSkiffMotion(),elapsed=0,active=false,alive=true;
 const pose=()=>{
  const {x,z,yaw,speed}=motion;
  const seaClock=shore?.material?.uniforms?.uTime?.value??elapsed;
  const swell=.39*(waveHeight(x,z,seaClock)-SEA_LEVEL);
  return {x,y:SEA_LEVEL+S.sole+swell,z,yaw,speed,active,blocked:motion.blocked};
 };
 function draw(){
  const p=pose(),sway=Math.sin(elapsed*1.27)*.026,rock=Math.sin(elapsed*1.44+.5)*.021;
  ship.group.position.set(p.x,p.y-S.sole,p.z);ship.group.rotation.y=p.yaw;
  ship.painted.rotation.x=sway+Math.abs(p.speed)*.006;ship.painted.rotation.z=rock-motion.turn*.079;
  ship.wakeGroup.visible=active&&p.speed>.72;
  ship.wakeGroup.position.y=SEA_LEVEL-ship.group.position.y+.13;
  ship.wakeGroup.scale.z=clamp(.24+p.speed*.18,.24,1.14);
  ship.foam.uniforms.intensity.value=clamp((p.speed-.6)/3.9,0,.58);
  ship.foam.uniforms.elapsed.value=elapsed;
  // Same world-space water shader, sea height and offshore wave phase. Only the
  // grid's centre moves, so it remains wider than the camera's far clip without seams.
  if(active&&shore){shore.position.x=p.x;shore.position.z=p.z;}
  return p;
 }
 function board(){
  if(!alive||active||!allowBoard())return false;
  active=true;dock.visible=false;towline.visible=false;motion=newMinatoSkiffMotion();const p=draw();onBoard(p);return p;
 }
 function returnToPier(){
  if(!active)return false;
  active=false;dock.visible=true;towline.visible=true;motion=newMinatoSkiffMotion();
  if(shore&&originalOcean)shore.position.copy(originalOcean);
  draw();onDismount([...S.board],Math.PI);return true;
 }
 function update(dt,options){
  if(!alive)return pose();
  elapsed+=clamp(finite(dt),0,.2);
  if(active)steerMinatoSkiff(motion,dt,options,(x,z,r)=>minatoSkiffBlocked(x,z,r)||blocked(x,z,r));
  return draw();
 }
 register(dock,'Board the coastal skiff',board);draw();
 return {group:ship.group,dock,board,returnToPier,update,get active(){return active;},get pose(){return pose();},
  dispose(){if(active)returnToPier();alive=false;dock.userData.visualReady=false;dock.removeFromParent();tie.removeFromParent();tie.traverse(o=>{if(o.isMesh)o.geometry.dispose();});iron.dispose();ropeMat.dispose();ship.dispose();}};
}
