import {buildHinterland} from './mainland-hinterland.js';
import {portalCell,tunnelGrade} from './shiosaki-tunnels.js';
import * as THREE from '../../vendor/three.module.js';
import {SHIOSAKI_STREETS,ridgeX,ridgeZ,shoreZ} from './mainland-plan.js';
import {buildShiosakiBreakwater} from './mainland-breakwater.js';
import {buildShiosakiStreetSurface} from './mainland-streets.js';
import {applyWorldUV} from '../render/world-uv.js';

import {buildHeadland} from './mainland-headland.js';

import {gradeGround,buildLandform} from './mainland-landform.js';

const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const noise=(x,z)=>Math.sin(x*.327+z*.208)*Math.sin(z*.547-x*.109);
const yAt=(x,z)=>{
 const side=Math.abs(x)-ridgeX(z),back=z-ridgeZ(x);
 // The walkable edge sits in the solid-looking rock face, not on a line in grass.
 // The airport approach passes through a cut in the eastern side of the
 // old headland. A graded shoulder leaves the rest of the ridge intact.
 const quarryRoad=x>=41?1-ease((z-37)/7):0;
 const flank=ease((side+1.9)/6.7)*(4.2+1.2*noise(x,z))*(1-quarryRoad);
 const crest=ease((back+2.4)/6.8)*(8.3+2.1*noise(x,z)+3*Math.sin(x*.083)**2);
 const inland=ease((z-60)/17)*(13+5*Math.sin(x*.064+.8)**2);
 // Erode the shoulders down to the tide rather than end the plateau in
 // a vertical cut. Keep the surveyed inner slopes and airfield cut intact.
 const apron=ease((side-.9)/2.8);
 const salt=1-apron*(1-ease((z-shoreZ(x))/9));
 const divide=ease((z-60)/10)*(1.3*Math.sin(x*.15+z*.13)+.84*noise(x*.58,z*.55));
 // Sculpt two limestone spurs, with an eroded saddle between them.
 // The leading folds break up the skyline without touching the rail datum.
 const ravine=7*Math.exp(-((x-9-.42*(z-65))**2)/88);
 const spurs=ease((z-60)/13)*(7.8*Math.exp(-((x+22)**2)/247)+
  5.3*Math.exp(-((x-34)**2)/146)-ravine);
 const buttress=ease((side-.9)/4.3)*(1-quarryRoad)*salt*
  (2.65+1.83*Math.sin(z*.28+x*.29)+.85*Math.cos(x*1.52+z*.67));
 const relief=Math.max(flank*salt+buttress,crest,inland)+divide+spurs;
 return relief*(1-ease((Math.abs(x)-56)/6))*(1-ease((z-79)/10));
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
  // Dry ground near the quay gives way to moist pockets under the bluffs.
  const wash=.5+.5*noise(x*.56,z*.58);
  color.lerp(sand,.23*wash).lerp(grass,.41*(1-wash)*ease((z-front)/12));
  if(y>.05){
   const steep=Math.max(Math.abs(yAt(x-.5,z)-yAt(x+.5,z)),Math.abs(yAt(x,z-.5)-yAt(x,z+.5)));
   color.lerp(grass,ease(y/1.3)).lerp(face,ease((steep-.55)/1.25)*(.55+.35*wash)*(1-.7*ease((y-4)/8)));
  }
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
  if(y<.05)gradeGround(color,x,z,SHIOSAKI_STREETS,worn,shade);
  // The graded road bed sits 20 mm below finished grade.
  // Soften the joint into the playable terrace without changing its surface.
  const rockVariation=ease((y-.18)/1.8)*.21*(noise(x*1.3,z*1.3)+.58*Math.sin(z*1.7+x*.73));
  const [bed,stationZ]=tunnelGrade(x,y+rockVariation-.02,z,j);
  if(bed>y+.8)color.lerp(grass,.48+.21*n).lerp(face,j===43?.5:.08);
  P.push(x,bed,stationZ);C.push(color.r,color.g,color.b);
  if(i<cols&&j<rows&&!portalCell(i,j)){const k=j*(cols+1)+i,a=k+cols+1;I.push(k,a,k+1,k+1,a,a+1);}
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
 buildHeadland(g,P,cols,rows,land.material);
 buildLandform(g,land.material,opts.colliders);
 // The road mesh lays wear, paving joints and flush inlets into the
 // same owner cells. Pedestrian surfaces and routing stay as surveyed.
 g.add(buildShiosakiStreetSurface(SHIOSAKI_STREETS.filter(r=>r.pave)));
 buildHinterland(g);
 g.breakwater=breakwater;
 return g;
}
