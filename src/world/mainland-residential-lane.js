import {remodelBrowser,fetchShiosakiRemodel,attachShiosakiRemodel} from './shiosaki-remodel-asset.js';
import {gateStory} from './okinawa/gate-stories.js';
import * as THREE from '../../vendor/three.module.js';
import {MAINLAND_HOME_PLOTS,RESIDENTIAL_LANES,mainlandHomeTarget,replacementHome} from './mainland-addresses.js';
export {MAINLAND_HOME_PLOTS,RESIDENTIAL_LANES,mainlandHomeTarget,mainlandHomeAt} from './mainland-addresses.js';
import {castMember} from '../people/cast.js';
import {createKit,rng} from './okinawa/kit.js';
import {redTileHouse,hibiscus,potPlant,fukugi,coralWall} from './okinawa/houses.js';
import {laundry,planterBoxes,fishCrates} from './okinawa/props.js';
import {coralStone,nameplate} from './okinawa/signs.js';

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

// Off-white mineral render: low-frequency trowel marks over fine sand,
// designed to multiply existing house-specific colours rather than repaint them.
function limeRender(){
 const N=128,bytes=new Uint8Array(N*N*4);
 const waves=[[2,5,.9],[3,-7,1.3],[6,11,2.1],[-13,26,2.5]];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,i=(y*N+x)*4;
  let tone=237;
  for(let k=0;k<waves.length;k++){
   const [a,b,phase]=waves[k];
   tone+=(5/(1+k))*Math.sin(2*Math.PI*(a*u+b*v)+phase);
  }
  const salt=(Math.imul(x+297*y+51,947862347)>>>13)%37;
  tone+=(salt-18)*.4;
  bytes[i]=Math.round(tone);bytes[i+1]=Math.round(tone-1);bytes[i+2]=Math.round(tone-4);bytes[i+3]=255;
 }
 const m=new THREE.DataTexture(bytes,N,N);m.colorSpace=THREE.SRGBColorSpace;
 m.wrapS=m.wrapT=THREE.RepeatWrapping;m.magFilter=THREE.LinearFilter;
 m.minFilter=THREE.LinearMipmapLinearFilter;m.generateMipmaps=true;m.needsUpdate=true;
 return m;
}

/** Two short quiet rows of actual homes, the same building kit as Minato.
 * Object activation is a real existing family-house entry when enter+sites
 * are wired. Without that contract, only the household plate can be read. */
export function buildMainlandResidentialLane({parent,colliders=[],register,registerStory,origin=[0,0,0],sites,enter,shadows=false,loadHomes=remodelBrowser()?()=>fetchShiosakiRemodel('fukugi-homes'):null}={}){
 const group=new THREE.Group();group.name='Mainland Fukugi Terrace';group.position.set(...origin);parent?.add(group);
 const kit=createKit({shadows}),fallbackKit=createKit({shadows}),built=[],solids=[],textures=[],[ox,oy,oz]=origin;
 const solid=(c,id)=>{const record={...c,id,x:c.x+ox,z:c.z+oz,minY:(c.minY??0)+oy};colliders.push(record);solids.push(record);};
 const canvas=typeof document!=='undefined'&&typeof document.createElement==='function';
 if(canvas){
  const tile=terraceTiles(document),coral=coralStone(),lime=limeRender();textures.push(tile,coral,lime);
  for(const k of [kit,fallbackKit]){
   k.surface('tile',{map:tile,metres:2.55,side:THREE.DoubleSide});
   k.surface('coral',{map:coral,metres:1.6});
   k.surface('plaster',{map:lime,metres:1.77});
  }
 }
 for(const lane of RESIDENTIAL_LANES)kit.box(lane.w,lane.h,lane.d,lane.x,lane.h/2,lane.z,0xbbaf96);
 for(const p of MAINLAND_HOME_PLOTS){
  const i=p.houseNumber-1;
  // Three measured stone treads reach the .47 m timber veranda,
  // starting in the private verge and never across the through walk.
  for(const [j,h] of [.455,.305,.15].entries())kit.box(.96,h,.225,p.x,h/2,p.z+p.side*(p.d/2+.137+j*.23),0xaba891,{finish:'coral'});
  let hull=[];
  fallbackKit.at(p.x,p.z,p.side<0?Math.PI:0,()=>{
   hull=redTileHouse(fallbackKit,{w:p.w,d:p.d,seed:220+i,wall:p.colour});
  });
  // The actual solid includes the footing. The prompt stands on the outside
  // of it; no cosmetic step changes the collision surface of the lane.
  for(const c of hull)solid(c,p.id+':house');
  if(replacementHome(p.old)){
   // A low coral wind wall marks the occupied plot rather than running
   // across the walking lane. The original stair and gate approach stay open.
   const wallZ=p.side<0?30.49:45.21;
   for(const c of coralWall(kit,p.x-2.02,wallZ,p.x+2.02,wallZ,{
    height:.53,thickness:.18,gaps:[[p.x-.86,p.x+.86]],seed:408+i
   }))solid(c,p.id+':wind-wall');
   // Catch rear roof runoff above a shallow gravel soakaway, rather than
   // projecting rainware across the front steps.
   kit.at(p.x,p.z,p.side<0?Math.PI:0,()=>{
    const D=p.d/2,W=p.w/2,gz=-D-.592,px=-W+.34,brown=0x516258;
    const gutter=new THREE.Shape(),profile=[[-.070,2.85],[-.064,2.775],[.064,2.775],[.070,2.85],[.048,2.85],[.044,2.797],[-.044,2.797],[-.048,2.85]];
    gutter.moveTo(...profile[0]);for(const q of profile.slice(1))gutter.lineTo(...q);gutter.closePath();
    const length=p.w-.31,channel=new THREE.ExtrudeGeometry(gutter,{depth:length,bevelEnabled:false});
    channel.rotateY(Math.PI/2);
    kit.add(channel,new THREE.Matrix4().makeTranslation(-length/2,0,gz),brown);channel.dispose();
    for(let n=0;n<4;n++){
     const x=-W+.41+n*(p.w-.82)/3;
     kit.rod([x,2.824,-D-.46],[x,2.801,gz],.024,0x535f55,{segments:5});
    }
    const p0=[px,2.786,gz],p1=[px,2.63,gz],p2=[px,2.48,-D-.104],p3=[px,.25,-D-.104],p4=[px,.11,-D-.294];
    for(const [a,b] of [[p0,p1],[p1,p2],[p2,p3],[p3,p4]])kit.rod(a,b,.055,brown,{segments:8});
    for(const y of [.83,1.66,2.28])kit.rod([px,y,-D+.067],[px,y,-D-.12],.02,0x776b59,{segments:5});
    kit.box(.51,.035,.43,px,.014,-D-.31,0xa59b85,{finish:'coral'});
    for(let k=0;k<8;k++)kit.box(.042,.012,.274,px-.181+k*.049,.035,-D-.306,0x5c6358);
   });
  }

  const borderX=p.x-1.95,borderZ=p.z+p.side*(p.d/2+.3);
  // Address-specific gardens and household objects, not a row of clones.
  // Fits beside the steps; all beds and the narrow service gaps stay private.
  if([2,3,4,7].includes(i))hibiscus(kit,borderX,borderZ,{flower:i===2?0xe0b05a:0xbf5b68,size:.36,seed:504+i});
  if([0,2,5,7].includes(i))potPlant(kit,p.x+1.7,borderZ,{size:i===2?.37:.25,seed:17+i});
  if(i===0)solid(planterBoxes(kit,borderX+.2,borderZ,{count:2,seed:401}),p.id+':kitchen-herbs');
  if(i===1)solid(fishCrates(kit,p.x+1.57,p.z+p.side*(p.d/2+.34),{rows:1,cols:1,height:2,seed:96}),p.id+':drying-crates');
  if(i===3||i===5)solid(laundry(kit,p.x,p.z-p.side*(p.d/2+.44),{ry:0,length:2.35,seed:318+i}),p.id+':drying-stand');
  if(i===6)potPlant(kit,p.x+1.78,borderZ,{size:.32,seed:371});
  if(canvas){
   const texture=nameplate(p.jp,p.names.join(' · ')); textures.push(texture);
   // Paint directly on the timber face; a separate plane over the sign
   // fought for depth and the old plate floated in front of the veranda.
   const timber=new THREE.MeshStandardMaterial({color:0x6a513e,roughness:.84});
   const painted=new THREE.MeshStandardMaterial({map:texture,roughness:.84});
   const name=new THREE.Mesh(new THREE.BoxGeometry(.61,.24,.036),[timber,timber,timber,timber,painted,timber]);
   name.name='Household plate '+p.houseNumber;
   name.position.set(p.x+(p.w-.296)/4,1.43,p.z+p.side*(p.d/2-.035));name.rotation.y=p.side<0?Math.PI:0;group.add(name);
  }
  const target=mainlandHomeTarget(p.id,{origin});
  const title=p.names.length>2?p.names.slice(0,-1).join(', ')+' & '+p.names.at(-1)+'’s home':p.names.join(' & ')+'’s home';
  const household={members:p.names.map(name=>({name,purpose:castMember(name)?.purpose||'Lives on Fukugi Terrace',secondary:false})),residents:[...p.names],address:p.address};
  const site={...target,title,jp:p.jp,sub:'FUKUGI TERRACE',line:p.address,
   x:target.door[0],z:target.door[2],exitPosition:[...target.door],
   homeOwner:p.names[0],homeOwners:[...p.names],isResidence:true,ownRoom:true,familyHome:household,houseKind:'red-tile',opens:'00:00',
   directions:`From the station forecourt, follow the west lane to ${p.address}.`};
  if(replacementHome(p.old)){
   site.status='occupied';
   const bay=(p.w-.296)/4;
   kit.at(p.x,p.z,Math.PI,()=>{
    if(i===0)kit.rod([bay,1.24,p.d/2-.08],[bay,1.24,p.d/2+.22],.025,0x96643a);
    gateStory(kit,p.old,p.d/2-.12,(x,y,z,label,fn)=>{
     const anchor=new THREE.Object3D();anchor.position.set(x,y,z);anchor.name=label;group.add(anchor);
     registerStory?.(anchor,label,{id:p.id+'-keepsake',title:label,text:fn()});
    },(_,label,text)=>text,bay);
   });
   // Keep the cook's existing playable kitchen and bedding rather than a generic room.
   if(p.old==='kitahama-2'){site.ownRoom=false;site.homeEntry=p.old;}
   site.directions='Take the Shiosaki launch from Minato, then follow the west lane to '+p.address+'.';
  }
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
 kit.finish(group,'Fukugi Terrace · yards and shared details');
 const fallback=new THREE.Group();fallback.name='Fukugi Terrace · offline house shells';group.add(fallback);
 fallbackKit.finish(fallback,'Fukugi Terrace · painted Okinawan homes');
 const model=attachShiosakiRemodel({load:loadHomes,parent:group,fallback,anchor:'Fukugi_Authored',
  box:[-45,-18,29,46],shadows});
 function dispose(){
  model.dispose();
  for(const c of solids){const i=colliders.indexOf(c);if(i!==-1)colliders.splice(i,1);}
  if(sites)for(const s of built){const i=sites.indexOf(s);if(i!==-1)sites.splice(i,1);}
  group.removeFromParent();
  group.traverse(o=>{o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])if(m&&!m.userData?.sharedAsset)m.dispose();});
  for(const t of textures)if(!t.userData?.sharedAsset)t.dispose();
 }
 return {group,sites:built,colliders:solids,ready:model.ready,dispose};
}
