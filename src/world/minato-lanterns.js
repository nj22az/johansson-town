import * as THREE from '../../vendor/three.module.js';
import {assetURL} from '../assets.js';

// Cast enamel fittings, patterned after a ship's bell. Profiles run from foot to crown.
const teal=0x235556,bronze=0xb88749,trim=0x183f47;
function turned(kit,x,y,points,colour,segments=16){
 kit.add(new THREE.LatheGeometry(points.map(([r,h])=>new THREE.Vector2(r,h)),segments),
  new THREE.Matrix4().makeTranslation(x,y,0),colour);
}
function pipe(kit,points,r,colour,steps=16,sides=8){
 const path=new THREE.CatmullRomCurve3(points.map(([x,y])=>new THREE.Vector3(x,y,0)));
 kit.add(new THREE.TubeGeometry(path,steps,r,sides,false),new THREE.Matrix4(),colour);
}

// The exposed seawall uses a shorter, single-piece neck with no projecting scrollwork.
export function seawallPost(kit){
 turned(kit,0,0,[[.17,0],[.17,.13],[.11,.22],[.1,.53],[.065,.61],[.055,3.8],[0,3.8]],teal,10);
 pipe(kit,[[0,3.78],[.07,3.93],[.4,3.96],[.63,3.91],[.65,3.8]],.049,teal,8,5);
 turned(kit,.65,3.98,[[.22,-.31],[.26,-.29],[.15,-.2],[.045,-.16]],trim,10);
 kit.cyl(.257,.257,.027,.65,3.67,0,bronze,{segments:10});
 kit.sphere(.22,.65,3.51,0,0xffefd2,{sy:1.12,detail:1,finish:'lamp'});
}

export function harbourPost(kit,height,reach,flag=false){
 const h=height;
 turned(kit,0,0,[[.18,0],[.18,.12],[.15,.16],[.14,.19],[.13,.54],[.14,.58],[.135,.62],[.09,.7],[.075,.73],[.06,h],[.085,h+.035],[.08,h+.07],[0,h+.1]],teal);
 for(const y of [.15,.57,h-.62,h-.16]){
  const r=y<1?.155:.086;
  kit.cyl(r,r,.045,0,y,0,bronze,{segments:16});
 }
 for(const s of [-1,1])for(const t of [-1,1])kit.cyl(.017,.017,.05,s*.104,.14,t*.104,trim,{segments:6});
 kit.sphere(.072,0,h+.122,0,bronze,{sy:1.26});
 pipe(kit,[[0,h-.16],[reach*.42,h-.015],[reach*.83,h],[reach,h-.09],[reach,h-.2]],.036,teal);
 pipe(kit,[[0,h-.62],[reach*.36,h-.46],[reach*.57,h-.23],[reach*.48,h-.17],[reach*.42,h-.24]],.023,teal);
 kit.rod([reach*.55,h-.255,0],[reach*.68,h,0],.02,teal);
 turned(kit,reach,h,[[.207,-.31],[.267,-.31],[.27,-.28],[.22,-.26],[.17,-.21],[.105,-.18],[.072,-.145],[.036,-.145]],trim);
 kit.cyl(.272,.272,.024,reach,h-.304,0,bronze,{segments:16});
 if(flag){
  // The sleeve sits above head height with clearance under the glass.
  kit.cyl(.081,.081,.09,0,h-.8,0,bronze,{segments:14});
  kit.rod([0,h-.8,0],[.72,h-.8,0],.018,teal);
  kit.sphere(.035,.72,h-.8,0,bronze);
 }
}

// A double print, readable from either approach. Both skins share one draw.
// The top edge stays on the crossbar. The loose lower hem trails each gust.
export function streetBanner(parent,index,height,side){
 const nx=8,ny=16,stride=nx+1,n=stride*(ny+1),g=new THREE.BufferGeometry();
 const pos=new THREE.BufferAttribute(new Float32Array(n*6),3).setUsage(THREE.DynamicDrawUsage);
 const uv=new THREE.BufferAttribute(new Float32Array(n*4),2),faces=[];
 for(let back=0;back<2;back++)for(let row=0;row<=ny;row++)for(let col=0;col<=nx;col++){
  const i=back*n+row*stride+col,u=col/nx,v=row/ny;
  uv.setXY(i,index*.5+.004+(back?1-u:u)*.492,1-v);
  if(row*col){
   const a=i-stride-1,b=i-stride,c=i-1;
   faces.push(...(back?[a,b,c,c,b,i]:[a,c,b,c,i,b]));
  }
 }
 g.setAttribute('position',pos);g.setAttribute('uv',uv);g.setIndex(faces);
 const cloth=new THREE.Mesh(g,new THREE.MeshStandardMaterial({roughness:1}));
 cloth.name=index?'Minato hibiscus pennant':'Minato ferry pennant';
 cloth.userData.dynamicProp=true;cloth.position.set(0,height-.8,0);
 if(side<0)cloth.rotation.y=Math.PI;
 cloth.visible=false;parent.add(cloth);
 if(globalThis.document?.baseURI){
  const map=new THREE.TextureLoader().load(assetURL('graphics/minato/banners.webp'),()=>{cloth.visible=true;});
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;cloth.material.map=map;
 }
 let last=-1;
 function wave(time,wet=false){
  const tick=Math.floor(time*24);
  if(last===tick)return;
  last=tick;
  const phase=time*2.7+index*2.4,gust=(wet?.45:1)*(.68+.32*Math.sin(time*.85+index));
  for(let row=0;row<=ny;row++)for(let col=0;col<=nx;col++){
   const i=row*stride+col,u=col/nx,v=row/ny;
   const curl=Math.sin(phase-v*3.4+u*1.6),fold=Math.sin(u*11+phase*.6-v*2);
   const x=.14+u*.48,y=-1.44*v+v*v*gust*(.024+.016*curl);
   const z=v*gust*(.175*curl+.028*fold);
   pos.setXYZ(i,x,y,z);pos.setXYZ(i+n,x,y,z);
  }
  pos.needsUpdate=true;g.computeVertexNormals();
 }
 wave(0);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(.38,-.72,0),.84);
 return wave;
}
