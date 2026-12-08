import * as THREE from '../../vendor/three.module.js';
import {signPlate} from './sign-plate.js';
import {junctions,nearest,inside} from './wayfinding.js';
import {COAST_WALK,COAST_ROAD} from './island-plan.js';
import {TOWN_WALK_PLOTS,plotCircuit} from './architecture-plan.js';
import {SHED_CIRCUIT} from './fujita-layout.js';
import {onIslandLand} from './coastal-ground.js';

/**
 * Signposts at the junctions where nothing in sight named the way (wayfinding.js; tools/wayfinding-audit.mjs found
 * them, 8 December 2026). The driving-towns skill: "Place a landmark where it can be seen before the turn it
 * identifies." Out on the coast walk, on Kitahama's back lanes and at the harbour park's shore there was nothing to see
 * coming up to a fork, so you learnt which way was which by trying.
 *
 * Each post is a plain galvanised pole with one blue plate for each way you can come in. The plate faces you as you
 * come along that way: the quarter's name across the top, and under it where the other ways go, with arrows as you see
 * them (← left, ↑ ahead, → right). Where a way goes is the nearest public place in its direction (a business, a
 * landmark, a quarter), never a private home; the coast walk is the coast walk. The words are worked out from the plan
 * when the town is built, so a renamed shop renames its sign.
 */
export const WAYFINDING_POSTS=Object.freeze([
 // The harbour park's shore walk, where the beach and the neighbourhood walks leave it.
 [31.8,-12.7],
 // The coast walk round the west and north of Kitahama and Nishi-machi.
 [-35.3,57.8],[-35,31.5],[-34,46],[-36.7,-13],[-36.7,1.5],[-36.7,16],[43.5,73.5],[4.5,89.5],
 // The lane along Kitahama's south side.
 [43.5,46],[30.5,46],[17.5,46],
].map(p=>Object.freeze(p)));

/** Quarters a plate can be headed with, and places a way can lead to when no business or landmark is nearer. */
export const WAYFINDING_AREAS=Object.freeze([
 {name:'Kitahama',x:20,z:60},{name:'Nishi-machi',x:-35,z:-5},{name:'Main Street',x:-2.75,z:0},{name:'Harbour',x:0,z:-44},
 {name:'Harbour Park',x:22,z:-20},
]);
export const POST=Object.freeze({height:3.1,radius:.04,plate:[1.3,.5],first:1.85,step:.54,clear:.95,colour:0x9aa3a6,blue:'#1f5aa8'});

const isHome=p=>/home|house|flat|heights/i.test(`${p.id||''} ${p.title||''} ${p.name||''}`);
/** The public places a way can be signed to: businesses by their doors, landmarks, quarters. */
export function signedPlaces({sites=[],landmarks=[]}={}){
 const out=[];
 for(const s of sites)if(Array.isArray(s.door)&&!isHome(s))out.push({name:s.title||s.name||s.id,x:s.door[0],z:s.door[2]});
 for(const l of landmarks)if(Number.isFinite(l.x)&&Number.isFinite(l.z)&&!isHome(l))out.push({name:l.title||l.id,x:l.x,z:l.z});
 // A quarter that a place already names (Harbour Park, Minato Harbour Park) is signed once, by the place's own name.
 return [...out,...WAYFINDING_AREAS.filter(a=>!out.some(p=>p.name.includes(a.name)))];
}

/** Where one way out of a junction leads: the coast walk, or the nearest public place in its direction. */
export function armDestination(at,arm,places){
 if(/coast-walk/.test(arm.route))return 'Coast walk';
 const d=[arm.from[0]-at[0],arm.from[1]-at[1]],l=Math.hypot(...d)||1;
 let best=null;
 for(const p of places){const v=[p.x-at[0],p.z-at[1]],m=Math.hypot(...v);if(m<3||m>130)continue;if((v[0]*d[0]+v[1]*d[1])/(m*l)<.7)continue;if(!best||m<best.m)best={...p,m};}
 return best?.name??null;
}
/** The arrow for a way as a rider coming in along `from` sees it: ← left, ↑ ahead, → right. */
export function arrowFor(at,from,to){
 const d=[at[0]-from[0],at[1]-from[1]],a=[to[0]-at[0],to[1]-at[1]],dl=Math.hypot(...d)||1,al=Math.hypot(...a)||1;
 const ahead=(d[0]*a[0]+d[1]*a[1])/(dl*al);if(ahead>.8)return '↑';
 // Facing +z, the right hand is -x (three.js): right = (-dz, dx).
 return (a[0]*-d[1]+a[1]*d[0])>0?'→':'←';
}

/** The plates for a post at `at`: one per way in, each with its heading and its words. */
export function postPlates(at,routes,places){
 const arms=[];
 for(const j of junctions(routes))if(Math.hypot(j.at[0]-at[0],j.at[1]-at[1])<6)for(const arm of j.arms){
  const dir=[arm.from[0]-at[0],arm.from[1]-at[1]],l=Math.hypot(...dir)||1;
  if(!arms.some(o=>{const e=[o.from[0]-at[0],o.from[1]-at[1]],m=Math.hypot(...e)||1;return (dir[0]*e[0]+dir[1]*e[1])/(l*m)>.94;}))arms.push({...arm,to:null});
 }
 for(const arm of arms)arm.to=armDestination(at,arm,places);
 const area=WAYFINDING_AREAS.reduce((b,a)=>Math.hypot(a.x-at[0],a.z-at[1])<Math.hypot(b.x-at[0],b.z-at[1])?a:b).name;
 return arms.map(arm=>{
  const others=arms.filter(o=>o!==arm&&o.to).map(o=>({arrow:arrowFor(at,arm.from,o.from),to:o.to}));
  // Left first, then ahead, then right, as the eye reads across.
  const order={'←':0,'↑':1,'→':2};others.sort((a,b)=>order[a.arrow]-order[b.arrow]);
  const seen=new Set(),lines=others.filter(o=>{const k=o.arrow+o.to;if(o.to===arm.to&&o.to!=='Coast walk')return false;if(seen.has(k))return false;seen.add(k);return true;}).map(o=>o.arrow==='→'?`${o.to} →`:`${o.arrow} ${o.to}`).slice(0,3);
  return {route:arm.route,from:arm.from,facing:Math.atan2(arm.from[0]-at[0],arm.from[1]-at[1]),title:area,lines};
 });
}

/** The widths kept clear along the island's circuits (tests/architect-masterplan.test.mjs): a post stands outside them. */
let reserved=null;
export function reservedWays(){
 return reserved??=[{points:COAST_WALK,radius:1.2},{points:COAST_ROAD,radius:2.5},{points:SHED_CIRCUIT,radius:.32},
  ...TOWN_WALK_PLOTS.map(p=>({points:plotCircuit(p),radius:.95}))].filter(w=>w.points?.length>=2).map(w=>({...w,points:w.points.map(p=>[p[0],p[1]])}));
}
/** A spot for the post by the junction: off every way's walking line, outside every circuit's clear width, on land and
 * clear of buildings. */
export function postSpot(at,routes,colliders){
 const clearOf=(x,z)=>routes.every(r=>{const n=nearest(r.points,[x,z]);return n.d>Math.max(POST.clear,(r.width||2)/2-.35);})
  &&reservedWays().every(w=>nearest(w.points,[x,z]).d>w.radius+.25)&&onIslandLand(x,z)&&!colliders.some(c=>inside(c,[x,0,z],.35));
 for(const r of [1.6,2.2,2.8,3.4,4,4.8,5.6])for(let k=0;k<24;k++){const a=k/24*Math.PI*2,x=at[0]+Math.cos(a)*r,z=at[1]+Math.sin(a)*r;if(clearOf(x,z))return [+x.toFixed(2),+z.toFixed(2)];}
 return [at[0]+1.2,at[1]+1.2];
}

function plateMaterial(title,lines){
 const c=typeof document!=='undefined'&&document.createElement?document.createElement('canvas'):null,ctx=c?.getContext?.('2d');
 if(!c||!ctx||!ctx.fillRect)return new THREE.MeshStandardMaterial({color:POST.blue,roughness:.6});
 c.width=512;c.height=Math.round(512*POST.plate[1]/POST.plate[0]);
 ctx.fillStyle='#f4f1e8';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=POST.blue;ctx.fillRect(8,8,c.width-16,c.height-16);
 ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='bold 54px sans-serif';ctx.fillText(title,256,52,480);
 const rows=lines.length?lines:[''];const size=rows.length>2?26:32;ctx.font=`bold ${size}px sans-serif`;
 rows.slice(0,3).forEach((line,i)=>ctx.fillText(line,256,108+i*(size+6)-(rows.length>2?10:0),488));
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 return new THREE.MeshStandardMaterial({map:t,roughness:.6});
}

/**
 * Builds every post into `parent` and pushes its pole into `colliders`.
 * @returns {{group:THREE.Group,posts:{at:number[],spot:number[],plates:object[]}[]}}
 */
export function buildWayfindingPosts(parent,{routes,sites=[],landmarks=[],colliders=[],heightAt=()=>0}={}){
 const group=new THREE.Group();group.name='Wayfinding signposts';parent.add(group);
 const places=signedPlaces({sites,landmarks}),pole=new THREE.MeshStandardMaterial({color:POST.colour,metalness:.3,roughness:.5}),posts=[];
 for(const at of WAYFINDING_POSTS){
  const spot=postSpot(at,routes,colliders),y=heightAt(spot[0],spot[1]),plates=postPlates(at,routes,places);
  const post=new THREE.Group();post.name='Signpost';post.position.set(spot[0],y,spot[1]);
  // Tall enough for every plate: each has its own height, so plates turned different ways never cut through each other.
  const height=Math.max(POST.height,POST.first+POST.step*(plates.length-1)+POST.plate[1]/2+.15);
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(POST.radius,POST.radius,height,8),pole);shaft.name='Signpost pole';shaft.position.y=height/2;post.add(shaft);
  plates.forEach((p,i)=>{
   // A hand in front of the pole on its own side.
   const m=signPlate(plateMaterial(p.title,p.lines),POST.plate[0],POST.plate[1],{name:'Sign: '+p.title+(p.lines.length?' · '+p.lines.join(' · '):'')});
   const f=Math.atan2(p.from[0]-spot[0],p.from[1]-spot[1]);
   m.rotation.y=f;m.position.set(Math.sin(f)*.07,POST.first+i*POST.step,Math.cos(f)*.07);post.add(m);
  });
  group.add(post);colliders.push({id:'Signpost',x:spot[0],z:spot[1],w:.12,d:.12,minY:y,height});
  posts.push({at,spot,plates});
 }
 return {group,posts};
}
