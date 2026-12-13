import * as THREE from '../../vendor/three.module.js';
import {signRaster,signLine} from '../render/sign-layout.js';
import {pavementTexture} from './mainland-streets.js';
import {applyWorldUV} from '../render/world-uv.js';
import {fetchMorningFish,prepareMorningFish,disposeMorningFish} from './morning-fish-asset.js';
import {fetchNetLoft,prepareNetLoft} from './net-loft-asset.js';
import {mergeGeometries} from '../../vendor/BufferGeometryUtils.js';

// Measured site plan in mainland-local metres. x east, z inland, y=0 at the street.
// The public lane is never narrower than 5 m. No marked or simulated public access to the private houses.
export const MAINLAND_TOWN = Object.freeze({
 lane:{x:0,zFrom:5,zTo:27,width:5},
 market:{x:-12.13,z:11.2,w:8.8,d:6.4,board:[-5.3,1.42,10.05],approach:[-3.85,0,10.05]},
 loft:{x:12.15,z:13,w:8.6,d:5.8,board:[5.6,1.36,12.6],approach:[3.95,0,12.6]},
 houses:[{x:-15,z:21,w:8.5,d:7,wall:'lime',roof:'tile'},{x:16,z:22,w:8.6,d:6.5,wall:'mint',roof:'oldTile'}],
});

const PALETTE = {
 lime:[0xdccfb6,'lime'], mint:[0xbac7aa,'lime'], cream:[0xd1bb9d,'lime'], indigo:[0x365357,'wood'],
 saltwood:[0x937759,'wood'], lightwood:[0xc3a77a,'wood'], darkwood:[0x51483c,'wood'],
 tile:[0x975748,'tile'], oldTile:[0x79594f,'tile'], stone:[0x9f9784,'stone'], paving:[0xb4ad9a,'stone'],
 asphalt:[0x969184,'stone'], trim:[0x384950], teal:[0x3e746f,'wood'], rust:[0x8a5042],
 window:[0x779897], shadow:[0x495854], iron:[0x414f4b], steel:[0x929f9d], crate:[0x507477],
 creamPaint:[0xeee1bc], white:[0xe5e8d9], orange:[0xd18d59], sun:[0xfacb7e],
 line:[0xb39b64], fish:[0x688894], fishPale:[0xaeb9ae], eye:[0x303d42], ice:[0xc1dbce],
 leaf:[0x668d62], lightLeaf:[0x9ca96c], hibiscus:[0xc36859], paper:[0xe6d5aa],
};

const CLOCK = (m) => ((m % 1440) + 1440) % 1440;
const MARKET={opens:350,retail:520,cleanup:820,closes:870};
const smooth=(n)=>{const u=Math.max(0,Math.min(1,n));return u*u*(3-2*u);};
export function fishCounterPose(minutes){
 const t=CLOCK(minutes), status=mainlandMarketStatus(minutes);
 const shutter=!Number.isFinite(t)?1:1-smooth((t-MARKET.opens)/2)*smooth((MARKET.closes-t)/2);
 return {status,shutter,fish:status==='landing'||status==='open',cover:status==='cleanup'||status==='closed'};
}
export function mainlandMarketStatus(minutes){
 const t=CLOCK(minutes);
 if(!Number.isFinite(t))return 'schedule';
 if(t<MARKET.opens || t>=MARKET.closes)return 'closed';
 if(t<MARKET.retail)return 'landing';
 if(t<MARKET.cleanup)return 'open';
 return 'cleanup';
}
export const mainlandFishCounterText=(minutes)=>{
 switch(mainlandMarketStatus(minutes)){
 case 'landing':return 'The boats are landing the morning catch. The fish goes straight into chipped ice while the tally is written. The retail counter opens at 08:40.';
 case 'open':return 'The morning catch is over chipped ice. The scale faces the customers, and the sloped counter drains to the wash channel. Retail hours: 08:40–13:40.';
 case 'cleanup':return 'The counter has closed for sales. Baskets are stacked, the scale is covered and the buckets are out for washing.';
 case 'closed':return 'The counter is closed. The next landing begins at 05:50; the retail counter opens at 08:40.';
 default:return 'Landing 05:50. Retail counter 08:40–13:40. Washdown until 14:30.';
 }
};
const TAU=Math.PI*2;
const grain=n=>{n=Math.imul(n^0x9e3779b9,0x85ebca6b);n^=n>>>13;n=Math.imul(n,0xc2b2ae35);return ((n^n>>>16)>>>0)/4294967296;};

function painted(kind){
 const s=128, rgba=new Uint8Array(s*s*4);
 for(let y=0;y<s;y++)for(let x=0;x<s;x++){
  const i=(y*s+x)*4,t=TAU*x/s,v=TAU*y/s;
  const wash=(Math.sin(t*2+.6*Math.sin(v))+Math.cos(v*3-t*2))*.5;
  const plasterWash=3*Math.sin(v*2)+7*Math.sin(t+v*2+.6*Math.sin(t*2-v));
  const b=kind==='wood'?9*Math.sin(v*12+.7*Math.sin(t))+4*Math.sin(v*27+.6*Math.cos(t*2)):
   kind==='tile'?5*Math.cos(t*6-v*2)+7*Math.cos(v*2)+13*(wash>.57):
   kind==='stone'?wash*9-25*(grain(x+1009*y)>.970):wash*6+plasterWash;
  const ink=Math.round(229+b+10*(grain(x+1009*y)-.5));
  rgba[i]=ink;rgba[i+1]=Math.max(0,ink-1);rgba[i+2]=Math.max(0,ink-4);rgba[i+3]=255;
 }
 const tex=new THREE.DataTexture(rgba,s,s);tex.colorSpace=THREE.SRGBColorSpace;
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;
 tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.needsUpdate=true;
 return tex;
}

function calligraphy(makeCanvas,jp,en,w,h,field='#ede0bf',ink='#294445'){
 const cnv=makeCanvas?.();if(!cnv)return null;
 const {width:W,height:H}=signRaster(w,h);cnv.width=W;cnv.height=H;
 const c=cnv.getContext?.('2d');if(!c)return null;
 c.fillStyle=field;c.fillRect(0,0,W,H);
 c.globalAlpha=.12;for(let i=0;i<200;i++){
  c.fillStyle=i%2?'#ffffff':'#5f4835';c.fillRect(grain(i)*W,grain(i+901)*H,24+grain(i+501)*140,1+grain(i+68)*3);
 }
 c.globalAlpha=1;c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(10,10,W-20,H-20);
 c.textAlign='center';c.textBaseline='middle';
 signLine(c,jp,W/2,H*.36,W-36,61,'"Noto Sans CJK JP","Hiragino Kaku Gothic ProN",sans-serif',ink);
 signLine(c,en,W/2,H*.72,W-36,28,'system-ui, sans-serif',ink);
 const tex=new THREE.CanvasTexture(cnv);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}

const browser=()=>typeof Window!=='undefined'&&globalThis.window instanceof Window;
export function buildMainlandFishingTown({parent,colliders=[],register=()=>{},makeCanvas=()=>globalThis.document?.createElement('canvas'),
 shadows=false,loadModel=browser()?fetchMorningFish:null,loadLoft=browser()?fetchNetLoft:null}={}){
 const group=new THREE.Group();group.name='Mainland fishing town · fish counter and the net lane';parent?.add(group);
 const material=new Map(),textures=new Map(),bins=new Map(),retained=[],fresh=[];
 let shutter,scaleCover,counterCover,finishedPose;
 const get=(key)=>{
  if(material.has(key))return material.get(key);
  const [color,family]=PALETTE[key];if(family&&!textures.has(family))textures.set(family,family==='asphalt'?pavementTexture(family):painted(family));
  const mat=new THREE.MeshStandardMaterial({color,map:family?textures.get(family):null,roughness:.93});
  if(family)applyWorldUV(mat,{lime:2.6,wood:1.55,tile:1.45,stone:1.85,asphalt:.98}[family]);
  material.set(key,mat);return mat;
 };
 const transform=(g,x,y,z,rx=0,ry=0,rz=0)=>{
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(1,1,1)));return g;
 };
 const add=(zone,key,g,x,y,z,rx=0,ry=0,rz=0)=>{
  const id=zone+'|'+key;if(!bins.has(id))bins.set(id,[]);
  bins.get(id).push(transform(g,x,y,z,rx,ry,rz));
 };
 const box=(zone,key,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(zone,key,new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
 const cyl=(zone,key,x,y,z,r,h,rx=0,ry=0,rz=0,r2=r,s=8)=>add(zone,key,new THREE.CylinderGeometry(r,r2,h,s),x,y,z,rx,ry,rz);
 const rod=(zone,key,a,b,r=.028)=>{
  const p=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(p);
  const g=new THREE.CylinderGeometry(r,r,d.length(),5);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize()));
  add(zone,key,g,...p.addScaledVector(d,.5).toArray());
 };
 const solid=(id,x,z,w,d,height,minY=-.04,yaw=0)=>colliders.push({id,x,z,w,d,height,minY,yaw});
 const physical=(id,zone,key,x,y,z,w,h,d)=>{box(zone,key,x,y,z,w,h,d);solid(id,x,z,w,d,h,y-h/2);};
 const sign=(zone,key,where,yaw,jp,en,w,h,descriptor=null)=>{
  const [x,y,z]=where;
  const tx=calligraphy(makeCanvas,jp,en,w,h);if(tx)textures.set('sign-'+en,tx);
  // One boxed physical sign with a separate painted face; the picked object is the face, not a floating hotspot.
  box(zone,key,x,y,z,w+.085,h+.085,.05,0,yaw);
  const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({
   color:tx?0xffffff:0xe9d8b0,map:tx,roughness:1,side:THREE.FrontSide,
  }));p.name=en;p.position.set(x+Math.sin(yaw)*.043,y,z+Math.cos(yaw)*.043);p.rotation.y=yaw;
  group.add(p);retained.push(p);
  if(descriptor){p.userData.reach=2.15;p.userData.explicitReach=true;register(p,descriptor.title,descriptor);}
  return p;
 };
 const street='Harbour Lane', west='Fish counter', east='Net mending yard', homes='Net lane houses';
 const loftSigns='Net loft · retained signage', loftFallback=[];
 const display='Morning catch',fittings='Fish counter · retained fittings',fallback=[];
 const prop=(g,key,name,p)=>{
  const base=get(key),mat=base.clone();if(base.map)applyWorldUV(mat,base.userData.worldTextureScale);
  const o=new THREE.Mesh(g,mat);o.position.set(...p);o.name=name;o.receiveShadow=true;
  group.add(o);return o;
 };
 // A thin render-only surfacing, with its own pedestrian edge drains; no road-step collider.
 box(street,'asphalt',0,-.013,15.5,5.18,.031,21);
 for(const x of [-2.7,2.7]){
  box(street,'paving',x,-.011,15.5,.22,.025,21);
  for(const z of [6.8,11.3,15.8,20.3,24.8]){
   box(street,'iron',x,.006,z,.21,.012,.37);
   for(let i=0;i<3;i++)box(street,'steel',x,.015,z-.12+i*.12,.16,.01,.024);
  }
 }
 for(const [x,z,w,d] of [[-5.72,10.5,5.95,4.7],[5.72,13,5.9,5],[-7.35,20.5,9.25,2.2],[7.34,22,9.33,2.4]]){
  box(street,'paving',x,-.012,z,w,.03,d);
  for(let dz=-d/2+.24;dz<d/2;dz+=.58)box(street,'stone',x,.007,z+dz,w,.006,.014);
 }
 // Measured ridge-and-tile roof. Cylinder courses are read against the painted tile beds.
 function roof(zone,x,z,w,d,wallY,drop,kind){
  const half=d/2+.36, sl=Math.hypot(half,drop), ang=Math.atan2(drop,half);
  for(const side of [-1,1]){
   const rz=side*ang, yy=wallY+drop*.5;
   box(zone,kind,x,yy,z+side*half*.5,w+.8,.14,sl,rz);
   box(zone,'darkwood',x,wallY-.03,z+side*(half+.01),w+.83,.135,.11);
   for(let xTile=x-w/2-.23;xTile<=x+w/2+.27;xTile+=.35)
    cyl(zone,kind,xTile,yy+.065,z+side*half*.5,.087,sl-.11,Math.PI/2+side*ang,0,0,.087,6);
  }
  cyl(zone,kind,x,wallY+drop+.085,z,.18,w+.88,0,0,Math.PI/2);
 }
 function shell(zone,s,{wall='lime',roofColor='tile',serviceRecess=false}={}){
  const {x,z,w,d}=s;
  box(zone,'stone',x,.042,z,w+.12,.1,d+.12);
  if(!serviceRecess)box(zone,wall,x,1.37,z,w,2.7,d);
  else{
   const right=x+w/2, openingZ=z, openingW=2.98, lip=1.04, lintel=2.15, inset=.62;
   box(zone,wall,x-inset/2,1.37,z,w-inset,2.7,d);
   box(zone,'saltwood',right-inset+.009,(lip+lintel)/2,z,.028,lintel-lip,openingW);
   box(zone,wall,right-inset/2,lip/2,z,inset,lip,openingW);
   box(zone,'darkwood',right-inset/2+.011,lintel+.05,z,inset,.14,openingW+.17);
   box(zone,wall,right-inset/2,(lintel+.12+2.72)/2,z,inset,2.72-lintel-.12,openingW);
   for(const side of [-1,1]){
    const pier=(d-openingW)/2;
    box(zone,wall,right-inset/2,1.37,openingZ+side*(openingW+pier)/2,inset,2.7,pier);
    box(zone,'darkwood',right-inset/2+.011,(lip+lintel)/2,z+side*openingW/2,inset,lintel-lip,.092);
   }
   box(zone,'steel',right-inset/2+.065,lip,z,inset+.16,.047,openingW+.12);
  }
  const gable=new THREE.Shape();
  gable.moveTo(-d/2,0);gable.lineTo(d/2,0);gable.lineTo(0,.84);gable.closePath();
  add(zone,wall,new THREE.ExtrudeGeometry(gable,{depth:w-.10,bevelEnabled:false}),x+w/2-.05,2.705,z,0,-Math.PI/2);
  roof(zone,x,z,w,d,2.76,.86,roofColor);
  solid(zone+' walls',x,z,w,d,2.82,-.03);
  const south=z-d/2-.027;
  box(zone,'darkwood',x,1.09,south,.94,2.07,.05);
  box(zone,'teal',x,1.09,south-.032,.82,1.98,.038);
  box(zone,'iron',x+.27,1.11,south-.064,.086,.055,.03);
  for(const wx of [x-w*.25,x+w*.25]){
   box(zone,'darkwood',wx,1.51,south,1.46,1.02,.08);
   box(zone,'window',wx,1.51,south-.058,1.32,.88,.04);
   box(zone,'trim',wx,1.51,south-.087,.032,.88,.02);
   box(zone,'trim',wx,1.52,south-.088,1.32,.038,.023);
   for(const sx of [-.87,.87]){
    box(zone,'saltwood',wx+sx,1.53,south-.06,.24,.83,.05);
    for(let i=0;i<4;i++)box(zone,'lightwood',wx+sx,1.26+i*.17,south-.1,.20,.035,.02);
   }
   box(zone,'paving',wx,1.02,south-.105,1.55,.085,.19);
  }
  for(const side of [-1,1]){
   if(serviceRecess&&side===1)continue;
   const xx=x+side*(w/2+.031);
   box(zone,'trim',xx,1.62,z+.55,.062,.76,1.2);
   box(zone,'window',xx+side*.037,1.62,z+.55,.026,.64,1.05);
   box(zone,'darkwood',xx+side*.049,1.62,z+.55,.016,.65,.035);
  }
  for(const xx of [x-w/2+.16,x+w/2-.18])cyl(zone,'iron',xx,1.38,south-.093,.027,2.65);
 }
 // Fish counter: building stays closed to guests; the service bay opens onto the lane.
 shell(west,MAINLAND_TOWN.market,{serviceRecess:true});
 {
  const x=-6.66,z=11.15;
  box(west,'paving',x,.018,z,3.8,.046,4.75);
  for(const zz of [z-2.02,z+2.02]){
   physical('Fish-counter awning post',west,'teal',-5.28,1.24,zz,.135,2.5,.135);
  }
  box(west,'indigo',x,2.42,z,3.05,.14,4.54,0,0,-.13);
  box(west,'teal',-5.11,2.23,z,.13,.23,4.56);
  physical('Fish counter cabinet',west,'saltwood',-5.96,.52,z,.89,1.0,2.68);
  box(west,'steel',-5.94,1.04,z,.99,.10,2.82);
  box(display,'ice',-5.88,1.124,z+.17,.52,.039,1.62);
  for(let i=0;i<7;i++){
   const iz=z-.48+i*.217,xx=-5.91+(grain(i+345)-.5)*.11;
   const body=new THREE.SphereGeometry(1,7,5).scale(.075,.035,.15);
   add(display,i%3?'fish':'fishPale',body,xx,1.176,iz,0,.4);
   add(display,'fish',new THREE.ConeGeometry(.055,.105,4).scale(.75,1,.48),xx-.045,1.168,iz-.14,Math.PI/2,0,.25);
   add(display,'eye',new THREE.SphereGeometry(.010,5,4),xx+.035,1.199,iz+.08);
  }
  box(fittings,'teal',-5.91,1.16,z-.95,.27,.185,.29);
  cyl(fittings,'steel',-5.91,1.266,z-.95,.18,.033);
  // Fixed runners and head box belong to the service hatch in the wall, not
  // the public path. No new collision: the same private bay stays inaccessible.
  const hatch=MAINLAND_TOWN.market.x+MAINLAND_TOWN.market.w/2+.065, hz=MAINLAND_TOWN.market.z;
  for(const end of [-1,1])box(west,'darkwood',hatch,1.595,hz+end*1.49,.082,1.17,.071);
  box(west,'indigo',hatch-.06,2.184,hz,.22,.187,3.10);
  // One moving mesh. Rescaling the deployed curtain about its head leaves
  // the guides still and avoids asking the GPU for individual slat draws.
  const strap=new THREE.BoxGeometry(.06,1.113,2.922).translate(0,-.5565,0);
  const slats=[strap];
  for(let i=1;i<=13;i++)slats.push(new THREE.BoxGeometry(.012,.012,2.922).translate(.037,-i*.082,0));
  slats.push(new THREE.BoxGeometry(.036,.024,.20).translate(.047,-1.03,0));
  const curtainGeo=mergeGeometries(slats,false);slats.forEach(g=>g.dispose());
  shutter=prop(curtainGeo,'indigo','Morning Fish · sliding service shutter',[hatch+.025,2.151,hz]);
  // Roll a washable cover over the display after sales; canvas over the
  // weighing pan keeps the salt air and wash spray out until the next landing.
  counterCover=prop(new THREE.BoxGeometry(.60,.062,1.67),'cream','Morning Fish · rolled-out counter cover',[-5.88,1.136,z+.17]);
  scaleCover=prop(new THREE.CylinderGeometry(.13,.21,.23,12),'saltwood','Morning Fish · canvas scale cover',[-5.91,1.242,z-.95]);
  for(let i=0;i<2;i++)box(fittings,'crate',-7.45,.195+i*.34,z-1.6,.42,.31,.79);
  solid('Stacked fish crates',-7.45,z-1.6,.56,.79,.69);
  cyl(fittings,'steel',-6.04,.22,z+1.79,.21,.42,0,0,0,.16);
  solid('Wash bucket',-6.04,z+1.79,.42,.42,.44);
  sign(fittings,'indigo',[-5.007,2.42,z+.57],Math.PI/2,'朝の魚','MORNING FISH',2.45,.49);
  physical('Fish hours signpost',fittings,'teal',-5.363,.72,10.05,.10,1.44,.095);
  sign(fittings,'teal',MAINLAND_TOWN.market.board,Math.PI/2,'魚の時間','DAILY LANDINGS',.93,.36,{
   id:'mainland-fish-counter',title:'Read the fish counter’s hours',text:mainlandFishCounterText(NaN),textAt:mainlandFishCounterText,
  });
 }
 // Net loft: woven net and floats have a reason to be here. The sheltered work area is clear between its two ends.
 shell(east,MAINLAND_TOWN.loft,{wall:'cream',roofColor:'oldTile'});
 {
  const x=6.9,z=13.7;
  box(east,'paving',x,.017,z,2.95,.04,4.84);
  for(const zz of [z-1.82,z+1.82]){
   physical('Net drying rack stanchion',east,'darkwood',x,1.18,zz,.14,2.36,.14);
  }
  rod(east,'darkwood',[x,2.25,z-1.86],[x,2.25,z+1.86],.052);
  rod(east,'line',[x,.34,z-1.72],[x,.34,z+1.72],.02);
  const top=(u)=>2.19-.24*Math.sin(u*Math.PI);
  const point=(u,v)=>[x+.10*Math.sin(u*Math.PI)*Math.sin(v*Math.PI),.34+(top(u)-.34)*v,z-1.68+3.36*u];
  // Opposing diagonals read as knots/diamond-work up close; all strands are combined into one geometry/material.
  for(let u=-8;u<=16;u++){
   for(const dir of [-1,1]){
    let prev=null;
    for(let k=0;k<=8;k++){
     const v=k/8,t=(u+dir*k)/16;if(t<0||t>1){prev=null;continue;}
     const p=point(t,v);if(prev)rod(east,'line',prev,p,.009);prev=p;
    }
   }
  }
  for(let i=0;i<=7;i++){const [a,b,c]=point(i/7,1);add(east,i%2?'orange':'white',new THREE.SphereGeometry(.063,6,4),a,b,c);}
  solid('Net drying rack',x,z,.24,3.68,2.33);
  physical('Net yard repair table',east,'saltwood',6.9,.45,10.75,1.22,.9,.53);
  box(east,'teal',6.9,.919,10.75,1.37,.07,.63);
  for(let i=0;i<3;i++)cyl(east,'line',6.64+i*.23,.99,10.77,.075,.09,0,0,0,.075,8);
  for(const dz of [-.73,.73])box(east,'darkwood',6.9,2.39,z+dz,.09,.43,.105);
  // The plaque sits forward of the canopy gutter, bolted back to the
  // timber header. Do not let the gutter clip the Japanese or English line.
  for(const dz of [-.78,.78]){
   box(loftSigns,'darkwood',6.668,2.518,z+dz,.432,.051,.067);
   box(loftSigns,'darkwood',6.861,2.442,z+dz,.060,.158,.067);
  }
  sign(loftSigns,'indigo',[6.452,2.47,z],-Math.PI/2,'網の修繕','NET LOFT',2.12,.52);
  sign(loftSigns,'darkwood',MAINLAND_TOWN.loft.board,-Math.PI/2,'網の干し方','MENDING NOTES',.92,.34,{
   id:'mainland-net-loft',title:'Read the net mending notes',text:'After a fishing trip, the crew rinses the salt out of the mesh, hangs it loose and repairs tears before folding it. Floats go along the top line, weights along the footrope. The open ends let the wind through.',
  });
  box(loftSigns,'darkwood',5.65,.71,12.6,.10,1.42,.10);
  solid('Net loft signpost',5.65,12.6,.14,.14,1.44);
 }
 // Two restrained home fronts. Screen walls break the salt wind; alleys stay open at both ends.
 for(const x of [-3.92,4.1]){
  const z=x<0?16.65:19.1;
  physical('Hibiscus shelter wall',homes,'stone',x,.255,z,.39,.51,2.10);
  box(homes,'paving',x,.534,z,.47,.066,2.22);
  for(let i=0;i<4;i++){
   const iz=z-.77+i*.49;
   add(homes,i%2?'leaf':'lightLeaf',new THREE.IcosahedronGeometry(.36,1).scale(.82,1,1.08),x+Math.sign(x)*.40,.49+(i%2)*.10,iz,0,i);
   for(let j=0;j<2;j++)add(homes,'hibiscus',new THREE.IcosahedronGeometry(.082,0),x+Math.sign(x)*.16,.65+j*.14,iz-.16+j*.27);
  }
 }
 for(const h of MAINLAND_TOWN.houses){
  shell(homes,h,{wall:h.wall,roofColor:h.roof});
  const dz=h.z-h.d/2-1.04,side=Math.sign(h.x);
  const lowX=h.x+side*1.94;
  const doorZ=h.z-h.d/2;
  if(side<0){
   box(homes,'teal',h.x,2.16,doorZ-.52,2.14,.11,1.16,.12);
   box(homes,'darkwood',h.x,2.06,doorZ-1.10,2.17,.13,.07);
   for(const dx of [-.96,.96])physical('House rain porch post',homes,'darkwood',h.x+dx,1.06,doorZ-1.08,.11,2.11,.11);
   box(homes,'paving',h.x,.023,doorZ-.53,2.24,.05,1.32);
  }else{
   const wx=h.x-h.w*.25;
   box(homes,'teal',wx,2.16,doorZ-.245,1.68,.11,.52,.19);
   box(homes,'paving',h.x,.02,doorZ-.4,1.66,.044,.85);
  }
  physical('Limestone windbreak',homes,'stone',lowX,.30,dz,h.w*.60,.60,.39);
  box(homes,'paving',lowX,.625,dz,h.w*.62,.082,.47);
  for(let i=0;i<5;i++){
   const x=lowX+(i-2)*.86;
   add(homes,i%2?'leaf':'lightLeaf',new THREE.IcosahedronGeometry(.42+(i%3)*.06,1).scale(1,.73,1),x,.65,dz+.40,0,i);
   for(let j=0;j<2;j++)add(homes,'hibiscus',new THREE.IcosahedronGeometry(.095,0),x-.12+j*.23,.87+(i%3)*.05,dz+.35);
  }
 }
 for(const [name, list] of bins){
  const [zone,key]=name.split('|');
  const pieces=list.some(g=>!g.index)?list.map(g=>g.index?g.toNonIndexed():g):list;
  const g=mergeGeometries(pieces,false);new Set([...list,...pieces]).forEach(g=>g.dispose());
  if(!g)throw new Error('Cannot batch mainland material: '+name);
  const mat=get(key);
  if(['lime','cream','mint','saltwood','paving','stone'].includes(key)){
   const verts=g.attributes.position,colours=new Float32Array(verts.count*3);
   for(let i=0;i<verts.count;i++){
    const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i);
    const underAwning=zone===west?smooth((-x-4.9)/1.1)*smooth((2.26-Math.abs(z-11.15))/.48):0;
    const masonryBase=key==='lime'||key==='cream'||key==='mint'?1-smooth((y-.06)/.62):0;
    const d=1-.14*underAwning-.13*masonryBase;
    colours.set([d,d*.995,d*.988],i*3);
   }
   g.setAttribute('color',new THREE.BufferAttribute(colours,3));
   // Shared texture and uniforms stay reusable. The few weathered materials
   // use the same shader normal/UV projection, with their vertex pigment.
   mat.vertexColors=true;
  }
  const mesh=new THREE.Mesh(g,mat);mesh.name=zone+' · '+key;mesh.receiveShadow=true;
  mesh.castShadow=!['asphalt','paving','line'].includes(key);
  // Textured surface batches stay separate by landmark for frustum culling and the island's ink.
  group.add(mesh);if(zone===display)fresh.push(mesh);if(zone===west)fallback.push(mesh);if(zone===east)loftFallback.push(mesh);
 }
 let lastMinute=NaN,closed=false,authored=null,authoredLoft=null;
 const oldShutter=shutter;
 function update(minutes){
  lastMinute=minutes;const pose=fishCounterPose(minutes);finishedPose=pose;
  shutter.visible=pose.shutter>.012;shutter.scale.y=Math.max(.012,pose.shutter);
  for(const o of fresh)o.visible=pose.fish;counterCover.visible=scaleCover.visible=pose.cover;
 }
 update(NaN);
 const ready=loadModel?Promise.resolve().then(loadModel).then(model=>{
  if(closed){disposeMorningFish(model);return null;}
  let stage;
  try{stage=prepareMorningFish(model,{shadows});}catch(error){disposeMorningFish(model);throw error;}
  authored=stage.model;group.add(authored);
  for(const o of fallback)o.visible=false;
  oldShutter.visible=false;
  oldShutter.name='Morning Fish · fallback shutter';
  shutter=stage.shutter;
  update(lastMinute);
  return authored;
 }).catch(error=>{console.warn('Morning Fish frontage was unavailable; retaining working fallback',error);return null;}):Promise.resolve(null);
 const loftReady=loadLoft?Promise.resolve().then(loadLoft).then(model=>{
  if(closed){disposeMorningFish(model);return null;}
  try{authoredLoft=prepareNetLoft(model,{shadows});}catch(error){disposeMorningFish(model);throw error;}
  group.add(authoredLoft);
  for(const o of loftFallback)o.visible=false;
  return authoredLoft;
 }).catch(error=>{console.warn('Net Loft model was unavailable; retaining working fallback',error);return null;}):Promise.resolve(null);
 function dispose(){
  closed=true;disposeMorningFish(authored);disposeMorningFish(authoredLoft);
  group.removeFromParent();
  group.traverse(object=>{if(object.isMesh)object.geometry.dispose();});
  for(const m of material.values())m.dispose();
  for(const mesh of retained)mesh.material.dispose();
  for(const mesh of [oldShutter,scaleCover,counterCover])mesh.material.dispose();
  for(const tx of textures.values())tx.dispose();
 }
 return {group,update,dispose,ready,loftReady,snapshot:()=>({...finishedPose,authored:!!authored})};
}
