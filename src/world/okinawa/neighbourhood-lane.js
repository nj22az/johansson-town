import * as THREE from '../../../vendor/three.module.js';
import {KITAHAMA} from '../kitahama-layout.js';
import {GROUND_LAYER} from '../ground-layers.js';
import {paintPatch} from '../road-standards.js';
import {utilityPole,wiresBetween,curveMirror} from './props.js';
import {poster} from './signs.js';
import {potPlant} from './houses.js';

/**
 * Nobita's neighbourhood, translated to Kitahama in the 1990s: not a copy of a
 * Tokyo suburb, but the same walk home at child height. Kitahama already had the
 * walled plots, gates, shisa, nameplates, laundry, bicycles, pocket park and
 * drinks machines. What the cross lane lacked was the ordinary street furniture
 * that makes a residential lane read in one glance:
 *
 *  - a pole line down the lane itself, transformers and sagging spans over the
 *    roofs (the existing line stopped at the lane's east end);
 *  - worn white edge lines, cast-iron manholes and a school-route sign where
 *    the footpath meets the lane;
 *  - chalk on the asphalt and a ball left by the wall;
 *  - and, on the corner of the eisa practice ground, the concrete pipes the
 *    residents' association is keeping for the lane's gutter repair: the
 *    vacant-lot pipes of every childhood, with a reason to be on this island.
 *
 * Everything is period Okinawa: spun-concrete poles, block walls, red tile and
 * concrete houses with roof tanks behind them, never imported ornament.
 */
export const NEIGHBOURHOOD_LANE=Object.freeze({
 poles:Object.freeze([
  Object.freeze({x:26,z:KITAHAMA.lane.maxZ-.25,transformer:true,seed:301}),
  Object.freeze({x:15.8,z:KITAHAMA.lane.maxZ-.25,transformer:false,seed:303}),
  Object.freeze({x:-6,z:KITAHAMA.lane.maxZ-.25,transformer:true,seed:305}),
 ]),
 manholes:Object.freeze([
  Object.freeze({x:12.4,z:59.1}),Object.freeze({x:2.2,z:60.1}),Object.freeze({x:-9.5,z:59.3}),
 ]),
 pipes:Object.freeze({x:-13.8,z:49.8,radius:.55,length:2.2,halfSpacing:.58,
  why:'Three precast concrete pipes stacked on the practice ground corner, kept by the residents’ association for the cross lane’s gutter repair; the children sit in the top one after school.'}),
 schoolSign:Object.freeze({x:6.55,z:61.05,why:'Where the footpath (the school route) meets the cross lane.'}),
 mirror:Object.freeze({x:7.7,z:57.95,ry:2.35,why:'The school footpath meets the lane between garden walls: a curve mirror (カーブミラー) on the corner so a driver or a child on a bicycle can see round it.'}),
 chalk:Object.freeze({x:8.6,z:60.55}),
 ball:Object.freeze({x:-4.2,z:57.95}),
});

export const pipeRise=({radius,halfSpacing})=>Math.sqrt(4*radius**2-halfSpacing**2);

export function buildNeighbourhoodLane(kit,solid,{group,anchor,inspect,across=[]}={}){
 const L=KITAHAMA.lane,y=GROUND_LAYER.lane,N=NEIGHBOURHOOD_LANE;
 // ---- The pole line along the cross lane, joined to the approach pole.
 const poles=N.poles.map(p=>{
  const pole=utilityPole(kit,p.x,p.z,{face:Math.PI,transformer:p.transformer,lamp:true,seed:p.seed});
  solid(pole.collider);return pole;
 });
 if(across[0])wiresBetween(kit,across[0],poles[0],{sag:.5});
 for(let i=0;i<poles.length-1;i++)wiresBetween(kit,poles[i],poles[i+1],{sag:.5});

 // ---- Worn edge lines: solid white, broken at gates and junctions, faded
 // where the postman's Cub and the rubbish truck turn.
 if(group){
  const worn=[[19,29],[7.2,14.6],[-1.5,5.6],[-13,-7.5]];
  for(const [a,b] of worn)for(const z of [L.minZ+.3,L.maxZ-.3])
   paintPatch(group,b-a,.15,(a+b)/2,y,z,0,'Cross lane edge line (外側線)');
  // A short centre dash run where the lane is widest, by the garden.

 }

 // ---- Manholes down the crown: cast iron, ringed, with lifting slots.
 for(const m of N.manholes){
  kit.cyl(.36,.38,.035,m.x,y+.012,m.z,0x3c4043,{segments:20,finish:'metal'});
  kit.cyl(.29,.29,.042,m.x,y+.016,m.z,0x4a4f52,{segments:20,finish:'metal'});
  kit.cyl(.2,.2,.048,m.x,y+.019,m.z,0x3c4043,{segments:16,finish:'metal'});
  for(const dx of [-.11,.11])kit.box(.035,.012,.12,m.x+dx,y+.045,m.z,0x232628);
 }

 // ---- The school-route sign where the footpath meets the lane.
 {const S=N.schoolSign,steel=0x8e979a;
  kit.cyl(.032,.032,1.29,S.x,.645,S.z,steel,{segments:8,finish:'metal'});
  kit.cyl(.09,.11,.12,S.x,.06,S.z,0xa9a497,{segments:8});
  kit.sign(poster({title:'通学路',lines:['子ども飛び出し注意','SCHOOL ROUTE'],bg:'#f4f1e4',band:'#2f6fb8'}),
   .62,.86,S.x,1.72,S.z,{ry:Math.PI,name:'School route sign (通学路)',both:true});
  solid({id:'school-route-sign',x:S.x,z:S.z,w:.14,d:.14,height:2.15});
  inspect?.(S.x-.7,1.1,S.z-.5,'Read the school route sign','School route (通学路)',
   '通学路 — the school route, and under it 子ども飛び出し注意: watch for children running out. The footpath from the Heights and the pocket park crosses the lane here, and at half past seven the lane belongs to school bags, a whistle, and whoever is carrying the class flag.');
 }

 // ---- The curve mirror on the school-route corner.
 {const M=N.mirror;solid(curveMirror(kit,M.x,M.z,{ry:M.ry}));
  inspect?.(M.x+.8,1.2,M.z+.8,'Look in the curve mirror','Curve mirror (カーブミラー)',
   'A convex mirror on an orange-rimmed post, watching the corner where the school footpath meets the lane. In it the whole lane bends: the poles, the walls, and whoever is coming round the corner on a bicycle.');
 }

 // ---- Chalk hopscotch on the asphalt by the wall, and the ball.
 {const C=N.chalk,chalk=0xf6f2e4;
  for(let i=0;i<4;i++){
   const z=C.z-i*.42,w=i===3?.72:.36;
   kit.box(w,.012,.035,C.x,y+.008,z,chalk);
   kit.box(.035,.012,.42,C.x-w/2,y+.008,z-.21,chalk);
   kit.box(.035,.012,.42,C.x+w/2,y+.008,z-.21,chalk);
  }
  kit.box(.3,.012,.035,C.x,y+.008,C.z-4*.42,chalk);
  // A chalk sun and a name, half washed away.
  kit.cyl(.14,.14,.01,C.x+.55,y+.007,C.z-.2,0xf1d27a,{segments:14});
  const B=N.ball;
  kit.sphere(.17,B.x,y+.17,B.z,0xd94f3d,{detail:1,finish:'gloss'});
  kit.sphere(.172,B.x,y+.17,B.z,0xf6f2e4,{sx:1,sy:.32,sz:1,detail:1,finish:'gloss'});
 }

 // ---- The concrete pipes on the practice ground corner.
 {const P=N.pipes,concrete=0xbdb8aa,inner=0x55524a;
  const pipe=(x,cy)=>{
   // Open tube: outer wall, dark bore, and a rim ring at each mouth, so a
   // child (or the camera) can see through it.
   const outer=new THREE.CylinderGeometry(P.radius,P.radius,P.length,20,1,true);
   kit.add(outer,new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(x,cy,P.z),concrete);
   outer.dispose();
   const bore=new THREE.CylinderGeometry(P.radius-.09,P.radius-.09,P.length-.04,20,1,true);
   kit.add(bore,new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(x,cy,P.z),inner,'thin');
   bore.dispose();
   for(const s of [-1,1]){
    const rim=new THREE.TorusGeometry(P.radius-.045,.045,5,20);
    kit.add(rim,new THREE.Matrix4().setPosition(x,cy,P.z+s*P.length/2),0xcac4b4);
    rim.dispose();
   }
   // Lifting socket on the crown.
   kit.cyl(.045,.045,.03,x,cy+P.radius-.01,P.z,0x6e6a5e,{segments:8});
  };
  const base=P.radius+.02;
  for(const dx of [-P.halfSpacing,P.halfSpacing])pipe(P.x+dx,base);
  pipe(P.x,base+pipeRise(P));
  // Timber chocks so the stack cannot roll, and weeds at its foot.
  for(const dx of [-1.18,1.18])kit.box(.16,.22,P.length*.8,P.x+dx,.11,P.z,0x7a5c3e);
  for(const [dx,dz] of [[-1.25,1.15],[1.2,1.1],[-.4,1.25],[.75,-1.2]])
   kit.sphere(.16,P.x+dx,.1,P.z+dz,0x5e8c3a,{sx:1.3,sy:.55,detail:1});
  solid({id:'concrete-pipes',x:P.x,z:P.z,w:2.5,d:P.length+.15,height:base+pipeRise(P)+P.radius});
  inspect?.(P.x,1.1,P.z+P.length/2+.8,'Look at the concrete pipes','The concrete pipes',
   'Three precast concrete pipes, stacked on the corner of the eisa practice ground. The residents’ association is keeping them for the cross lane’s gutter repair, whenever the town office sends the crew. Until then the top pipe is a fort, a tunnel and the best seat on the lane, in that order, and somebody has chalked a score inside it.');
 }

 // ---- Pots by the gate at 8 Kitahama, where the lane turns for home.
 potPlant(kit,-3.6,L.minZ-.35,{seed:311,size:.34});
 potPlant(kit,3.4,L.maxZ+.35,{seed:312,size:.3});
 return {poles};
}
