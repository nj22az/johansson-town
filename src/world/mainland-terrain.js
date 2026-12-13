import * as THREE from '../../vendor/three.module.js';
import {SHIOSAKI_STREETS,ridgeX,ridgeZ,shoreZ} from './mainland-plan.js';
import {buildShiosakiBreakwater} from './mainland-breakwater.js';
import {applyWorldUV} from '../render/world-uv.js';

const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const noise=(x,z)=>Math.sin(x*.327+z*.208)*Math.sin(z*.547-x*.109);
const yAt=(x,z)=>{
 const side=Math.abs(x)-ridgeX(z),back=z-ridgeZ(x);
 // The walkable edge sits in the solid-looking rock face, not on a line in grass.
 // The airport approach passes through a cut in the eastern side of the
 // old headland. A graded shoulder leaves the rest of the ridge intact.
 const quarryRoad=x>=41?1-ease((Math.abs(z-16.5)-3.4)/6):0;
 const flank=ease((side+1.9)/6.7)*(4.2+1.2*noise(x,z))*(1-quarryRoad);
 const crest=ease((back+2.4)/6.8)*(8.3+2.1*noise(x,z)+3*Math.sin(x*.083)**2);
 const inland=ease((z-60)/17)*(13+5*Math.sin(x*.064+.8)**2);
 return Math.max(flank,crest,inland);
};

// A neutral pigment swatch under the painted vertex colours: short marks and
// mineral flecks at street scale, not a second render pass or a photographic wash.
function terracePigment(){
 const n=96,rgba=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n*2*Math.PI,v=y/n*2*Math.PI;
  const seed=Math.imul(x+971*y+43,0x9e3779b1);
  const fleck=((seed^(seed>>>11))>>>0)/4294967296;
  const v0=243+4*Math.sin(u*3+Math.sin(v*4))+3*Math.cos(v*5-u*2)-16*(fleck>.957);
  const i=(y*n+x)*4;
  rgba[i]=v0;rgba[i+1]=v0-1;rgba[i+2]=v0-4;rgba[i+3]=255;
 }
 const t=new THREE.DataTexture(rgba,n,n);t.name='Shiosaki ground · lime and short drybrush';
 t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 return t;
}

export function buildShiosakiTerrain(parent,opts={}){
 const g=new THREE.Group();g.name='Shiosaki · limestone headland';parent.add(g);
 let P=[],C=[],I=[];
 const cols=100,rows=72;
 const flat=new THREE.Color('#89916d'),sand=new THREE.Color('#b6a78b'),grass=new THREE.Color('#506959'),face=new THREE.Color('#969182'),shade=new THREE.Color('#5e6d5f'),
  worn=new THREE.Color('#a8a496');
 const color=new THREE.Color();
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const x=-62+124*i/cols;
  const front=shoreZ(x),z=front+(89-front)*j/rows;
  const y=yAt(x,z),n=noise(x,z);
  color.copy(flat).lerp(sand,.65*(1-ease((z-front)/9)));
  if(y>.05)color.lerp(y>3.1?grass:face,ease(y/2.1));
  const verge=(1-ease((Math.abs(x)-3.0)/5.5))*ease((z+11)/8)*(1-ease((z-26)/7));
  color.lerp(worn,verge*.64);
  color.lerp(shade,Math.max(0,n)*.19);
  // Exposed strata contour the headland. Vegetation remains on the higher,
  // sheltered bands and the sandstone streaks carry across the same contour.
  if(y>.2&&y<6.4){
   const bedding=y+.11*Math.sin(z*.11+x*.095);
   const seam=Math.sin(bedding*7.1);
   color.lerp(face,.30*ease((seam-.48)/.52)*ease(y/1.1));
   color.lerp(shade,.21*ease((-seam-.55)/.45));
   color.lerp(worn,.16*ease((Math.sin(x*.31+Math.sin(z*.8))-.35)/.65));
  }
  // The graded road bed sits 20 mm below finished grade.
  // Soften the joint into the playable terrace without changing its surface.
  const rockVariation=ease((y-.18)/1.8)*.21*(noise(x*1.3,z*1.3)+.58*Math.sin(z*1.7+x*.73));
  P.push(x,y+rockVariation-.02,z);C.push(color.r,color.g,color.b);
  if(i<cols&&j<rows){const k=j*(cols+1)+i,a=k+cols+1;I.push(k,a,k+1,k+1,a,a+1);}
 }
 // The tide reveals a continuous limestone face rather than a floating edge.
 {const n=P.length/3,low=new THREE.Color('#717966');
  for(let i=0;i<=cols;i++){
   const k=i*3;P.push(P[k],-.78,P[k+2]-.075);C.push(low.r,low.g,low.b);
   if(i<cols)I.push(i,i+1,n+i,i+1,n+i+1,n+i);
  }}
 const geo=new THREE.BufferGeometry();geo.setIndex(I);geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.computeVertexNormals();
 const land=new THREE.Mesh(geo,applyWorldUV(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,map:terracePigment()}),2.85));
 land.name='Raised coral terrace behind seawall';land.receiveShadow=true;g.add(land);
 const breakwater=buildShiosakiBreakwater(g,opts);
 const matrix=new THREE.Object3D();
 const leaves=new THREE.MeshStandardMaterial({color:'#577656',roughness:1});
 // The upper belt follows the continuous headland. Model a flattened,
 // asymmetric shelf rather than one spherical placeholder per trunk.
 const crown=new THREE.IcosahedronGeometry(1,1),vert=crown.attributes.position;
 for(let i=0;i<vert.count;i++){
  const x=vert.getX(i),y=vert.getY(i),z=vert.getZ(i);
  vert.setXYZ(i,x*(1+.12*Math.sin(z*8+y*5))+.17*y,Math.max(-.52,y)+.12*Math.sin(x*11+z*6),z*(1+.13*Math.cos(x*7)));
 }
 crown.computeVertexNormals();
 const trees=new THREE.InstancedMesh(crown,leaves,165);
 trees.name='Continuous wind-shaped fukugi canopy above the ridge';g.add(trees);
 const stems=new THREE.InstancedMesh(new THREE.CylinderGeometry(.055,.105,1.4,6),new THREE.MeshStandardMaterial({color:'#695f46',roughness:1}),165);
 stems.name='Fukugi trunks rooted into the ridge soil';stems.receiveShadow=true;g.add(stems);

 for(let i=0;i<165;i++){
  const rank=Math.floor(i/55),x=-56+(i%55)*2.12+Math.sin(i*2.4)*.7,
   z=64+rank*6+Math.sin(i*.91)*2.4,y=yAt(x,z);
  matrix.position.set(x,y+.99,z);matrix.rotation.set(.25*Math.sin(i*.35),i*2.399,.12);
  matrix.scale.set(1.65+Math.sin(i*.88)*.5,1.05+Math.sin(i*.32)*.28,1.70+Math.sin(i*.22)*.42);
  matrix.updateMatrix();trees.setMatrixAt(i,matrix.matrix);trees.setColorAt(i,new THREE.Color().setRGB(.79+.20*Math.sin(i),.87+.09*Math.sin(i),.80+.19*Math.sin(i)));
  matrix.position.set(x-.035,y+.47,z);
  matrix.rotation.set(.08*Math.sin(i*.71),i*.62,-.09);
  matrix.scale.set(1+.22*Math.sin(i*.23),1+.12*Math.sin(i*.46),1);
  matrix.updateMatrix();stems.setMatrixAt(i,matrix.matrix);

 }
 trees.computeBoundingSphere();trees.receiveShadow=true;stems.computeBoundingSphere();
 // Partition the road union by shared kerb lines. Each cell has one owner,
 // so intersections have no extra top face (including in the ink pass).
 const runs=SHIOSAKI_STREETS.filter(r=>r.pave);
 const cuts=i=>[...new Set(runs.flatMap(r=>r.bounds.slice(i,i+2)))].sort((a,b)=>a-b);
 const xs=cuts(0),zs=cuts(2),positions=[],colours=[];
 const basalt=new THREE.Color('#767d79'),coral=new THREE.Color('#c7bba3');
 const edges=new Map();
 function edge(a,b){
  // Paired edges are internal to the union and need no fascia.
  if(!edges.delete(b+'|'+a))edges.set(a+'|'+b,[a,b]);
 }
 for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
  const l=xs[i-1],r=xs[i],s=zs[j-1],n=zs[j];
  const owner=runs.find(({bounds:b})=>b[0]<=l&&b[1]>=r&&b[2]<=s&&b[3]>=n);
  if(!owner)continue;
  const pigment=owner.surface==='asphalt'?basalt:coral;
  edge([l,s],[l,n]);edge([l,n],[r,n]);edge([r,n],[r,s]);edge([r,s],[l,s]);
  for(const [x,z] of [[l,s],[l,n],[r,n],[r,n],[r,s],[l,s]]){
   positions.push(x,.006,z);colours.push(pigment.r,pigment.g,pigment.b);
  }
 }
 // Close only exposed sides, down through the 20 mm recessed ground.
 for(const [[a,b],[c,d]] of edges.values()){
  positions.push(c,.006,d,a,.006,b,a,-.024,b,a,-.024,b,c,-.024,d,c,.006,d);
  for(let i=0;i<6;i++)colours.push(basalt.r,basalt.g,basalt.b);
 }
 const paving=new THREE.BufferGeometry();
 paving.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 paving.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));paving.computeVertexNormals();
 const roads=new THREE.Mesh(paving,applyWorldUV(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,map:land.material.map}),1.9));
 roads.name='Shiosaki · coastal street grid';roads.receiveShadow=true;g.add(roads);
 g.breakwater=breakwater;
 return g;
}
