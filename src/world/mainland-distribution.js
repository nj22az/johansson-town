import * as THREE from '../../vendor/three.module.js';
import {createKit} from './okinawa/kit.js';
import {shopHouse} from './okinawa/houses.js';
import {crateYard} from './okinawa/lots.js';
import {pavementTexture} from './mainland-streets.js';
import {fascia,poster} from './okinawa/signs.js';
import {SHIOSAKI_RETURNS_YARD as Y,SHIOSAKI_FREIGHT_DESK as F} from './shiosaki-distribution-plan.js';

function cementGrain(){
 const count=96, pixels=new Uint8Array(count*count*4),tau=Math.PI*2;
 for(let y=0;y<count;y++)for(let x=0;x<count;x++){
  const n=Math.imul(x+(y+437)*197,0x68e31da4)^(Math.imul(y+62,0x1b56c4e9));
  const fleck=(n>>>13)&31,i=(y*count+x)*4;
  const mottling=3*Math.sin(tau*(x+y)/count)+4*Math.cos(tau*(2*y-x)/count);
  const a=233+mottling-(fleck<3?22:fleck>20?1:8);
  pixels.set([a,a-1,a-3,255],i);
 }
 const t=new THREE.DataTexture(pixels,count,count);t.name='Weathered salt-air cement';
 t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;
 t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}

export function buildMainlandDistribution({parent,colliders,register,shadows=false}){
 const group=new THREE.Group();group.name='Shiosaki · Market Street distribution';parent.add(group);
 const kit=createKit({shadows}),stroke=0xb6b0a1;
 const aggregate=cementGrain();
 kit.surface('plaster',{map:aggregate,metres:2.1});
 kit.surface('yard-concrete',{map:aggregate,metres:1.75});
 kit.surface('gravel',{map:pavementTexture('asphalt'),metres:1.24});
 const solid=(entry)=>Array.isArray(entry)?colliders.push(...entry):colliders.push(entry);
 const read=(x,y,z,label,data)=>{
  const o=new THREE.Object3D();o.position.set(x,y,z);
  Object.assign(o.userData,{explicitReach:true,reach:1.55});
  group.add(o);register(o,label,data);
 };
 const apron=(x0,x1,z0,z1)=>kit.box(x1-x0,.035,z1-z0,(x0+x1)/2,-.009,(z0+z1)/2,stroke,{finish:'yard-concrete'});
 const R=Y.rect;
 apron(R.minX+.16,R.maxX-.16,R.minZ+.16,R.maxZ-.16);
 apron(R.maxX-.159,-22.2,19.26,21.54);
 // This is the island's old roof, stacks and hand truck, not a second copy.
 const wall=(a,b,c,d)=>{
  kit.box(b-a,.88,d-c,(a+b)/2,.44,(c+d)/2,0xa9a89a,{finish:'plaster'});
  solid(kit.rect(a,b,c,d,.88,'returns-yard-wall'));
 };
 wall(R.minX,R.maxX,R.minZ,R.minZ+.14);
 wall(R.minX,R.maxX,R.maxZ-.14,R.maxZ);
 wall(R.minX,R.minX+.14,R.minZ+.16,R.maxZ-.16);
 for(const [a,b] of [[R.minZ+.17,19.2],[21.6,R.maxZ-.17]])wall(R.maxX-.14,R.maxX,a,b);
 crateYard(kit,solid,{...Y,walls:{}},{
  anchor:(x,y,z,label,fn)=>read(x,y,z,label,{id:Y.id,title:Y.name,text:fn()}),
  onAction:(_,title,text)=>text,
 });
 // Rain leaves the reused canopy by a drip edge into a shallow stone
 // soakaway at the north wall; no stormwater pipe is implied by the art.
 const dripX0=R.minX+.56,dripX1=R.minX+5.25,dripZ=R.maxZ-.46;
 kit.box(dripX1-dripX0,.036,.16,(dripX0+dripX1)/2,.049,dripZ,0x69716b,{finish:'gravel'});
 // The freight turning lane ends at a painted stop line before the stacks.
 for(const z of [19.42,19.84,20.26,20.68,21.10,21.52])
  kit.box(.084,.009,.25,-25.15,.016,z,0xcebf8b);
 const drainX=-27.15;
 kit.box(.26,.021,1.58,drainX,.020,20.49,0x46534f,{finish:'metal'});
 for(let i=0;i<13;i++)kit.box(.21,.018,.027,drainX,.037,19.78+i*.117,0x73847e,{finish:'metal'});
 // The former Blue Coral shop-house frame has become a freight desk. The
 // front faces Market Street; the retail equipment does not come with it.
 kit.at(F.x,F.z,Math.PI/2,()=>{
  const front=F.depth/2, sign=globalThis.document?.createElement?fascia({jp:'貨物案内所',en:'SHIOSAKI FREIGHT',bg:'#eae2ca',accent:'#387270'}):null;
  solid(shopHouse(kit,{w:F.width,d:F.depth,colour:0xe9dfc4,trim:0x3f7f86,
    sign,interior:'freight',awning:false,occupied:true,seed:37}));
  // A timber shelf with steel jambs and a rain hood gives the counter a
  // physical purpose. Nobody is invented to staff it; the routing board is public.
  kit.box(2.46,.11,.45,0,1.03,front+.16,0x645044);
  kit.box(2.58,.075,.68,0,2.60,front+.28,0x56817c,{rx:.07,finish:'metal'});
  for(const x of [-1.17,1.17])kit.rod([x,2.28,front-.05],[x,2.56,front+.47],.044,0x4c645a);
  solid(kit.rect(-1.23,1.23,front-.06,front+.37,1.05,'freight-public-counter'));
  // Buildings shed rain away from pedestrians: steel gutter, fixings,
  // downpipe and an open splash shoe outside the waiting path.
  const gZ=front+.635,pX=1.38;
  kit.rod([-1.32,2.61,gZ],[pX,2.57,gZ],.044,0x556762);
  for(const x of [-1.08,-.24,.68,1.24])kit.rod([x,2.56,front+.525],[x,2.55,gZ],.022,0x556762);
  kit.rod([pX,2.56,gZ],[pX,2.39,front+.29],.034,0x596863);
  kit.rod([pX,2.39,front+.29],[pX,.19,front+.29],.033,0x596863);
  kit.rod([pX,.22,front+.29],[pX,.095,front+.49],.032,0x596863);
  kit.box(.28,.047,.38,pX,.030,front+.54,0x9a9280,{finish:'gravel'});
  // Notice board is bolted to the pier, rather than a loose card or an invisible trigger.
  kit.box(.62,.68,.064,-1.76,1.54,front+.039,0x514b3e);
  const routing=globalThis.document?.createElement?poster({title:'荷物のご案内',lines:['空瓶集積所','港の倉庫へ'],bg:'#ece4ce',band:'#44665c'}):null;
  if(routing)kit.sign(routing,.55,.59,-1.76,1.54,front+.078,{name:'Public freight directions'});
 });
 apron(-24.35,-22.2,5.55,7.15);
 read(...[F.stand[0],1.12,F.stand[1]],'Read the freight routing board',{
  id:F.id,title:'Shiosaki freight desk',
  text:'For bulk bottle returns, use Sakura Trading’s yard just north of the fish co-op. Minato parcels and case handovers still go through the terminal and Quay Warehouse on Minato. Read the manifest at this counter; keep the yellow loading line and grating clear of cases.',
 });
 kit.finish(group,'Reused shop-house and returns shed');
 return {group};
}
