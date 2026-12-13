import * as THREE from '../../vendor/three.module.js';
import {WEST_COAST,CIVIC_SHORE,FIELD_EDGE,INLAND_ROWS,shoreEast,shoreWest} from './mainland-hinterland-plan.js';

const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const bell=t=>Math.exp(-t*t);
function hash(i,j){
 let a=Math.imul(i,375613)+Math.imul(j,131013);
 a=Math.imul(a^(a>>>13),0x51e92af1);
 return ((a^(a>>>15))>>>0)/4294967296;
}
function noise(x,z,span){
 const i=Math.floor(x/span),j=Math.floor(z/span),a=ease(x/span-i),b=ease(z/span-j);
 return ((1-a)*hash(i,j)+a*hash(i+1,j))*(1-b)+((1-a)*hash(i,j+1)+a*hash(i+1,j+1))*b;
}

// Three distinct drainage basins backed by a broken north-west divide.
// Height is continuous at the 89 m mesh join and falls to the actual shoreline.
function massif(x,z){
 const bend=29*Math.sin(x*.024)+11*Math.cos(x*.054+z*.013);
 const timber=34*bell((z-149-bend*.42)/34)+
  62*bell((z-235-bend)/53)+87*bell((z-347-bend)/61)+78*bell((z-501-bend)/107);
 const cape=45*bell((x+122+19*Math.sin(z*.049))/34)+
  63*bell((x+205+23*Math.sin(z*.028))/44)+37*bell((x+310-z*.13)/44);
 const folds=1-Math.abs(2*noise(x+z*.42,z,39)-1);
 const basin=1-.47*bell((x-19-24*Math.sin(z*.046))/32);
 const relief=timber*basin+cape*.7+22*noise(x,z,103)+14*folds;
 const rough=10*(noise(x,z,16)-.5)+5*(noise(x,z,7)-.5)+1.2*(hash(Math.round(x*13),Math.round(z*13))-.5);
 return Math.max(.5,relief*(.63+.42*noise(x,z,52))+rough);
}
const eastEdge=x=>{for(let i=1;i<FIELD_EDGE.length;i++){
 const [a,b]=FIELD_EDGE[i-1],[c,d]=FIELD_EDGE[i];
 if(x<=c)return b+(x-a)*(d-b)/(c-a);
}};

// One indexed surface in three connected lobes. The airport and the town
// are intentionally holes, not quads hidden underneath two other ground meshes.
export function buildHinterland(parent){
 const p=[],rgb=[],idx=[];
 const ravine=new THREE.Color('#244e48'),cedar=new THREE.Color('#426753'),sun=new THREE.Color('#748b54');
 const haze=new THREE.Color('#738f9e'),scree=new THREE.Color('#988b72'),tide=new THREE.Color('#565e56');
 const c=new THREE.Color();
 function vertex(x,y,z,col){
  p.push(x,y,z);rgb.push(col.r,col.g,col.b);return p.length/3-1;
 }
 function natural(x,z,edge=1){
  const gap=Math.hypot(Math.max(0,Math.abs(x)-62),Math.max(0,z-89));
  const grade=ease(Math.min(gap/25,edge));
  const h=massif(x,z)*grade*(x>=62?ease((z-37)/15):1);
  const sunward=noise(x,z,15),stream=noise(x-z*.17,z,42);
  c.copy(ravine).lerp(cedar,stream).lerp(sun,sunward*sunward*.86)
   .lerp(scree,.7*(1-ease(h/4))).lerp(haze,.75*ease((Math.hypot(x*.79,z)-80)/370));
  c.multiplyScalar(.84+.25*hash(Math.round(x*6),Math.round(z*6)));
  return vertex(x,h-.02,z,c);
 }
 function join(a,b){for(let i=1;i<a.length;i++)idx.push(a[i-1],b[i-1],a[i],a[i],b[i-1],b[i]);}
 function waterline(chain){
  const bed=chain.map(i=>vertex(p[3*i],-1,p[3*i+2],tide));
  join(bed,chain);
 }
 const west=WEST_COAST.map(([x])=>x),town=Array.from({length:30},(_,i)=>-58+4*i);
 const east=[62,65,68,71,75,79,83,87,91,95,99,103,107,111,115,119,123,127,131,135,139,143,147,151,155,159,163];
 const cols=west.concat(town,east);
 const left=[],right=[];
 let rear=[];
 for(let j=0;j<INLAND_ROWS.length;j++){
  const z=INLAND_ROWS[j],l=shoreWest(z),r=shoreEast(z);
  const row=cols.map(x=>{
   const X=l+(x+870)*(r-l)/1033;
   return natural(X,z,Math.min((X-l)/68,(r-X)/45,(912-z)/96));
  });
  if(j)join(rear,row);
  else{
   let lastW=row.slice(0,west.length),lastE=row.slice(-east.length);
   for(let k=1;k<=32;k++){
    const a=k/32;
    const W=WEST_COAST.map(([x,front])=>{
     const v=89+(front-89)*a;
     return natural(x,v,Math.min((v-front)/34,(x+870)/68));
    });
    join(W,lastW);lastW=W;left.push(W[0]);
   }
   for(let k=1;k<=13;k++){
    const E=east.map(x=>{
     const front=eastEdge(x),v=89+(front-89)*k/13;
     return natural(x,v,Math.min((v-front)/25,(163-x)/45));
    });
    join(E,lastE);lastE=E;right.unshift(E.at(-1));
   }
   waterline(lastW);
   left.reverse();
  }
  left.push(row[0]);right.push(row.at(-1));rear=row;
 }
 waterline(left.reverse());waterline(right);waterline(rear.reverse());
 // Widen the reclaimed shelf to meet the airfield access road and public offices.
 const shore=CIVIC_SHORE.map(([x,z])=>vertex(x,-.02,z,scree));
 const inner=[[71,12],[62,12.375]].map(([x,z])=>vertex(x,-.02,z,scree));
 const shelf=shore.concat(inner);
 for(let i=1;i<shelf.length-1;i++)idx.push(shelf.at(-1),shelf[i],shelf[i-1]);
 waterline(shore);
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
 geo.setIndex(idx);geo.computeVertexNormals();
 const uv=[];
 for(let i=0;i<p.length;i+=3)uv.push((p[i]+p[i+1]*.39)/55,(p[i+2]+p[i+1]*.43)/55);
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 const land=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,map:canopyPaint()}));
 land.name='Shiosaki · mainland watershed and west coast';
 parent.add(land);timberline(parent,p,idx);
 return land;
}
// Short broken strokes of canopy light. Wrapping the paint, not the shape,
// keeps the treetops legible well after individual crowns are subpixel.
function canopyPaint(){
 const n=192,rgba=new Uint8Array(n*n*4);
 rgba.fill(255);
 for(let i=0;i<3200;i++){
  const x=Math.floor(hash(i,92)*n),y=Math.floor(hash(i,86)*n);
  const r=2+Math.floor(hash(i,41)*4);
  for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++){
   if(u*u+v*v>r*r)continue;
   const shade=194+41*hash(i,711)+23*(v-u)/r+11*hash(x+u,y+v);
   const k=4*((y+v+n)%n*n+(x+u+n)%n);
   rgba.fill(Math.min(255,shade),k,k+3);
  }
 }
 const map=new THREE.DataTexture(rgba,n,n);
 map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.needsUpdate=true;
 return map;
}

// Sparse emergent trees in belts, sampled barycentrically on the actual faces.
// Forests stay on the unwalkable folds, entirely outside the town and runway.
function timberline(parent,p,idx){
 const pos=[],colour=[],faces=[];
 const c=new THREE.Color(),shade=new THREE.Color('#244942'),sun=new THREE.Color('#69804d');
 function v(x,y,z,f){pos.push(x,y,z);colour.push(c.r*f,c.g*f,c.b*f);return pos.length/3-1;}
 for(let i=0;i<idx.length;i+=3){
  const a=3*idx[i],b=3*idx[i+1],d=3*idx[i+2];
  const sample=k=>.29*p[a+k]+.32*p[b+k]+.39*p[d+k];
  const x=sample(0),y=sample(1),z=sample(2);
  if(y<4||x< -220||z>183||Math.abs(x)<63&&z<91||x>60&&z<60)continue;
  if(hash(i,418)>.17*ease((noise(x,z,17)-.28)/.4))continue;
  const h=2+2.25*hash(i,61),j=hash(i,9)*6.28;
  // Three uneven peaks per stand, with each crown sinking below its own face.
  for(const k of [a,b,d]){
   const X=.68*x+.32*p[k],Y=.68*y+.32*p[k+1],Z=.68*z+.32*p[k+2];
   const scale=h*(.53+.66*hash(k,i)),r=scale*(.44+.22*hash(i,k));
   c.copy(shade).lerp(sun,hash(k,5)*.8).lerp(new THREE.Color('#547257'),.28);
   const top=v(X+.12*scale,Y+scale,Z,1.43);
   for(let m=0;m<5;m++){
    const t=j+m*1.257;
    v(X+r*Math.sin(t),Y-r*(.83+.65*hash(m,k)),Z+r*Math.cos(t),.67+.29*hash(m,i));
   }
   for(let m=0;m<5;m++)faces.push(top,top+1+m,top+1+(m+1)%5);
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(colour,3));
 geo.setIndex(faces);geo.computeVertexNormals();
 const trees=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));
 trees.name='Shiosaki · foothill cedar stands';parent.add(trees);
}
