import * as THREE from '../../vendor/three.module.js';
import DRINK_CAN_MOTION from './motions/drink-can.js';
import {normalizeMotion,sampleTrack} from './motion.js';
import {HAND,handPoint,measure} from './build.js';
import {recipeFor} from './cast.js';
import {canSocket,lowerLip,reach,LIFT_ARC} from './consume.js';
import {liftTab} from './open-can.js';
import {pocketSpot} from './story-props.js';

/**
 * A can opened and drunk as it was animated in Blender (tools/blender/drink-can.py; the owner, 27 November 2026: "You need
 * to animate the beer drinking in blender and bring it to the game after, the rigging might need improvement").
 *
 * The motion (motions/drink-can.js) is Johansson's body from the waist up, keyed pose to pose and baked to the game's bones:
 * the opening at the lower chest (the left forefinger hooked under the ring, the ring lifted, the tab torn off and put in
 * the shirt's pocket), then the drink in two pulls (anticipation, the arc up with the elbow rising out, the rim on the lower
 * lip at 40 degrees, deep at 75 with the head back and the eyes shut, the swallows, a breath, the second pull right up, a
 * breath out and a smile, the settle); then a sip, for a resident drinking a can already open. The hands' shapes, the face's
 * cues, the contacts and the events come with it.
 *
 * Played over the animator's pose, blended in and out (the legs and the hips stay as the game stands or seats the body). The
 * can is in the right hand's socket (consume.js canSocket) all through. For a body that is not Johansson's, the arm is put
 * right where a contact the motion keeps is on (the rim on the lip, the hooked forefinger on the ring): the wrist moved by
 * what is off, the hand's turn kept (`fix` says how far, metres, for the tests).
 */
export const DRINK_CAN=normalizeMotion(DRINK_CAN_MOTION);
const M=DRINK_CAN,T=M.times,END=T.at(-1);
/** Where each part of it is (seconds): the whole of it for a sealed can, the drink for an open one, a sip for a resident. */
export const CAN_PARTS=Object.freeze({open:[0,M.markers.drinkEnd],drink:[M.markers.drink,M.markers.drinkEnd],sip:[M.markers.sip,END]});
const tracks=Object.entries(M.joints).map(([name,data])=>[name,new THREE.QuaternionKeyframeTrack(name+'.quaternion',T,data).createInterpolant()]);
const referenceMeta=M.props?.can?.made?.referenceFK||null;
const _q=new THREE.Quaternion(),_v=new THREE.Vector3(),_w=new THREE.Vector3(),_m=new THREE.Quaternion();
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
const pockets=new WeakMap(),lips=new WeakMap(),chosen=new WeakMap(),played=new WeakMap();
/** The body the motion was made on (tools/blender/drink-can.py writes its name and size into `props.can.made`): the can is
 *  not drawn to a body's size, nor held in its socket in proportion, so a body of another size cannot take the can's part of
 *  the paths in its own proportion (Vy's rim came 25 mm off her lip, her hooked finger 26 mm off the ring, the can 7 mm into
 *  her face). */
let madeOn=null,madePocket=null;
const made=()=>madeOn||(madeOn=measure(recipeFor(M.props?.can?.made?.name||'Nils Johansson')));
/** A contact's weight widened into its approach and its leaving (each sample: the contact's weight in the `reach` seconds
 *  round it, eased): how far a wrist's path is put right for what this body's own can and hand make of the contact, from well
 *  before it is made, so the hand comes to it on its own path and is not pulled onto it at the last. */
function widen(data,reach){
 const out=new Float32Array(data.length);
 for(let i=0;i<data.length;i++){let w=0;for(let j=0;j<data.length&&w<1;j++){const d=Math.abs(T[i]-T[j]);if(d<reach)w=Math.max(w,data[j]*smooth(1-d/reach));}out[i]=w;}
 return out;
}
const RING_NEAR=widen(M.contact.ring,.45),POCKET_NEAR=widen(M.contact.pocket,.35),LIP_NEAR=widen(M.contact.lip,.3);
/** Where a ring the hooked left forefinger lifts lies, in the left hand bone's frame (build.js HAND.hookAt). */
const hookLocal=avatar=>new THREE.Vector3(...handPoint(avatar.measure,'L',HAND.hookAt));
/** This body's lower lip in its head's frame (consume.js lowerLip: found on the drawn head once, the head is not re-drawn). */
const lipOf=avatar=>lips.get(avatar)||lips.set(avatar,lowerLip(avatar).lower.clone()).get(avatar);
/** Where the tab goes into this body's shirt pocket, in the chest's frame: the middle of the pocket's mouth (story-props.js
 *  pocketSpot), 12 mm out from the cloth in its size, where the hooked forefinger's pad goes with the tab, its tip not in the
 *  chest (as tools/blender/drink-can.py keys it). */
export const pocketMouth=avatar=>{const p=pocketSpot(avatar);return p.mouth.clone().addScaledVector(p.normal,.012*avatar.measure.k);};
/** The can's rim on the side of its opening, where the lip goes (izakaya-serving-visuals.js 'can', in its frame: a 190 g
 *  can is drawn smaller, its grip and rim measured as drawn, commerce/bought-can.js). */
export const canRim=prop=>new THREE.Vector3(0,(prop?.userData?.rimHeight??.124)-.003,(prop?.userData?.grip?.radius??.033)*.91);

/** The motion's cues at time t (seconds): the hands' closing, the face's, the contacts' weights, what is left. */
export function canCues(t){
 const s=d=>sampleTrack(M,d,t);
 return {closeR:s(M.shapes.closeR),closeL:s(M.shapes.closeL),hookL:s(M.shapes.hookL),blink:s(M.face.blink),breath:s(M.face.breath),smile:s(M.face.smile),
  look:s(M.face.look),tab:s(M.prop.tab),lip:s(M.contact.lip),ring:s(M.contact.ring),mouth:s(M.contact.mouth),pocket:s(M.contact.pocket),fill:M.fill?s(M.fill):1};
}

/** The events between two times (exclusive, inclusive): what happens to the tab. */
export function canEvents(from,to){return M.events.filter(e=>e.t>from&&e.t<=to).map(e=>e.name);}

/** A path's point at time t ([x, y, z] a sample). */
function pathAt(data,t){
 if(t<=T[0])return new THREE.Vector3().fromArray(data,0);if(t>=END)return new THREE.Vector3().fromArray(data,data.length-3);
 let lo=0,hi=T.length-1;while(hi-lo>1){const mid=(lo+hi)>>1;if(T[mid]<=t)lo=mid;else hi=mid;}
 return new THREE.Vector3().fromArray(data,lo*3).lerp(new THREE.Vector3().fromArray(data,hi*3),(t-T[lo])/(T[hi]-T[lo]));
}
/** The motion's joints at time t over the pose the bones have, by `w` (0 the animator's own, 1 the motion's): a number, or
 *  each joint's own (levelWeights). */
function samplePose(t){
 const at=Math.max(0,Math.min(END,t));
 // These are the actual normalized-at-track-input / Float32 interpolant OUTPUT
 // components. At weight1 THREE.slerp copies them; never normalize them again.
 return Object.fromEntries(tracks.map(([name,track])=>[name,new THREE.Quaternion().fromArray(track.evaluate(at))]));
}
function sourceReference(sampled){
 if(!referenceMeta)return null;
 const invalid=label=>{throw new Error('Unrepresentable authored reference FK: '+label);},world={},
  matrix=(value,label)=>{if(!value.elements.every(Number.isFinite))invalid(label);return value;},
  vector=(value,label)=>{if(![value.x,value.y,value.z,value.lengthSq()].every(Number.isFinite))invalid(label);return value;},
  inverse=(value,label)=>{const d=value.determinant();if(!Number.isFinite(d)||d===0)invalid(label+' inverse');return matrix(value.clone().invert(),label+' inverse');};
 // These are floating-point operation-domain checks, not animation tolerances.
 // In particular Matrix4.invert silently yields a zero matrix for determinant0.
 if(!Number.isFinite(referenceMeta.k)||referenceMeta.k<=0||!Number.isFinite(1/referenceMeta.k))invalid('source k reciprocal');
 const at=name=>{if(world[name])return world[name];const b=referenceMeta.bones[name],q=sampled[name]||new THREE.Quaternion(...b.quaternion);
  if(![q.x,q.y,q.z,q.w].every(Number.isFinite))invalid(name+' sampled quaternion');
  const local=matrix(new THREE.Matrix4().compose(new THREE.Vector3(...b.position),q,new THREE.Vector3(...b.scale)),name+' local matrix');
  return world[name]=matrix(b.parent?new THREE.Matrix4().multiplyMatrices(at(b.parent),local):local,name+' world matrix');};
 const chest=inverse(at('chest'),'chest'),head=inverse(at('head'),'head'),
  R=new THREE.Vector3().setFromMatrixPosition(at('handR')),L=new THREE.Vector3().setFromMatrixPosition(at('handL'));
 const reference={R:R.clone().applyMatrix4(chest).divideScalar(referenceMeta.k),L:L.applyMatrix4(chest).divideScalar(referenceMeta.k),
  mouth:R.applyMatrix4(head).sub(new THREE.Vector3(...referenceMeta.lowerLip)).divideScalar(referenceMeta.k)};
 for(const name of ['R','L','mouth'])vector(reference[name],name+' produced reference');
 return reference;
}
function referenceForTarget(sampled,k){
 const reference=sourceReference(sampled);if(!reference)return null;
 if(!Number.isFinite(k)||k<=0)throw new Error('Invalid target scale for authored reference FK.');
 // Existing goal/reach operations square vector components. Check that exact
 // arithmetic domain too, before any avatar/prop/pole-history mutation; no
 // arbitrary metre limit or quaternion normalization is introduced.
 for(const name of ['R','L','mouth']){const v=reference[name].clone().multiplyScalar(k);
  if(![v.x,v.y,v.z,v.lengthSq()].every(Number.isFinite))throw new Error('Unrepresentable scaled authored reference FK: '+name);}
 return reference;
}
function reachAt(name,t,reference){return reference?reference[name].clone():pathAt(M.reach[name],t);}
function poseAt(avatar,t,w,sampled){
 if(!sampled){
  // Literal legacy sampling/application flow when metadata is absent.
  for(const [name,track] of tracks){const b=avatar.bones[name];if(!b)continue;_q.fromArray(track.evaluate(Math.max(0,Math.min(END,t))));b.quaternion.slerp(_q,typeof w==='number'?w:w[LEVEL[name]]);}
  avatar.root.updateMatrixWorld(true);return;
 }
 for(const [name] of tracks){const b=avatar.bones[name];if(!b)continue;b.quaternion.slerp(sampled[name],typeof w==='number'?w:w[LEVEL[name]]);}
 avatar.root.updateMatrixWorld(true);
}

/** The drag hierarchy (docs/ANIMATION-STANDARD.md 3.5): the root, then the chest, head and upper arms, then the forearms
 *  and hands. The move blends in and out level by level, six game frames apart (the root first both ways), not every
 *  joint in the same frame out of the stance the animator had: in, each over 0.25 s (the forearms and hands 0.32 s: the
 *  can comes from a hanging hand no faster than 30 mm a frame), all of it within the motion's still
 *  beat at its start (0.35 s, then the left hand's first key), so the opening's anticipation and the drink's are played
 *  whole; out, each over 0.45 s, from the can settled at his waist. */
const LEVEL={spine:0,chest:1,neck:1,head:1,shoulderL:1,shoulderR:1,elbowL:2,elbowR:2,handL:2,handR:2},APART=.1,IN=.25,IN_HANDS=.32,OUT=.45,APART_OUT=.1;
/** Each level's weight, `blend` {in: seconds since the move began, out: seconds before it ends}. */
export function levelWeights(blend){
 return [0,1,2].map(l=>smooth((blend.in-l*APART)/(l===2?IN_HANDS:IN))*smooth((blend.out-(2-l)*APART_OUT)/OUT));
}
/** The new source-to-hold transfer, over the existing combined blend window. Velocity eases up and down over the
 * hierarchy's existing interval; its integral has zero velocity and acceleration at both ends. The middle carries
 * steadily instead of adding a cubic speed peak to the separately timed hand turn. No per-frame rate cap is used. */
function carryEnvelope(phase,duration,edge){
 const t=Math.max(0,Math.min(duration,phase*duration)),a=Math.min(edge,duration/2),ramp=x=>{const q=x/a;return a*(q*q*q-.5*q*q*q*q);};
 return t<a?ramp(t)/(duration-a):t>duration-a?1-ramp(duration-t)/(duration-a):(t-a/2)/(duration-a);
}
/** What each arm is turned by to fit this body (the reach above, before any contact is put right), taken a little at a time:
 *  the IK that fits another body's arm to the path can turn the elbow 0.04 rad in a frame for a hair's move of the hand (Sverker's
 *  left arm, hanging), which the animator's follow does not smooth, being after it. Two eased followers in turn (a critically
 *  damped follow, about a tenth of a second), so a change sets off and comes to rest softly; started where it is at the move's
 *  start. The contacts are put right after this, exactly. */
const ARM=['shoulder','elbow','hand'],steadied=new WeakMap(),_d=new THREE.Quaternion();
export function steady(avatar,side,before,t,much){
 const all=steadied.get(avatar)||steadied.set(avatar,{}).get(avatar),was=all[side],fresh=!was||Math.abs(t-was.t)>.1,now={t,j:[]};
 globalThis.__canCanonicalProbe?.(avatar,null,t,'steady-before',{side,before,much,was,fresh,now});
 ARM.forEach((j,i)=>{const b=avatar.bones[j+side],q=_d.copy(b.quaternion).multiply(before[i].clone().invert());if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);
  const s=Math.hypot(q.x,q.y,q.z),a=2*Math.atan2(s,q.w),v=s>1e-9?[q.x/s*a,q.y/s*a,q.z/s*a]:[0,0,0];
  const p=fresh?{s1:v,s2:v}:was.j[i],s1=p.s1.map((x,c)=>x+(v[c]-x)*.35),s2=p.s2.map((x,c)=>x+(s1[c]-x)*.35);now.j.push({s1,s2});
  const ang=Math.hypot(...s2),d=ang>1e-9?new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...s2).divideScalar(ang),ang):new THREE.Quaternion();
  b.quaternion.slerp(d.multiply(before[i]),much);});
 all[side]=now;avatar.bones['shoulder'+side].updateWorldMatrix(false,true);
 globalThis.__canCanonicalProbe?.(avatar,null,t,'steady-after',{side,before,much,was,fresh,now});
}
/** A new performance on this body (drink-beer.js too): the ways its elbows took last time forgotten. */
export const forgetWays=avatar=>{chosen.delete(avatar);steadied.delete(avatar);};
/** The bones the motion turns, as they are now: a function that puts them back. */
function held(avatar){
 const was=tracks.map(([name])=>[avatar.bones[name],avatar.bones[name]?.quaternion.clone()]).filter(([b])=>b);
 return ()=>{for(const [b,q] of was)b.quaternion.copy(q);avatar.root.updateMatrixWorld(true);};
}
/** The arm `side` moved so the point `at` of its hand (world, moving with the hand) goes to `goal`, by `w`; the hand's own
 *  turn in the world kept (what it holds is where it is to be), or (`keepWorld` false) its turn at the wrist; `twist` of the
 *  hand's twist then moved into the forearm (twistIntoForearm). How far it was off (metres). */
export function bring(avatar,side,pt,goal,w,keepWorld=true,firm=1,tag=side,twist=1,stable=false,biasWeight=1){
 const context=stable&&typeof stable==='object'?stable:null,authority=context?.authority??1;
 const hand=avatar.bones['hand'+side],point=()=>pt?hand.localToWorld(pt.clone()):hand.getWorldPosition(new THREE.Vector3());
 const at=point(),off=_v.copy(goal).sub(at),d=off.length();if(w<=0)return d;   // (posed even when it is on its goal: the arm keeps the way it has, not another for a frame)
 globalThis.__canCanonicalProbe?.(avatar,null,null,'bring-input',{side,pt,goal,w,keepWorld,firm,tag,twist,stable:!!stable,biasWeight,at,off,d});
 const aim=at.clone().addScaledVector(off,w);
 const handLocal=hand.quaternion.clone(),k0=keepWorld===true?1:keepWorld===false?0:keepWorld;let k=k0;
 hand.getWorldQuaternion(_m);const keep=_m.clone(),elbow=avatar.bones['elbow'+side].getWorldPosition(new THREE.Vector3()),shoulder=avatar.bones['shoulder'+side].getWorldPosition(new THREE.Vector3());
 // (the elbow kept on the side it is: its way from the line from the shoulder to the wrist)
 const wrist=hand.getWorldPosition(new THREE.Vector3()),to=wrist.clone().addScaledVector(off,w),line=to.clone().sub(shoulder).normalize(),out=(context?.polePoint||elbow).clone().sub(shoulder);out.addScaledVector(line,-out.dot(line));
 globalThis.__canCanonicalProbe?.(avatar,null,null,'bring-geometry',{side,tag,at,aim,handLocal,k0,k,keep,elbow,shoulder,wrist,to,line,out,authority,biasWeight});
 // (where the arm hangs nearly straight that way is all but nothing, and turns over from one frame to the next: steadied by the
 // way an elbow goes when the arm bends, back and out, as much as the arm is straight)
 const bend=new THREE.Vector3(side==='R'?-.4:.4,0,-1).normalize().transformDirection(avatar.root.matrixWorld);bend.addScaledVector(line,-bend.dot(line));
 let pole=out.addScaledVector(bend,.003*avatar.measure.k*authority*biasWeight).normalize();const inv=avatar.root.matrixWorld.clone().invert();
 // Correcting a contact may need several numerical passes within one frame. They share one physical elbow reference
 // and one tracker step, rather than rotating a new reference and advancing the performance clock on every iteration.
 if(context?.pole){pole=context.pole.clone();pole.addScaledVector(line,-pole.dot(line)).normalize();}else if(context)context.pole=pole.clone();
 globalThis.__canCanonicalProbe?.(avatar,null,null,'bring-pole',{side,tag,line,out,bend,pole,inv,authority,biasWeight});
 // (the elbow turned round by as much as the arm is moved: a contact coming on turns it from where it was, not at once)
 // Generic procedural drinks can enter the search from any arm pose. Evaluate each candidate from the same pose;
 // otherwise parallel-transported free roll accumulates with the number of trial poles. Keyed performances keep their
 // existing path unless they explicitly select this independent-candidate mode.
 const base=stable?(context?.base||ARM.map(j=>avatar.bones[j+side].quaternion.clone())):null;if(context&&!context.base)context.base=base;
 const pose=(a,turn=true)=>{const p=pole.clone().applyAxisAngle(line,a*Math.min(1,w)*authority).transformDirection(inv);const local=hand.quaternion.clone();
  if(base){ARM.forEach((j,i)=>avatar.bones[j+side].quaternion.copy(base[i]));avatar.bones['shoulder'+side].updateWorldMatrix(true,true);}
  reach(avatar,to,side,[p.x,p.y,p.z]);
 globalThis.__canCanonicalProbe?.(avatar,null,null,'pose-after-reach',{side,tag,a,turn,k,to,p,pole,line});
  // (keepWorld: 1 the hand's turn in the world kept, 0 its turn at the wrist, or between)
  if(turn)hand.quaternion.copy(handLocal).slerp(hand.parent.getWorldQuaternion(_m).invert().multiply(keep),k);else hand.quaternion.copy(local);
 globalThis.__canCanonicalProbe?.(avatar,null,null,'pose-after-turn',{side,tag,a,turn,k,to,p,pole,line});
  twistIntoForearm(avatar,side,twist);
  globalThis.__canCanonicalProbe?.(avatar,null,null,'pose-after-twist',{side,tag,a,turn,k,to,p,pole,line,twist});};
 // (where the hand's turn in the world is kept, the elbow is turned about the line from the shoulder as little as will do
 // to keep the wrist within what a wrist does: a body built narrower holds the same can with its elbow a little out)
 // (and where the turn need not be held exactly, `firm` less than 1, let go toward the wrist's own as far as that does)
 // (the last frame's way tried first (for this arm and this contact, `tag`), and kept while it will do: the elbow is not
 // sent from one side to the other and back between frames for a turn of the wrist a hair less)
 let best=0;const last=(chosen.get(avatar)||chosen.set(avatar,{}).get(avatar))[tag];
 globalThis.__canCanonicalProbe?.(avatar,null,null,'bring-history',{side,tag,last,best,k,k0,firm});
 if(k0>0&&stable){
  if(context?.state)best=context.state.a;
  else{
  // A procedural lift needs a continuous feasible roll path, rather than stepping to the first discrete pole whose
  // wrist happens to pass. A smooth cost prefers clearance inside the same bounds and the nearest previous pole.
  const anchor=last?.a??0,cost=a=>{pose(a);const x=wristExcess(hand.quaternion,side,.04);return 100*x*x+.002*a*a+.04*(a-anchor)**2;};
  let want=anchor,least=cost(want);
  for(const step of [.4,.15,.05,.015,.005])for(let pass=0;pass<5;pass++){
   const a=Math.max(-Math.PI,want-step),b=Math.min(Math.PI,want+step),ca=cost(a),cb=cost(b);
   if(ca<least-1e-10&&ca<=cb){want=a;least=ca;}else if(cb<least-1e-10){want=b;least=cb;}else break;
  }
  // Exact critically damped tracking (velocity in radians/frame). There is no constant-speed rate plateau and no snap
  // when a candidate crosses a feasibility threshold; the desired pole itself comes from the continuous cost above.
  const c=last?{...last}:{a:0,ease:1,va:0,ve:0};
  if(last){const omega=.3,e=Math.exp(-omega),y=last.a-want,v=last.va||0,z=v+omega*y;c.a=want+(y+z)*e;c.va=(v-omega*z)*e;}
  chosen.get(avatar)[tag]=c;if(context)context.state=c;best=c.a;
  }
 }else if(k0>0){let kept=false,want=null;
  if(last){k=Math.min(k0,firm)+(k0-Math.min(k0,firm))*last.ease;pose(last.a);kept=wristExcess(hand.quaternion,side)<.02;if(kept)want={a:last.a,ease:last.ease};}
  if(!kept)for(const ease of [1,.5,0]){k=Math.min(k0,firm)+(k0-Math.min(k0,firm))*ease;let least=Infinity;
   for(const a of [0,.2,-.2,.4,-.4,.7,-.7,1,-1]){pose(a);const x=wristExcess(hand.quaternion,side);if(x<least-1e-4){least=x;best=a;}if(x<1e-4)break;}
   want={a:best,ease};if(least<.02)break;}
  // (and a new way taken eased, not in a frame and not at a rate snapped to: the turn about the line and the share of the hand's
  // turn held in the world follow what is wanted as a critically damped spring, at most 0.06 rad and a tenth a frame, its
  // speed changing by at most a fifth of that a frame: they set off and come to rest softly, as the rest of the arm does)
  const c=last?{...last}:{a:want.a,ease:want.ease,va:0,ve:0};
  const follow=(x,v,to,top)=>{const nv=Math.max(-top,Math.min(top,v+Math.max(-top*.2,Math.min(top*.2,.09*(to-x)-.6*v))));return [x+nv,nv];};
  if(last){[c.a,c.va]=follow(last.a,last.va||0,want.a,.06);[c.ease,c.ve]=follow(last.ease,last.ve||0,want.ease,.1);}
  chosen.get(avatar)[tag]=c;best=c.a;k=Math.min(k0,firm)+(k0-Math.min(k0,firm))*c.ease;}
 pose(best);
 globalThis.__canCanonicalProbe?.(avatar,null,null,'bring-final-pose',{side,tag,best,k,k0,firm});
 // (a hand turned other than it was carries its point elsewhere: the wrist moved again for it, the turn at the wrist kept;
 // up to five times, so a contact lands to a fraction of a millimetre: the torn tab hangs from the finger where it tore)
 for(let i=0;i<5&&pt;i++){const miss=aim.clone().sub(point());
  globalThis.__canCanonicalProbe?.(avatar,null,null,'bring-refinement',{side,tag,i,miss,aim,to,best,k});
  if(miss.length()<2e-4)break;to.add(miss);pose(best,false);}
 return d;
}
/** The hand's turn about the forearm's line moved into the forearm (the elbow's own twist, as the game turns it, and as
 *  tools/blender/drink-can.py bakes it): the hand's turn in the world is the same, the wrist bends and does not wring. */
export function twistIntoForearm(avatar,side,much=1){
 const hand=avatar.bones['hand'+side],elbow=avatar.bones['elbow'+side],a=hand.position.clone().normalize(),q=hand.quaternion;
 const d=q.x*a.x+q.y*a.y+q.z*a.z,t=new THREE.Quaternion(a.x*d,a.y*d,a.z*d,q.w);if(t.lengthSq()<1e-12)return;t.normalize();
 // (`much` of it: drink-beer.js takes it in as a contact comes on, not all in its first frame)
 if(much<1)t.slerpQuaternions(new THREE.Quaternion(),t.clone(),Math.max(0,much));
 elbow.quaternion.multiply(t);hand.quaternion.premultiply(t.invert());elbow.updateWorldMatrix(false,true);
}
/** A wrist (the hand's turn at it) brought within what a wrist does, where it is past it. */
export function holdWrist(q,side){
 _e.setFromQuaternion(q,'XYZ');const m=side==='R'?1:-1,c=(v,[lo,hi])=>Math.min(hi,Math.max(lo,v));
 _e.set(c(_e.x,WRIST[0]),m*c(m*_e.y,WRIST[1]),m*c(m*_e.z,WRIST[2]),'XYZ');q.setFromEuler(_e);
}
/** A wrist eased into what a wrist does (tools/blender/drink-can.py soft_wrist): within 0.15 rad of an end it comes to it more
 *  and more slowly, never past it; a little inside them, as the game samples between frames. */
export function softWrist(q,side,softness=.15){
 _e.setFromQuaternion(q,'XYZ');const m=side==='R'?1:-1,soft=(v,lo,hi,s=softness)=>v>hi-s?hi-s+s*Math.tanh((v-hi+s)/s):v<lo+s?lo+s-s*Math.tanh((lo+s-v)/s):v;
 _e.set(soft(_e.x,WRIST[0][0]+.03,WRIST[0][1]-.03),m*soft(m*_e.y,WRIST[1][0]+.03,WRIST[1][1]-.03),m*soft(m*_e.z,WRIST[2][0]+.03,WRIST[2][1]-.03),'XYZ');q.setFromEuler(_e);
}
/** How far a wrist (the hand's turn at it) is past what a wrist does (animate.js PALM.wrist, the right hand's terms; the
 *  left's turns about y and z are the right's mirror), radians, all its ways added. */
const WRIST=[[-.35,.5],[-.45,.45],[-1.1,1.25]],_e=new THREE.Euler();
export function wristExcess(q,side,margin=0){
 _e.setFromQuaternion(q,'XYZ');const v=[_e.x,side==='R'?_e.y:-_e.y,side==='R'?_e.z:-_e.z];
 return v.reduce((sum,x,i)=>sum+Math.max(0,WRIST[i][0]+margin-x,x-WRIST[i][1]+margin),0);
}

/** An idle can belongs to its authored holding pose, not a cup's generic waist hold. Only the right arm is sampled;
 * the ordinary body, head, free arm and sealed tab remain untouched. The real socket and original wrist constraint
 * make this the same physical rest from which the keyed performance starts. */
export function restCan(avatar,prop){
 const t=prop?.userData?.sealed&&!prop.userData.sealed.off?CAN_PARTS.open[0]:CAN_PARTS.drink[0];
 const sampled=referenceMeta?samplePose(t):null,reference=sampled?referenceForTarget(sampled,avatar.measure.k):null;
 for(const [name,track] of tracks)if(name==='shoulderR'||name==='elbowR'||name==='handR'){
  if(sampled)avatar.bones[name].quaternion.copy(sampled[name]);else avatar.bones[name].quaternion.fromArray(track.evaluate(t));}
 avatar.bones.shoulderR.updateWorldMatrix(true,true);
 const goal=avatar.bones.chest.localToWorld(reachAt('R',t,reference).multiplyScalar(avatar.measure.k));
 bring(avatar,'R',null,goal,1,true,0,'idle-can');softWrist(avatar.bones.handR.quaternion,'R');avatar.bones.handR.updateWorldMatrix(false,true);
 if(prop)placeCan(avatar,prop);
}

/**
 * The can drunk at time t (seconds into the motion), over the pose the animator has made, by `w`: the body from the waist
 * up as animated; the can in the right hand's socket; the rim brought onto this body's lower lip, and the hooked forefinger
 * onto the ring, where the motion keeps them. Returns the cues (canCues) and how far each contact was put right (`fix`).
 */
export function playCanDrink(avatar,prop,t,w=1,blend=null,under=null){
 const cues=canCues(t),fix={lip:0,ring:0,pocket:0,R:0,L:0},sampled=referenceMeta?samplePose(t):null,
  reference=sampled?referenceForTarget(sampled,avatar.measure.k):null;
 globalThis.__canCanonicalProbe?.(avatar,prop,t,'can-input',{sampled,reference,cues,w,blend,under:!!under});
 // (a new play of it, not the next frame: the ways the elbows took last time forgotten, so no play starts from another's)
 const lastT=played.get(avatar);if(lastT===undefined||Math.abs(t-lastT)>.1)chosen.delete(avatar);played.set(avatar,t);
 // (blended level by level where the move says how far in and out it is; the hands' level is the contacts' weight)
 const lw=blend?levelWeights(blend):null;if(lw)w=lw[2];
 // The actual-source layer owns entry and exit only. At full keyed ownership keep the original retarget, including
 // its off-lip wrist/world-turn relaxation; the procedural stable pole search must not replace the authored core.
 if(lw?.every(weight=>weight===1))under=null;
 globalThis.__canCanonicalProbe?.(avatar,prop,t,'can-weights',{w,lw,under:!!under});
 if(w<=0&&!(lw&&lw[0]>0))return {...cues,fix};
 // each wrist where the animated body's was, in this body's size, from its chest (a narrower body's arms, turned as his
 // were, crossed in front of it): the arm put there, the hand's turn kept
 // (while it blends in or out, what the motion's own pose would be put right by, by as much as it is blended: an arm half
 // way from the animator's pose is not pulled to where the motion's whole pose would have it, its elbow flipped over)
 const goals={};
 const back=M.reach&&(w<1||lw&&lw[0]<1)?held(avatar):null;poseAt(avatar,t,M.reach?1:lw||w,sampled);
 if(M.reach){
  const chest=avatar.bones.chest,k=avatar.measure.k;
  // (and the right one, as it goes to the mouth, from this body's lower lip: a bigger head's is further out)
  const mouth=M.reach.mouth?sampleTrack(M,M.contact.mouth,t):0,lip=mouth>0?lipOf(avatar):null;
  for(const side of ['R','L']){const goal=chest.localToWorld(reachAt(side,t,reference).multiplyScalar(k));
   globalThis.__canCanonicalProbe?.(avatar,prop,t,'raw-chest-goal',{side,goal,k,mouth,lip});
   if(side==='R'&&mouth>0)goal.lerp(avatar.bones.head.localToWorld(reachAt('mouth',t,reference).multiplyScalar(k).add(lip)),mouth);
   globalThis.__canCanonicalProbe?.(avatar,prop,t,'mixed-absolute-goal',{side,goal,k,mouth,lip});
   goals[side]=goal.sub(avatar.bones['hand'+side].getWorldPosition(_v));}
  // (the paths are the motion's body's in this body's size; what is not of this body's size put right: the can in the hand
  // and the hooked finger, near where they make a contact (the rim at the lip, the ring, the pocket))
  globalThis.__canCanonicalProbe?.(avatar,prop,t,'goals-before-size',{goals,mouth});
  if(prop)sizeContacts(avatar,prop,t,mouth,goals);
  globalThis.__canCanonicalProbe?.(avatar,prop,t,'goals-after-size',{goals,mouth});}
 // A can already displayed in its socket supplies the physical under-pose as well as its joint rotations. Let the
 // existing hand-level weight move that held object, rather than a leading upper-arm turn swinging a bent forearm
 // before the hand's level has begun. At full weight this is the same authored/retargeted target as the normal path.
 const underFrame=avatar.bones.shoulderR.parent;let heldTarget=null;
 if(under&&M.reach){
  const turn=avatar.bones.handR.getWorldQuaternion(new THREE.Quaternion()),S=canSocket(avatar.measure,prop),grasp=under.grasp.clone().applyQuaternion(S.quaternion).add(S.position);
  // Like the authored reach paths, both ends belong to the chest. The torso may carry that held pose while the hand's
  // delayed level is still at zero; a freely held can is not an external world-space contact holding the torso back.
  heldTarget={position:underFrame.worldToLocal(avatar.bones.handR.getWorldPosition(new THREE.Vector3()).add(goals.R).add(grasp.applyQuaternion(turn))),quaternion:underFrame.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(turn),elbow:underFrame.worldToLocal(avatar.bones.elbowR.getWorldPosition(new THREE.Vector3()))};
  under.startPosition??=heldTarget.position.clone();
 }
 if(back){back();poseAt(avatar,t,lw||w,sampled);}
 // The physical carry spans the existing upper-arm entry through the hands' completed entry. Averaging two offset
 // joint envelopes made a false early speed peak on a long lip-to-waist return. One eased path across their actual
 // combined window carries the point; the hand's turn retains its original delayed level. Both use the clip's clock,
 // with no independent handoff timer, and vanish into the unchanged full-weight authored target.
 const phase=x=>Math.max(0,Math.min(1,x)),carryIn=heldTarget&&blend?phase((blend.in-APART)/(APART+IN_HANDS)):w,carryOut=heldTarget&&blend?phase(blend.out/(OUT+APART_OUT)):1;
 const heldWeight=heldTarget&&blend?carryEnvelope(carryIn,APART+IN_HANDS,APART)*carryEnvelope(carryOut,OUT+APART_OUT,APART_OUT):w;
 for(const side of M.reach?['R','L']:[]){const hand=avatar.bones['hand'+side].getWorldPosition(new THREE.Vector3());
  // (the right hand's turn in the world kept, the can tipped as it was animated; the left's at the wrist, the arm being
  // another body's and the hand turning with it as a hand does, but for while it is hooked on the ring)
  // (the left hand's turn held in the world from well before it hooks the ring, as the path is put right for it: RING_NEAR,
  // or the hooked finger comes to the ring turned as another body's arm turns it, 20 mm off on Thao)
  // (and let go of as slowly after the tear, the tab in the hook: not dropped to the wrist's own turn in the frame it tears)
  const near=side==='L'?Math.max(cues.ring,sampleTrack(M,RING_NEAR,t)):cues.ring;
  const before=ARM.map(j=>avatar.bones[j+side].quaternion.clone());
  const underArm=side==='R'&&heldTarget?heldWeight:null;
  let goal=hand.add(goals[side]),much=w,firm=side==='R'?Math.max(cues.lip,sampleTrack(M,LIP_NEAR,t)):near*.4;
  if(side==='R'&&heldTarget){
   const S=canSocket(avatar.measure,prop),turn=underFrame.getWorldQuaternion(new THREE.Quaternion()).multiply(under.quaternion.clone().slerp(heldTarget.quaternion,w)),grasp=under.grasp.clone().applyQuaternion(S.quaternion).add(S.position);
   // The transfer owns source→authored rest; the original hand level owns the authored motion away from that rest.
   // Applying the transfer envelope to both added an early target-velocity peak and changed the keyed preparation.
   const graspLocal=under.position.clone().lerp(under.startPosition,heldWeight).addScaledVector(heldTarget.position.clone().sub(under.startPosition),w),chord=under.startPosition.clone().sub(under.position),length=chord.length();
   // A large source-to-hold join goes forward on the same everyday15% bow as an ordinary lift. A straight descent past
   // the shoulder folded the arm sharply even though the held point itself moved continuously. Time the bow by the
   // actual authored window phase, not a sine of an already-eased distance that bunches its bend into the middle.
   if(length>1e-4){const forward=new THREE.Vector3(0,0,1).addScaledVector(chord,-chord.z/chord.lengthSq());if(forward.lengthSq()>1e-8)graspLocal.addScaledVector(forward.normalize(),LIFT_ARC*length*Math.sin(Math.PI*carryIn*carryOut)**2);}
   const graspAt=underFrame.localToWorld(graspLocal);
   // The goal is already blended by the authored hand weight. Solve it completely; only discretionary roll/bias follows
   // the existing arm ownership, so a zero-weight layer cannot nudge or decompose an already valid displayed source.
   goal=graspAt.sub(grasp.applyQuaternion(turn));much=1;firm=1-w*(1-firm);
   avatar.bones.handR.quaternion.copy(avatar.bones.handR.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(turn));avatar.bones.handR.updateWorldMatrix(false,true);
  }
  const polePoint=side==='R'&&heldTarget?underFrame.localToWorld(under.elbow.clone().lerp(heldTarget.elbow,heldWeight)):null;
 globalThis.__canCanonicalProbe?.(avatar,prop,t,'main-before',{side,goal,much,firm,near,w,lw,underArm,polePoint,before,heldWeight});
  fix[side]=bring(avatar,side,null,goal,much,side==='R'?1:near,firm,side,underArm??(side==='L'?w:1),underArm!==null?{authority:underArm,polePoint}:false);
 globalThis.__canCanonicalProbe?.(avatar,prop,t,'main-after',{side,fix,w,underArm});
  // (the left, hanging or easy at his side, steadied where no contact holds it; by as much as the move is in, so it ends on the
  // animator's own arm)
  if(side==='L')steady(avatar,side,before,t,w*(1-Math.max(near,prop?.userData?.sealed?sampleTrack(M,POCKET_NEAR,t):0)));
  // (off the lip, the right wrist kept within what a wrist does, softly: the can a little less tipped on a body whose arm
  // will not turn it so, rather than the wrist bent past its end)
  const off=1-Math.max(cues.lip,sampleTrack(M,LIP_NEAR,t));   // (let go of over 0.3 s each side of the lip, as the rim is)
  if(side==='R'&&off>0){const q=avatar.bones.handR.quaternion,soft=q.clone();softWrist(soft,'R');
   globalThis.__canCanonicalProbe?.(avatar,prop,t,'soft-target',{q,soft,off,w,under:!!under});
   q.slerp(soft,off*(under?w:1));
   if(under&&wristExcess(q,'R')>0)holdWrist(q,'R');avatar.bones.handR.updateWorldMatrix(false,true);
   globalThis.__canCanonicalProbe?.(avatar,prop,t,'soft-after',{q,off,w,under:!!under});}}
 if(prop)placeCan(avatar,prop);
 const near=prop&&M.reach?.mouth?sampleTrack(M,M.contact.mouth,t):0;
 globalThis.__canCanonicalProbe?.(avatar,prop,t,'placed-before-contacts',{near,cues,fix,w});
 if(prop&&(cues.lip>0||near>0)){
  // the rim on the lip: this body's lip, the rim where the hand has put it. And near his mouth (the can coming to it, between
  // the pulls, leaving it) the rim where the motion's own was from its lip, in this body's size: the contact comes on and goes
  // off as the rim arrives and leaves, not pulled in early or let go of at once
  const head=avatar.bones.head,lip=head.localToWorld(lipOf(avatar).clone()),rim=prop.localToWorld(canRim(prop));
  // (and from the motion's own place to the lip itself over the last 0.3 s before the contact, and back after it: LIP_NEAR)
  const on=Math.max(cues.lip,sampleTrack(M,LIP_NEAR,t));if(on<1&&M.reach?.mouth)lip.add(madeRimOff(avatar,prop,t,reference).multiplyScalar(1-on));
  // The wrist path already owns the near-mouth body/socket adaptation. Applying that guide again here pulled the
  // authored counter-movement toward the head early. The rim solve begins with its existing widened lip approach.
  const contact=on*w;
 globalThis.__canCanonicalProbe?.(avatar,prop,t,'lip-target',{lip,rim,on,near,contact,w});
  // The approaching/leaving contact owns only this fraction of the arm. A full twist decomposition on its last tiny
  // positional correction left a visible forearm/wrist roll when that correction disappeared on the next frame.
  // Its discretionary elbow bias has that same ownership, so a vanishing contact cannot retain a finite pole pose.
  fix.lip=bring(avatar,'R',avatar.bones.handR.worldToLocal(rim.clone()),lip,contact,true,1,'lip',contact,false,contact);placeCan(avatar,prop);
 globalThis.__canCanonicalProbe?.(avatar,prop,t,'lip-after',{fix,contact,w});
 }
 const S=prop?.userData?.sealed;
 if(S&&!S.off)liftTab(prop,cues.tab);
 if(S&&!S.off&&cues.ring>0){
  // the hooked forefinger on the ring (lifted with the tab, open-can.js liftTab)
  const hook=avatar.bones.handL.localToWorld(new THREE.Vector3(...handPoint(avatar.measure,'L',HAND.hookAt))),ring=S.tab.localToWorld(S.ring.clone());
  S.lastFix=ring.clone().sub(hook).multiplyScalar(cues.ring*w);S.lastFixAt=t;
  fix.ring=bring(avatar,'L',hookLocal(avatar),ring,cues.ring*w,true,.4,'ring');
 }else if(S?.off&&cues.pocket>0){
  // the tab to this body's own shirt pocket, at its mouth (story-props.js pocketSpot: the pocket drawn on the shirt)
  // (and the hand still there as the motion takes it away, once the tab is in: let go of as the contact is, not at once)
  const pocket=pockets.get(avatar)||pockets.set(avatar,pocketMouth(avatar)).get(avatar);
  const hook=avatar.bones.handL.localToWorld(new THREE.Vector3(...handPoint(avatar.measure,'L',HAND.hookAt)));
  // (the hand turning with the arm as it is moved, its turn at the wrist kept, and held to what a wrist does: a hand putting
  // a thing in a pocket is not held to a turn in the world, and the elbow, sought round for one, would go from one side to
  // the other between frames as the hand lets go)
  fix.pocket=bring(avatar,'L',hookLocal(avatar),avatar.bones.chest.localToWorld(pocket.clone()),cues.pocket*w,false);
  // (eased into its ends, by as much as the pocket holds the hand: a hard stop at them stopped the hand dead in a frame)
  {const q=avatar.bones.handL.quaternion,soft=q.clone();softWrist(soft,'L');q.slerp(soft,Math.min(1,cues.pocket*w));}avatar.bones.handL.updateWorldMatrix(false,true);
 }else if(S?.lastFix&&t>S.lastFixAt&&t<S.lastFixAt+.25){
  // (torn off: what the hand was put right by on the ring, let go over a quarter of a second, not at once)
  const f=1-smooth((t-S.lastFixAt)/.25),hand=avatar.bones.handL.getWorldPosition(new THREE.Vector3());
  fix.ring=bring(avatar,'L',null,hand.clone().add(S.lastFix),f,true,.4,'ring');   // (the elbow on the way the ring had it, the hand held as firmly)
 }
 globalThis.__canCanonicalProbe?.(avatar,prop,t,'can-return',{cues,fix,w,lw});
 return {...cues,fix};
}

/** Each wrist's goal put right for the parts of a contact that are not in this body's proportion (the motion's own pose on
 *  the bones): the can, held in this body's socket, at the lip and under the hooked finger, the hooked finger itself, and the
 *  pocket drawn on this body's shirt. The motion's body would have them at its own, scaled by k/k0; this body has its own. */
const ringsHeld=new WeakMap();
function sizeContacts(avatar,prop,t,mouth,goals){
 // (each contact's weight between the motion's samples, not the nearest one's: the game plays the motion at twice its rate,
 // and a weight stepped every other frame shook the hand; motion.js kept no frame rate before 27 November 2026, and these never
 // came on for another body)
 const m=avatar.measure,m0=made(),f=m.k/m0.k,S=prop.userData?.sealed,x=Math.min(T.length-1,Math.max(0,t*M.fps)),i=Math.floor(x),j=Math.min(T.length-1,i+1),u=x-i;
 const at=data=>data[i]+(data[j]-data[i])*u;
 // (the hook on the ring eased off as its contact ends, past the moment the tab tears: the torn tab hangs from the finger, and
 // the hand let go of this body's hook all at once jumped 19 mm in a frame on Vy)
 const ring=S?at(RING_NEAR):0,pocket=S?at(POCKET_NEAR):0;if(mouth<=0&&ring<=0&&pocket<=0)return;
 const own=canSocket(m,prop,'R'),theirs=canSocket(m0,prop,'R'),handR=avatar.bones.handR.getWorldQuaternion(new THREE.Quaternion());
 globalThis.__canCanonicalProbe?.(avatar,prop,t,'size-locals',{f,x,i,j,u,ring,pocket,mouth,own,theirs,handR,m0k:m0.k});
 // (a point of the can, from the wrist: in this body's socket, less the motion's body's in this body's size)
 const held=p=>p.clone().applyQuaternion(own.quaternion).add(own.position).sub(p.clone().applyQuaternion(theirs.quaternion).add(theirs.position).multiplyScalar(f)).applyQuaternion(handR);
 if(mouth>0)goals.R.addScaledVector(held(canRim(prop)),-mouth);
 if(ring>0||pocket>0){
  const handL=avatar.bones.handL.getWorldQuaternion(new THREE.Quaternion()),hook=hookLocal(avatar).sub(new THREE.Vector3(...handPoint(m0,'L',HAND.hookAt)).multiplyScalar(f)).applyQuaternion(handL);
  goals.L.addScaledVector(hook,-Math.max(ring,pocket));
  if(ring>0){
   // (the ring's place on the can, in this body's socket against the motion's body's; from the tear, as it last was there)
   const rings=ringsHeld.get(prop)||{};if(!S.off){rings.v=held(S.ring.clone().applyMatrix4(S.tab.matrix)).applyQuaternion(handR.clone().invert());ringsHeld.set(prop,rings);}
   if(rings.v)goals.L.addScaledVector(rings.v.clone().applyQuaternion(handR),ring);}
  if(pocket>0){const chest=avatar.bones.chest.getWorldQuaternion(new THREE.Quaternion()),own=pockets.get(avatar)||pockets.set(avatar,pocketMouth(avatar)).get(avatar);
   madePocket??=pocketMouth({measure:m0,recipe:recipeFor(M.props?.can?.made?.name||'Nils Johansson')});
   goals.L.addScaledVector(own.clone().sub(madePocket.clone().multiplyScalar(f)).applyQuaternion(chest),pocket);}
 }
}

/** Where the motion's own rim was from its lower lip at time t (world, in this body's size and its head's turn): its wrist from the
 *  lip (the motion's `mouth` path) and the can in its socket, its hand turned as this body's now is. */
function madeRimOff(avatar,prop,t,reference){
 const m0=made(),s=canSocket(m0,prop,'R'),head=avatar.bones.head.getWorldQuaternion(new THREE.Quaternion());
 const can=canRim(prop).applyQuaternion(s.quaternion).add(s.position).applyQuaternion(avatar.bones.handR.getWorldQuaternion(new THREE.Quaternion()));
 return reachAt('mouth',t,reference).multiplyScalar(m0.k).applyQuaternion(head).add(can).multiplyScalar(avatar.measure.k/m0.k);
}

/** The can in the right hand's socket (the hand is where the motion has put it). */
export function placeCan(avatar,prop){
 const S=canSocket(avatar.measure,prop,'R');
 if(prop.parent!==avatar.bones.handR)avatar.bones.handR.add(prop);
 prop.matrixAutoUpdate=false;prop.matrix.compose(S.position,S.quaternion,_w.set(1,1,1));prop.matrixWorldNeedsUpdate=true;prop.updateMatrixWorld(true);
}
