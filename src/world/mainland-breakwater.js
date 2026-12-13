import * as THREE from '../../vendor/three.module.js';
import {mergeGeometries} from '../../vendor/BufferGeometryUtils.js';
import {assetURL} from '../assets.js';
import {applyWorldUV} from '../render/world-uv.js';
import {SHIOSAKI_BREAKWATER as PLAN} from './mainland-plan.js';

const channel=PLAN.spine;
const variantNames=['Armour_Crest','Armour_Shoulder','Armour_Toe'];
const rand=(i,s=0)=>{const a=Math.sin(i*12.9898+s*78.233)*43758.5453;return a-Math.floor(a);};
const yaw=i=>rand(i,4)*2*Math.PI;
const Y=new THREE.Vector3(0,1,0);
const place=new THREE.Object3D();
const q=new THREE.Color();
const lengths=[0];for(let i=1;i<channel.length;i++)lengths.push(lengths.at(-1)+Math.hypot(channel[i][0]-channel[i-1][0],channel[i][1]-channel[i-1][1]));
const len=lengths.at(-1);
function xy(s){
 let i=1;while(i<lengths.length-1&&lengths[i]<s)i++;
 const [a,b]=[channel[i-1],channel[i]],p=THREE.MathUtils.clamp((s-lengths[i-1])/(lengths[i]-lengths[i-1]),0,1);
 return [a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p];
}
function frame(s){
 const [x,z]=xy(s),a=xy(Math.max(0,s-.85)),b=xy(Math.min(len,s+.85)),dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
 return [x,z,-dz/l,dx/l];
}
function widthAt(s){return THREE.MathUtils.lerp(1,.70,THREE.MathUtils.smoothstep(s,len-3.1,len));}
function placed(s,across,y,v,i){
 const [x,z,nx,nz]=frame(s),scale=.94+rand(i,3)*.10;
 return {x:x+nx*across,z:z+nz*across,y,v,scale,yaw:yaw(i)};
}
export const SHIOSAKI_ARMOUR_PLACEMENTS=Object.freeze([
 ...Array.from({length:18},(_,i)=>{const s=2.1+i*(len-3.45)/17;return placed(s,(1.89+rand(i)*.19)*widthAt(s),-.63+(i===17?.08:0),i%4===0?1:2,i);}),
 ...Array.from({length:15},(_,i)=>{const s=2.5+i*(len-3.22)/14;return placed(s,(1.18+rand(i,5)*.11)*widthAt(s),-.165,i%4===0?1:0,i+18);}),
 ...Array.from({length:3},(_,i)=>{const [x,z]=channel.at(-1),a=1.69+i*1.14,r=.93+rand(i,6)*.08;return {x:x+Math.cos(a)*r,z:z+Math.sin(a)*r,y:-.62,v:i%2?1:2,scale:.84+rand(i,9)*.13,yaw:yaw(i+33)};})
].map(Object.freeze));

function bedMap(){
 const w=192,h=192,n=8,d=new Uint8Array(w*h*4);
 // Periodic irregular aggregate, no brick courses or stretched box UVs.
 const mod=v=>((v%n)+n)%n;
 for(let z=0;z<h;z++)for(let x=0;x<w;x++){
  const u=x/w*n,v=z/h*n,gx=Math.floor(u),gz=Math.floor(v);
  let nearest=Infinity,next=Infinity,seed=0;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
   const ix=gx+dx,iz=gz+dz,k=mod(ix)+n*mod(iz);
   const cx=ix+.17+rand(k,9)*.66,cz=iz+.17+rand(k,4)*.66;
   const dd=(cx-u)**2+(cz-v)**2;
   if(dd<nearest){next=nearest;nearest=dd;seed=k;}else next=Math.min(next,dd);
  }
  const i=4*(z*w+x),edge=THREE.MathUtils.smoothstep(next-nearest,.018,.12);
  const surface=174+54*rand(seed,3)+8*Math.sin((x+z*.8)*.21+seed);
  const grey=THREE.MathUtils.lerp(106,surface,edge)+(rand(x+z*w,2)-.5)*22;
  d[i]=grey;d[i+1]=grey-1;d[i+2]=grey-8;d[i+3]=255;
 }
 const t=new THREE.DataTexture(d,w,h);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 return t;
}
function buildBed(parent){
 const geometry=new THREE.BufferGeometry(),pts=[],idx=[],col=[];
 // A continuous rubble mound with stepped seaward bedding shelves. The crest
 // is intentionally lower toward the roundhead. Neither tier is a public path.
 const profile=[[-1.60,-1.55],[-1.13,-.39],[-.63,.43],[.37,.43],[.77,-.105],[1.41,-.105],[1.58,-.54],[2.53,-.54],[2.72,-1.55]];
 const slices=56, n=profile.length, c=new THREE.Color();
 const sampleS=[...new Set([...lengths,...Array.from({length:slices+1},(_,i)=>i/slices*len)])].sort((a,b)=>a-b);
 function placeProfile(s,isLast){
  const [x,z,nx,nz]=frame(s),t=widthAt(s),noise=rand(s*100+11,4)-.5;
  for(let j=0;j<n;j++){
   const [f,y]=profile[j],Y=y+(y>.2?-.08*THREE.MathUtils.smoothstep(s,len-6,len):0);
   pts.push(x+nx*f*t,Y+(j===2||j===3?0:noise*.035),z+nz*f*t);
   c.set(j<2?0x8e8d81:j>5?0x777e70:j===2||j===3?0xa9a497:0x9a9b88);
   c.multiplyScalar(.90+rand(s*61+j*9,8)*.16);col.push(c.r,c.g,c.b);
  }
  if(isLast){const centre=pts.length/3;pts.push(x-1.42,-.57,z-.22);col.push(.28,.29,.26);return centre;}
 }
 for(let i=0;i<sampleS.length;i++){
  const centre=placeProfile(sampleS[i],i===sampleS.length-1);
  if(i)for(let k=0;k<n-1;k++){const a=(i-1)*n+k,b=i*n+k;idx.push(a,a+1,b,a+1,b+1,b);}
  if(centre)for(let k=0;k<n-1;k++)idx.push(i*n+k,centre,i*n+k+1);
 }
 geometry.setIndex(idx);geometry.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(2*pts.length/3),2));geometry.computeVertexNormals();
 const m=applyWorldUV(new THREE.MeshStandardMaterial({roughness:.99,vertexColors:true,map:bedMap(),side:THREE.DoubleSide}),2.45);
 const o=new THREE.Mesh(geometry,m);o.name='East wavebreaker · rubble core and two bedding shelves';o.receiveShadow=true;parent.add(o);
 return o;
}

async function fetchArmour(){
 const {GLTFLoader}=await import('../../vendor/GLTFLoader.js');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try {
  const url=assetURL('models/shiosaki/shiosaki-armour.glb?v=1');
  const r=await fetch(url,{signal:controller.signal});
  if(!r.ok)throw Error('Armour blocks HTTP '+r.status);
  return (await new GLTFLoader().parseAsync(await r.arrayBuffer(),new URL('.',url).href)).scene;
 } finally {clearTimeout(timer);}
}
export {fetchArmour};
function fallbackShape(v){
 // The offline shape keeps the actual four-arm silhouette, never a generic rock.
 const spread=[[0,1,0],[.943,-.333,0],[-.471,-.333,.816],[-.471,-.333,-.816]];
 const geometries=spread.map(axis=>{
  const d=new THREE.Vector3(...axis).normalize(),g=new THREE.CylinderGeometry(.151,.29,.63,7,1);
  g.rotateZ(.02);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,d));
  g.translate(...d.multiplyScalar(.37));return g;
 });
 const g=mergeGeometries(geometries);
 for(const a of geometries)a.dispose();
 if(v===1)g.rotateZ(.66);
 if(v===2)g.rotateX(.88);
 g.computeBoundingBox();const {min,max}=g.boundingBox;
 g.translate(-(min.x+max.x)/2,-min.y,-(min.z+max.z)/2);
 return g;
}
function addArmour(parent,parts,name,shadows){
 const g=new THREE.Group();g.name=name;
 const mats=parts.map(p=>p.material),geo=parts.map(p=>p.geometry);
 for(let v=0;v<3;v++){
  const spots=SHIOSAKI_ARMOUR_PLACEMENTS.filter(p=>p.v===v);
  const object=new THREE.InstancedMesh(geo[v],mats[v],spots.length);object.name=variantNames[v];object.castShadow=shadows;object.receiveShadow=true;
  for(const [i,p] of spots.entries()){
   place.position.set(p.x,p.y,p.z);place.rotation.set(0,p.yaw,0);place.scale.setScalar(p.scale);place.updateMatrix();object.setMatrixAt(i,place.matrix);
   const grey=.85+rand(i+v*13,1)*.14;q.setRGB(grey,grey*.995,grey*.975);object.setColorAt(i,q);
  }
  object.computeBoundingSphere();g.add(object);
 }
 parent.add(g);
 return g;
}
export function buildShiosakiBreakwater(parent,{shadows=false,loadArmour=typeof globalThis.window?.fetch==='function'?fetchArmour:null}={}){
 const group=new THREE.Group();group.name='Shiosaki · east fishing harbour wavebreaker';parent.add(group);
 buildBed(group);
 const concrete=new THREE.MeshStandardMaterial({color:0xb5b3a5,roughness:.97});
 const fallback=addArmour(group,[0,1,2].map(n=>({geometry:fallbackShape(n),material:concrete})),'Armour · offline hard-surface geometry',shadows);
 const ready=loadArmour?Promise.resolve().then(loadArmour).then(model=>{
  if(!model?.isObject3D)return false;
  const parts=variantNames.map(name=>model.getObjectByName(name));
  if(!parts.every(p=>p?.isMesh&&!Array.isArray(p.material)))return false;
  for(const {geometry,material} of parts){
   geometry.computeBoundingBox();const {min,max}=geometry.boundingBox;
   if(min.y<-.04||max.y>2.65||Math.max(Math.abs(min.x),Math.abs(max.x),Math.abs(min.z),Math.abs(max.z))>1.45)return false;
   material.userData.keepPhysical=true;material.userData.keepPhysicalStrict=true;
   if(material.map)material.map.anisotropy=4;
  }
  addArmour(group,parts,'Armour · Blender concrete units',shadows);fallback.visible=false;
  return true;
 }).catch(()=>false):Promise.resolve(false);
 return {group,ready,fallback};
}
