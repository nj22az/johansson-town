import * as THREE from '../../vendor/three.module.js';
import {MAINLAND_RESIDENCES} from '../people/mainland-residency.js';
import {castMember} from '../people/cast.js';
import {createKit,rng} from './okinawa/kit.js';
import {redTileHouse,hibiscus,potPlant,fukugi} from './okinawa/houses.js';
import {laundry,planterBoxes,fishCrates} from './okinawa/props.js';
import {coralStone,nameplate} from './okinawa/signs.js';

const LANE='Fukugi Terrace';
export const RESIDENTIAL_LANES=Object.freeze([
 Object.freeze({x:-31.5,z:29.2,w:27,d:2.1,h:.025}),
 Object.freeze({x:-31.5,z:46.5,w:27,d:2.1,h:.025}),
 Object.freeze({x:-44.0,z:37.85,w:1.75,d:15.2,h:.025}),
]);
const XX=[-41,-34.85,-28.7,-22.55];
const jp=['佐藤','上原','比嘉','上江洲','ターナー','我那覇','森','リード'];
const colours=[0xe9dbbc,0xded7ba,0xe3ccac,0xe7d9bb,0xbecbc0,0xd0d8c6,0xe6d6bd,0xecdfc6];
export const MAINLAND_HOME_PLOTS=Object.freeze(MAINLAND_RESIDENCES.map((h,i)=>{
 const south=i<4,x=XX[i%4],z=(south?33.45:41.95)+[.23,-.12,.36,.15,-.14,.08,-.24,.15][i],
  d=[5.0,5.25,4.95,5.15,5.22,5.06,5.16,4.95][i],w=[4.67,4.92,4.9,4.71,4.83,4.7,4.74,4.88][i],side=south?-1:1;
 return Object.freeze({...h,x,z,w,d,side,colour:colours[i],jp:jp[i],address:`${h.houseNumber} ${LANE}`,
  entrance:Object.freeze([x,.02,z+side*(d/2+.81)]),approach:Object.freeze([x,.025,south?29.2:46.5]),
  facing:south?Math.PI:0});
}));
const rectContains=(p,x,z,r=0)=>Math.abs(x-p.x)<p.w/2+r&&Math.abs(z-p.z)<p.d/2+r;
export const mainlandHomeAt=(x,z,r=0)=>MAINLAND_HOME_PLOTS.find(p=>rectContains(p,x,z,r))||null;
export function mainlandHomeTarget(id,{origin=[0,0,0]}={}){
 const p=MAINLAND_HOME_PLOTS.find(p=>p.id===id);if(!p)return null;
 const [ox,oy,oz]=origin,trans=([x,y,z])=>[x+ox,y+oy,z+oz];
 return {door:trans(p.entrance),approachPosition:trans(p.approach),entryFacing:p.facing,
  address:p.address,id:p.id,homeId:p.id,island:'mainland',residents:[...p.names]};
}

// Paint rows rather than a polka-dot "tile" print. Broken dry-brush
// edges and dark troughs read at street level without high-contrast shimmer.
function terraceTiles(doc){
 const mapCanvas=doc.createElement('canvas'),S=256;mapCanvas.width=mapCanvas.height=S;
 const c=mapCanvas.getContext('2d'),n=rng(439);
 c.fillStyle='#beaaa0';c.fillRect(0,0,S,S);
 for(let y=-32;y<=S;y+=32)for(let x=-32;x<=S;x+=32){
  const tone=n.int(192,244),offset=y%64===0?0:16,xx=x+offset;
  c.fillStyle=`rgb(${tone},${tone-11},${tone-16})`;c.fillRect(xx+1,y+1,31,31);
  const g=c.createLinearGradient(xx,y,xx+32,y);
  g.addColorStop(0,'rgba(61,30,22,.24)');g.addColorStop(.35,'rgba(255,244,218,.19)');g.addColorStop(.88,'rgba(76,51,46,0)');g.addColorStop(1,'rgba(74,38,28,.26)');
  c.fillStyle=g;c.fillRect(xx,y,32,32);
  c.fillStyle='rgba(40,22,18,.24)';c.fillRect(xx,y+30,32,2);
  c.fillStyle='rgba(253,242,208,.26)';c.fillRect(xx+2,y+2,29,1);
 }
 for(let i=0;i<2200;i++){
  c.fillStyle=i%3?'rgba(75,41,20,.06)':'rgba(255,240,212,.18)';
  c.fillRect(n.range(0,S),n.range(0,S),n.range(1,4),n.range(.7,1.8));
 }
 const map=new THREE.CanvasTexture(mapCanvas);map.colorSpace=THREE.SRGBColorSpace;
 map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;return map;
}

/** Two short quiet rows of actual homes, the same building kit as Minato.
 * Object activation is a real existing family-house entry when enter+sites
 * are wired. Without that contract, only the household plate can be read. */
export function buildMainlandResidentialLane({parent,colliders=[],register,origin=[0,0,0],sites,enter,shadows=false}={}){
 const group=new THREE.Group();group.name='Mainland Fukugi Terrace';group.position.set(...origin);parent?.add(group);
 const kit=createKit({shadows}),built=[],solids=[],textures=[],[ox,oy,oz]=origin;
 const solid=(c,id)=>{const record={...c,id,x:c.x+ox,z:c.z+oz,minY:(c.minY??0)+oy};colliders.push(record);solids.push(record);};
 const canvas=typeof document!=='undefined'&&typeof document.createElement==='function';
 if(canvas){
  const tile=terraceTiles(document),coral=coralStone();textures.push(tile,coral);
  kit.surface('tile',{map:tile,metres:2.55,side:THREE.DoubleSide});
  kit.surface('coral',{map:coral,metres:1.6});
 }
 for(const lane of RESIDENTIAL_LANES)kit.box(lane.w,lane.h,lane.d,lane.x,lane.h/2,lane.z,0xbbaf96);
 for(const p of MAINLAND_HOME_PLOTS){
  const i=p.houseNumber-1;
  // Three measured stone treads reach the .47 m timber veranda,
  // starting in the private verge and never across the through walk.
  for(const [j,h] of [.455,.305,.15].entries())kit.box(.96,h,.225,p.x,h/2,p.z+p.side*(p.d/2+.114+j*.23),0xaba891,{finish:'coral'});
  let hull=[];
  kit.at(p.x,p.z,p.side<0?Math.PI:0,()=>{
   hull=redTileHouse(kit,{w:p.w,d:p.d,seed:220+i,wall:p.colour});
  });
  // The actual solid includes the footing. The prompt stands on the outside
  // of it; no cosmetic step changes the collision surface of the lane.
  for(const c of hull)solid(c,p.id+':house');
  const borderX=p.x-1.95,borderZ=p.z+p.side*(p.d/2+.3);
  // Address-specific gardens and household objects, not a row of clones.
  // Fits beside the steps; all beds and the narrow service gaps stay private.
  if([2,4,7].includes(i))hibiscus(kit,borderX,borderZ,{flower:i===2?0xe0b05a:0xbf5b68,size:.36,seed:504+i});
  if([0,2,5,7].includes(i))potPlant(kit,p.x+1.7,borderZ,{size:i===2?.37:.25,seed:17+i});
  if(i===0)solid(planterBoxes(kit,borderX+.2,borderZ,{count:2,seed:401}),p.id+':kitchen-herbs');
  if(i===1)solid(fishCrates(kit,p.x+1.57,p.z+p.side*(p.d/2+.34),{rows:1,cols:1,height:2,seed:96}),p.id+':drying-crates');
  if(i===3||i===5)solid(laundry(kit,p.x,p.z-p.side*(p.d/2+.44),{ry:0,length:2.35,seed:318+i}),p.id+':drying-stand');
  if(i===6)potPlant(kit,p.x+1.78,borderZ,{size:.32,seed:371});
  if(canvas){
   const texture=nameplate(p.jp,p.names.join(' · ')); textures.push(texture);
   const name=new THREE.Mesh(new THREE.PlaneGeometry(.61,.24),new THREE.MeshBasicMaterial({map:texture}));
   name.name='Household plate '+p.houseNumber;
   kit.box(.65,.27,.055,p.x+1.14,1.43,p.z+p.side*(p.d/2-.022),0x6a513e);
   name.position.set(p.x+1.14,1.43,p.z+p.side*(p.d/2+.008));name.rotation.y=p.side<0?Math.PI:0;group.add(name);
  }
  const target=mainlandHomeTarget(p.id,{origin});
  const title=p.names.length>2?p.names.slice(0,-1).join(', ')+' & '+p.names.at(-1)+'’s home':p.names.join(' & ')+'’s home';
  const household={members:p.names.map(name=>({name,purpose:castMember(name)?.purpose||'Lives on Fukugi Terrace',secondary:false})),residents:[...p.names],address:p.address};
  const site={...target,title,jp:p.jp,sub:'FUKUGI TERRACE',line:p.address,
   x:target.door[0],z:target.door[2],exitPosition:[...target.door],
   homeOwner:p.names[0],homeOwners:[...p.names],isResidence:true,ownRoom:true,familyHome:household,houseKind:'red-tile',opens:'00:00',
   directions:`From the station forecourt, follow the west lane to ${p.address}.`};
  const post=new THREE.Object3D();post.name=p.id;post.position.set(p.entrance[0],1.2,p.entrance[2]);group.add(post);
  if(enter&&sites){sites.push(site);register?.(post,'Visit '+title,()=>enter(site));}
  else register?.(post,'Read household plate',{id:p.id,title,text:p.address+'\n'+p.names.join(' · ')});
  built.push(site);
 }
 // Wind-breaks are in the rear lane's private strip, not at a walking exit.
 for(const [x,z,seed] of [[-40.9,37.75,251],[-37.85,38.12,293],[-25.8,37.9,382],[-23.2,38.15,429]]){
  fukugi(kit,x,z,{h:3.05+(seed%5)*.24,seed});
  solid({x,z,w:.4,d:.4,height:2.5},'fukugi-terrace-shelter-tree');
 }
 kit.finish(group,'Fukugi Terrace · painted Okinawan homes');
 function dispose(){
  for(const c of solids){const i=colliders.indexOf(c);if(i!==-1)colliders.splice(i,1);}
  if(sites)for(const s of built){const i=sites.indexOf(s);if(i!==-1)sites.splice(i,1);}
  group.removeFromParent();
  group.traverse(o=>{o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])if(m&&!m.userData?.sharedAsset)m.dispose();});
  for(const t of textures)if(!t.userData?.sharedAsset)t.dispose();
 }
 return {group,sites:built,colliders:solids,dispose};
}
