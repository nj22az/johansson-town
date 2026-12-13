import * as THREE from '../../vendor/three.module.js';
import {createKit} from './okinawa/kit.js';
import {mountCampusShell} from './shiosaki-campus.js';
import {office,returnsRoof} from './shiosaki-freight-mesh.js';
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
 // The original stacks and hand truck under a fitted, braced lean-to.
 const wall=(a,b,c,d)=>{
  kit.box(b-a,.88,d-c,(a+b)/2,.44,(c+d)/2,0xa9a89a,{finish:'plaster'});
  solid(kit.rect(a,b,c,d,.88,'returns-yard-wall'));
 };
 wall(R.minX,R.maxX,R.minZ,R.minZ+.14);
 wall(R.minX,R.maxX,R.maxZ-.14,R.maxZ);
 wall(R.minX,R.minX+.14,R.minZ+.16,R.maxZ-.16);
 for(const [a,b] of [[R.minZ+.17,19.2],[21.6,R.maxZ-.17]])wall(R.maxX-.14,R.maxX,a,b);
 crateYard(kit,solid,{...Y,walls:{}},{
  shelter:(x,z)=>mountCampusShell(group,'Sakura Trading · braced returns shelter',returnsRoof,x,z,aggregate,shadows),
  anchor:(x,y,z,label,fn)=>read(x,y,z,label,{id:Y.id,title:Y.name,text:fn()}),
  onAction:(_,title,text)=>text,
 });
 // Open drip edge directly over the stone soakaway.
 const dripX0=R.minX+.56,dripX1=R.minX+5.25,dripZ=R.maxZ-.46;
 kit.box(dripX1-dripX0,.036,.16,(dripX0+dripX1)/2,.049,dripZ,0x69716b,{finish:'gravel'});
 // The freight turning lane ends at a painted stop line before the stacks.
 for(const z of [19.42,19.84,20.26,20.68,21.10,21.52])
  kit.box(.084,.009,.25,-25.15,.016,z,0xcebf8b);
 const drainX=-27.15;
 kit.box(.26,.021,1.58,drainX,.020,20.49,0x46534f,{finish:'metal'});
 for(let i=0;i<13;i++)kit.box(.21,.018,.027,drainX,.037,19.78+i*.117,0x73847e,{finish:'metal'});
 // The shipping hatch faces Market Street. The desk, ledger, routing board
 // and sorting room are one measured mesh. Only printed sign faces stay live.
 const shell=mountCampusShell(group,'Market Street · shipping office',office,F.x,F.z,aggregate,shadows);
 shell.rotation.y=Math.PI/2;
 kit.at(F.x,F.z,Math.PI/2,()=>{
  const front=F.depth/2,side=F.width/2;
  solid(kit.rect(-side,side,-front,front,3.36,'freight-office'));
  solid(kit.rect(-1.23,1.23,front-.06,front+.397,1.062,'freight-public-counter'));
  solid(kit.rect(1.271,1.543,front+.084,front+.6,2.4,'freight-drain'));
  const sign=globalThis.document?.createElement?fascia({jp:'貨物案内所',en:'SHIOSAKI FREIGHT',bg:'#eae2ca',accent:'#387270'}):null;
  if(sign)kit.sign(sign,3.744,.702,0,3.214,4.024,{name:'Shipping office fascia'});
  const routing=globalThis.document?.createElement?poster({title:'荷物のご案内',lines:['空瓶集積所','港の倉庫へ'],bg:'#ece4ce',band:'#44665c'}):null;
  if(routing)kit.sign(routing,.544,.765,-1.777,1.635,3.969,{name:'Public freight directions'});
 });
 apron(-24.35,-22.2,5.55,7.15);
 read(...[F.stand[0],1.12,F.stand[1]],'Read the freight routing board',{
  id:F.id,title:'Shiosaki freight desk',
  text:'For bulk bottle returns, use Sakura Trading’s yard just north of the fish co-op. Minato parcels and case handovers still go through the terminal and Quay Warehouse on Minato. Read the manifest at this counter; keep the yellow loading line and grating clear of cases.',
 });
 kit.finish(group,'Freight office and returns shed');
 return {group};
}
