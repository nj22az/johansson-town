// Can you see where to turn before you get there? (the driving-towns skill: "Place a landmark where it can be seen
// before the turn it identifies".)
//
// For every junction of Minato's streets where there is a choice of way (three arms or more), and every arm you can
// come in along, this stands a rider 12 m short of the junction (three seconds on a bicycle at 15 km/h; a little more
// than four on foot at a run), eyes 1.5 m up, facing the junction, and asks whether something that names the place is
// in sight: a business's sign over its door, a landmark the town book knows, or a sign, noticeboard, lantern or clock.
// "In sight" means within 60° of straight ahead, no further than CUE_RANGE from the eye, within CUE_REACH of the
// junction, and no building or wall (the town's colliders) between the eye and it.
//
//   node --max-old-space-size=6144 tools/wayfinding-audit.mjs [--json]
//
// wayfinding() is pure (no three.js): tests/wayfinding.test.mjs and the tool feed it the built town; the signposts
// that close its gaps are wayfinding-posts.js.

export const WAYFINDING=Object.freeze({lead:12,eye:1.5,fov:60,cueRange:40,cueReach:25,armTolerance:1.6,merge:3,minArms:3});
/** Streets you find your way along (street-plan.js classes): not a building's own circuit, a boardwalk or a door stub. */
export const wayStreet=route=>!['circuit','boardwalk'].includes(route.street)&&!/-door$|^building-circuit-|^bus-platform$/.test(route.id)&&route.points?.length>=2;

const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=v=>Math.hypot(v[0],v[1]);
function segLen(points){let s=0;for(let i=1;i<points.length;i++)s+=len(sub(points[i],points[i-1]));return s;}
/** Nearest point on a polyline: where, how far, and the distance along it. */
export function nearest(points,p){
 let best={d:Infinity,s:0,at:points[0]},run=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],ab=sub(b,a),L=len(ab);if(L<1e-9)continue;
  const t=Math.max(0,Math.min(1,((p[0]-a[0])*ab[0]+(p[1]-a[1])*ab[1])/(L*L))),q=[a[0]+ab[0]*t,a[1]+ab[1]*t],d=len(sub(p,q));
  if(d<best.d)best={d,s:run+L*t,at:q};run+=L;
 }
 return best;
}
/** The point `s` metres along a polyline (clamped). */
function along(points,s){
 let run=0;
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],L=len(sub(b,a));if(run+L>=s||i===points.length-1){const t=L?Math.max(0,Math.min(1,(s-run)/L)):0;return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];}run+=L;}
 return points.at(-1);
}

/** The junctions with a choice of way, each with its arms: [{at:[x,z], arms:[{route, from:[x,z], length}]}]. */
export function junctions(routes,{armTolerance=WAYFINDING.armTolerance,merge=WAYFINDING.merge,lead=WAYFINDING.lead,minArms=WAYFINDING.minArms}={}){
 const streets=routes.filter(wayStreet),points=[];
 // Where one street's end meets another street (a T or a cross), or two ends meet.
 for(const a of streets)for(const e of [a.points[0],a.points.at(-1)])for(const b of streets){
  if(a===b)continue;const n=nearest(b.points,e);if(n.d<=Math.max(armTolerance,(b.width||2)/2+.4))points.push(n.at);
 }
 const nodes=[];
 for(const p of points){const near=nodes.find(n=>len(sub(n.at,p))<merge);if(near){near.sum[0]+=p[0];near.sum[1]+=p[1];near.n++;near.at=[near.sum[0]/near.n,near.sum[1]/near.n];}else nodes.push({at:p,sum:[...p],n:1});}
 const out=[];
 for(const node of nodes){
  const arms=[];
  for(const r of streets){
   const n=nearest(r.points,node.at);if(n.d>Math.max(armTolerance,(r.width||2)/2+.6)+merge/2)continue;
   const L=segLen(r.points);
   // Each way out of the junction along this street that is long enough to come in along.
   if(n.s>2)arms.push({route:r.id,from:along(r.points,Math.max(0,n.s-lead)),length:n.s});
   if(L-n.s>2)arms.push({route:r.id,from:along(r.points,Math.min(L,n.s+lead)),length:L-n.s});
  }
  // Two arms that leave the same way (two routes laid along one street) are one arm.
  const distinct=[];
  for(const arm of arms){const dir=sub(arm.from,node.at),l=len(dir)||1;if(!distinct.some(d=>{const o=sub(d.from,node.at),m=len(o)||1;return (dir[0]*o[0]+dir[1]*o[1])/(l*m)>.94;}))distinct.push(arm);}
  if(distinct.length>=minArms)out.push({at:node.at.map(v=>+v.toFixed(2)),arms:distinct});
 }
 return out;
}

/** Whether the segment from `a` to `b` (3D: [x,y,z]) passes through a collider box below its top. */
function blocks(c,a,b){
 const cy=Math.cos(-(c.yaw||0)),sy=Math.sin(-(c.yaw||0));
 const local=p=>{const dx=p[0]-c.x,dz=p[2]-c.z;return [dx*cy-dz*sy,dx*sy+dz*cy];};
 const A=local(a),B=local(b),hw=c.w/2,hd=c.d/2;
 // Slab test on the box's own axes.
 let t0=0,t1=1;
 for(const [p,q,h] of [[A[0],B[0],hw],[A[1],B[1],hd]]){
  const d=q-p;if(Math.abs(d)<1e-9){if(p<-h||p>h)return false;continue;}
  let u=(-h-p)/d,v=(h-p)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false;
 }
 const top=(c.minY??0)+(c.height??3),bottom=c.minY??-Infinity;
 // The ray's lowest height over the stretch inside the box.
 const y0=a[1]+(b[1]-a[1])*t0,y1=a[1]+(b[1]-a[1])*t1;
 return Math.min(y0,y1)<top&&Math.max(y0,y1)>bottom;
}
export const inside=(c,p,grow=0)=>{const cy=Math.cos(-(c.yaw||0)),sy=Math.sin(-(c.yaw||0)),dx=p[0]-c.x,dz=p[2]-c.z;return Math.abs(dx*cy-dz*sy)<=c.w/2+grow&&Math.abs(dx*sy+dz*cy)<=c.d/2+grow;};

/**
 * @param {{routes:object[], cues:{name:string,at:[number,number,number]}[], colliders:object[], ground?:(x:number,z:number)=>number}} town
 * @returns {{approaches:number, missing:{junction:[number,number],route:string,from:[number,number]}[], seen:object[]}}
 */
export function wayfinding({routes,cues,colliders,ground=()=>0},{lead=WAYFINDING.lead,eye=WAYFINDING.eye,fov=WAYFINDING.fov,cueRange=WAYFINDING.cueRange,cueReach=WAYFINDING.cueReach}={}){
 const solid=colliders.filter(c=>Number.isFinite(c.x)&&Number.isFinite(c.z)&&c.w>.2&&c.d>.2&&(c.height??3)>1.2);
 const missing=[],seen=[];let approaches=0;
 const cos=Math.cos(fov*Math.PI/180);
 for(const j of junctions(routes,{lead})){
  for(const arm of j.arms){
   approaches++;
   const from=arm.from,E=[from[0],ground(from[0],from[1])+eye,from[1]],dir=sub(j.at,from),dl=len(dir)||1;
   const near=cues.filter(c=>len(sub([c.at[0],c.at[2]],j.at))<=cueReach);
   const visible=near.filter(c=>{
    const to=[c.at[0]-E[0],c.at[2]-E[2]],tl=len(to);if(tl>cueRange)return false;
    if(tl>1&&(to[0]*dir[0]+to[1]*dir[1])/(tl*dl)<cos)return false;
    return !solid.some(k=>!inside(k,c.at,.8)&&!inside(k,E)&&blocks(k,E,c.at));
   });
   if(visible.length)seen.push({junction:j.at,route:arm.route,cues:visible.map(c=>c.name)});
   else missing.push({junction:j.at,route:arm.route,from:from.map(v=>+v.toFixed(1))});
  }
 }
 return {approaches,missing,seen};
}

/** The cues in a built town: businesses' signs over their doors, the town book's landmarks, and named sign meshes. */
export const CUE_NAME=/sign|kanban|noren|lantern|billboard|poster|notice|guide board|clock|torii|vending|flag|banner|menu board/i;
export function townCues({sites=[],landmarks=[],scene=null,THREE=null}={}){
 const cues=[];
 for(const s of sites)if(Array.isArray(s.door))cues.push({name:'sign: '+(s.title||s.name||s.id),at:[s.door[0],(s.door[1]||0)+2.4,s.door[2]]});
 for(const l of landmarks)if(Number.isFinite(l.x)&&Number.isFinite(l.z)&&!/home|house|flat|heights/i.test(l.id||''))cues.push({name:'landmark: '+(l.title||l.id),at:[l.x,2.5,l.z]});
 if(scene&&THREE){
  const box=new THREE.Box3(),c=new THREE.Vector3();
  scene.traverse(o=>{if(!o.isMesh||!o.visible||!CUE_NAME.test(o.name||''))return;box.setFromObject(o);if(box.isEmpty())return;box.getCenter(c);
   if(box.max.y-box.min.y>40)return;cues.push({name:o.name,at:[c.x,c.y,c.z]});});
 }
 return cues;
}

