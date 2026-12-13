import * as THREE from '../../vendor/three.module.js';

// These are flush inlet grates, not ornaments or obstacles. Each sits on
// the outer edge of an existing street and replaces the face it is cut into.
export const SHIOSAKI_DRAIN_INLETS=Object.freeze([
 {name:'Quay Road west · loading runoff',bounds:[-12.14,-11.72,5.23,5.50]},
 {name:'Net Street · washdown shoulder',bounds:[17.86,18.13,10.22,10.64]},
 {name:'Station Row · forecourt gutter',bounds:[-9.83,-9.41,24.86,25.13]},
 {name:'Service road · verge inlet',bounds:[37.58,37.85,13.14,13.56]},
 {name:'Airport Road · cut-side drainage',bounds:[30.71,31.13,15.33,15.60]},
].map(({name,bounds})=>Object.freeze({name,bounds:Object.freeze(bounds)})));

const S=192,TAU=Math.PI*2;
const rand=(x,y,n=0)=>{
 let a=Math.imul(x+0x9e3779b9,0x85ebca6b)^Math.imul(y+0x632be5ab,0xc2b2ae35)^n;
 a=Math.imul(a^(a>>>13),0x27d4eb2d);return ((a^(a>>>16))>>>0)/4294967296;
};
const mod=(a,b)=>((a%b)+b)%b;
const lerp=(a,b,t)=>a+(b-a)*t;
const tune=(d,a,b)=>Math.max(0,Math.min(1,(d-a)/(b-a)));
export function pavementTexture(kind){
 const data=new Uint8Array(S*S*4);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
  const u=x/S,v=y/S,no=rand(x,y,21),fleck=(no<.08?-18:no>.94?24:0);
  let rgb;
  if(kind==='asphalt'){
   const cloud=Math.sin(TAU*(u+v*2))*.041+Math.sin(TAU*(u*3-v))*.022;
   const aggregate=rand(Math.floor(x/2),Math.floor(y/2),53)*22+(no-.5)*24+fleck;
   const shade=199+cloud*180+aggregate;
   rgb=[shade,shade-1,shade-4];
  }else if(kind==='stone'){
   // Cut Ryukyu limestone laid in staggered courses. Each block differs,
   // but the map wraps exactly so repeat scale is consistent.
   const rows=v*4,row=Math.min(3,Math.floor(rows)),shifted=u*3+(row%2)*.5;
   const col=Math.floor(shifted),s=mod(shifted,1),t=mod(rows,1);
   const wobble=.031*Math.sin(t*TAU+row*2.7),g=Math.min(mod(s+wobble,1),1-mod(s+wobble,1),t,1-t);
   const block=rand(mod(col,3),row,14),grain=rand(Math.floor(x/3),Math.floor(y/3),3)-.5;
   const cap=207+38*block+grain*21+(no-.5)*12+fleck*.55;
   const mortar=154+no*19,shade=lerp(mortar,cap,tune(g,.018,.057));
   rgb=[shade,shade-5,shade-12];
  }else{
   const edge=Math.min(u,1-u,v,1-v),slotX=mod(u*8,1),ribs=edge>.13&&v>.155&&v<.845;
   const shade=edge<.040?194:edge<.070?139:ribs&&slotX>.21&&slotX<.63?31:105+28*Math.sin(slotX*Math.PI);
   rgb=[shade+no*10,shade+no*10+.9,shade+no*10-5];
  }
  const i=4*(y*S+x);for(let z=0;z<3;z++)data[i+z]=Math.max(0,Math.min(255,rgb[z]));data[i+3]=255;
 }
 const t=new THREE.DataTexture(data,S,S);
 t.name='Shiosaki road finish · '+kind;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 t.wrapS=t.wrapT=kind==='grate'?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;
 t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 return t;
}
const woodlessTint=[new THREE.Color('#a5a8a0'),new THREE.Color('#e3d6b7'),new THREE.Color('#727568')];
const SCALE=[.98,1.66,1];
const FLOOR=.006;
const polygon=[[0,0],[0,1],[1,0],[1,0],[0,1],[1,1]];
const within=(b,x,z)=>x>=b[0]&&x<=b[1]&&z>=b[2]&&z<=b[3];

export function buildShiosakiStreetSurface(runs){
 // Partition the road union by common kerb lines. An inlet takes ownership
 // of its cell(s), with its frame face flush with the road. No decals.
 const cuts=(axis)=>{
  const edges=[...new Set([...runs,...SHIOSAKI_DRAIN_INLETS].flatMap(r=>r.bounds.slice(axis,axis+2)))].sort((a,b)=>a-b);
  return edges;
 };
 const xs=cuts(0),zs=cuts(2),faces=[0,1,2].map(()=>({p:[],uv:[],rgb:[]})),edges=new Map();
 function edge(a,b,k){
  if(!edges.delete(b.join(',')+'|'+a.join(',')))edges.set(a.join(',')+'|'+b.join(','),[a,b,k]);
 }
 function push(k,x,y,z,shade,uv=null){
  const kf=faces[k],t=woodlessTint[k];
  kf.p.push(x,y,z);kf.uv.push(...(uv??[x/SCALE[k],z/SCALE[k]]));kf.rgb.push(shade*t.r,shade*t.g,shade*t.b);
 }
 for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
  const l=xs[i-1],r=xs[i],s=zs[j-1],n=zs[j],x=(l+r)/2,z=(s+n)/2;
  const owner=runs.find(({bounds})=>within(bounds,x,z));
  if(!owner)continue;
  const inlet=SHIOSAKI_DRAIN_INLETS.find(({bounds})=>within(bounds,x,z));
  const k=inlet?2:owner.surface==='asphalt'?0:1;
  edge([l,s],[l,n],k);edge([l,n],[r,n],k);edge([r,n],[r,s],k);edge([r,s],[l,s],k);
  // Asphalt lightens on the low-traffic margin, exposed stone acquires a
  // warmer tint at sun and dirt at door-side edges. No raised patch geometry.
  const [a,b,c,d]=owner.bounds;
  const shortX=b-a<=d-c;
  const pieces=Math.ceil((r-l)/1.4),rows=Math.ceil((n-s)/1.4);
  for(let ix=0;ix<pieces;ix++)for(let iz=0;iz<rows;iz++)for(const [u,v] of polygon){
   const X=l+(ix+u)*(r-l)/pieces,Z=s+(iz+v)*(n-s)/rows;
   const margin=shortX?Math.min(X-a,b-X):Math.min(Z-c,d-Z);
   const cloud=.04*Math.sin(X*.73+Z*.56)+.028*Math.cos(X*.41-Z*.39);
   const tracks=k===0?.08*(1-tune(margin,.14,.62)):.06*(1-tune(margin,.1,.39));
   const shade=k===2?.99:.91+cloud+tracks;
   const uv=inlet?[(X-inlet.bounds[0])/(inlet.bounds[1]-inlet.bounds[0]),(Z-inlet.bounds[2])/(inlet.bounds[3]-inlet.bounds[2])]:null;
   push(k,X,FLOOR,Z,shade,uv);
  }
 }
 for(const [[a,b],[c,d],kind] of edges.values()){
  const k=kind===2?0:kind,l=Math.hypot(c-a,d-b)/SCALE[k];
  for(const [x,y,z,u,v] of [[c,FLOOR,d,l,.04],[a,FLOOR,b,0,.04],[a,-.024,b,0,0],[a,-.024,b,0,0],[c,-.024,d,l,0],[c,FLOOR,d,l,.04]])
   push(k,x,y,z,.82,[u,v]);
 }
 const out=new THREE.BufferGeometry(),p=[],uv=[],rgb=[];
 for(const [i,f] of faces.entries()){
  out.addGroup(p.length/3,f.p.length/3,i);p.push(...f.p);uv.push(...f.uv);rgb.push(...f.rgb);
 }
 out.setAttribute('position',new THREE.Float32BufferAttribute(p,3));out.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 out.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));out.computeVertexNormals();
 const mats=['asphalt','stone','grate'].map(kind=>{
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:kind==='grate'?.78:.96,map:pavementTexture(kind)});
  // This is intentional metre-scaled authored art, not a texture to replace
  // with the cel pass's generic concrete swatch.
  m.userData.keepPhysical=true;m.userData.keepPhysicalStrict=true;
  return m;
 });
 const roads=new THREE.Mesh(out,mats);
 roads.name='Shiosaki · coastal street grid';roads.receiveShadow=true;
 roads.userData.inlets=SHIOSAKI_DRAIN_INLETS.map(({name,bounds})=>({name,bounds:[...bounds]}));
 return roads;
}
