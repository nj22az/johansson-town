import * as THREE from '/workspace/nj22az.github.io/johansson-town/vendor/three.module.js';
import {poseAvatarOnBicycle} from '/workspace/nj22az.github.io/johansson-town/src/avatars/bicycle-pose.js';
import {bicycleRiderFit} from '/workspace/nj22az.github.io/johansson-town/src/world/bicycle-fit.js';
import {seeded} from '/workspace/nj22az.github.io/johansson-town/src/avatars/recipe.js';
import {consumptionPhase,poseAvatarConsumption,drinkHeadTilt,heldGrip,canSocket} from '/workspace/nj22az.github.io/johansson-town/src/avatars/consume.js';
import {CAN_PARTS,playCanDrink,restCan,canEvents,levelWeights,forgetWays,holdWrist} from '/workspace/nj22az.github.io/johansson-town/src/avatars/drink-can.js';
import {beerMotion,beerStyleOf,playBeerDrink,restBeer,restTurn,beerFace,beerHand,BEER_HELD,beerPlan,beerPlanAt} from '/workspace/nj22az.github.io/johansson-town/src/avatars/drink-beer.js';
import {tearTab,pocketTab} from '/workspace/nj22az.github.io/johansson-town/src/avatars/open-can.js';
import {bodyLanguage,CONVERSATION_BIG} from '/workspace/nj22az.github.io/johansson-town/src/avatars/body-language.js';
import {createFootGrounder,createLieGrounder,createSoleFinder} from '/workspace/nj22az.github.io/johansson-town/src/avatars/foot-ground.js';
import {createSurfaceFootGrounder} from '/workspace/johansson-onsen-clearance/surface-foot-material-first-approach-v09-runtime.mjs';
import {FUN_POSES,STILL_AT} from '/workspace/nj22az.github.io/johansson-town/src/avatars/fun-poses.js';
import {PAIR_POSES,PAIR_ROLES,fitPair,solveRole,playPair,placePair} from '/workspace/nj22az.github.io/johansson-town/src/avatars/pair-poses.js';
export {FUN_POSES,STILL_AT,PAIR_POSES,playPair,placePair,fitPair};
import {createSeatSupport} from '/workspace/nj22az.github.io/johansson-town/src/avatars/seat-support.js';
import {gaitOf} from '/workspace/nj22az.github.io/johansson-town/src/avatars/gait.js';
import {DUTY_BELT} from '/workspace/nj22az.github.io/johansson-town/src/avatars/police-data.js';
import {bodyVolume,handShape,handOff,handPalm,handleAt,MITTEN} from '/workspace/nj22az.github.io/johansson-town/src/avatars/build.js';
import {storyProps,pocketSpot,PAPER,posedPoints} from '/workspace/nj22az.github.io/johansson-town/src/avatars/story-props.js';
import {MUSIC_MOVES,musicPose} from '/workspace/nj22az.github.io/johansson-town/src/avatars/music-moves.js';
import {EXPRESSIVE_POSES} from '/workspace/nj22az.github.io/johansson-town/src/avatars/expressive-poses.js';

/**
 * Moves a Shimanchu. There are no animation clips: every pose is a handful of joint
 * angles worked out here each frame, which is what lets one body do anything the town
 * asks of anybody -- walk, run, sit at a counter, pedal, wave, dance the kachāshī -- and
 * is what gives the cast its bounce. Everything eases toward its target, so a change of
 * mind is a movement, not a snap.
 *
 * Angles: the body faces +z. A negative x on a thigh or shoulder swings the limb
 * forward; a positive x on a knee or elbow folds it; z on a shoulder lifts the arm out
 * to that side (left positive, right negative).
 */
const JOINTS=['hips','spine','chest','neck','head','shoulderL','elbowL','handL','shoulderR','elbowR','handR','thighL','kneeL','footL','thighR','kneeR','footR'];
const JOINT_AT=Object.freeze(Object.fromEntries(JOINTS.map((j,i)=>[j,i])));
const env=(t,d)=>t<0||t>d?0:Math.sin(Math.PI*Math.min(1,t/d));
const TIC_TIME={glance:1.4,sky:1.6,nod:1,hum:2.4,watch:1.8,hair:1.4,kick:.8,skip:1.1};
const ease=(t,d,edge=.25)=>Math.min(1,t/edge,(d-t)/edge);
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
/** A big move (kneeling down, a deep bow): in over `a` seconds and, when it has an end, out over `b`, eased at both ends. */
const inOut=(t,d,a,b=a)=>smooth(Math.min(t/a,d===Infinity?1:(d-t)/b));
/** A critically damped follow (SmoothDamp, Game Programming Gems 4): x toward `goal` at rate `omega` (1/s), `v` its speed;
 *  eased out of rest and into the goal, no overshoot, stable at any step. Returns [x, v]. */
const follow=(x,v,goal,omega,dt)=>{const k=omega*dt,e=1/(1+k+.48*k*k+.235*k*k*k),c=x-goal,u=(v+omega*c)*dt;return [goal+(c+u)*e,(v-omega*u)*e];};
/**
 * The drag hierarchy (follow-through-overlapping, "The Drag Hierarchy"; docs/ANIMATION-STANDARD.md rule 5): the root (hips,
 * spine) leads; the chest, neck, head and upper arms follow their targets LAG behind it, while it moves (a move that leaves
 * the root still has nothing for them to follow: they answer at once, as the game must within 100 ms, game-development); the
 * forearms and hands LAG behind them; the fingers' grip LAG behind those. 7 game frames: inside the guideline's 2-4 frames
 * at 24 fps (5-10 at 60), and the upper arms still answer within about a tenth of a second. Each joint plays the target it
 * had that long ago, out of HISTORY frames kept (enough for the grip's 0.35 s at 144 frames a second); its own follow, and
 * so its ease and its settle (no overshoot), are as they were. The legs keep no lag: a foot on the floor or a seat under the
 * hips holds them (a contact pins them, and the overlap gives way to it).
 */
const LAG=7/60,HISTORY=64;
/** Moves whose hands were keyed on arcs made without the drag: with the forearm a lag behind the upper arm, Heart's, HoldOn's
 *  and IdolDance's hands go round past a half circle, Facepalm's, Flex's and Swoon's come back flatter than comedy's 30%, the
 *  dances' strums flatten (the principles audit, 27 November 2026). They play without the drag until their arcs are keyed again
 *  with it in (the standard's stage 2): it goes off as one starts (at once, when the body has been still: nothing it shows
 *  changes then), and comes back, eased, once it is over. */
const ARCS_WITHOUT_DRAG=new Set(['Talk','Jump','Fidget','SitPresentFood','Heart','HandsOnHips','EvilLaugh','Kachashi','IdolDance','AirGuitar','DramaFinish',
 'HoldOn','FrozenAbsurd','TorchOff','Facepalm','HideFace','Swoon','Flex','Fight:A']);
const DRAG_LEVEL=Object.freeze(JOINTS.map(j=>['chest','neck','head','shoulderL','shoulderR'].includes(j)?1:['elbowL','elbowR','handL','handR'].includes(j)?2:0));
/** From one way of being to another (standing, walking, running, sitting, climbing), the body's own pose fades from where it
 *  was over this long, eased: stopping and standing up are movements (the walk's stop stepped by all its speed in a frame).
 *  So does a move cut off before its end (stopped, or another played over it): it let go of its pose in a frame, and the
 *  drag carried that step into the frames after (a garment set's points jumped 20 cm, tests/avatar-wardrobe-sets). */
const FADE=.32;
/** The stance under a move (gait.js carry: the hands in the pockets, or clasped behind the back): an arm the move takes comes
 *  out of it from the move's first frame, on an eased curve `out` of the move's length long (between `outMin` and `outMax`
 *  seconds), and goes back into it over the move's own last `back` of its length (between `backMin` and `backMax`), so the
 *  whole arm is in the stance again as the move ends; an arm a held move had goes back over `backMax` once it is let go.
 *  From behind the back the upper arm swings out by up to `swing` radians on the way, clear of the back. */
const STANCE=Object.freeze({out:.3,outMin:.15,outMax:.3,back:.4,backMin:.17,backMax:.35,swing:.2});
/** An eased curve from p0 (going at m0 per unit of u) to p1 (at rest), at u (0..1): the value, and its rate per unit of u. */
const hermite=(p0,m0,p1,u)=>{const u2=u*u,u3=u2*u;return [(2*u3-3*u2+1)*p0+(u3-2*u2+u)*m0+(-2*u3+3*u2)*p1,(6*u2-6*u)*p0+(3*u2-4*u+1)*m0+(-6*u2+6*u)*p1];};
/** A keyed curve (pose to pose: straight-ahead-pose-mastery): `keys` are [t, value, slope] in time order, a cubic hermite
 *  between each two (the slope per second; 0, a rest, where it is left out; 'auto' through the keys either side, as a
 *  breakdown passes through); held at the first and the last outside them. */
function keyed(t,keys){
 if(t<=keys[0][0])return keys[0][1];
 const slope=i=>{const k=keys[i];if(k[2]!=='auto')return k[2]||0;const a=keys[Math.max(0,i-1)],b=keys[Math.min(keys.length-1,i+1)];return (b[1]-a[1])/(b[0]-a[0]);};
 for(let i=1;i<keys.length;i++){const t1=keys[i][0];if(t>t1)continue;
  const t0=keys[i-1][0],h=t1-t0,u=(t-t0)/h,u2=u*u,u3=u2*u;
  return (2*u3-3*u2+1)*keys[i-1][1]+(u3-2*u2+u)*slope(i-1)*h+(-2*u3+3*u2)*keys[i][1]+(u3-u2)*slope(i)*h;}
 return keys.at(-1)[1];
}
/**
 * Anticipation for the procedural moves (anticipation-mastery; docs/ANIMATION-STANDARD.md rule 2): before a move's action the
 * body goes the other way first. The action is read from the move itself when it starts: its pose is tried at times through
 * its first half, and where it first comes nine tenths of the way to the furthest it goes (the action's length, A) the
 * turn of every joint from the body's pose under it is its direction. The move then waits WIND.lead of A (0.08-0.3 s),
 * easing every joint of the trunk and the arms the other way by `everyday` (calm) or `comedy` (pushed) of that turn, and
 * plays on from its start, a little quicker so it ends when it would have, the wind-up let go over its first `release` of A.
 * The head and the neck lead instead (the eyes go first) unless they make most of the move. Never into the body: an upper
 * arm is not brought in against the side, an elbow never straightens past straight. The wind-up begins in the move's first
 * frame, so a move the player asks for answers at once. Only the moves in WIND_ON, so far, and not sat.
 */
const WIND=Object.freeze({lead:.4,leadMin:.08,leadMax:.3,release:.6,everyday:.15,comedy:.35,look:.3,least:.05,
 tries:10,within:1.2});
/** The moves that wind up so far: those where the wind-up read from the move gives a counter-movement the audit passes and
 *  breaks nothing else (tools/animation-audit.mjs on every move, 27 November 2026). On the others it is too small (an arm
 *  raised from the side has no room to go the other way without going into the body: Wave, Talk, ScratchHead), or it bows
 *  a hand's path past a half circle (HairTuck, ShakeFists, WriteAbove, Flex), or it starts every level together (Bow, Fist,
 *  Hurt, EnkaReach): those need their own wind-ups (the standard's stage 2). Never the pair roles, the swings, eating and
 *  drinking, or lying down. */
const WIND_ON=new Set(['HeelRock','PickUp','Tackle','Hop','EvilLaugh','SwitchHigh','HeroicPride','DeepThinker','Heartbreak',
 'BattleRage','BashfulPose','BowDeep','FingerStop','Tape','Offer','Reach','CordWrapped','BasketHead','PointLaugh','Sneak','Fume',
 'Eyeroll','Seethe']);
/**
 * The trunk's wind-up (the standard's stage 3; anticipation-mastery), for the moves whose arm rises from the side: an arm that
 * hangs has no room to turn the other way in its own joints without going into the body (the hand went back 0-5 mm of the
 * 10-37 mm needed), so the counter-movement is the chest's, a dip of the shoulder as an animator would key it. The chest
 * leans, dips or turns so that it carries the hand back along the line of its action by `share` of how far the hand goes
 * (everyday's calm; comedy's pushed, "big preparation for big payoff", playfulness-fun), the arm adding its own swing only
 * where that goes back along the line and away from the body (the upper arm forward or back, or out from the side, never in;
 * the elbow toward straight, as a forearm trails): a weighted least-squares solve on the body's own bones (`cost`: the chest
 * is where it comes from, the arm dearer), within `most` (radians) of each joint, once, as the move starts.
 * - Not the spine: a root that moves only for the wind-up stops long before the rest of the body (the overlap's first rule:
 *   the root stops first, the others 5-10 frames after), and the drag holds the chest a level behind a moving root, which
 *   spread the dip so thin that it went slower than a tenth of the action's top speed and did not read as a movement.
 * - In over `lead` of the action (`leadMin`-`leadMax` s), held at the bottom for `hold` of it ("full crouch with held pose
 *   before launch"), let go over `release` of it as the action goes; the move waits for it and plays on a little quicker.
 * - Never into the body: the part of the dip that would carry a hand into the body beside it (within `near` metres of a body
 *   1.6 m tall) is taken out of the goal, by the body's surface there; the lean alone swings a hand hanging below the chest in.
 * - The head keeps level (`level` of the chest's tilt) and leads, as the eyes go first, unless it is what moves.
 */
const TRUNK=Object.freeze({lead:.2,leadMin:.08,leadMax:.12,hold:.4,release:.8,share:Object.freeze({everyday:.115,comedy:.15}),
 most:Object.freeze({spine:.2,chest:.28,shoulder:.3,elbow:.15}),cost:Object.freeze({spine:1,chest:1.5,shoulder:3,elbow:4}),level:.7,near:.08,keep:.3,trail:.05,rooted:.05,clear:.01});
/** The moves that wind up with the trunk (TRUNK): those where it passes the audit's anticipation on a body it failed on, or
 *  takes another failure off, and adds none (tools/animation-audit.mjs on every move). Laugh, Talk, Bow, HeelRock, HairTuck
 *  and DramaFinish want their own: with it the hands' paths bow past a half circle or flatten (Laugh, Talk, HairTuck), or the
 *  levels start out of order (HeelRock, DramaFinish). Bow's, from the spine since its own bow is (TRUNK.rooted), passes on
 *  Johansson and Sverker but flattens his head's lean back into a straight 10 cm stroke and starts Vy's levels together. */
const WIND_TRUNK=new Set(['Wave','Point','ScratchHead','ChinTap','CollarTug','Clap','Kachashi','Shrug','Talk']);
/** A move's own share and hold at the bottom of its wind-up (TRUNK's otherwise): the kachāshī's hold is its beat; a shrug's
 *  shoulders sink and stay down a moment before they go up; talk's dip is small and does not stay, but for hands held behind
 *  the back (`behind`: they stay there through the wind-up, so the dip alone is the counter-movement), and a point's is
 *  quicker (stage 4). */
const TRUNK_OWN=Object.freeze({Kachashi:Object.freeze({hold:.35}),Shrug:Object.freeze({hold:.5}),Talk:Object.freeze({hold:0,behind:.12,share:.1}),Point:Object.freeze({hold:.3})});
/** The everyday moves whose arm rises from the side at a natural pace (timing-principle-mastery: 8-12 frames at 24 fps,
 *  "Standard (natural movement)"; calm-relaxation): in over RISE_TIME[0] and out over RISE_TIME[1] seconds, eased, where the
 *  other moves ramp in a quarter of a second (4-6 frames at 24 fps, "Quick (snappy responses)", which no everyday move is),
 *  and from where the arm hangs; the clap's hands come together more deliberately (RISE_OWN). The trunk's wind-up needs it:
 *  against a raise that quick, a calm dip moves slower than a tenth of the raise's top speed, under what reads as a movement. */
const RISE=new Set(['Wave','ScratchHead','ChinTap','CollarTug','Point','Clap','Talk']),RISE_TIME=Object.freeze([.4,.3]),RISE_OWN=Object.freeze({Clap:Object.freeze([.5,.3]),Talk:Object.freeze([.5,.3])});
/**
 * Squash on impacts (squash-stretch-mastery: "Required on every impact", "Jump arcs: stretch on ascent, squash on landing",
 * "Timing amplifies squash/stretch: Fast impacts demand more squash", "Deformation should ease in/out, never snap"; the
 * standard's rule 1 and section 2: everyday 2-5%, comedy 10-20%, volume kept). An impact is read as the principles audit reads
 * it: the hips (in the body's own frame over its floor, so a ferry's roll, a staircase or a teleport is not one) falling
 * `fall` m/s or faster within the last `within` seconds and coming to a stop (under `stop` m/s); a step faster than `teleport`
 * m/s is a jump of the scene, not a fall. It is taken as the fall starts to brake (`brake` m/s/s, the feet meeting the floor or
 * the seat: no free fall brakes) or, failing that, as it stops; once a fall. A landing the scene flies (s.airborne ending) is one too. The waist takes it: the
 * spine shortens along itself by s about the hips (what is above it settles down onto them) and widens by 1/sqrt(1-s), and
 * the chest takes the inverse, so the head, the arms and what they hold keep their shape and every bone's x*y*z stays 1.
 * The amount is set by how fast the fall was, from `slow` to `hard` m/s, within the register's band pulled a little in from its
 * edges (`everyday`, `comedy`); it comes in over `in` seconds, eased (peaking 4 game frames after the stop, as the chest goes
 * on down after the hips have stopped: follow-through-overlapping, "Jump landing: body compresses"), and goes out over the
 * register's `out`: everyday a long soft settle (calm-relaxation), comedy past rest into a stretch of `rebound` of it and
 * back (playfulness-fun: "overshoot, wobble and settle").
 */
const SQUASH=Object.freeze({fall:.3,stop:.05,within:.1,teleport:5,brake:6,slow:.3,hard:1.5,in:.067,
 everyday:Object.freeze([.025,.045]),comedy:Object.freeze([.11,.17]),out:Object.freeze({everyday:.32,comedy:.16}),rebound:.3,back:.22});
/**
 * Jump (everyday; the standard's stage 4), keyed pose to pose on the legs, and the hips' path from them.
 * - On the floor the legs are a squat keyed by its thigh swing (`squat`, radians): the ankle under the hip and the sole flat,
 *   so the feet neither slide nor tip, and the hips exactly as low as that squat brings them (the grounder plants the feet).
 *   Down into a crouch in `down` s (anticipation-mastery: "Jump preparation: full crouch"; 37% of the action here, the 1:2 of
 *   the guideline; and squash-stretch-mastery's "compress before explosive movement": the crouch's stop is an impact, SQUASH);
 *   open at `speed` rad/s as it pushes off in `launch` s, the knees still bent as the feet leave (`squat.off`), as a jump's do.
 * - In the air the hips fly a parabola from the take-off's place and speed for `flight` s (its top more than twice the crouch,
 *   so the rise is the action; a little long, exaggeration-mastery's "Exaggerated apex hang time"), `clear` m/s clear of the
 *   legs at either end so the feet leave and meet the floor once. The legs straighten, point (`point`) and tuck a little,
 *   then reach for the floor flat and close as it lands, at the speed it fell (both where the soles were measured as it
 *   started: `calibrate`), down into a squat to take it (`absorbFor` s: SQUASH's impact as the fall brakes) and up to standing
 *   (`recover`). The legs and the hips' height are the move's own curves, not followed (they are what the feet are held to).
 * - Secondary action (secondary-action-mastery): the arms swing back in the crouch and up over the head as it leaves (held
 *   there a moment at the top: the story pose), out for balance as it lands; the left `lag` s after the right and `follow` of
 *   its swing (solid drawing: no twins). The trunk leans into the crouch and the landing and comes up out of it over the push
 *   and `arch` s into the air; the head leads, looking up (the eyes go first). The upper body follows as the animator does.
 * - Its overlap fails and is kept so: a planted foot holds its knee to its thigh, which start together.
 * A jump the scene flies (the player's, characters.js: s.airborne from its first frame) answers at once, with no crouch (the
 * game answers within 100 ms): the legs push off pointed and tuck, and reach for the floor a little bent (`hard.reach`) with
 * the feet at the scene's floor. Its stop is the impact, and after it the knees give on from `hard.give` m/s, slowing into a
 * squat as deep as the speed it came down at asks (`hard.depth`: of L, a + b*v within c..d), and stand. Running, the legs are
 * the run's.
 */
const JUMP=Object.freeze({down:.15,launch:.072,flight:.55,absorbFor:.1,recover:.28,reach:.08,speed:9,clear:.12,point:.2,lag:.12,follow:.85,arch:.1,
 squat:Object.freeze({crouch:.52,off:.3,air:.05,tuck:.15,absorb:.62}),
 hard:Object.freeze({reach:.2,give:.5,depth:Object.freeze([.05,.02,.06,.16]),absorbFor:.16,recover:.36}),tuck:.15,
 spine:Object.freeze([.1,-.03,.08]),chest:Object.freeze([.25,-.08,.18]),head:Object.freeze([-.2,.05,-.12])});
/** How long Talk's sway takes to come in, once its hands are up (seconds). */
const TALK_SWAY=.5;
/** Comedy's moves, whose wind-up is pushed (the town's register, the standard's section 2). */
const PUSHED=new Set(['EvilLaugh','WindUp','Tackle','Stomp','HeelKick','Tada','Cheer','CupHands','CoinToCheek','BowDeep','BowWalk',
 'KneelHug','PoleFlick','Peek','BannerUp','FanWild','HoldOn','FingerStop','Tape','Offer','Reach','LieKnead','GrenadeCoin','Aim',
 'HoldUp','HoldUpStraws','Call','WriteAbove']);
const LEG_SET=new Set(['thighL','kneeL','footL','thighR','kneeR','footR']);
/** How long a seat's soft edge takes to harden once the body is still on it (seat-support.js). */
const SEAT_SETTLE=.3;
/** The right arm and the head, as consume.js poses them for a bite or a sip: eased in from where the animator had them and
 *  out back to it (at `CONSUME_RATE`, a critically damped follow), never there in a frame. */
const CONSUME_JOINTS=Object.freeze(['shoulderR','elbowR','handR','head']),CONSUME_RATE=9;
/** A keyed drink hands its actual upper-body pose to the next sip, or back to the ordinary pose, over a quiet eased beat. */
const HANDOFF=.35,HANDOFF_RELEASE=1,HANDOFF_JOINTS=Object.freeze(['spine','chest','neck','head','shoulderL','elbowL','handL','shoulderR','elbowR','handR']);
const DRINK_HOLD_ACTIONS=new Set(['Sit','Stand','Idle','Talk','Listen']);
/** Face down, how far the head is raised (radians, neck and head together) so its cheek, the widest thing on
 *  them, rests on the ground beside the chest rather than holding it up off it. */
const PRONE_LIFT=m=>Math.asin(THREE.MathUtils.clamp((m.Rh*m.headSX*1.04-m.depth/2)/(m.headCentre-m.neckY),0,.9));
const _pose=new THREE.Vector3();
/** KneelHug's kneel at a seat 0.5 m high whose front edge is 0.38 m before the mark (Umi-no-yu's massage chair; its back
 *  0.43 m behind that edge): the thighs upright, the knees on the floor and the toes tucked under; leaning over the seat from
 *  the hips, the head laid on its right cheek on the seat with the face turned to the left, the right forearm along the
 *  seat, the left arm round its front. The arms are written for the right side (armTo mirrors the left). */
const KNEEL=Object.freeze({hips:.3,spine:.1,chest:.24,neck:.4,head:[.5,1.45,0],thigh:0,knee:2.1,foot:-.28,
 armR:[-1.7,.03,-.37,-.39],armL:[-.19,.34,-.47,-1.19],handR:[0,0,0],handL:[0,0,0]});
/** LieKnead on the back: the knees up and the feet flat on the floor. */
const KNEAD=Object.freeze({thigh:-.7,knee:1.92,foot:.35});
/** On the back, how far the neck and head bend forward (radians, together) so the back of the head (with its hair) and the
 *  back both rest on the floor: the head is far bigger than the body is deep. */
const SUPINE_LIFT=m=>Math.asin(THREE.MathUtils.clamp((m.Rh*1.085-m.depth/2)/(m.headCentre-m.neckY),0,.9));
/**
 * Carried like a plank, the body rests on the carriers' mittens by its underside: the drawn skin and clothes of the torso
 * (every point of them carried by the hips, spine and chest only: not the arms, the head or the legs), each point where its
 * bones put it this frame. Returns the lowest of them in the frame of the root's parent.
 */
function createUndersideFinder(avatar){
 const torso=new Set(['hips','spine','chest']),point=new THREE.Vector3(),sum=new THREE.Vector3(),inverse=new THREE.Matrix4();
 let signature='',bones=[],samples=[];const placed=[];
 function refresh(){
  const meshes=avatar.root.children.filter(o=>o.isSkinnedMesh&&o.visible&&!o.name.includes('outline')),key=meshes.map(o=>o.uuid).join('/');
  if(key===signature)return;signature=key;bones=[];samples=[];
  const slot=new Map(),unique=new Set(),slotOf=bone=>{if(!slot.has(bone)){slot.set(bone,bones.length);bones.push(bone);}return slot.get(bone);};
  for(const mesh of meshes){
   const {position,skinIndex,skinWeight}=mesh.geometry.attributes;if(!skinIndex||!skinWeight)continue;
   for(let i=0;i<position.count;i++){
    const parts=[];let own=true;
    for(let k=0;k<4;k++){const w=skinWeight.getComponent(i,k);if(w<1e-3)continue;const bone=mesh.skeleton.bones[skinIndex.getComponent(i,k)];if(!torso.has(bone.name)){own=false;break;}
     parts.push([slotOf(bone),w,point.fromBufferAttribute(position,i).applyMatrix4(mesh.bindMatrix).applyMatrix4(mesh.skeleton.boneInverses[skinIndex.getComponent(i,k)]).clone()]);}
    if(!own||!parts.length)continue;
    const id=parts.map(([b,w,p])=>b+':'+w.toFixed(3)+':'+p.toArray().map(v=>v.toFixed(4)).join(',')).join('/');if(unique.has(id))continue;unique.add(id);samples.push(parts);
   }
  }
 }
 return ()=>{
  refresh();const parent=avatar.root.parent;avatar.root.updateMatrixWorld(true);
  if(parent)inverse.copy(parent.matrixWorld).invert();else inverse.identity();
  bones.forEach((bone,i)=>{(placed[i]??=new THREE.Matrix4()).multiplyMatrices(inverse,bone.matrixWorld);});
  let lowest=Infinity;
  for(const parts of samples){sum.set(0,0,0);let total=0;for(const [b,w,p] of parts){sum.addScaledVector(point.copy(p).applyMatrix4(placed[b]),w);total+=w;}lowest=Math.min(lowest,sum.y/total);}
  return lowest;
 };
}
/** Nelder–Mead from a fixed start: the same answer every time. */
function minimise(f,x0,step=.25,iterations=320){
 const n=x0.length;let S=[x0.slice()];for(let i=0;i<n;i++){const x=x0.slice();x[i]+=step;S.push(x);}let F=S.map(f);
 for(let it=0;it<iterations;it++){
  const o=S.map((_,i)=>i).sort((a,b)=>F[a]-F[b]);S=o.map(i=>S[i]);F=o.map(i=>F[i]);
  const c=new Array(n).fill(0);for(let i=0;i<n;i++)for(let j=0;j<n;j++)c[j]+=S[i][j]/n;
  const at=k=>c.map((v,j)=>v+k*(S[n][j]-v)),r=at(-1),fr=f(r);
  if(fr<F[0]){const e=at(-2),fe=f(e);if(fe<fr){S[n]=e;F[n]=fe;}else{S[n]=r;F[n]=fr;}}
  else if(fr<F[n-1]){S[n]=r;F[n]=fr;}
  else{const k=at(.5),fk=f(k);if(fk<F[n]){S[n]=k;F[n]=fk;}else for(let i=1;i<=n;i++){S[i]=S[i].map((v,j)=>S[0][j]+.5*(v-S[0][j]));F[i]=f(S[i]);}}
 }
 let best=0;for(let i=1;i<=n;i++)if(F[i]<F[best])best=i;return S[best];
}
/**
 * The moves whose mittens go to a place on the body itself -- the cheek, the sides of the neck, the edges of the face, together
 * before the chest -- are worked out for each body, once (heads, shoulders and arms differ from one resident to the next): the
 * arm's angles that put the middle of the mitten there, with the forearm kept out of the head and the chest. A place is on
 * the head ([direction from its centre in its own frame, then how far off its surface], with the head turned as the move
 * turns it: neck, head) or in the body's own frame at rest (`at`, from its measures). `seed`: the pose for Mr Fujita, written
 * for the right arm; the left arm is the mirror unless it has its own.
 */
/** How hard the solver turns a palm to what it is laid on (`palm`), against the cost of a centimetre off the place: a palm
 *  30° off its way costs what 2 cm off the place does. And how far a wrist turns (the right hand's terms, radians, the move's
 *  own turn of the hand and the solver's together): toward the little finger and the thumb (x), the palm over, on top of the
 *  forearm's own twist (y: a forearm turns its hand half round, the elbow's twist a little over two thirds of that), the
 *  palm toward the forearm and back (z). */
/** The moves whose hands are fists, or closed round what they hold up (how far each closes, build.js grip): the fist pumped
 *  up, the boxer's guard, the fists under the chin, the uchiwa's handle and the left fist at the belly, the coin's grenade
 *  and the fist before the chest, the coin at the cheek, the hair dryer aimed, the screwdriver and the straws held up.
 *  (The mitten was a fist in every move; the hand is open unless a move closes it.) */
const FISTS=Object.freeze({Fist:{R:1},Jab:{L:1,R:1},JabL:{L:1,R:1},HeelKick:{L:1,R:1},FanWild:{L:1,R:1},BannerUp:{R:1},GrenadeCoin:{L:1,R:.6},
 CoinToCheek:{R:.6},Aim:{R:1},HoldUp:{R:1},HoldUpStraws:{R:1}});
/** How hard a hand laid on something is kept on it, where its place is out of reach (or the palm's turn lifts it): a
 *  centimetre off it costs what 1.4 cm off the place does. */
const CONTACT=200;
/** The torch's body, round which the fist closes (story-props.js buildTorch). */
const TORCH_RADIUS=.016;
const PALM=Object.freeze({weight:.3,wrist:Object.freeze([[-.35,.5],[-.45,.45],[-1.1,1.25]])});
const _t=new THREE.Vector3();
const REACH=Object.freeze({
 CupHands:{head:[.2,0,0],R:{at:m=>[-m.hand*.95,m.shoulderY-.085*m.k,m.depth/2+.12*m.k],seed:[-.5,.83,-.15,-1.81,-.03],hand:[.63,0,.2]}},
 CoinToCheek:{head:[.06,0,-.24],R:{head:[-.72,-.45,.55,.05],seed:[-1.55,.72,-.72,-1.55]},L:{head:[-.45,-.72,.62,.07],seed:[-2.19,.45,.89,-.82,-.02]}},
 HoldOn:{head:[.05,0,0],headClear:.003,R:{at:m=>[-(m.armR*1.08+.1*m.k),m.shoulderY+.09*m.k,.045*m.k],elbow:m=>[-(m.shoulderX+.05*m.k),m.shoulderY+.015*m.k,.24*m.k],seed:[-1.66,.47,-.2,-2.53,.55]}},
 Peek:{neck:.2,head:[-.14,0,0],R:{head:[-.8,-.1,.75,.065],seed:[-1.67,.82,-.73,-.88]}},
 GrenadeCoin:{head:[.08,0,0],R:{head:[-1,-.35,.25,.08],seed:[-1.63,.19,-1.01,-1.64]},L:{at:m=>[0,m.shoulderY-.1*m.k,m.depth/2+.13*m.k],seed:[-.89,.96,.19,-1.48]}},
 BannerUp:{head:[-.08,0,0],R:{at:m=>[-(m.Rh*m.headSX+.09*m.k),m.headCentre+.03*m.k,.06*m.k],seed:[-2.98,.1,-.21,-.01]}},
 HoldUp:{R:{at:m=>[-.04*m.k,m.headCentre-m.Rh*m.headSY*1.2,m.Rh*1.35],seed:[-1.29,.59,.18,-1.26]}},
 // Aim: the right arm straight out ahead (AIM_RIGHT, as armTo turns it); the left mitten under the middle of that
 // forearm, a forearm's thickness below it, wherever this body's arm puts it.
 Aim:{only:'L',L:{at:m=>{const e=new THREE.Euler(AIM_RIGHT[0],AIM_RIGHT[1],AIM_RIGHT[2]),d=new THREE.Vector3(0,-1,0).applyEuler(e);
   return [-m.shoulderX+d.x*(m.upper+m.fore*.5),m.shoulderY+d.y*(m.upper+m.fore*.5)-m.armR*1.1,d.z*(m.upper+m.fore*.5)];},seed:[-1.12,.84,.5,-.72],hand:[-.7,0,0]}},
 HoldUpStraws:{R:{at:m=>[-(m.Rh*m.headSX+.06*m.k),m.headCentre-m.Rh*m.headSY*1.13,m.Rh*1.25],seed:[-.95,.08,-.35,-1.56]}},
 // ---- Fujita's Back (story v7). A place carried by a bone (`on`: the bone, and the place in the body's frame at rest) is
 // found with the body in the move's own pose (`pose`), so a mitten lands on the small of a bent back or on a knee.
 // The right mitten flat on the small of the back, the fingers across the spine (BentStuck, CrabWalk, CarriedBent).
 BentBack:{pose:()=>bentJoints('stand'),neck:-.12,head:[-.26,0,0],only:'R',R:{touch:true,on:['hips',(m,v)=>onBack(m,v,-1,.32)],seed:[.55,-.35,-.25,-1.75,0],hand:[.35,0,0]}},
 // Shuffling, or carried, both mittens on the small of the back (CrabWalk, CarriedBent): the left one too.
 BentBackL:{pose:()=>bentJoints('stand'),neck:-.12,head:[-.26,0,0],only:'L',L:{touch:true,on:['hips',(m,v)=>onBack(m,v,1,.32)],seed:[.55,.35,.25,-1.75,0],hand:[.35,0,0]}},
 // In the massage chair, both mittens on the thighs by the knees: curled over them, and half uncurled (ChairUncurl).
 ChairCurl:{pose:()=>chairJoints(1),R:{touch:true,on:['thighR',m=>[-m.hipX,m.hipY-m.thigh*.78,m.legR*1.15+handOff(m,-.05)]],seed:[-.9,.1,-.1,-.6,0],hand:[-.2,0,0]}},
 ChairHalf:{pose:()=>chairJoints(1-UNCURL.half),seedFrom:'ChairCurl',R:{touch:true,on:['thighR',m=>[-m.hipX,m.hipY-m.thigh*.62,m.legR*1.15+handOff(m,-.05)]],seed:[-.5,.1,-.1,-.6,0],hand:[-.2,0,0]}},
 // Stuck twisted in the chair, the left mitten pressed to the small of the back (FrozenAbsurd).
 // ...and the right arm flung up at the dark, the mitten above and out beside the head (clear of it).
 AbsurdUp:{neck:.05,head:[-.08,-.3,-.2],only:'R',R:{at:m=>[-(m.Rh*m.headSX+.16*m.k),m.headCentre+m.Rh*.75,.05*m.k],seed:[-2.6,.1,-.5,-.25,0]}},
 AbsurdBack:{pose:()=>absurdJoints(),only:'L',L:{touch:true,on:['hips',(m,v)=>onBack(m,v,1,.3)],seed:[.5,.35,.25,-1.75,0],hand:[.35,0,0]}},
 // Carrying furniture (or a man stiff as a plank): the forearms forward under the load at the waist, the mittens a
 // little under a shoulder's width apart, palms up, their tops at the load's underside (CARRY.under above the floor, in the
 // move's own stance: the knees bent, the back straight and leaning in a little). CarryLegs: the same under his legs.
 CarryFurniture:{pose:m=>carryJoints(m),R:{under:m=>[-CARRY.spread*m.k,CARRY.under+CARRY.flank,m.depth/2+CARRY.reach*m.k],level:true,seed:[-.35,.1,.05,-1.4,0],hand:[-.7,0,0]}},
 // The fingers rise into the supported knees, with the wrists and the thicker forearms below them. The elbows brace beside
 // the shoulders, clear of the carrier's own torso. Flat hands with level forearms cut through the undersides of his thighs.
 CarryLegs:{pose:m=>carryJoints(m),seedFrom:'CarryFurniture',R:{under:m=>[-CARRY.legSpread*m.k,CARRY.legs,m.depth/2+CARRY.reach*m.k],elbow:m=>[-(m.shoulderX+m.armR*.4),CARRY.legs-m.hand*.7-m.fore*.23,m.depth/2],slope:.23,palm:[0,1,-.75],fingers:[0,.75,1],clampWrist:true,seed:[-.35,.1,.05,-1.4,0],hand:[-.7,0,0]}},
 // Carried stiff as a plank, both mittens laid on his belly, side by side (CarriedPlank).
 PlankHands:{pose:()=>({}),R:{touch:true,rest:true,on:['spine',(m,v)=>onFront(m,v,-1,PLANK.hands,-.4)],elbow:m=>[-(m.width/2+m.armR*.4),m.hipY+m.torso*.42,m.depth*.25],seed:[-.35,.3,.1,-1.6,0],hand:[.2,-1.07,0]}},
 // Reading the paper held open low over the lap, the mittens at its outer edges (SitRead: SIT_READ).
 SitRead:{R:{at:m=>[-PAPER.leaf*SIT_READ.spread,m.hipY+SIT_READ.up*m.k,m.depth/2+SIT_READ.ahead*m.k],seed:[-.6,.3,.05,-1.3,0],hand:[-.25,0,0]}},
 // The torch: the right mitten on it at the left chest pocket; held up before the chest (beam forward and up, its light
 // under the chin); held low at the waist, pointing down (TorchUp, TorchOff).
 TorchPocket:{only:'R',R:{chest:a=>{const p=pocketSpot(a);return p.position.clone().addScaledVector(p.normal,a.measure.hand*.45);},seed:[-.9,.6,.35,-1.9,0],hand:[0,0,0]}},
 TorchHigh:{only:'R',R:{at:m=>[-.05*m.k,m.chestY+.04*m.k,m.depth/2+.2*m.k],seed:[-1.1,.4,.1,-1.5,0],hand:[0,0,0]}},
 TorchLow:{only:'R',R:{at:m=>[.02*m.k,m.hipY+.14*m.k,m.depth/2+.12*m.k],seed:[-.45,.4,.1,-1.2,0],hand:[0,0,0]}},
});
/** A hand on the small of the back, on the side `side` (+1 the left, -1 the right) at height t up the torso: on the body's
 *  surface (bodyVolume), its middle as far off it as a hand laid there lies (build.js handOff), and a little. In the body's
 *  frame at rest. */
const onBack=(m,vol,side,t)=>{const p=vol.surf(Math.PI-side*.38,t);return p.addScaledVector(vol.normal(p),handOff(m,.05)).toArray();};
/** A hand on the belly, on the side `side` of the middle (+1 the left, -1 the right) at height t up the torso, laid as onBack
 *  (`off`: how much further off, or nearer, in hand lengths). */
const onFront=(m,vol,side,t,off=.05)=>{const p=vol.surf(side*.3,t);return p.addScaledVector(vol.normal(p),handOff(m,off)).toArray();};
/** Fujita's stuck back (ぎっくり腰): bent at the hips to a level back (with the spine and chest, about 90°), the knees bent and
 *  forward and the bottom out behind so he stands over his feet, the feet a little apart and flat; the head lifted a little
 *  (in the after-bath clothes no further: the back of the head would come down on the tenugui round his neck; without it, up
 *  to look ahead), the face down and ahead; headTo turns it
 *  to the lens. Carried, the legs hang straight and stiff, the toes down. */
const BENT=Object.freeze({hips:1.36,spine:.06,chest:.16,neck:-.12,head:-.26,thigh:-.3,knee:.52,spread:.07,
 carried:Object.freeze({thigh:.02,knee:.08,foot:.45}),
 // without a tenugui round the neck (in his clothes at the harbour, in swimwear) the head comes up further, to look ahead
 free:Object.freeze({neck:-.5,head:-.55})});
const TENUGUI_OUTFITS=new Set(['afterbath']);
function bentJoints(mode,outfit='afterbath'){
 const B=BENT,c=mode==='carried',up=TENUGUI_OUTFITS.has(outfit)?B:B.free,th=c?B.carried.thigh:B.thigh,kn=c?B.carried.knee:B.knee,ft=c?B.carried.foot:-(B.thigh+B.knee),sp=c?.02:B.spread;
 return {hips:[B.hips,0,0],spine:[B.spine,0,0],chest:[B.chest,0,0],neck:[up.neck,0,0],head:[up.head,0,0],
  thighL:[th-B.hips,0,sp],kneeL:[kn,0,0],footL:[ft,0,-sp],thighR:[th-B.hips,0,-sp],kneeR:[kn,0,0],footR:[ft,0,sp]};
}
/**
 * The carry ("Fujita's Back", 8a–8d): three women carry him stiff and level like a plank, at the height of their lower chest
 * (their forearms level under him: three short women, a man's width). CarriedPlank lays
 * him on his back, rigid, the face turned to one side (to his right unless headTo turns it), the mittens on his belly, the
 * legs straight and together, his underside (the back of his body, between the shoulders and the hips) at CARRY.under
 * above the floor: the tops of the carriers' mittens. CarryFurniture puts a carrier's mittens there (`flank` higher: under
 * his side, where his back curves up from its lowest line): the forearms forward and level under him, palms up, `spread`
 * (each side of her middle) apart and `reach` ahead of her front, the knees bent and the back straight, leaning in
 * (`lean`). (`flank` measured again on him as he is drawn since the cast's bodies were redrawn in Blender, 26 November 2026:
 * his underside over the four mittens under his body stands 14.9 mm over CARRY.under on average, 6 mm more on one side than
 * the other, and at the 17 mm it was one mitten went 9 mm into his side. 15.5: at 15, CarryLegs' arms, solved from
 * CarryFurniture's, came out mirrored on Vy (the principles audit's twins).) CarryLegs supports his thinner legs at CARRY.legs
 * (`legSpread` apart): the forearms slope up to wrists below the palms, the fingers rising into the load. `stations`: where
 * each carrier stands round him, from his hips along his length toward his head (`along`, metres),
 * on his left (+1) or right (-1) side, `out` from his middle, facing him; two on one side (shoulders and knees) and one on
 * the other (the waist), as two big heads cannot stand side by side over a short body.
 */
export const CARRY=Object.freeze({under:.755,flank:.0155,legs:.818,spread:.12,legSpread:.07,reach:.2,lean:.08,
 stations:Object.freeze([
  Object.freeze({at:'shoulders',move:'CarryFurniture',side:1,along:.33,out:.42}),
  Object.freeze({at:'waist',move:'CarryFurniture',side:-1,along:.16,out:.42}),
  Object.freeze({at:'knees',move:'CarryLegs',side:1,along:-.2,out:.36}),
 ])});
function carryJoints(m){const C=CARRY;
 // The stance of three short women. A taller carrier (Thuan since her 18 October design) cannot hold her forearms level
 // at his underside from that stance: her elbows hang too high. She bends her knees as much further as brings her
 // shoulders down to where her upper arm reaches the load: the crouch of someone carrying low.
 let knee=.64;
 if(m){const drop=(m.shoulderY-m.upper)-(C.under+C.flank+m.armR*1.1),leg=m.thigh+m.shin,half=a=>leg*(1-Math.cos(a/2));
  if(drop>half(knee))knee=Math.min(1.9,2*Math.acos(Math.max(-1,1-drop/leg)));}
 const thigh=-knee/2-C.lean,foot=-knee/2;
 return {hips:[C.lean,0,0],chest:[-.04,0,0],thighL:[thigh,0,.07],kneeL:[knee,0,0],footL:[foot,0,-.07],thighR:[thigh,0,-.07],kneeR:[knee,0,0],footR:[foot,0,.07]};}
/**
 * Miss Higa's reach back for the supply breaker without looking (ReachBack, "Fujita's Back" 6c and 7a): seated on her stool
 * at the bandai, she reaches back over her left shoulder and puts the lever up with the end of her mitten, her head and eyes
 * down on the account book in her right mitten. Where things are round her, in her frame as she sits (metres: to her left,
 * up from the seat, ahead; onsen-electrics.js ONSEN_CONTRACT and ONSEN_BOARD, onsen.js's stool): the lever's pivot (`lever`),
 * the breaker's box and the board beside it and the wall behind them (kept clear of). The chest turns `twist` toward the
 * wall and leans `lean` forward over her book (her head goes with it, which leaves room behind her hair for her mitten);
 * the head turns back as far (on the book) and bends `down`. The arm goes out to her side first, then back past her ear
 * between her hair and the board, in behind her head and back to the box (`via`: where the mitten's end passes, from the
 * lever; all within her reach), never across her face, never into the board: the mitten against the box with its end
 * `below` the lever's pivot and `ahead` of it, over the lever (the mitten is thicker than the lever is long), in `reach`
 * seconds; it pushes the lever up `push` (over the next 0.2 s) and holds it there; back to the book the same way
 * over the last `out` seconds. `s.reachTo` (a world point) sends the mitten's end somewhere else.
 */
/** Aim (6b): the right arm straight out ahead, as armTo turns the shoulder (x, y, z) and the elbow. */
const AIM_RIGHT=Object.freeze([-1.2,0,.14,0]);
export const REACH_BACK=Object.freeze({lever:Object.freeze([.07,.768,-.358]),
 box:Object.freeze({min:Object.freeze([.015,.715,-.44]),max:Object.freeze([.125,.905,-.365])}),
 board:Object.freeze({min:Object.freeze([.19,.45,-.44]),max:Object.freeze([.71,1.07,-.265])}),
 wall:-.44,twist:.38,lean:.1,down:.38,below:.05,ahead:.03,push:.05,out:1.15,reach:1.15,
 via:Object.freeze([Object.freeze([.23,-.07,.26]),Object.freeze([.13,-.03,.16]),Object.freeze([.03,-.03,.14])]),
 // the way there (the right arm's angles, mirrored for the left): first out to the side, a little bent
 side:Object.freeze([-.15,0,-1.4,-.5,0])});
const reachBackJoints=()=>({chest:[REACH_BACK.lean,REACH_BACK.twist,0],thighL:[-1.52,0,.06],kneeL:[1.45,0,0],thighR:[-1.52,0,-.06],kneeR:[1.45,0,0]});
/** ReachBack's arm (the right arm's angles) `p` of the way from her lap (0) to the lever (1): out to the side first
 *  (REACH_BACK.side), back past her ear between her hair and the board, in behind her head (A.via), then back to the box
 *  (A.below), each stage eased. Her head is wider than her shoulders: an arm raised in front of her would go through her
 *  face. */
const REACH_BACK_STAGES=Object.freeze([0,.22,.54,.69,.85,1]);
function reachBackPath(A,p){
 const way=[[-.1,0,-.13,-.15,0],REACH_BACK.side,...A.via.map(v=>v.L),A.below.L],T=REACH_BACK_STAGES;
 let i=T.findIndex((t,k)=>k<T.length-1&&p<T[k+1]);if(i<0)i=T.length-2;const u=smooth((p-T[i])/(T[i+1]-T[i]));
 return way[i].map((v,j)=>v+((way[i+1][j]??0)-v)*u);
}
/**
 * Tetsuo reading the evening paper on the koagari edge (SitRead): held open low, over his lap at belly height and tilted back
 * (`tilt`, its top away from him) so he reads it looking down, the head bent `down` over it; his chest stays clear, and the
 * torch clipped at his pocket shows over it. The mittens hold its outer edges, `spread` of a leaf from the fold, `up` above
 * the hips and `ahead` of his front.
 */
const SIT_READ=Object.freeze({spread:.9,up:.2,ahead:.2,tilt:.6,down:.44});
/** CarriedPlank's shape: the head turned `turn` (radians, to his right; the neck takes `neck` of it), the legs together, the
 *  mittens laid side by side on his belly `hands` of the way up his torso (PlankHands), the elbows in at his sides: a man's
 *  short arms hanging at his sides reach out past his hips, where the carriers stand and put their arms under him. */
const PLANK=Object.freeze({turn:-1.15,neck:.3,spread:.015,hands:.3});
/**
 * Sitting on the floor (or on a cushion on it) the way a small child does: the bottom on the floor, the legs out in front
 * and a little apart (`spread` each, the toes turned a little out by `roll`), the knees almost straight (`knee`), the heels
 * on the floor and the toes up, so the soles face forward (`foot`: 0 is the foot square to the shin); the back upright,
 * leaning back a little (`lean`), the mittens resting on the thighs `hands` of the way to the knee (or, for arms too short
 * for that over a round body, on the floor beside the hips, `side` out from them and `behind` them). On a cushion, higher
 * than the heels can reach with the thighs level, the thighs stay level on it and the knees bend to bring the heels down
 * to the floor in front of it (`bend`: the most they bend). A chair, a bench or a
 * stool is sat on as before (the shins down; on a low one stretched forward with the feet flat): the floor sit takes over as
 * the seat gets so low that a flat foot would have to point more than `from` (radians) down, and is all there is by `to`.
 * How far the thighs rise or fall so the heels rest on the floor is worked out for each body as it is dressed (a shoe's heel
 * sticks out behind the ankle; a bare foot's does not). Getting down onto the floor goes through a squat (`squat`, the
 * first `at` of the way: the feet planted, the body lowered on bent knees), then back onto the bottom with the legs going out
 * in front; getting up is the same backwards. A scene that seats someone on the floor without easing them onto it
 * (chairBlend) has it take `ease` seconds each way.
 */
export const FLOOR_SIT=Object.freeze({from:.55,to:.85,spread:.16,roll:.1,knee:.12,foot:.08,lean:-.06,hands:.5,side:.04,behind:.02,bend:1.4,ease:.7,
 squat:Object.freeze({at:.55,thigh:-1.6,knee:2,foot:-.4,spread:.2})});
/** The floor sit's joints, the thighs raised `a` (radians) above level and the knees bent `knee`. */
function floorJoints(a,knee=FLOOR_SIT.knee){const F=FLOOR_SIT,x=-Math.PI/2-a;
 return {chest:[F.lean,0,0],thighL:[x,F.roll,F.spread],thighR:[x,-F.roll,-F.spread],kneeL:[knee,0,0],kneeR:[knee,0,0],footL:[F.foot,0,0],footR:[F.foot,0,0]};}
const LEG_JOINTS=['thighL','kneeL','footL','thighR','kneeR','footR'];
/** On a chair or a bench: where the mittens rest (`hands`: how far along the thighs, from the hips to the knees), and how
 *  far the backs of the shins stay in front of the seat's front edge (`edge`, metres for a body of 1.6 m), the body sliding
 *  forward on the seat as far as that needs (a seat that says where its front edge is: `seatFront`). */
export const CHAIR_SIT=Object.freeze({hands:.6,edge:.012,
 // the legs' shape on a chair (thigh: pitch from hanging, knee: the shin's bend back from the thigh, spread: the knees apart)
 cartoon:Object.freeze({thigh:-1.52,knee:1.45,spread:.06}),
 // (a Pixar body: the thighs slope a little down to the knees, a hand apart, the shins hanging; and it sits with a soft
 // back, `slump`: the spine and chest curved forward a touch, the chin kept level. The owner, 27 October 2026: "Sitting
 // is awkward like he is stretched".)
 pixar:Object.freeze({thigh:-1.36,knee:1.3,spread:.12,slump:Object.freeze({spine:.07,chest:.09,head:-.1}),
  // (and the palms laid on the thighs by the knees, as a sitter rests them (the owner, 29 October 2026: "shouldn't they
  // rest on his knees when sitting like that"): the farthest of `along` (of the way from the hip to the knee) the arm
  // reaches with the trunk slumped, the palm's middle `palm` hand lengths over the lap; a mitten held 0.85 of a hand over
  // it floated in front of Johansson's belly)
  rest:Object.freeze({along:Object.freeze([.85,.75,.65,.55,.45]),palm:.22,slack:.93,hand:Object.freeze([0,1.3,0]),flat:Object.freeze([.07,.4]),clear:.14,
  // (`hand` turns the palm down on the thigh; an arm a pose or a gesture takes off the lap has the lap's old bend, `free`,
  // as far as its shoulder has moved, `off` radians wholly: a hand on a steering wheel or raised in a toast palm down)
  free:Object.freeze([-.3,0,0]),off:.3})})});
/** How far each angle of an arm laid on the lap may go ([low, high] per angle, as reachFor's `bounds`; pair-poses.js has the
 *  same for a reach to a partner): kept off the thighs as wide as they are drawn (shorts, wide trousers), an arm must not be
 *  wound round the shoulder to get there, which it would unwind through the air every time the body sits down or gets up. */
const LAP_BOUNDS=Object.freeze([[-2.4,.9],[-1.2,1.2],[-1.6,1],[-2.3,0],[-1.2,1.2]]);
/** In the massage chair (seat 0.5 m), curled forward over the knees (curl 1) and slowly uncurling: the rounded back is the
 *  spine and the chest (the hips stay on the seat), the head up to look ahead. UNCURL: how far he gets before the lights go
 *  (half), and how long it takes (2.4 s, the rollers' first pass). */
const UNCURL=Object.freeze({spine:.42,chest:.62,neck:-.32,head:-.22,half:.45,time:2.4});
function chairJoints(curl){
 const U=UNCURL;
 return {spine:[U.spine*curl,0,0],chest:[U.chest*curl,0,0],neck:[U.neck*curl,0,0],head:[U.head*curl,0,0],thighL:[-1.52,0,.06],kneeL:[1.45,0,0],thighR:[-1.52,0,-.06],kneeR:[1.45,0,0]};
}
/** Stuck in the chair in a new shape when the lights come back: the chest twisted to his left and leaning to his right, the
 *  right arm flung up at the dark (the whole of him stretched up and over to the left, like a teapot), the left mitten pressed
 *  to the small of his back, the left knee hiked up to the seat's edge, the head cocked away from the raised arm. Every joint within what a back in spasm allows. */
const ABSURD=Object.freeze({spine:[.04,.12,-.1],chest:[-.06,.36,-.22],neck:[.05,-.18,-.12],head:[-.08,-.3,-.2],
 thighL:[-1.92,0,.1],kneeL:[2.1,0,0],footL:[-.3,0,0],roll:.12});
function absurdJoints(){const A=ABSURD;return {spine:A.spine,chest:A.chest,thighL:A.thighL,kneeL:A.kneeL,thighR:[-1.52,0,-.06],kneeR:[1.45,0,0]};}
/** CrabWalk's sideways shuffle, bent: a wide stance (each foot `wide` further out), steps of `step` (metres a cycle), the
 *  leading foot swinging out over the first 35% of its cycle, the other a half cycle behind closing in. */
const CRAB=Object.freeze({wide:.05,step:.15,swing:.35,lift:.3});
/** The story's held moves that the scene can name as a pose (a mark's `pose`): played as that move for as long as it is
 *  named, eased in and out over half a second (or RAMP_TIME: lifted level by three people takes them longer, and the reach
 *  back for the breaker goes back at its own pace). */
const RAMP_TIME=Object.freeze({CarriedPlank:1.2,ReachBack:REACH_BACK.out});
export const STORY_POSES=new Set(['BentStuck','CrabWalk','ChairUncurl','FrozenAbsurd','CarriedBent','CarriedPlank','CarryFurniture','CarryLegs','CordWrapped','BasketHead','SitRead','TorchUp','TorchOff','ReachBack']);

/** How long each move lasts (loops run until something else happens). */
export const GESTURES=Object.freeze({
 Wave:2,Bow:1.5,Nod:1.1,HeadShake:1.2,Point:1.6,Shrug:1.3,Clap:1.8,Laugh:2,Think:2.4,LookAround:2.6,Stretch:2.2,
 PickUp:1.6,Fist:1.4,Jab:.42,JabL:.42,Swipe:.7,Hurt:.5,Tackle:.75,Jump:1.2,Cheer:1.6,Hop:1.2,Gasp:1.6,Stomp:1.4,Slump:2.2,Fidget:2.4,SitEnjoyFood:3.8,SitPresentFood:4.2,SitToast:2.4,SitPress:2.4,SitDrink:2.4,SitEat:2.4,Drink:2.4,Eat:2.4,
 // A can, as animated in Blender (drink-can.js): bought sealed, opened and drunk; or open already, drunk.
 DrinkCan:CAN_PARTS.open[1]-CAN_PARTS.open[0],DrinkCanOpened:CAN_PARTS.drink[1]-CAN_PARTS.drink[0],
 Heart:2.8,Peace:2.8,Coy:3,Tada:2.4,HandsOnHips:2.6,HeelKick:2.6,CheekRest:3,DoubleCheek:3,
 // Habits (body-language.js quirk): small, done while somebody else is talking.
 ScratchHead:1.8,HairTuck:1.6,HeelRock:2.4,ChinTap:2,CollarTug:1.5,
 // Comedy and work: a villain's laugh rubbing the hands, the wind-up before a cartoon dash,
 // and putting something on a shelf at chest height (restocking).
 EvilLaugh:2.4,WindUp:.6,Shelve:1.3,
 // Held until the next move (the onsen): drying the hair with a hand dryer by the side of the head; a hand on a
 // breaker's lever about 25° above the shoulder (Switch) or 50° (SwitchHigh, the other hand held out with a torch);
 // singing into whatever is in the hand as a microphone (Sing: Laugh's body, held, swaying to the tune).
 HairDry:Infinity,Switch:Infinity,SwitchHigh:Infinity,Sing:Infinity,
 Talk:Infinity,Kachashi:Infinity,Crouch:Infinity,Phone:Infinity,FishIdle:Infinity,Reel:Infinity,
 ...Object.fromEntries(MUSIC_MOVES.map(([name])=>[name,Infinity])),
 ...Object.fromEntries(Object.keys(EXPRESSIVE_POSES).map(name=>[name,Infinity])),
 // Fujita's Ten Minutes of Heaven (the shot plan's batch C2). Held until the next move unless a time is given; BowDeep and
 // PoleFlick are one movement that ends in a held pose (with `hold`, the hold takes the extra time, in and out at their pace).
 CupHands:Infinity,CoinToCheek:Infinity,BowDeep:1.8,BowWalk:Infinity,KneelHug:Infinity,PoleFlick:2.4,Peek:Infinity,
 BannerUp:Infinity,FanWild:Infinity,HoldOn:Infinity,FingerStop:Infinity,Tape:Infinity,Offer:Infinity,Reach:Infinity,
 LieKnead:Infinity,GrenadeCoin:Infinity,Aim:Infinity,HoldUp:Infinity,HoldUpStraws:Infinity,Call:Infinity,WriteAbove:Infinity,
 // Fujita's Back (story v7): held until the next move, or named by the scene as a pose (STORY_POSES).
 BentStuck:Infinity,CrabWalk:Infinity,ChairUncurl:Infinity,FrozenAbsurd:Infinity,CarriedBent:Infinity,CarryFurniture:Infinity,
 CordWrapped:Infinity,BasketHead:Infinity,SitRead:Infinity,TorchUp:Infinity,TorchOff:Infinity,
 // The carry like a plank (CarriedPlank, CarryFurniture, CarryLegs) and Miss Higa's reach back for the supply breaker
 // (ReachBack: up to the lever and pushing it up, held; out over `REACH_BACK.out` when its time ends).
 CarriedPlank:Infinity,CarryLegs:Infinity,ReachBack:3.2,
 // Funny poses for comics, memes and the scene builders (fun-poses.js: what each is for, and its face).
 ...Object.fromEntries(Object.entries(FUN_POSES).map(([name,p])=>[name,p.d])),
 // The two roles of each pair pose (pair-poses.js: a hug, a kiss, a squabble), `Hug:A` and `Hug:B`, played together by playPair.
 ...Object.fromEntries(Object.entries(PAIR_ROLES).map(([name,p])=>[name,p.d])),
});
/** The moves that ease in from wherever the body is and back to it (the story's: they lerp from the pose under them). */
const EASED=new Set(['CupHands','CoinToCheek','BowDeep','BowWalk','KneelHug','PoleFlick','Peek','BannerUp','FanWild','HoldOn','FingerStop',
 'Tape','Offer','Reach','LieKnead','GrenadeCoin','Aim','HoldUp','HoldUpStraws','Call','WriteAbove',
 'BentStuck','CrabWalk','ChairUncurl','FrozenAbsurd','CarriedBent','CarriedPlank','CarryFurniture','CarryLegs','CordWrapped','BasketHead','SitRead','TorchUp','TorchOff','ReachBack',
 // and the funny poses (fun-poses.js): from however the body stands (hands behind the back, in the pockets) and back to it
 ...Object.keys(FUN_POSES),...Object.keys(PAIR_ROLES),...Object.keys(EXPRESSIVE_POSES)]);
/** The body that goes with a feeling, played once when the feeling arrives. */
export const EMOTION_GESTURE=Object.freeze({happy:'Hop',laugh:'Laugh',sad:'Slump',angry:'Stomp',shy:'Fidget',surprised:'Gasp',worried:'Think'});

/**
 * @param {object} avatar from build.js
 * @param {{lively?:boolean,random?:()=>number}} [options] lively: a resident living their
 *   own life, who strikes their personality's poses standing about and as they start to
 *   talk (body-language.js). Off for the player's body, the photo studio and the maker,
 *   where somebody else says what the body does.
 */
export function createAvatarAnimator(avatar,{lively=false,random=Math.random,bowDepth=1,initialTime}={}){
 const {bones,measure:m}=avatar;
 const groundFeet=createFootGrounder(avatar),groundLying=createLieGrounder(avatar);
 const surfaceFeet=createSurfaceFootGrounder(avatar);
 // Private timing for optional terrain contact. A minimum over drawn shoe vertices can have a cusp when its owning
 // vertex changes; the authored stride phase remains smooth and is the source of landing/overlap timing.
 const surfaceGait={moving:false,phase:0,phaseRate:0,speed:0,stepSize:0,time:0,dt:0};
 // Private replay cursors survive restoration of an earlier owned packet.
 // Weak keys add no second locomotion phase or persistent entity state.
 let surfaceTurnConsumed=new WeakMap();
 const supportSeat=createSeatSupport(avatar),findUnderside=createUndersideFinder(avatar),findSoles=createSoleFinder(avatar);
 const style=bodyLanguage(avatar.recipe?.profile||{},avatar.recipe?.name);
 const pick=list=>list[Math.floor(random()*list.length)];
 const idleWait=()=>style.idleEvery[0]+random()*(style.idleEvery[1]-style.idleEvery[0]);
 let idleIn=4+idleWait()*.6,wasTalking=false,quietFor=10;
 const individual=seeded(avatar.recipe.name||JSON.stringify(avatar.recipe));
 const strideStyle=.92+individual()*.16,armStyle=.8+individual()*.25;
 const posture=(individual()-.5)*.055,idleRate=.85+individual()*.3;
 // Over a duty belt the arms hang a little further out, as a police officer's do, so a hand swings past the holster, the
 // baton and the radio instead of through them (police-data.js DUTY_BELT.armClear).
 const clear=avatar.recipe?.outfit?.belt==='duty'?DUTY_BELT.armClear:0;
 // How they walk (gait.js): their type, their age and, for a few, their own way of going.
 const gait=gaitOf(avatar.recipe,individual);
 let surfaceNativeNonQuiet=false;
 function surfaceNativeSnapshot(){
  const names=['hips','thighL','kneeL','footL','thighR','kneeR','footR'];
  const pick=array=>Object.fromEntries(names.map(name=>{const i=JOINTS.indexOf(name)*3;return[name,[array[i],array[i+1],array[i+2]]];}));
  return{version:1,current:Object.fromEntries(names.map(name=>[name,current[name].toArray()])),baseNow:pick(baseNow),fadeFrom:pick(fadeFrom),mode,fadeT,cut,stepSize,stepSizeV,tic,ticIn,ticT,time,quiet:{legLift:gait.lift,toe:gait.toe,sway:gait.sway,swagger:gait.swagger,filterRate:14},nonQuiet:surfaceNativeNonQuiet};
 }
 surfaceGait.nativeSnapshot=surfaceNativeSnapshot;
 let surfaceConfigured=false;
 /** Prepare this body's quiet physical gait without changing its current phase or planted contacts. */
 function prepareSurface(request={}){
  const {normal,forward,stepSpanHorizontal=null,postureDrop=null}=request||{};
  if(![normal,forward].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)))return null;
  if(!surfaceConfigured){
   surfaceFeet.configure({nominalStepSize:.58*Math.sqrt(gait.stride),nominalPhaseRate:1.1/(m.leg*1.7*strideStyle*gait.stride)*Math.PI,
    legLift:gait.lift,toe:gait.toe,sway:gait.sway,swagger:gait.swagger,filterRate:14});
   surfaceConfigured=true;
  }
  surfaceFeet.claim();
  return surfaceFeet.plan({normal,forward,stepSpanHorizontal,postureDrop});
 }
 let ticIn=gait.ticEvery[0]+random()*(gait.ticEvery[1]-gait.ticEvery[0]),tic=null,ticT=0;
 // Listening (body-language.js listen): which way their head leans, and their two habits:
 // the one their personality has, and one that is just theirs.
 const listen=style.listen,tiltSide=individual()<.5?-1:1,habits=[style.quirk,['ScratchHead','HairTuck','HeelRock','ChinTap','CollarTug'][Math.floor(individual()*5)]];
 const between=([a,b])=>a+random()*(b-a);
 let nodIn=between(listen.nodEvery),nodT=-1,quirkIn=between(listen.quirkEvery),beatCool=0,awayIn=2,awayT=0,awaySide=1,attention=0;
 const gazeWorld=new THREE.Vector3();let gazeWeight=0,hadGaze=false;
 const current=Object.fromEntries(JOINTS.map(j=>[j,new THREE.Vector3()]));
 // Over a duty belt the arms start out over the kit, so the first frames do not ease them out through it from the body's rest pose.
 if(clear){current.shoulderL.z=.13+clear;current.shoulderR.z=-.13-clear;}
 const target=Object.fromEntries(JOINTS.map(j=>[j,new THREE.Vector3()]));
 const gazeLocal=new THREE.Vector3();
 let phase=0,time=Number.isFinite(initialTime)?initialTime:Math.random()*10,rootY=0,hipsY=0,lean=0,stepSize=0,stepSizeV=0;
 let lie=0,lyingTilt=false,prone=false,floorSit=0,floorEase=0,floorSeat=null,firstUpdate=true;
 /** How much a seat (a state's seatHeight over its floorHeight) is sat on as the floor (FLOOR_SIT): 0 a chair, 1 the floor. */
 // (never a driver: a car's seat is a seat, however low over its floor; at the floor's real height, 0.265, a car's 0.46
 // seat read as a cushion and threw a driver's legs out toward the pedals, 8 to 12 cm)
 const floorWeight=st=>{if(st.seat==='Soak'||st.pose==='Soak'||st.driving)return 0;
  const seatH=Number.isFinite(st.seatHeight)?st.seatHeight:.45,ankle=seatH+m.seatDrop-m.thigh*Math.cos(1.52)-(st.floorHeight||0)-m.foot-m.legR*.28;
  return ankle<m.shin*Math.cos(.07)?THREE.MathUtils.smoothstep(Math.acos(THREE.MathUtils.clamp(ankle/m.shin,0,1)),FLOOR_SIT.from,FLOOR_SIT.to):0;};
 // KneelHug's kneel, 0..1: eased down and up over 0.8 s whatever ends the move (its time, another move, a stop).
 let kneelRamp=0,kneel=0,kneelT=0;
 // ---- A can as animated in Blender (drink-can.js): this frame's cues (null when none is drunk), and where the motion was.
 let canCue=null,canLast=-1;
 // ---- Beer from a glass as animated in Blender (drink-beer.js): this frame's cues, or null.
 let beerCue=null,beerHeldNow=false;
 let gesture=null,blinkIn=1+Math.random()*3,blinkT=-1,talkT=0,talkOpen=0,glance=[0,0],glanceIn=2,lastExpression='neutral';
 const headRestPosition=bones.head.position.clone();
 // A shrug raises the shoulder origins, not just the arms. Reaches are solved from these fixed rest places so a second
 // play (or another reach while a shrug is easing out) cannot bake the last frame's elevation into its cached solution.
 const shoulderRest=Object.fromEntries(['L','R'].map(side=>[side,bones['shoulder'+side].position.clone()]));
 let shoulderLift=0,shoulderWanted=0;
 // ---- Hands on this body's own shape (REACH): worked out the first time each move is played, then kept.
 const reached=new Map();let volume=null;
 // ---- How far each hand is closed this frame (a move's fist or grab: closeHand), 0 resting; build.js grip.
 const handWish={L:0,R:0},closeHand=(side,amount)=>{handWish[side]=Math.max(handWish[side],THREE.MathUtils.clamp(amount,0,1));};
 // ---- The stance under every move, standing (STANCE): each arm's share of it (w, and its speed v), how long a move has had
 // the arm (taken, -1 when it has not), where the move had it last, and where the stance has it this frame.
 const stanceArm=Object.fromEntries(['L','R'].map(side=>[side,{w:1,v:0,goal:1,from:1,fromV:0,u:1,T:1,taken:-1,sh:new THREE.Vector3(),el:new THREE.Vector3(),hd:new THREE.Vector3(),
  last:{sh:new THREE.Vector3(),el:new THREE.Vector3(),hd:new THREE.Vector3()}}]));let stanceHere=false,stanceCarry=null;
 // ---- The way of being (FADE): which (mode), how far into it (fadeT), the pose it fades from, and this frame's own pose.
 let mode=null,fadeT=1,cut=false;const fadeFrom=new Float32Array(JOINTS.length*3),baseNow=new Float32Array(JOINTS.length*3);
 // ---- The drag hierarchy (LAG): the targets (and the grips' wishes) of the last HISTORY frames, how far the lag is on (drag:
 // off while walking, running, riding, climbing, driving, airborne, lying, kneeling, carried or sat on the floor), and each
 // arm held where the reach solver placed it (solvedNow: this frame's move placed it; pinWish: fully there; pinT: for how long).
 const history=Array.from({length:HISTORY},()=>({t:-Infinity,v:new Float32Array(JOINTS.length*3+3)}));let historyAt=0,drag=0,dragV=0,lead=0,leadV=0,rootStill=1;
 const solvedNow={L:false,R:false},pinWish={L:false,R:false},pinT={L:0,R:0},pinW={L:0,R:0},pinV={L:0,R:0},_rootAt=new THREE.Vector3();
 // ---- The move's wind-up (WIND): the move it is for, how long it waits (W), its action's length (A), how far, and each
 // joint's turn the other way at full wind-up.
 const wind={g:null,W:0,A:0,a:0,H:0,R:1,trunk:false,turn:new Float32Array(JOINTS.length*3)},windBase=new Float32Array(JOINTS.length*3),windTry=new Float32Array(JOINTS.length*3);
 // ---- Squash on impacts (SQUASH): the hips' height over the floor last frame and their speed then, the recent speeds, the
 // pulse (its time, -1 when none; what it starts from; its amount; its register; its value now), the move last playing and
 // when, the scene's own flight (s.airborne) and its speed, and the spine's and the chest's rest.
 let seatSoft=0;
 const squash={y:null,v:0,falls:[],armed:true,t:-1,from:0,a:0,comedy:false,now:0,scaled:false,move:null,moveT:-Infinity,air:false,airV:0,parentY:null};
 const spineRest={p:bones.spine.position.clone(),s:bones.spine.scale.clone()},chestRest=bones.chest.scale.clone();
 const comedyMove=name=>!!name&&(PUSHED.has(name)||!!FUN_POSES[name]||!!PAIR_ROLES[name]||STORY_POSES.has(name));
 // ---- The bite or the sip (CONSUME_JOINTS): how far its pose is in, its speed, what was consumed, and the animator's pose under it.
 let consumeW=0,consumeV=0,consumeFood=false,consumeHad=false,consumeWas=false;const consumeSaved=CONSUME_JOINTS.map(()=>new THREE.Quaternion()),headSaved=new THREE.Vector3(),consumeArm=[new THREE.Quaternion(),new THREE.Quaternion()];
 let ownArmLast=false,genericDrinkLast=false,lastDrinkProp=null,handoffT=-1,handoffConsuming=false;
 const handoffFrom=HANDOFF_JOINTS.map(j=>bones[j].quaternion.clone()),handoffLast=handoffFrom.map(q=>q.clone()),handoffHead=new THREE.Vector3(),handoffHeadLast=bones.head.position.clone(),handoffShoulder=new THREE.Vector3(),handoffShoulderLast=bones.shoulderR.position.clone(),consumeShoulderSaved=new THREE.Vector3();
 // A can already held at rest supplies the actual under-pose of its existing keyed blend. This is not another clock.
 let canUnderGesture=null,canUnderProp=null,canUnderRested=false,canRestProp=null;
 const canUnder=HANDOFF_JOINTS.map(j=>bones[j].quaternion.clone()),canUnderHead=new THREE.Vector3(),canUnderShoulder=new THREE.Vector3(),canUnderRight={position:new THREE.Vector3(),quaternion:new THREE.Quaternion(),elbow:new THREE.Vector3(),grasp:new THREE.Vector3()};
 const canRest=canUnder.map(q=>q.clone()),canRestHead=new THREE.Vector3(),canRestShoulder=new THREE.Vector3(),canRestRight={position:new THREE.Vector3(),quaternion:new THREE.Quaternion(),elbow:new THREE.Vector3()};
 const _q=[0,1,2,3].map(()=>new THREE.Quaternion()),_eu=new THREE.Euler(),_p=[0,1,2,3,4].map(()=>new THREE.Vector3());
 function reachFor(name,dynamic=null){
  if(reached.has(name)){const r=reached.get(name);if(r.R)solvedNow.R=true;if(r.L)solvedNow.L=true;return r;}
  const spec=dynamic||REACH[name],k=m.k,S=[m.Rh*m.headSX,m.Rh*m.headSY,m.Rh*.98],hc=m.headCentre-m.headY;volume??=bodyVolume(avatar.recipe,m);
  // (hair: the arm keeps out of the hair as well as the head, as far as it reaches that way: a reach past the head)
  const shell=spec.hair?hairShell(S):null;
  // The head in the chest's frame, turned as the move turns it.
  const qNeck=new THREE.Quaternion().setFromEuler(_eu.set(spec.neck||0,0,0)),qHead=qNeck.clone().multiply(new THREE.Quaternion().setFromEuler(_eu.set(...(spec.head||[0,0,0])))),qInv=qHead.clone().invert();
  const headAt=bones.neck.position.clone().add(headRestPosition.clone().applyQuaternion(qNeck)),chestAt=new THREE.Vector3(0,m.chestY,0);
  const headNormal=([dx,dy,dz])=>{const u=new THREE.Vector3(dx,dy,dz).normalize();return new THREE.Vector3(u.x/S[0],u.y/S[1],u.z/S[2]).normalize();};
  const onHead=([dx,dy,dz,off])=>{const u=new THREE.Vector3(dx,dy,dz).normalize();
   return new THREE.Vector3(u.x*S[0],u.y*S[1]+hc,u.z*S[2]).addScaledVector(headNormal([dx,dy,dz]),off*k).applyQuaternion(qHead).add(headAt);};
  const headR=p=>{const q=_p[4].copy(p).sub(headAt).applyQuaternion(qInv);return Math.hypot(q.x/S[0],(q.y-hc)/S[1],q.z/S[2]);};
  const hairAt=p=>{if(!shell)return 1;const q=_p[4].copy(p).sub(headAt).applyQuaternion(qInv);return shell(q.x/S[0],(q.y-hc)/S[1],q.z/S[2]);};
  const out={},solved={};
  // A place carried by a bone, with the body in the move's pose: where it is in the chest's frame then.
  const posed=spec.pose?posedPlaces(spec.pose(m)):null,hipsM=spec.pose?chestToHips(spec.pose(m)):null,_h=new THREE.Vector3();
  // how far a point (in the chest's frame) is from the torso: bent, from the hips' part or the chest's, whichever is nearer
  // (and, posed, from the legs too: each a round limb of the leg's thickness and its clothes, or as wide as `legs` says they
  // are drawn: shorts)
  const _s=new THREE.Line3(),_n=new THREE.Vector3();
  const torso=p=>{const d=volume.sdf(_h.copy(p).add(chestAt));if(!hipsM)return d;let e=Math.min(d,volume.sdf(_h.copy(p).applyMatrix4(hipsM)));
   for(const [a,b] of hipsM.legs){_s.set(a,b);e=Math.min(e,_s.closestPointToPoint(p,true,_n).distanceTo(p)-Math.max(m.legR*1.15,spec.legs||0));}return e;};
  for(const side of ['R','L']){
   if(spec.only&&side!==spec.only)continue;
   // a side without its own place is the mirror of the right
   const own=!!spec[side],want=spec[side]||spec.R,sg=side==='R'?1:-1,mirror=a=>a.map((v,i)=>i===1||i===2||i===4||i===6||i===7?v*sg:v);
   const flipX=v=>own?v:[-v[0],...v.slice(1)];
   // (under: a place at a height above the floor in the move's own stance, where the mitten's top goes: under a load)
   const under=want.under?flipX(want.under(m)):null;
   const target=want.head?onHead(flipX(want.head)):want.on?posed(own?want.on[0]:want.on[0].replace(/[RL]$/,c=>c==='R'?'L':'R'),flipX(want.on[1](m,volume,avatar)))
    :under?posed('root',[under[0],under[1]+posed.rise,under[2]])
    :want.root?posed('root',flipX(want.root))
    :want.chest?want.chest(avatar):new THREE.Vector3(...flipX(want.at(m))).sub(chestAt);
   const upC=posed?posed.up:new THREE.Vector3(0,1,0),_d=new THREE.Vector3(),_top=new THREE.Vector3(),targetUp=target.dot(upC);
   const elbowAt=want.elbow?new THREE.Vector3(...flipX(want.elbow(m))).sub(chestAt):null;
   // The hand (build.js handShape): its envelope for this side (the right is the left's mirror), where its middle is, its palm.
   // (fist: the hand closed (the kit's grip), a fist on a collar: its own envelope, and it lies on its curled fingers)
   const H=handShape(m,!!want.fist),touch0=side==='R'?H.touch.map(q=>[-q[0],q[1],q[2]]):H.touch;
   // (palm: the palm turned to what the hand is laid on ('in'; the back of it, 'out'; or a way of the move's own, [x, y, z]
   // in the body's frame at rest), the wrist bending for it within what a wrist does: laid on a body (touch), on the partner
   // (press), under a load, unless the move says (palm: false). The mitten had no palm, so a body that poses with it (a
   // Pixar body) turns no wrist.)
   const palmWay=H.palm?(want.palm??(want.touch||want.press||want.under?'in':false)):false,wrists=palmWay?3:0;
   // (a palm, or the back of the hand, laid on the head: its place was set off the face as far as the mitten's middle lay,
   // which the hand's thinner middle would hold in the air; as far as the hand's lies)
   if(want.head&&palmWay)target.copy(onHead(flipX([...want.head.slice(0,3),want.head[3]-(MITTEN.lie-H.lie)*m.hand/k])));
   // (the move's own turn of the hand; turning the palm, no further than a wrist goes: a mitten's turns were made to a ball)
   const hand=(want.hand?mirror(want.hand):[0,0,0]).map((v,i)=>{if(!wrists)return v;const b=PALM.wrist[i],f=i?sg:1;return THREE.MathUtils.clamp(v*f,b[0],b[1])*f;});
   const seed=mirror([...(spec.seedFrom?reachFor(spec.seedFrom)[side]:[...want.seed,0]).slice(0,5),...[0,0,0].slice(0,wrists)]);
   // (bounds: how far each angle may go, [low, high] per angle in the right arm's terms (pair-poses.js): an arm reaching
   // for a partner's collar stays an arm reaching forward, never one windmilled up over the head to come down on it)
   const bounds=want.bounds?want.bounds.map((b,i)=>b&&sg<0&&(i===1||i===2||i===4)?[-b[1],-b[0]]:b):null;
   // (tip: the end of the mitten goes to the place, not its middle: a lever pushed with the fingers' end)
   const sh=shoulderRest[side].clone();sh.y+=(spec.shoulderLift||0)*k;
   const el=bones['elbow'+side].position,wr=bones['hand'+side].position,mit=new THREE.Vector3(0,m.hand*(want.tip?H.end:H.middle[1]),0);
   // things fixed round the body to keep clear of (a wall, a cabinet, the pole a body hugs): boxes in the body's frame (or a
   // function of the body's measures giving them), each point of the forearm and the mitten at least `clear` outside them
   const box=r=>(typeof want.avoid==='function'?want.avoid(m,avatar):want.avoid||[]).map(b=>new THREE.Box3(new THREE.Vector3(...b.min),new THREE.Vector3(...b.max)).expandByScalar((b.clear??.012*k)+r)),_r=new THREE.Vector3();
   const boxes=box(0),armBoxes=box(m.armR);
   // (keepOut: another body, posed and placed beside this one, as a signed distance in this body's frame (pair-poses.js):
   // the whole arm kept an arm's thickness out of it, the mitten laid on it and no further)
   const keep=want.keepOut||null,keepArm=m.armR*1.08+.004*k,_k=new THREE.Vector3();
   const outside=(p,need)=>{const d=keep(_k.copy(p).applyMatrix4(posed.toRoot));return d<need?((need-d)/k)**2*2000:0;};
   const inBox=(p,list)=>{if(!list.length)return 0;_r.copy(p).applyMatrix4(posed.toRoot);let d=0;
    for(const b of list)if(b.containsPoint(_r))d=Math.max(d,Math.min(_r.x-b.min.x,b.max.x-_r.x,_r.y-b.min.y,b.max.y-_r.y,_r.z-b.min.z,b.max.z-_r.z));return d;};
   const qHand=new THREE.Quaternion().setFromEuler(_eu.set(...hand)),qWrist=new THREE.Quaternion();let palmOn=PALM.weight;
   // (flat: a hand drawn thin, a Pixar body's, sampled as one, [across its thickness, across its width] of the mitten's
   // round, so it can lie on a thigh; round, the mitten's middle kept its 9 cm off the lap and the hand floated over it)
   const touch=want.flat?touch0.map(q=>[q[0]*want.flat[0],q[1],q[2]*want.flat[1]]):touch0;
   // (and laid on the head, more of it: build.js `round`; the face has a nose and lips)
   const headTouch=H.round?touch.concat(side==='R'?H.round.map(q=>[-q[0],q[1],q[2]]):H.round):touch;
   // The way the palm is to face, in the chest's frame: into what it is laid on, against the way out of it there (the head's,
   // the partner's or the body's own surface at the place; up into a load); and the palm's own way in the hand's frame.
   const palmIn=new THREE.Vector3(),palmOwn=new THREE.Vector3(...handPalm(H,side)),_pw=new THREE.Vector3();
   // (fingers: the way the fingers lie along what the hand is laid on, [x, y, z] in the body's frame at rest, as much a wish
   // as the palm's: a hand on the lap points its fingers to the knee, its fingertips on the thigh, not hooked over its inner
   // edge; half as much, a child's arm a quarter bigger found another turn of the arm, Johansson Studio's sizes)
   const fingersTo=want.fingers?new THREE.Vector3(...flipX(want.fingers)).normalize():null,_fw=new THREE.Vector3();
   if(fingersTo&&posed)fingersTo.transformDirection(posed.toRoot.clone().invert());
   if(Array.isArray(palmWay)){palmIn.set(...palmWay).normalize();if(posed)palmIn.transformDirection(posed.toRoot.clone().invert());}
   else if(palmWay){
    if(want.head)palmIn.copy(headNormal(flipX(want.head))).applyQuaternion(qHead).negate();
    else if(under)palmIn.copy(upC);
    else{const f=keep?p=>keep(_k.copy(p).applyMatrix4(posed.toRoot)):torso,e=.004*k,g=new THREE.Vector3(),q=new THREE.Vector3();
     for(let i=0;i<3;i++){q.copy(target);q.setComponent(i,target.getComponent(i)+e);const a=f(q);q.setComponent(i,target.getComponent(i)-e);g.setComponent(i,a-f(q));}
     palmIn.copy(g).normalize().negate();}
    if(palmWay==='out')palmIn.negate();
   }
   const cost=x=>{
    _q[0].setFromEuler(_eu.set(x[0],x[1],x[2]));const E=_p[0].copy(el).applyQuaternion(_q[0]).add(sh);
    _q[1].copy(_q[0]).multiply(_q[2].setFromEuler(_eu.set(x[3],x[4],0)));const W=_p[1].copy(wr).applyQuaternion(_q[1]).add(E);
    _q[3].copy(_q[1]).multiply(wrists?qWrist.setFromEuler(_eu.set(hand[0]+x[5],hand[1]+x[7],hand[2]+x[6])):qHand);const M=_p[2].copy(mit).applyQuaternion(_q[3]).add(W);
    let c;
    if(under){
     // under a load: the mitten's middle over the place, and its top (the highest of its surface) at the place's height
     let top=-Infinity;for(const q of touch){const y=_top.set(q[0]*m.hand,q[1]*m.hand,q[2]*m.hand).applyQuaternion(_q[3]).add(W).dot(upC);if(y>top)top=y;}
     _d.copy(M).sub(target);_d.addScaledVector(upC,-_d.dot(upC));c=(_d.lengthSq()+(top-targetUp)**2)*100/(k*k);
    }else c=M.distanceToSquared(target)*100/(k*k);
    if(elbowAt)c+=E.distanceToSquared(elbowAt)*10/(k*k);
    // (level, or slope: the forearm's upward fraction from elbow to wrist; a sloping support keeps its thicker wrist end
    // below the fingers that carry a load)
    if(want.level||want.slope!==undefined){const u=_d.copy(W).sub(E).normalize().dot(upC);c+=(u-(want.slope||0))**2*8;}
    // (upper: the upper arm out of the head and the things round the body too, for an arm raised beside the head)
    if(want.upper)for(let i=1;i<=4;i++){const p=_p[3].copy(sh).lerp(E,i/4),r=headR(p),near=hairAt(p)+m.armR*1.2/m.Rh;if(r<near)c+=(near-r)**2*60;
     if(armBoxes.length){const b=inBox(p,armBoxes);if(b>0)c+=((b+.004*k)/k)**2*2000;}
     if(keep)c+=outside(p,keepArm);}
    // the forearm and the hand out of the head and the chest
    // (a hand laid on the head, firmly: kept on the face (cover), the hand drew Tetsuo's forearm into his jaw)
    const foreHead=want.cover&&H!==MITTEN?400:40;
    for(let i=0;i<=4;i++){const p=_p[3].copy(E).lerp(W,i/4),r=headR(p),near=hairAt(p)+m.armR*1.15/m.Rh;if(r<near)c+=(near-r)**2*foreHead;
     // (a hand laid on the body (touch) brings its wrist to it: there only the forearm's upper part is kept off; a forearm
     // that rests on the body too (rest) only out of it; and its wrist end rests on it, never in it: the mitten's round held
     // it off, a flat hand lays it on a lap's cloth)
     const d=torso(p);
     if(want.touch&&i>2){if(H!==MITTEN&&d<m.armR*.86&&(hipsM||p.y+chestAt.y>m.hipY+.1*k))c+=((m.armR*.86-d)/k)**2*400;
      if(spec.ground){_r.copy(p).applyMatrix4(posed.toRoot);const g=spec.ground(_r.x,_r.z)+m.armR*.86;if(_r.y<g)c+=((g-_r.y)/k)**2*2000;
       if(spec.drape){const u=spec.drape(_r)+m.armR*.86;if(u>.001*k)c+=((u-.001*k)/k)**2*2000;}}}
     else{const fc=want.rest?m.armR*.95:m.armR*1.1;if(d<fc&&(hipsM||p.y+chestAt.y>m.hipY+.1*k))c+=((fc-d)/k)**2*400;}
     if(want.touch&&i>2)continue;
     if(armBoxes.length){const b=inBox(p,armBoxes);if(b>0)c+=((b+.004*k)/k)**2*2000;}
     if(keep)c+=outside(p,i<3?keepArm:m.armR*.9+.003*k);}
    // (and the wrist end of a forearm laid on a lap between those, on the cloth there: a child's forearm dipped under a
    // skirt between points four centimetres apart)
    if(want.touch&&spec.ground)for(const t of [.625,.875]){_r.copy(_p[3].copy(E).lerp(W,t)).applyMatrix4(posed.toRoot);const g=spec.ground(_r.x,_r.z)+m.armR*.86;if(_r.y<g)c+=((g-_r.y)/k)**2*2000;
     if(spec.drape){const u=spec.drape(_r)+m.armR*.86;if(u>.001*k)c+=((u-.001*k)/k)**2*2000;}}
    // (and half way between, against another body: an arm crossing this one (a partner's round a waist, under a hand laid
    // over the shoulder) passed between points a quarter of the forearm apart)
    if(keep)for(let i=1;i<8;i+=2)c+=outside(_p[3].copy(E).lerp(W,i/8),i<5?keepArm:m.armR*.9+.003*k);
    if(boxes.length)for(const q of touch){const b=inBox(_t.set(q[0]*m.hand,q[1]*m.hand,q[2]*m.hand).applyQuaternion(_q[3]).add(W),boxes);if(b>0)c+=((b+.004*k)/k)**2*2000;}
    // (press: a hand laid on the partner's clothes may press its envelope as far into them as the envelope stands off the
    // drawn hand (build.js `inset`: the mitten's, a centimetre; the kit's is its own drawn surface), so the drawn hand rests
    // on the shirt and not over it)
    if(keep){const need=(want.press?-H.inset:.002)*k;let near=Infinity;
     for(const q of touch){const d=keep(_k.copy(_t.set(q[0]*m.hand,q[1]*m.hand,q[2]*m.hand).applyQuaternion(_q[3]).add(W)).applyMatrix4(posed.toRoot));if(d<need)c+=((need-d)/k)**2*2000;if(d<near)near=d;}
     // (and a hand laid on the partner lies on them where it cannot reach its place, not in the air short of it: the mitten's
     // round did that by its size)
     if(want.press&&H!==MITTEN&&near>need+.004*k)c+=((near-need-.004*k)/k)**2*CONTACT;}
    // (the hand out of the head and its hair: every point of its envelope; the mitten's middle was kept its own round off it)
    if(H===MITTEN){const rm=headR(M),nearM=hairAt(M)+m.hand*.85/m.Rh;if(rm<nearM)c+=(nearM-rm)**2*300;}
    // (headClear: metres kept between the hand's envelope and the head as well, for a hand held right by the face: the
    // envelope's points settle on the head's surface under this soft hold, and the drawn fingers between them a millimetre
    // or two past it)
    else if(!want.cover){const hc0=(spec.headClear||0)*k/m.Rh;for(const q of touch){const p=_t.set(q[0]*m.hand,q[1]*m.hand,q[2]*m.hand).applyQuaternion(_q[3]).add(W),r=headR(p),near=hairAt(p)+hc0;if(r<near)c+=(near-r)**2*300;}}
    // (cover: the whole mitten outside the head and its hair, not only its middle, by `cover` metres (6 mm unless said): a
    // mitten laid on the face or the crown)
    // (and on it, not in the air short of it: the mitten's round reached the face from its place; the hand, thinner, is
    // kept on the face or the hair as a hand laid on the body is, a few millimetres past the `cover` it keeps off them)
    if(want.cover){const gap=(want.cover===true?.006:want.cover)*k/m.Rh;let close=Infinity;
     for(const q of headTouch){const p=_t.set(q[0]*m.hand,q[1]*m.hand,q[2]*m.hand).applyQuaternion(_q[3]).add(W),r=headR(p),near=hairAt(p)+gap;if(r<near)c+=(near-r)**2*3000;if(r-near<close)close=r-near;}
     if(H!==MITTEN&&close>.004*k/m.Rh)c+=((close-.004*k/m.Rh)*m.Rh/k)**2*CONTACT;}
    // (the middle kept off the body: laid on it, nearly as far as the hand lies (the mitten's share of its own thickness,
    // 0.7 of 0.9); otherwise its own thickness, and the rest of the hand out of it)
    const dm=torso(M),clear=want.touch?m.hand*(want.clear??H.lie*.7/MITTEN.lie):m.hand*H.lie;if(dm<clear)c+=((clear-dm)/k)**2*400;
    // laid on the body, the whole hand stays on it, not in it: its tip and the backs of its sides
    // (a lap's cloth lies in folds a few millimetres high that the legs' round does not see: there the mitten's centimetre)
    if(want.touch){const gap=(spec.ground?MITTEN.gap:H.gap)*k;let near=Infinity;for(const q of touch){const d=torso(_t.set(q[0]*m.hand,q[1]*m.hand,q[2]*m.hand).applyQuaternion(_q[3]).add(W));if(d<gap)c+=((gap-d)/k)**2*2000;if(d<near)near=d;}
     // (and on it, not over it, where the body is what it lies on (a back, a belly, a hip): on a lap the cloth lies between,
     // and the lap's own surface holds it, below)
     if(H!==MITTEN&&!spec.ground&&near>(H.gap+.004)*k)c+=((near-(H.gap+.004)*k)/k)**2*CONTACT;}
    // (not laid on it, the whole hand out of it all the same, firmly: where its place is out of reach, it stops at the body)
    else if(H!==MITTEN)for(const q of touch){const d=torso(_t.set(q[0]*m.hand,q[1]*m.hand,q[2]*m.hand).applyQuaternion(_q[3]).add(W));if(d<.002*k&&(hipsM||_t.y+chestAt.y>m.hipY+.1*k))c+=((.002*k-d)/k)**2*20000;}
    // (ground: what the hand lies on as it is drawn, a height over [x, z] in the body's frame: a lap and the cloth on it, or
    // the cloth spread on the floor beside the hips)
    if(spec.ground)for(const q of touch){_r.copy(_t.set(q[0]*m.hand,q[1]*m.hand,q[2]*m.hand).applyQuaternion(_q[3]).add(W)).applyMatrix4(posed.toRoot);const g=spec.ground(_r.x,_r.z)+.002*k;if(_r.y<g)c+=((g-_r.y)/k)**2*2000;
     if(spec.drape){const u=spec.drape(_r);if(u>.001*k)c+=((u-.001*k)/k)**2*2000;}}
    // the palm to what it is laid on, the wrist bent no further than a wrist goes (and a little kept straight)
    if(wrists&&palmOn){c+=palmOn*(1-_pw.copy(palmOwn).applyQuaternion(_q[3]).dot(palmIn));
     const w=[hand[0]+x[5],sg*(hand[1]+x[7]),sg*(hand[2]+x[6])];
     for(let i=0;i<3;i++){const b=PALM.wrist[i];if(w[i]<b[0])c+=(b[0]-w[i])**2*20;else if(w[i]>b[1])c+=(w[i]-b[1])**2*20;}
     c+=.03*(x[5]**2+x[6]**2+x[7]**2);}
    for(let i=0;i<5;i++)c+=.01*(x[i]-seed[i])**2;if(x[3]>0)c+=x[3]**2;if(x[3]<-2.6)c+=(x[3]+2.6)**2;
    if(bounds)for(let i=0;i<5;i++){const b=bounds[i];if(!b)continue;if(x[i]<b[0])c+=(b[0]-x[i])**2*5;else if(x[i]>b[1])c+=(x[i]-b[1])**2*5;}
    // (a move may keep the upper arm's and the forearm's twist near its seed, so the arm is not wound round to get there)
    if(want.twist)c+=want.twist*((x[1]-seed[1])**2+(x[4]-seed[4])**2);
    return c;};
   // (with the wrist: the arm first, to the place alone, the wrist held straight; then the palm turned, and the arm brought
   // back to the place: eight angles at once wandered off to a different arm for a centimetre's change in the place, and
   // the palm's way asked of a straight wrist swung the arm round backward)
   // (the palm turned by the forearm's twist and the wrist alone, the arm's other angles kept: the hand's middle is on the
   // forearm's line, so the twist does not move it, and the wrist moves it a little, which the arm's next solve takes up.
   // Turned within the whole cost it stuck with the back of the hand to the body, the palm unable to turn through it.)
   const _o=new THREE.Quaternion(),twistB=bounds?.[4]||[-1.2,1.2];
   const orient=x=>{_q[0].setFromEuler(_eu.set(x[0],x[1],x[2]));
    const f=w=>{_o.copy(_q[0]).multiply(_q[2].setFromEuler(_eu.set(x[3],w[0],0))).multiply(qWrist.setFromEuler(_eu.set(hand[0]+w[1],hand[1]+w[3],hand[2]+w[2])));
     let c=1-_pw.copy(palmOwn).applyQuaternion(_o).dot(palmIn);const v=[hand[0]+w[1],sg*(hand[1]+w[3]),sg*(hand[2]+w[2])];
     if(fingersTo)c+=1-_fw.set(0,-1,0).applyQuaternion(_o).dot(fingersTo);
     for(let i=0;i<3;i++){const b=PALM.wrist[i];if(v[i]<b[0])c+=(b[0]-v[i])**2*20;else if(v[i]>b[1])c+=(v[i]-b[1])**2*20;}
     if(w[0]<twistB[0])c+=(twistB[0]-w[0])**2*20;else if(w[0]>twistB[1])c+=(w[0]-twistB[1])**2*20;
     return c+.03*(w[1]**2+w[2]**2+w[3]**2)+.01*(w[0]-x[4])**2;};
    let w=[x[4],x[5],x[6],x[7]];for(const step of [.4,.12,.04])w=minimise(f,w,step);return [x[0],x[1],x[2],x[3],w[0],w[1],w[2],w[3]];};
   const solve=start=>{let x=start;if(!wrists){for(const step of [.3,.1,.03])x=minimise(cost,x,step);return x;}
    // the arm to the place with the wrist straight; then twice: the palm turned, and the arm to the place again with the
    // wrist as it is now
    // (the arm brought back holds the palm's turn only lightly: the turn is the wrist's now, and the hand stays out of what
    // it lies on before it keeps its turn)
    const armWith=(w,on)=>a=>{palmOn=on;const c=cost([...a,...w]);palmOn=PALM.weight;return c;};
    let a=x.slice(0,5);for(const step of [.3,.1,.03])a=minimise(armWith([0,0,0],0),a,step);x=[...a,0,0,0];
    for(let pass=0;pass<2;pass++){x=orient(x);a=x.slice(0,5);const w=x.slice(5);for(const step of [.1,.03])a=minimise(armWith(w,PALM.weight/3),a,step);x=[...a,...w];}
    return x;};
   let x=solve(seed);
   if(want.multiStart){for(const candidate of [[-.7,-.45,.4,-1.3,0],[-.7,.45,-.4,-1.3,0],[-1.6,-.3,-.3,-1,.2],[0,0,-.3,-1,0]]){const probe=solve([...candidate,...[0,0,0].slice(0,wrists)]);if(cost(probe)<cost(x))x=probe;}}
   // (the arm's angles, and the hand's turn with the wrist's bend on it, in the right arm's terms)
   const finish=x=>{const xr=mirror(x),h=wrists?mirror(hand):want.hand||[0,0,0];
    out[side]=xr.slice(0,5);out['hand'+side]=wrists?[h[0]+xr[5],h[1]+xr[7],h[2]+xr[6]]:want.hand||null;
    // A supporting wrist keeps its anatomical limits even at the solver's final numerical step.
    if(wrists&&want.clampWrist)out['hand'+side]=out['hand'+side].map((v,i)=>THREE.MathUtils.clamp(v,...PALM.wrist[i]));};
   // (a side that is the other's mirror ends as its mirror: each arm is solved on its own, and an arm just long enough can
   // find two places, an elder's one hand on the top of the thigh and the other down its outer side; each is tried from
   // the other's, and the better of the two kept for both. `mirror` takes either arm's terms to the other's.)
   const R=solved.R;
   if(!own&&R&&x.some((v,i)=>Math.abs(v-mirror(R.x)[i])>.05)){
    const fromR=solve(mirror(R.x));
    if(cost(fromR)<cost(x))x=fromR;
    else{const fromL=R.solve(mirror(x));if(R.cost(fromL)<R.cost(R.x))R.finish(R.x=fromL);}
   }
   solved[side]={x,cost,solve,finish};finish(x);
  }
  reached.set(name,out);if(out.R)solvedNow.R=true;if(out.L)solvedNow.L=true;return out;
 }
 /** How far the hair (and whatever else the head carries: ears, a bun) reaches out from the head's middle, by direction, in
  *  the head's own radii (S: its half-axes): the outermost of the drawn body's head-bound points and of the drawn head, at
  *  rest, in 5° bins (and
  *  their neighbours, so the shell is never thinner than the hair between two of them). Kept for the body as it is dressed;
  *  a function of a point in those radii. */
 const hairShells=new Map();
 function hairShell(S){
  const mesh=avatar.root.children.find(o=>o.isSkinnedMesh&&o.visible&&!o.name.includes('outline'));if(!mesh)return ()=>1;
  if(hairShells.has(mesh.uuid))return hairShells.get(mesh.uuid);
  const A=72,E=36,bin=(x,y,z)=>{const r=Math.hypot(x,y,z)||1;return Math.min(E-1,Math.floor((Math.asin(y/r)/Math.PI+.5)*E))*A+((Math.floor((Math.atan2(x,z)/Math.PI+1)/2*A))%A);};
  const P=mesh.geometry.attributes.position,I=mesh.geometry.attributes.skinIndex,Wt=mesh.geometry.attributes.skinWeight,head=mesh.skeleton.bones.indexOf(bones.head);
  const R=new Float32Array(A*E).fill(1);
  for(let i=0;i<P.count;i++){if(I.getX(i)!==head||Wt.getX(i)<.99)continue;const x=P.getX(i)/S[0],y=(P.getY(i)-m.headCentre)/S[1],z=P.getZ(i)/S[2],b=bin(x,y,z);R[b]=Math.max(R[b],Math.hypot(x,y,z));}
  const out=new Float32Array(A*E);
  for(let e=0;e<E;e++)for(let a=0;a<A;a++){let r=0;for(let de=-1;de<=1;de++){const f=e+de;if(f<0||f>=E)continue;for(let da=-1;da<=1;da++)r=Math.max(r,R[f*A+(a+da+A)%A]);}out[e*A+a]=r;}
  // and the drawn head itself (its own mesh, about the head's middle), which bulges past the round head here and there
  // (bin by bin: its points are close together, and a nose spread to its neighbours would hold a mitten off the face)
  const F=avatar.face?.head?.geometry?.attributes.position;
  if(F)for(let i=0;i<F.count;i++){const x=F.getX(i)/S[0],y=F.getY(i)/S[1],z=F.getZ(i)/S[2],b=bin(x,y,z);out[b]=Math.max(out[b],Math.hypot(x,y,z));}
  const shell=(x,y,z)=>out[bin(x,y,z)];hairShells.set(mesh.uuid,shell);return shell;
 }
 /**
  * ReachBack's left arm, for where the lever is from where she sits (in the body's frame: worked out once the move begins, so
  * the arm does not go looking for it as she settles): under the lever, and with it pushed up. By default the contract
  * breaker's lever from Miss Higa's stool (REACH_BACK, and the box, the board and the wall round it kept clear of); `s.reachTo`
  * (a world point) is another place for the mitten's end.
  */
 function reachBack(g,s){
  if(!g.reach){
   const R=REACH_BACK,root=avatar.root,seat=Number.isFinite(s.seatHeight)?s.seatHeight:.45;
   root.updateMatrixWorld(true);
   // [to her left, up from the seat, ahead] in the body's frame (it faces +z, x to its left), from the seat under her hips
   const here=v=>[v[0],seat+v[1]-root.position.y,v[2]];
   const lever=s.reachTo?root.worldToLocal(new THREE.Vector3(...(s.reachTo.isVector3?s.reachTo.toArray():s.reachTo))).toArray():here(R.lever);
   const avoid=s.reachTo?[]:[R.box,R.board,{min:[-1,-1,R.wall-1],max:[1,3,R.wall]}].map(b=>({min:here(b.min),max:here(b.max)}));
   const key='ReachBack:'+lever.map(v=>v.toFixed(3)).join(',');
   // (on the way, passing her hair, the arm keeps out of it as well as her head)
   const ahead=s.reachTo?0:R.ahead,arm=([dx,dy,dz],hair=false)=>({pose:reachBackJoints,head:[R.down,-R.twist*.9,0],only:'L',hair,
    L:{root:[lever[0]+dx,lever[1]+dy,lever[2]+dz],tip:true,upper:true,avoid,seed:[-2.4,.3,-.6,-1.5,0],hand:[0,0,0]}});
   g.reach={via:R.via.map((v,i)=>reachFor(key+':via'+i,arm(v,true))),below:reachFor(key+':below',arm([0,-R.below,ahead])),up:reachFor(key+':up',arm([0,R.push-R.below,ahead]))};
  }
  return g.reach;
 }
 /** With the body put in `pose` (joint: [x, y, z]; every other joint straight) for a moment: a function giving, for a place
  *  carried by a bone (in the body's frame at rest), where it is in the chest's frame. The body is put back as it was. */
 function posedPlaces(pose){
  const root=avatar.root,saved=JOINTS.map(j=>bones[j].rotation.toArray().slice(0,3));
  const put=rot=>{JOINTS.forEach((j,i)=>bones[j].rotation.set(...rot(j,i)));root.updateMatrixWorld(true);};
  const at=(bone,p)=>{
   put(()=>[0,0,0]);const v=bones[bone].worldToLocal(root.localToWorld(new THREE.Vector3(...p)));
   put(j=>pose[j]||[0,0,0]);const out=bones.chest.worldToLocal(bones[bone].localToWorld(v));
   put((j,i)=>saved[i]);return out;};
  // how far the pose lifts the feet in the body's frame (bent knees draw them up: the feet stay on the floor, so the body
  // comes down by as much), and which way is up in the chest's frame then
  const ankles=()=>(['footL','footR'].reduce((y,b)=>y+root.worldToLocal(bones[b].getWorldPosition(new THREE.Vector3())).y,0))/2;
  put(()=>[0,0,0]);const rest=ankles();put(j=>pose[j]||[0,0,0]);at.rise=ankles()-rest;
  // and the chest's frame carried back to the body's (for keeping clear of things fixed round the body)
  at.toRoot=new THREE.Matrix4().copy(bones.root.matrixWorld).invert().multiply(bones.chest.matrixWorld);put((j,i)=>saved[i]);
  at.up=at('root',[0,1,0]).sub(at('root',[0,0,0])).normalize();
  return at;
 }
 /** In `pose`, the matrix from the chest's frame to the hips' frame placed at rest (the body's frame at rest, as bodyVolume
  *  has it), so a bent body's lower back is where the hips have taken it. */
 function chestToHips(pose){
  const root=avatar.root,saved=JOINTS.map(j=>bones[j].rotation.toArray().slice(0,3));
  JOINTS.forEach(j=>bones[j].rotation.set(...(pose[j]||[0,0,0])));root.updateMatrixWorld(true);
  const M=new THREE.Matrix4().copy(bones.hips.matrixWorld).invert().multiply(bones.chest.matrixWorld).premultiply(new THREE.Matrix4().makeTranslation(0,m.hipY,0));
  // the legs in the chest's frame: hip, knee and ankle of each, for keeping a mitten on a thigh out of it
  const at=b=>bones.chest.worldToLocal(bones[b].getWorldPosition(new THREE.Vector3()));
  M.legs=['L','R'].flatMap(s=>[[at('thigh'+s),at('knee'+s)],[at('knee'+s),at('foot'+s)]]);
  JOINTS.forEach((j,i)=>bones[j].rotation.set(...saved[i]));root.updateMatrixWorld(true);return M;
 }
 // ---- Fujita's Back: the pose the scene names (s.pose, one of STORY_POSES) and how far in it is (ramp 0..1); CrabWalk's step
 // (cycles) and which way he goes (+1 to his left, -1 to his right: the way he is moved); how far CordWrapped's cord is
 // wound; whether a move wants the paper or the basket this frame; the torch's arm (torchArm); the head's turn (headTo).
 let posed=null,crabPhase=0,crabSide=1,wrap=0,reading=0,basketWanted=false,headToW=0,plankWanted=0,plankTilt=false;const lastHolder=new THREE.Vector3();let holderSeen=false;
 const lastHeadTo=new THREE.Vector3();
 const torch={at:'pocket',goal:null,t:0,d:0,from:null,to:null,fromW:0,toW:0,cur:[0,0,0,0,0],w:0,p0:new THREE.Vector3(),q0:new THREE.Quaternion()};
 let consumption=null,consumeTime=0,lastConsume=null,driftX=0;
 const set=(j,x=0,y=0,z=0)=>target[j].set(x,y,z);
 const add=(j,x=0,y=0,z=0)=>target[j].add(new THREE.Vector3(x,y,z));

 /** What the arms do on the walk (gait.js carry). */
 function carryArms(carry,sp,A){
  if(carry==='behind'){set('shoulderL',.38,0,.18);set('shoulderR',.38,0,-.18);set('elbowL',-.95);set('elbowR',-.95);}
  else if(carry==='pockets'){set('shoulderL',sp*A*.15+.05,0,.07);set('shoulderR',-sp*A*.15+.05,0,-.07);set('elbowL',-.4);set('elbowR',-.4);}
  else if(carry==='stiff'){set('shoulderL',sp*A*1.25,0,.08+clear);set('shoulderR',-sp*A*1.25,0,-.08-clear);set('elbowL',-.05);set('elbowR',-.05);}
  else if(carry==='hips'){set('shoulderL',.1,0,.62);set('shoulderR',.1,0,-.62);set('elbowL',-1.6);set('elbowR',-1.6);}
 }
 /** A walking tic, at strength e (0..1, in and out). */
 function walkTic(kind,e,sp){
  if(kind==='glance')add('head',0,.75*e*tiltSide,0);
  else if(kind==='sky')add('head',-.45*e,0,0);
  else if(kind==='nod')add('head',Math.abs(Math.sin(e*Math.PI*2))*.22*e,0,0);
  else if(kind==='hum')add('head',0,0,Math.sin(time*6)*.14*e);
  else if(kind==='watch'){set('shoulderL',-1.15*e,0,.15+.25*e);set('elbowL',-.25-1.45*e);add('head',.3*e,.35*e,0);}
  else if(kind==='hair'){set('shoulderR',-2.1*e,0,-.12-.35*e);set('elbowR',-.25-1.55*e);add('head',0,0,-.1*e);}
  else if(kind==='kick'){add(sp>0?'thighL':'thighR',-.55*e,0,0);}
  else if(kind==='skip'){add('shoulderL',0,0,.35*e);add('shoulderR',0,0,-.35*e);}
 }

 /** From one way of being to another (FADE): this frame's pose fades from the last frame's, eased (the hips' bounce with it,
  *  returned). A bicycle's is the bicycle's. */
 let fadeHips=0,hipsNow=0;
 function modeFade(dt,now,hips){
  if((cut||mode!==null&&now!==mode)&&mode!=='ride'&&now!=='ride'&&mode!==null){fadeFrom.set(baseNow);fadeHips=hipsNow;fadeT=0;}
  cut=false;
  mode=now;
  if(fadeT<1){fadeT=Math.min(1,fadeT+dt/FADE);const f=smooth(fadeT),F=fadeFrom;hips=fadeHips+(hips-fadeHips)*f;
   JOINTS.forEach((j,i)=>{const T=target[j];T.set(F[i*3]+(T.x-F[i*3])*f,F[i*3+1]+(T.y-F[i*3+1])*f,F[i*3+2]+(T.z-F[i*3+2])*f);});}
  JOINTS.forEach((j,i)=>{const T=target[j];baseNow[i*3]=T.x;baseNow[i*3+1]=T.y;baseNow[i*3+2]=T.z;});hipsNow=hips;
  return hips;
 }
 /** The move's wind-up (WIND), read as it starts: the body's pose under it now (windBase), and the move tried through its
  *  first half (nothing it does is kept: the targets, the hands, the reach's marks are put back). */
 function windRead(g,s,seated){
  wind.g=g;wind.W=0;wind.trunk=false;
  // (not sat: the arm's turn the other way goes into the lap or the chest, FingerStop's forearm 59 mm into Miss Higa's,
  // tests/story-gestures.test.mjs)
  const trunk=WIND_TRUNK.has(g.name);
  if(!WIND_ON.has(g.name)&&!trunk||PAIR_ROLES[g.name]||g.ramp!==undefined||seated)return;
  JOINTS.forEach((j,i)=>{windBase[i*3]=target[j].x;windBase[i*3+1]=target[j].y;windBase[i*3+2]=target[j].z;});
  const hands={L:handWish.L,R:handWish.R},solved={...solvedNow},pins={...pinWish},shrug=shoulderWanted,t0=g.t,span=Math.min(g.d===Infinity?WIND.within:g.d/2,WIND.within);
  let far=0,contact=false;const tries=[];
  for(let k=1;k<=WIND.tries;k++){g.t=span*k/WIND.tries;solvedNow.L=solvedNow.R=false;applyGesture(g,s,seated);contact||=solvedNow.L||solvedNow.R;
   let n=0;JOINTS.forEach((j,i)=>{const T=target[j];if(!LEG_SET.has(j))n+=(T.x-windBase[i*3])**2+(T.y-windBase[i*3+1])**2+(T.z-windBase[i*3+2])**2;
    windTry[i*3]=T.x;windTry[i*3+1]=T.y;windTry[i*3+2]=T.z;T.set(windBase[i*3],windBase[i*3+1],windBase[i*3+2]);});
   tries.push([g.t,Math.sqrt(n),windTry.slice()]);far=Math.max(far,Math.sqrt(n));}
  g.t=t0;handWish.L=hands.L;handWish.R=hands.R;Object.assign(solvedNow,solved);Object.assign(pinWish,pins);shoulderWanted=shrug;
  if(contact||far<WIND.least)return;
  if(trunk){windTrunk(g,tries);return;}
  const best=tries.find(([,n])=>n>=.9*far),A=best[0];
  wind.A=A;wind.W=THREE.MathUtils.clamp(WIND.lead*A,WIND.leadMin,WIND.leadMax);wind.H=0;wind.R=WIND.release*A;
  if(g.d!==Infinity&&wind.W>g.d*.3){wind.W=0;return;}
  wind.a=PUSHED.has(g.name)||FUN_POSES[g.name]||STORY_POSES.has(g.name)?WIND.comedy:WIND.everyday;
  const T=best[2];let headPart=0,all=0;
  JOINTS.forEach((j,i)=>{const d=Math.hypot(T[i*3]-windBase[i*3],T[i*3+1]-windBase[i*3+1],T[i*3+2]-windBase[i*3+2]);all+=d;if(j==='head'||j==='neck')headPart+=d;});
  const lead=headPart<all*.5;
  JOINTS.forEach((j,i)=>{for(let c=0;c<3;c++){const d=T[i*3+c]-windBase[i*3+c];
   wind.turn[i*3+c]=LEG_SET.has(j)?0:(lead&&(j==='head'||j==='neck'))?WIND.look*d/wind.a:-d;}});
 }
 /** Where the middle of a hand or of the head is with the body in `pose` (each joint's angles, JOINTS×3), along its bones
  *  from the hips, in the body's own frame. */
 const FK_CHAIN=Object.freeze({handL:['hips','spine','chest','shoulderL','elbowL','handL'],handR:['hips','spine','chest','shoulderR','elbowR','handR'],head:['hips','spine','chest','neck','head']});
 const fkMid={handL:new THREE.Vector3(0,m.hand*handShape(m).middle[1],0),head:new THREE.Vector3(0,m.headCentre-m.headY,0)};fkMid.handR=fkMid.handL;
 const _fkM=new THREE.Matrix4(),_fkL=new THREE.Matrix4(),_fkQ=new THREE.Quaternion(),_fkE=new THREE.Euler();
 /** How deep the forearm and the middle of the hand of `side` go into the body (bodyVolume; metres, 0 clear), with the body
  *  in `pose`: a forearm's surface is its bone's line less its thickness. */
 const ARM_CHAIN=Object.freeze({L:FK_CHAIN.handL,R:FK_CHAIN.handR}),_fkA=new THREE.Vector3(),_fkB=new THREE.Vector3(),_fkP=new THREE.Vector3();
 function forearmDepth(pose,side){
  volume??=bodyVolume(avatar.recipe,m);_fkM.identity();
  for(const j of ARM_CHAIN[side]){const i=JOINT_AT[j]*3;_fkM.multiply(_fkL.compose(bones[j].position,_fkQ.setFromEuler(_fkE.set(pose[i],pose[i+1],pose[i+2])),bones[j].scale));
   if(j==='elbow'+side)_fkA.setFromMatrixPosition(_fkM);else if(j==='hand'+side)_fkB.setFromMatrixPosition(_fkM);}
  const r=m.armR*.9,mid=fkAt(pose,'hand'+side,_fkP);let deep=Math.max(0,-volume.sdf(mid));
  for(let k=0;k<=6;k++)deep=Math.max(deep,r-volume.sdf(_fkP.copy(_fkA).lerp(_fkB,k/6)));
  return deep;
 }
 function fkAt(pose,eff,out){_fkM.identity();
  for(const j of FK_CHAIN[eff]){const i=JOINT_AT[j]*3;_fkM.multiply(_fkL.compose(bones[j].position,_fkQ.setFromEuler(_fkE.set(pose[i],pose[i+1],pose[i+2])),bones[j].scale));}
  return out.copy(fkMid[eff]).applyMatrix4(_fkM);}
 /** The trunk's wind-up (TRUNK), from the move's tries (windRead): the hand or the head that goes furthest, the line of its
  *  action, and the chest's and its own arm's turns that carry it back along that line. */
 function windTrunk(g,tries){
  const P0={},go={};let eff=null,far=0;
  for(const e of ['handL','handR','head']){P0[e]=fkAt(windBase,e,new THREE.Vector3());go[e]=tries.map(([,,T])=>fkAt(T,e,new THREE.Vector3()).sub(P0[e]));
   const f=Math.max(...go[e].map(v=>v.length()));if(f>far){far=f;eff=e;}}
  if(far<.03)return;
  const k=go[eff].findIndex(v=>v.length()>=.9*far),A=tries[k][0],u=go[eff][k].clone().normalize();
  wind.A=A;wind.W=THREE.MathUtils.clamp(TRUNK.lead*A,TRUNK.leadMin,TRUNK.leadMax);wind.H=(stanceCarry==='behind'&&TRUNK_OWN[g.name]?.behind!==undefined?TRUNK_OWN[g.name].behind:TRUNK_OWN[g.name]?.hold??TRUNK.hold)*A;wind.R=TRUNK.release*A;
  if(g.d!==Infinity&&wind.W+wind.H>g.d*.3){wind.W=0;return;}
  const comedy=PUSHED.has(g.name)||FUN_POSES[g.name]||STORY_POSES.has(g.name),b=u.clone().multiplyScalar(-(TRUNK_OWN[g.name]?.share??(comedy?TRUNK.share.comedy:TRUNK.share.everyday))*far);
  // (never into the body: a hand beside it, or in a pocket, is carried down and back and `clear` away from it, never in toward
  // it, which the lean alone does to a hand hanging below the chest; the body's surface at the hand says which way is in)
  if(eff!=='head'){volume??=bodyVolume(avatar.recipe,m);const p=P0[eff],e=.005,n=new THREE.Vector3(),q=new THREE.Vector3();
   if(volume.sdf(p)<TRUNK.near*m.k){for(let c=0;c<3;c++){q.copy(p);q.setComponent(c,p.getComponent(c)+e);const a=volume.sdf(q);q.setComponent(c,p.getComponent(c)-e);n.setComponent(c,volume.sdf(q)-a);}
    n.normalize();const into=b.dot(n);b.addScaledVector(n,-Math.max(0,into)-TRUNK.clear*m.k);}}
  // (the turns it may use: the chest's three, the arm's own swing forward or back and out to its side, the elbow opening)
  // (and the spine's, where the move's own action bends it: the root leads its own move, so it leads the wind-up too, or the
  // chest would set off before it)
  const T1=tries[k][2],si=JOINT_AT.spine*3,rooted=Math.hypot(T1[si]-windBase[si],T1[si+1]-windBase[si+1],T1[si+2]-windBase[si+2])>TRUNK.rooted;
  const side=eff==='head'?null:eff.slice(-1),dofs=[...(rooted?[['spine',0],['spine',1],['spine',2]]:[]),['chest',0],['chest',1],['chest',2]];
  if(side)dofs.push(['shoulder'+side,0],['shoulder'+side,2],['elbow'+side,0]);
  const kind=j=>j.replace(/[LR]$/,''),cost=([j])=>TRUNK.cost[kind(j)],most=([j])=>TRUNK.most[kind(j)];
  const p=new THREE.Vector3(),pose=windBase.slice(),cols=dofs.map(([j,c])=>{const i=JOINT_AT[j]*3+c;pose[i]+=.01;const v=fkAt(pose,eff,p.clone()).sub(P0[eff]).multiplyScalar(100);pose[i]=windBase[i];return v;});
  let use=dofs.map(()=>true),x=null;
  for(let pass=0;pass<4;pass++){
   // (Δ = W Jᵀ (J W Jᵀ + λ)⁻¹ b: the least turn, weighted, that moves the effector by b)
   const M=new THREE.Matrix3().set(0,0,0,0,0,0,0,0,0),e=M.elements;
   cols.forEach((c,n)=>{if(!use[n])return;const w=1/cost(dofs[n]),a=[c.x,c.y,c.z];for(let r=0;r<3;r++)for(let s=0;s<3;s++)e[r+s*3]+=w*a[r]*a[s];});
   e[0]+=1e-4;e[4]+=1e-4;e[8]+=1e-4;const y=b.clone().applyMatrix3(M.invert());
   x=cols.map((c,n)=>use[n]?c.dot(y)/cost(dofs[n]):0);
   // (the upper arm never in toward the side, the elbow never bent further: only toward straight, as a forearm trails)
   let again=false;dofs.forEach(([j,c],n)=>{if(use[n]&&(c===2&&j.startsWith('shoulder')&&x[n]*(j.endsWith('L')?1:-1)<0||j.startsWith('elbow')&&x[n]<0)){use[n]=false;again=true;}});
   if(!again)break;}
  // (no joint past what a calm body does: the whole wind-up smaller rather than one joint bent further)
  const over=Math.max(1,...x.map((v,n)=>Math.abs(v)/most(dofs[n])));
  wind.a=1;wind.turn.fill(0);dofs.forEach(([j,c],n)=>{wind.turn[JOINT_AT[j]*3+c]+=x[n]/over;});
  // (the forearm trails the upper arm into the wind-up a little, at least `trail`, where its elbow is bent: so it starts a level
  // after the upper arm, as rule 5 has it, not only with the action)
  if(side){const i=JOINT_AT['elbow'+side]*3;if(windBase[i]<-2*TRUNK.trail)wind.turn[i]=Math.max(wind.turn[i],TRUNK.trail);}
  // (the other hand stays by the hip, in its pocket or behind the back: carried with the leaning chest it swung 4-6 cm out of
  // the pocket. Its upper arm turns back against the lean, forward or back (x) for all of its drift that way and in (z) for
  // `keep` of its swing out: as the lean lifts that shoulder and brings it in toward the middle, taking all of it back pressed
  // the forearm 7-17 mm deeper into the hip than the pocket has it (tests/stance-release.test.mjs); the hand rides up a
  // little, as a hand in a pocket does)
  if(side){const o=side==='L'?'R':'L',he='hand'+o,ci=JOINT_AT.chest*3;pose.set(windBase);for(let c=0;c<3;c++)pose[ci+c]+=wind.turn[ci+c];
   const at=fkAt(pose,he,new THREE.Vector3()),d=at.clone().sub(fkAt(windBase,he,new THREE.Vector3()));
   for(const [c,axis] of [[2,'x'],[0,'z']]){const i=JOINT_AT['shoulder'+o]*3+c;pose[i]+=.01;const rate=(fkAt(pose,he,p.clone())[axis]-at[axis])*100;pose[i]-=.01;
    if(Math.abs(rate)>.05)wind.turn[i]=THREE.MathUtils.clamp(-(c===2?TRUNK.keep:1)*d[axis]/rate,-TRUNK.most.shoulder,TRUNK.most.shoulder);}
   // (and never deeper into the body than it stood: the forearm in a pocket already lies in the hip's measured volume, and the
   // hold in toward the side pressed it 3 mm further in under the boxy aloha shirt (tests/stance-release.test.mjs, 27 November
   // 2026). So the forearm and the hand are measured against the body at the full wind-up, and the hold in is eased off, and
   // the upper arm let out from the side if that is not enough, just as far as keeps them no deeper than at the stance; an arm
   // the move itself takes is the move's)
   const zi=JOINT_AT['shoulder'+o]*3+2,out=o==='L'?1:-1,wound=windBase.slice();for(let k=0;k<wound.length;k++)wound[k]+=wind.turn[k];
   const stood=forearmDepth(windBase,o)+TRUNK.clear*m.k*.05,deeper=v=>{wound[zi]=windBase[zi]+v;return forearmDepth(wound,o)>stood;};
   const held=wind.turn[zi],most=out*TRUNK.most.shoulder;
   // (only an arm the move leaves where it is: a shrug's other arm is its own move's)
   const own=['shoulder'+o,'elbow'+o].some(j=>{const i=JOINT_AT[j]*3;return tries.some(([,,T])=>Math.hypot(T[i]-windBase[i],T[i+1]-windBase[i+1],T[i+2]-windBase[i+2])>.05);});
   if(!own&&deeper(held)){let lo=0,hi=1;if(deeper(most))lo=hi=1;else for(let k=0;k<12;k++){const mid=(lo+hi)/2;if(deeper(held+(most-held)*mid))lo=mid;else hi=mid;}
    wind.turn[zi]=held+(most-held)*hi;}}
  wind.trunk=true;
  // (the head keeps level as the trunk tilts, and leads, as the eyes go first, unless it is what moves)
  const hi=JOINT_AT.head*3,ni=JOINT_AT.neck*3,ci=JOINT_AT.chest*3,T=tries[k][2];
  for(const c of [0,2])wind.turn[ni+c]=-TRUNK.level*(wind.turn[si+c]+wind.turn[ci+c]);
  if(eff!=='head')for(const i of [hi,ni])for(let c=0;c<3;c++)wind.turn[i+c]+=WIND.look*(T[i+c]-windBase[i+c]);
 }
 /** The move's own time under its wind-up: held at its start while the body winds up, then a little quicker. */
 function windTime(g){const W=wind.W+wind.H,t=g.t<W?0:g.d===Infinity?g.t-W:(g.t-W)*g.d/(g.d-W);return {...g,t};}
 /** The wind-up on this frame's targets: eased in over W, let go over the action's first `release`. */
 function windStep(g){
  const W=wind.W,k=g.t<W?smooth(g.t/W):g.t<W+wind.H?1:1-smooth((g.t-W-wind.H)/wind.R);if(k<=0)return;
  JOINTS.forEach((j,i)=>{const T=target[j],a=wind.a*k;let x=wind.turn[i*3]*a,y=wind.turn[i*3+1]*a,z=wind.turn[i*3+2]*a;
   // (stage 2's turn of the move's own joints: never in toward the side; the trunk's solve keeps to that itself, and turns the
   // other arm back against the chest, which may be in)
   if(!wind.trunk){if(j==='shoulderR')z=Math.min(0,z);else if(j==='shoulderL')z=Math.max(0,z);}
   if(j==='elbowL'||j==='elbowR')x=Math.min(x,-T.x);
   T.x+=x;T.y+=y;T.z+=z;});
 }
 /** The stance's arms under a move (STANCE): an arm taken by a move that does not come from the stance itself (EASED moves do)
  *  leaves it as a movement and goes back into it before the move ends (or, after a held move, from where the move left it). */
 function stanceStep(dt){
  for(const side of ['L','R']){const A=stanceArm[side];
   if(!stanceHere){Object.assign(A,{w:1,v:0,goal:1,u:1,taken:-1});continue;}
   const sh=target['shoulder'+side],el=target['elbow'+side],hd=target['hand'+side],S=STANCE;
   const taken=!!gesture&&!EASED.has(gesture.name)&&(sh.distanceToSquared(A.sh)>1e-9||el.distanceToSquared(A.el)>1e-9||hd.distanceToSquared(A.hd)>1e-9);
   // (hands clasped behind the back stay there through the trunk's wind-up and come out with the action: brought round from
   // behind the back from the first frame, they ran forward along the action and cancelled the dip, Point, ChinTap, Clap and
   // Talk on Sverker)
   if(taken&&A.w>=1&&stanceCarry==='behind'&&wind.trunk&&wind.g===gesture&&gesture.t<wind.W+wind.H){sh.copy(A.sh);el.copy(A.el);hd.copy(A.hd);continue;}
   if(taken){A.taken=A.taken<0?0:A.taken+dt;A.last.sh.copy(sh);A.last.el.copy(el);A.last.hd.copy(hd);}else A.taken=-1;
   const d=gesture?.d??Infinity,timed=Number.isFinite(d),back=timed?THREE.MathUtils.clamp(S.back*d,S.backMin,S.backMax):S.backMax;
   const goal=taken&&!(timed&&d-gesture.t<=back)?0:1;
   // (a new curve from where the last one is, as fast as it was going)
   if(goal!==A.goal){A.goal=goal;A.from=A.w;A.fromV=A.v;A.u=0;A.T=goal?(timed&&taken?Math.max(dt,d-gesture.t):back):timed?THREE.MathUtils.clamp(S.out*d,S.outMin,S.outMax):S.outMax;}
   if(A.u<1){A.u=Math.min(1,A.u+dt/A.T);const [w,rate]=hermite(A.from,A.fromV*A.T,A.goal,A.u);A.w=w;A.v=A.u<1?rate/A.T:0;}else{A.w=A.goal;A.v=0;}
   if(!taken&&A.w>=1)continue;
   if(!taken){sh.copy(A.last.sh);el.copy(A.last.el);hd.copy(A.last.hd);}
   sh.lerp(A.sh,A.w);el.lerp(A.el,A.w);hd.lerp(A.hd,A.w);
   // (from behind the back the arm swings out round the body on the way, its elbow away from the side: a straight blend
   // drags the bent forearm across the back, tests/stance-release.test.mjs)
   if(stanceCarry==='behind')sh.z+=(side==='L'?1:-1)*STANCE.swing*4*A.w*(1-A.w);
  }
 }
 /** The drag hierarchy (LAG): each joint plays the target its level had that long ago, the grips a level after the hands; an
  *  arm held where the reach solver placed it moves as one from just after it is there (its hand stays on what it is laid on)
  *  until it leaves. Eased on and off with what the body is doing (`want`). */
 function dragStep(dt,want){
  const without=ARCS_WITHOUT_DRAG.has(gesture?.name)||ARCS_WITHOUT_DRAG.has(posed?.name);
  if(without&&drag>0&&settled()){drag=0;dragV=0;}else [drag,dragV]=follow(drag,dragV,want&&!without?1:0,6,dt);
  historyAt=(historyAt+1)%HISTORY;const H=history[historyAt],n=JOINTS.length*3;H.t=time;
  JOINTS.forEach((j,i)=>{H.v[i*3]=target[j].x;H.v[i*3+1]=target[j].y;H.v[i*3+2]=target[j].z;});H.v[n]=handWish.L;H.v[n+1]=handWish.R;H.v[n+2]=consumeW;
  // (the pin comes on as before, and goes off eased: dropped at once while the arm moves, the hand's lag came back in a frame
  // and the elbow stepped, ReachBack's end)
  for(const side of ['L','R']){pinT[side]=pinWish[side]?pinT[side]+dt:0;const on=smooth((pinT[side]-2*LAG)/.15);
   if(on>=pinW[side]){pinW[side]=on;pinV[side]=0;}else[pinW[side],pinV[side]]=follow(pinW[side],pinV[side],on,12,dt);}
  // (the root moving: its targets turning faster than 0.1 rad/s, well over the idle's sway, within the last half second; the
  // upper level's lag comes in quickly, never so fast that what it plays goes back in time)
  const rate=Math.max(...['hips','spine'].map(j=>{const k=JOINTS.indexOf(j)*3;return Math.hypot(H.v[k]-sample(time-.05,k,_rootAt).x,H.v[k+1]-_rootAt.y,H.v[k+2]-_rootAt.z);}))/.05;
  rootStill=rate>.1?0:rootStill+dt;
  // (the moment the root sets off, the upper level takes its lag at once if it has been still till now: its targets of a lag
  // ago are the ones it shows; moving already, it eases into the lag instead of jumping back)
  if(rootStill===0&&lead<1&&upperStill(dt)){lead=1;leadV=0;}else [lead,leadV]=follow(lead,leadV,rootStill<.5?1:0,16,dt);
  if(drag<1e-3)return;
  const pin=pinW,up=LAG*lead*drag;
  JOINTS.forEach((j,i)=>{const lv=DRAG_LEVEL[i];if(!lv)return;const side=lv===2?j.slice(-1):null;sample(time-up-(side?(1-pin[side])*LAG*drag:0),i*3,target[j]);});
  handWish.L=sample(time-up-2*LAG*drag,n);handWish.R=sample(time-up-2*LAG*drag,n+1);
 }
 /** Whether every lagging joint's target kept still up to the last frame over the longest lag (within 0.01 rad): what each shows
  *  is then what it would show with no lag. */
 function settled(){const k0=new THREE.Vector3(),prev=history[(historyAt-1+HISTORY)%HISTORY];if(prev.t===-Infinity)return true;
  for(let i=0;i<JOINTS.length;i++){if(!DRAG_LEVEL[i])continue;sample(prev.t-2*LAG,i*3,k0);const H=prev.v;if(Math.hypot(H[i*3]-k0.x,H[i*3+1]-k0.y,H[i*3+2]-k0.z)>.01)return false;}
  return true;}
 /** Whether the chest, neck, head and upper arms kept still up to the last frame, over a lag (their targets within 0.01 rad of a
  *  lag before): a move that starts this frame starts them and the root together. */
 function upperStill(){const k0=new THREE.Vector3(),prev=history[(historyAt-1+HISTORY)%HISTORY];if(prev.t===-Infinity)return true;
  for(let i=0;i<JOINTS.length;i++){if(DRAG_LEVEL[i]!==1)continue;sample(prev.t-LAG,i*3,k0);const H=prev.v;if(Math.hypot(H[i*3]-k0.x,H[i*3+1]-k0.y,H[i*3+2]-k0.z)>.01)return false;}
  return true;}
 /** Squash on impacts (SQUASH), once this frame's body is placed: read the hips' fall and stop, and the scene's flight ending;
  *  play the pulse; put it on the spine and the chest. `active`: a body on its feet or its seat (not lying, carried, riding). */
 function squashStep(dt,s,active){
  const Q=SQUASH,S=squash;
  const name=gesture?.name||posed?.name||null;if(name){S.move=name;S.moveT=time;}
  const comedy=time-S.moveT<.3&&comedyMove(S.move);
  // (the scene's own flight, the player's jump: its landing is an impact, as fast as the body was coming down)
  let hit=null;const parent=avatar.root.parent;
  if(parent){const py=parent.matrixWorld.elements[13],pv=S.parentY!==null&&dt>0?(py-S.parentY)/dt:0;S.parentY=py;
   if(s.airborne){S.air=true;if(Math.abs(pv)<Q.teleport)S.airV=pv;}else if(S.air){S.air=false;if(S.airV<=-Q.fall)hit=-S.airV;S.airV=0;}}
  if(active){
   const y=avatar.root.position.y+bones.hips.position.y*avatar.root.scale.y-(s.seated||s.riding?0:(s.floorHeight||0));
   if(S.y!==null&&dt>0){const v=(y-S.y)/dt;
    if(Math.abs(v)>Q.teleport){S.falls.length=0;S.v=0;}
    else{let fell=0;for(const [t,u] of S.falls)if(t>=time-Q.within-1e-6)fell=Math.min(fell,u);
     if(fell<=-Q.fall&&S.armed&&(v>=-Q.stop&&S.v<-Q.stop||v<-Q.stop&&(v-S.v)/dt>=Q.brake)){hit=Math.max(hit??0,-fell);S.armed=false;}
     if(v>=-Q.stop)S.armed=true;
     S.falls.push([time,v]);if(S.falls.length>12)S.falls.shift();S.v=v;}}
   S.y=y;
  }else{S.y=null;S.v=0;S.falls.length=0;}
  if(hit!==null){const band=comedy?Q.comedy:Q.everyday,f=THREE.MathUtils.clamp((hit-Q.slow)/(Q.hard-Q.slow),0,1);
   S.from=S.now;S.a=band[0]+(band[1]-band[0])*f;S.comedy=comedy;S.t=0;}
  else if(S.t>=0)S.t+=dt;
  let k=0;
  if(S.t>=0){const t=S.t,A=S.a;
   if(t<Q.in)k=S.from+(A-S.from)*smooth(t/Q.in);
   else if(!S.comedy){const u=(t-Q.in)/Q.out.everyday;if(u<1)k=A*(1-smooth(u));else S.t=-1;}
   else{const u=(t-Q.in)/Q.out.comedy,R=-Q.rebound*A;if(u<1)k=A+(R-A)*smooth(u);else{const w=(t-Q.in-Q.out.comedy)/Q.back;if(w<1)k=R*(1-smooth(w));else S.t=-1;}}}
  S.now=k;
  if(k===0&&!S.scaled)return;
  S.scaled=k!==0;
  // (the spine shortened about the hips, widened to keep its volume; the chest the inverse, so all above it keeps its shape)
  const c=1-k,w=1/Math.sqrt(c),P=spineRest.p,R=spineRest.s;
  bones.spine.position.set(P.x*w,P.y*c,P.z*w);bones.spine.scale.set(R.x*w,R.y*c,R.z*w);
  bones.chest.scale.set(chestRest.x/w,chestRest.y/c,chestRest.z/w);
 }
 /** The kept targets at time t, between the kept frames either side (the oldest kept, before them): from offset k, into `out`
  *  (a Vector3), or the one value returned. */
 function sample(t,k,out=null){
  let newer=history[historyAt],i=historyAt;
  for(let c=1;c<HISTORY;c++){const j=(i-1+HISTORY)%HISTORY,older=history[j];if(older.t===-Infinity)break;
   if(older.t<=t){const f=newer.t>older.t?(t-older.t)/(newer.t-older.t):1,a=older.v,b=newer.v;
    if(!out)return a[k]+(b[k]-a[k])*f;return out.set(a[k]+(b[k]-a[k])*f,a[k+1]+(b[k+1]-a[k+1])*f,a[k+2]+(b[k+2]-a[k+2])*f);}
   newer=older;i=j;}
  return out?out.set(newer.v[k],newer.v[k+1],newer.v[k+2]):newer.v[k];
 }

 /** @param {number} [seconds] how long to hold a move that would otherwise loop.
  *  @param {boolean} [hold] also stretch a timed move to `seconds` (a Point held through a line: in and out at its own pace). */
 function play(name,seconds,hold){
  if(!(name in GESTURES))return false;
  const idleCan=(name==='DrinkCan'||name==='DrinkCanOpened')&&!consumption&&!ownArmLast&&lastDrinkProp?.userData?.drinkKind==='can';
  if(gesture&&gesture.t<gesture.d)cut=true;
  gesture={name,t:0,d:(GESTURES[name]===Infinity||hold)&&seconds?seconds:GESTURES[name]};
  canUnderGesture=idleCan?gesture:null;canUnderProp=idleCan?lastDrinkProp:null;canUnderRested=false;
  if(idleCan){
   HANDOFF_JOINTS.forEach((j,i)=>canUnder[i].copy(bones[j].quaternion));canUnderHead.copy(bones.head.position);canUnderShoulder.copy(bones.shoulderR.position);
   avatar.root.updateWorldMatrix(true,true);const frame=bones.shoulderR.parent;
   // Carry the can's real axis at palm height. The unchanged socket keeps the palm on its surface; using that
   // off-centre surface as the trajectory pivot made the can's base whip round the delayed hand turn.
   const grip=lastDrinkProp.userData.grip;canUnderRight.grasp.set(0,grip?.height??.06,0);
   canUnderRight.startPosition=null;
   canUnderRight.position.copy(frame.worldToLocal(lastDrinkProp.localToWorld(canUnderRight.grasp.clone())));
   canUnderRight.quaternion.copy(frame.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(bones.handR.getWorldQuaternion(new THREE.Quaternion())));
   canUnderRight.elbow.copy(frame.worldToLocal(bones.elbowR.getWorldPosition(new THREE.Vector3())));
   forgetWays(avatar);   // a new keyed play never inherits another play's discretionary elbow pole
  }
  return true;
 }
 /** A move of one's own choosing: loops are held for a few seconds, not for ever. */
 const flourish=name=>play(name,2.6+random()*1.4);
 const stop=()=>{if(gesture&&gesture.t<gesture.d)cut=true;gesture=null;};

 /**
  * @param {number} dt
  * @param {object} s what the body is doing:
  *   speed, running, seated, seatHeight, floorHeight, pose, riding, ridePhase, carrying,
  *   waving, talking, expression, sleeping, airborne, seat ('Sit'|'SitEat'|'Soak'),
  *   gaze (a world point to look at), tipsy (0–4: how much they have drunk),
  *   conversing (in a conversation, talking or listening),
  *   pose 'SitPour' (seated, pouring a bottle into the glass in the other hand), 'SitHold' (a glass held up),
  *   'DrinkHip' / 'SitDrinkHip' (drinking with the other hand on the hip, chin up: coffee milk after the bath),
  *   lying (flat on their back on the floor, knocked out: arms and legs flung out, head lolling;
  *   0–1 blends them down and up again; 'prone': face down instead, the cartoon knock-out: flat on the
  *   front, the arms flung out on the ground, the head turned to rest on a cheek, the knees bent and
  *   the feet up in the air, swaying gently)
  */
 function update(dt,s={}){
  // The adapter fitted the previous vessel after update(): start a transfer from that actual rendered wrist, not an earlier solve.
  HANDOFF_JOINTS.forEach((j,i)=>handoffLast[i].copy(bones[j].quaternion));handoffHeadLast.copy(bones.head.position);handoffShoulderLast.copy(bones.shoulderR.position);avatar.drinkHandoff=false;
  if(canUnderGesture!==gesture||canUnderProp!==s.heldProp)canUnderGesture=null;
  time+=dt;
  // Getting down onto the floor and up again take a moment, however the scene seats them (FLOOR_SIT.ease): seated on it
  // without a blend of the scene's own (chairBlend), they are eased onto it, and off it again when they stand (still at that
  // spot, on the way up). Already sitting there the first time they are seen, they are sat.
  if(!s.riding&&!Number.isFinite(s.chairBlend)){
   const onFloor=!!s.seated&&floorWeight(s)>0;
   if(onFloor){floorSeat={seatHeight:s.seatHeight,floorHeight:s.floorHeight};floorEase=firstUpdate?1:Math.min(1,floorEase+dt/FLOOR_SIT.ease);}
   else floorEase=Math.max(0,floorEase-dt/FLOOR_SIT.ease);
   if(floorEase>0&&(!onFloor||floorEase<1))s={...s,seated:true,seatHeight:floorSeat.seatHeight,floorHeight:floorSeat.floorHeight,chairBlend:floorEase};
  }else floorEase=0;
  const firstSeen=firstUpdate;firstUpdate=false;
  // The keyed can expires later in this update. Its idle owner must take that very frame, rather than leaving a one-frame
  // ordinary-arm gap between the final keyed under-pose and the held can's next frame.
  const canEnding=(gesture?.name==='DrinkCan'||gesture?.name==='DrinkCanOpened')&&gesture.t+dt>=gesture.d;
  const action=(!canEnding&&gesture?.name)||s.pose||s.seat;avatar.setOpenHands?.(false);   // always mitten hands (the creator): never fingers, in any move
  const beerHere=BEER_HELD&&!!beerMotion(s.heldProp)&&Array.isArray(s.drinkRest);
  const eating=['Eat','EatStanding','SitEat'].includes(action),drinking=['Drink','DrinkStanding','DrinkHip','SitDrink','SitDrinkHip','SitToast'].includes(action);
  if(eating||drinking){
   if(action!==lastConsume)consumeTime=0;
   consumeTime+=dt;
   const t=Number.isFinite(s.consumeElapsed)?s.consumeElapsed:gesture?gesture.t+dt:consumeTime%5;
   const heldDrink=drinking&&!avatar.pixar&&s.heldProp?.userData?.drinkKind!=='can'&&!beerHere;
   consumption={...consumptionPhase(t,2.4,heldDrink),food:eating,elapsed:consumeTime,cycle:Math.floor(consumeTime/5)};
   // (eating or drinking already the first time they are seen: the bite or the drink is where it is, not on its way)
   if(firstSeen){consumeW=1;consumeV=0;}
  }else{consumption=null;consumeTime=0;}
  lastConsume=action;
  for(const j of JOINTS)target[j].set(0,0,0);handWish.L=handWish.R=0;solvedNow.L=solvedNow.R=pinWish.L=pinWish.R=false;stanceHere=false;
  consumeWas=consumeHad;consumeHad=false;
  // (the bite's or the sip's pose, eased in and out; a can's sip is the drink's own, drink-can.js)
  // (a glass of beer at a counter, `drinkRest` where it stands, is drunk as animated: drink-beer.js; elsewhere the drink below)
  const canSip=!!consumption&&!avatar.pixar&&!consumption.food&&(s.heldProp?.userData?.drinkKind==='can'||beerHere);
  const canGesture=!avatar.pixar&&(gesture?.name==='DrinkCan'||gesture?.name==='DrinkCanOpened')&&gesture.t+dt<gesture.d;
  const genericHold=!avatar.pixar&&!canSip&&!canGesture&&!s.driving&&!s.riding&&!s.climbing&&!s.tool&&!s.umbrella&&!s.workHeld?.R
   &&(!action||drinking||DRINK_HOLD_ACTIONS.has(action))&&s.heldProp?.userData?.consumable==='drink'&&!Array.isArray(s.drinkRest);
  if(firstSeen&&genericHold){consumeW=1;consumeV=0;}
  // (a glass of beer drunk as animated owns the arm: the old drinking arm's targets are left out under it, drink-beer.js)
  beerHeldNow=canSip&&beerHere;
  if(canSip||canGesture){consumeW=consumeV=0;handoffT=-1;}
  else{
   const genericDrink=!!consumption&&!consumption.food;
   const genericJoin=!firstSeen&&(genericDrinkLast!==genericDrink||(genericDrink||genericHold)&&lastDrinkProp!==s.heldProp||!genericDrink&&!genericHold&&lastDrinkProp!==null);
   if(ownArmLast||genericJoin||handoffT>=0&&handoffConsuming!==!!consumption){
    handoffT=0;handoffConsuming=!!consumption;HANDOFF_JOINTS.forEach((j,i)=>handoffFrom[i].copy(handoffLast[i]));handoffHead.copy(handoffHeadLast);handoffShoulder.copy(handoffShoulderLast);
    forgetWays(avatar);   // the new owner chooses its own safe solved pole; the visible pose still eases from the actual source
   }else if(handoffT>=0)handoffT+=dt;
   if(handoffT>=(handoffConsuming?HANDOFF:HANDOFF_RELEASE))handoffT=-1;
   // The new owner solves its whole authored pose; the separate actual-source curve below supplies its gradual entry.
   // Never attenuate its lip contact again with the former can's zero-filled generic-consumption history.
   if(handoffT>=0){consumeW=handoffConsuming||genericHold?1:0;consumeV=0;}
   else [consumeW,consumeV]=follow(consumeW,consumeV,consumption||genericHold?1:0,CONSUME_RATE,dt);
  }
  let targetRoot=0,targetHips=0,targetLean=0,seatSlide=0,onLap=null;floorSit=0;
  const chairBlend=Number.isFinite(s.chairBlend)?THREE.MathUtils.clamp(s.chairBlend,0,1):(s.seated?1:0);
  const onChair=chairBlend>0||s.seated;
  const speed=s.speed||0,P=s.surfacePlan;
  const surfacePlan=P&&Number.isFinite(P.nominalStepSize)&&P.nominalStepSize>0&&Number.isFinite(P.nominalPhaseRate)&&P.nominalPhaseRate>0&&Number.isFinite(P.stepSpanHorizontal)&&P.stepSpanHorizontal>0?P:null;
  // A physical owner supplies real SELF travel, independently of an actor's smoothed ordinary speed.
  // Missing/invalid travel holds the planted clock; it never falls back to ordinary or uncapped motion.
  const surfaceSpeed=surfacePlan&&Number.isFinite(s.surfaceSpeed)&&s.surfaceSpeed>0?s.surfaceSpeed:0;
  const T=s.surfaceTurn;
  const surfaceTurn=surfacePlan&&T&&Object.isFrozen(T)&&T.owner&&typeof T.owner==='object'&&Number.isFinite(T.advance)&&T.advance>=0&&typeof T.active==='boolean'&&typeof T.holding==='boolean'?T:null;
  const previousTurnAdvance=surfaceTurn?(surfaceTurnConsumed.get(surfaceTurn.owner)||0):0;
  if(surfaceTurn&&surfaceTurn.advance<previousTurnAdvance)throw new Error('Physical turn clock must not decrease or reuse an old owner');
  const turnDelta=surfaceTurn&&dt>0?surfaceTurn.advance-previousTurnAdvance:0;
  // Pending first intent has active=false/advance=0: finish the old landing.
  // An active endpoint owns its pose even when this instantaneous delta is0.
  const moving=(surfacePlan?surfaceSpeed>0||surfaceTurn?.active||turnDelta>0:speed>.08)&&!s.seated&&!s.riding;
  Object.assign(surfaceGait,{moving:false,phase,phaseRate:0,speed:surfacePlan?surfaceSpeed:speed,stepSize,time,dt,plan:surfacePlan,turn:surfaceTurn,turnPhaseDelta:0,turnPhaseRate:0});
  // Arms hang a little out from the body, the way a toy's do.
  set('shoulderL',0,0,.13+clear);set('shoulderR',0,0,-.13-clear);set('elbowL',-.12);set('elbowR',-.12);
  if(!moving){stepSize=0;stepSizeV=0;}   // (a walk starts from a standstill)
  if(s.riding){
   // Pedalling: the knees go round, the hands are on the bars.
   const p=s.ridePhase||0;
   const fit=s.bicycleFit||bicycleRiderFit(m);
   targetRoot=fit.saddle*fit.scale-m.hipY+m.seatDrop;
   set('thighL',-1.05+Math.sin(p*Math.PI*2)*.38);set('kneeL',1.05+Math.cos(p*Math.PI*2)*.4);
   set('thighR',-1.05-Math.sin(p*Math.PI*2)*.38);set('kneeR',1.05-Math.cos(p*Math.PI*2)*.4);
   set('chest',.28);set('head',-.18);
   set('shoulderL',-1.15,0,.18);set('shoulderR',-1.15,0,-.18);set('elbowL',-.35);set('elbowR',-.35);
  }else if(onChair){
   const soak=s.seat==='Soak'||s.pose==='Soak';
   const seatH=Number.isFinite(s.seatHeight)?s.seatHeight:.45;
   targetRoot=seatH-m.hipY+m.seatDrop;
   // On low stools and benches, extend the shins instead of driving the shoes through the floor (the feet flat, pointing
   // `flex` down); lower still, a cushion or the floor itself, sit the way a small child does (FLOOR_SIT). Higher stools
   // let the short legs hang naturally (chairShape).
   const C=chairShape(seatH,soak?null:(s.floorHeight||0));for(const j of LEG_JOINTS)target[j].set(...C.joints[j]);
   floorSit=soak?0:floorWeight(s);
   // In a skirt or a dress the mittens rest on the lap, on top of the cloth (it lies on the lap, so a hand hung beside the
   // hips would go through it), as far as the body is sat (on the way down onto a seat, or the floor, they come to the lap
   // with it); in trousers or shorts they rest beside the thighs, as before. Task poses lift only the arms they need.
   // (Seated the kit is behind them, against the seat back: the hands rest as anybody's do, clear of a chair's arms.)
   const A=soak?null:C.hands();
   if(A){const R=C.rest;armTo('R',A.R,chairBlend,R?R.free:A.handR);armTo('L',A.L,chairBlend,R?R.free:A.handL);
    if(R)onLap={w:chairBlend,R:target.shoulderR.clone(),L:target.shoulderL.clone()};}
   else{set('shoulderL',-.10,0,.13);set('shoulderR',-.10,0,-.13);set('elbowL',-.15);set('elbowR',-.15);}
   if(avatar.pixar&&!soak){const S=CHAIR_SIT.pixar.slump;add('spine',S.spine*chairBlend);add('chest',S.chest*chairBlend);add('head',S.head*chairBlend);}
   avatar.pixar?.seat?.(soak?0:chairBlend);   // (the seat rounds out as the body sits)
   // A seat that says where its front edge is (seatFront: how far ahead of the body's mark) has the body slide forward on
   // it as far as the backs of the shins need to hang in front of that edge: short legs on a deep bench sit at its front,
   // the knees over the edge, instead of hanging straight down through the seat.
   // (sat on a cushion, its front edge is behind the knees as they go out in front of it to the floor: FLOOR_SIT's legs)
   if(!soak&&Number.isFinite(s.seatFront)){const shins=floorSit>0?THREE.MathUtils.lerp(C.shins,floorShape(seatH-(s.floorHeight||0)).shins,floorSit):C.shins;
    seatSlide=Math.max(0,s.seatFront-(shins-CHAIR_SIT.edge*m.k)*avatar.root.scale.z);}
   if(floorSit>0){const F=floorShape(seatH-(s.floorHeight||0)),A=F.hands();
    for(const j of LEG_JOINTS)target[j].lerp(_pose.set(...F.joints[j]),floorSit);add('chest',FLOOR_SIT.lean*floorSit);
    if(A){armTo('R',A.R,floorSit,A.handR);armTo('L',A.L,floorSit,A.handL);if(A.closed){closeHand('L',A.closed*floorSit);closeHand('R',A.closed*floorSit);}}}
   // (a sitter's breath; a quarter of it with the palms laid on the thighs, which brace the trunk: the arm goes with the
   // chest, and the whole of it rocked the resting hand 1.5 cm, into the thigh and off it)
   add('chest',Math.sin(time*1.5)*.02*(C.rest&&!soak&&!s.driving&&!s.pose?1-.75*(1-floorSit):1));
   const pose=s.pose;
   if(s.driving){set('shoulderL',-.95,0,.12);set('shoulderR',-.95,0,-.12);set('elbowL',-.65);set('elbowR',-.65);set('head',-.06);}
   else if(pose==='Type'){set('shoulderL',-.9,0,.1);set('shoulderR',-.9,0,-.1);set('elbowL',-.7+Math.sin(time*14)*.08);set('elbowR',-.7+Math.sin(time*13+1)*.08);set('head',.15);}
   else if(pose==='Eat'||pose==='Drink'||pose==='SitDrinkHip'||s.seat==='SitEat'){const lift=Math.max(0,Math.sin(time*1.4))**4;drinkArm(lift,smooth(consumeTime/.35));set('head',.08-lift*.1);
    // the bathhouse way with a bottle of milk: the other hand on the hip, the chin up
    if(pose==='SitDrinkHip'){set('shoulderL',.15,0,.75);set('elbowL',-.3,0,-1.5);add('head',-.12);}}
   // Pouring from the chair: the glass held out low in the right hand, the bottle brought across in the left
   // and tipped over it, the head down to watch the level (never filling it past the foam).
   // Holding a glass between sips: the forearm up off the arm of the chair, the glass in front of him.
   else if(pose==='SitHold'){set('shoulderR',-.62,0,-.1);set('elbowR',-1.25);}
   else if(pose==='SitPour'){set('shoulderR',-.75,0,.12);set('elbowR',-1.3);set('shoulderL',-1.2,0,-.5);set('elbowL',-.7);set('head',.32,-.18,0);set('chest',.08);}
   else if(pose==='Sleep'||s.sleeping){set('head',.45,0,.15);set('chest',.15);}
   else if(soak){set('thighL',-1.3,0,.25);set('thighR',-1.3,0,-.25);set('kneeL',.9);set('kneeR',.9);set('shoulderL',0,0,.9);set('shoulderR',0,0,-.9);set('head',-.1);}
   else if(pose==='Wake'){const w=Math.max(0,Math.sin(time*.8));set('shoulderL',0,0,.4+w*2.2);set('shoulderR',0,0,-.4-w*2.2);}
  }else if(s.climbing){
   // The forecastle ladder is a real vertical connector. Alternate hands and feet
   // while the body climbs, instead of playing a level walking pose in mid-air.
   const p=time*2.8,w=Math.sin(p),q=Math.sin(p+Math.PI);
   set('chest',.12);set('head',-.16);
   set('shoulderL',-2.25+w*.3,0,.16);set('shoulderR',-2.25+q*.3,0,-.16);
   set('elbowL',-.5-w*.22);set('elbowR',-.5-q*.22);
   set('thighL',-.5-Math.max(0,q)*.45);set('thighR',-.5-Math.max(0,w)*.45);
   set('kneeL',.7+Math.max(0,q)*.5);set('kneeR',.7+Math.max(0,w)*.5);
   set('footL',-.12);set('footR',-.12);
  }else if(moving){
   // Walking and running: short legs, a quick step and a proper bounce.
   // Their own gait (gait.js) shapes every part of the step; running evens people out.
   const run=!surfacePlan&&(s.running||speed>2.6),G=run?{...gait,carry:'swing',lean:gait.lean*.5,sway:gait.sway*.5}:gait;
   // Backing out of a room with a bow (BowWalk): small steps, taken backwards (the step cycle runs the other way).
   const backing=!run&&gesture?.name==='BowWalk',small=backing?.55:1;
   const stride=m.leg*(run?2.6:1.7)*strideStyle*G.stride*small;
   const plannedRate=surfacePlan?Math.min(surfacePlan.nominalPhaseRate,Math.PI*surfaceSpeed/surfacePlan.stepSpanHorizontal):null;
   if(surfacePlan)phase+=(backing?-1:1)*plannedRate*dt;
   else phase+=(backing?-1:1)*speed/stride*Math.PI*2*dt*.5;
   // Translation above remains exact. Add the independently accepted physical
   // turn event once, from its explicit zero origin, without resetting phase.
   if(surfaceTurn&&dt>0){phase+=turnDelta;surfaceTurnConsumed.set(surfaceTurn.owner,surfaceTurn.advance);}
   // (the stride's size follows what the speed asks, eased: the scene's speed can fall to nothing in a tenth of a second)
   [stepSize,stepSizeV]=follow(stepSize,stepSizeV,surfacePlan?surfacePlan.nominalStepSize:(run?.95:Math.min(.62,.25+speed*.3))*Math.sqrt(G.stride)*(backing?.6:1),12,dt);
   Object.assign(surfaceGait,{moving:true,phase,phaseRate:(backing?-1:1)*(surfacePlan?plannedRate:speed/stride*Math.PI),stepSize,running:!!run,backing,legLift:G.lift,toe:G.toe,sway:G.sway,swagger:G.swagger,filterRate:14});
   if(surfaceTurn){surfaceGait.turnPhaseDelta=turnDelta;surfaceGait.turnPhaseRate=dt>0?turnDelta/dt:0;surfaceGait.phaseRate+=surfaceGait.turnPhaseRate;}
   const A=stepSize,sp=Math.sin(phase),cp=Math.cos(phase);
   set('thighL',-sp*A,G.toe,0);set('thighR',sp*A,-G.toe,0);
   set('kneeL',(Math.max(0,Math.sin(phase-.9))*A*1.5+.05)*G.lift);set('kneeR',(Math.max(0,Math.sin(phase+Math.PI-.9))*A*1.5+.05)*G.lift);
   set('footL',sp*A*.3);set('footR',-sp*A*.3);
   const swing=A*armStyle*G.arms;
   set('shoulderL',sp*swing,0,.12+clear);set('shoulderR',-sp*swing,0,-.12-clear);
   set('elbowL',run?-1.35:-.25-G.elbow-Math.max(0,-sp)*.3);set('elbowR',run?-1.35:-.25-G.elbow-Math.max(0,sp)*.3);
   set('hips',0,sp*.14*G.swagger,Math.sin(phase)*G.sway);set('chest',(run?.22:.05)+G.lean,-sp*.18*G.swagger,-Math.sin(phase)*G.sway*.6);
   set('head',(run?-.12:-.02)-G.lean*.5+Math.abs(cp)*G.headBob,sp*.08,0);
   if(!s.carrying&&!run)carryArms(G.carry,sp,A);
   targetHips=Math.abs(cp)*(run?.055:.025)*m.k*G.bounce-(run?.02:0);
   // Now and then, their walking tic.
   if(!run&&!s.carrying){
    if(!tic){ticIn-=dt;if(ticIn<=0){tic=pick(gait.tics);ticT=0;ticIn=gait.ticEvery[0]+random()*(gait.ticEvery[1]-gait.ticEvery[0]);}}
    if(tic){ticT+=dt;const d=TIC_TIME[tic]||1.2,e=env(ticT,d);walkTic(tic,e,sp);if(tic==='skip')targetHips+=Math.abs(Math.sin(ticT/d*Math.PI*2))*.05*m.k*e;if(ticT>=d)tic=null;}
   }
   if(s.carrying){set('shoulderL',-1.15,0,.3);set('shoulderR',-1.15,0,-.3);set('elbowL',-.5);set('elbowR',-.5);}
  }else{
   // Standing: breathing, the weight moving from foot to foot, the odd look round.
   add('chest',Math.sin(time*1.6)*.025);set('hips',0,0,Math.sin(time*.45)*.035);add('head',Math.sin(time*.7)*.03,Math.sin(time*.31)*.12,Math.sin(time*.5)*.04);
   add('thighL',0,0,-Math.sin(time*.45)*.03);add('thighR',0,0,-Math.sin(time*.45)*.03);
   add('chest',posture);add('head',0,Math.sin(time*.31*idleRate)*.035,0);
   // In a conversation the wandering head settles: attention is on the other person.
   if(attention>.01)add('head',-Math.sin(time*.7)*.03*attention,-Math.sin(time*.31)*.12*attention*.8,-Math.sin(time*.5)*.04*attention*.8);
   targetHips=Math.sin(time*1.6*idleRate)*.004;
   const pose=s.pose;
   // Standing about the way they walk: an elder's hands behind the back, a loafer's in the pockets.
   // (The story's moves ease in from this and back to it, so it stays under them.)
   // (and so under every move: an arm a move takes leaves the stance and comes back to it as a movement, stanceStep)
   if((!pose||STORY_POSES.has(pose))&&!s.carrying){add('chest',gait.lean*.6);if(gait.carry==='behind'||gait.carry==='pockets'){carryArms(gait.carry,0,0);stanceHere=true;stanceCarry=gait.carry;
    for(const side of ['L','R']){const A=stanceArm[side];A.sh.copy(target['shoulder'+side]);A.el.copy(target['elbow'+side]);A.hd.copy(target['hand'+side]);}}}
   if(pose==='CounterIdle'){set('shoulderL',-.5,0,.2);set('shoulderR',-.5,0,-.2);set('elbowL',-.95);set('elbowR',-.95);}
   else if(pose==='Interact'){set('shoulderL',-.75+Math.sin(time*4.5)*.18,0,.15);set('shoulderR',-.75+Math.sin(time*4.5+1.7)*.18,0,-.15);set('elbowL',-.8);set('elbowR',-.8);add('chest',.12);add('head',.2);}
   // Cleaning (people/izakaya-hours.js): the arms work, the chest turns into it.
   else if(pose==='Sweep'||pose==='Mop'){const fast=pose==='Sweep',w=Math.sin(time*(fast?2.4:1.6));set('shoulderL',-.85,0,.15);set('shoulderR',-.7,0,-.05);set('elbowL',-.5);set('elbowR',-.25);add('chest',fast?.22:.3,w*(fast?.35:.45),0);add('hips',0,w*.12,0);add('head',.18,-w*.2,0);}
   else if(pose==='Wipe'){const a=time*3.2;set('shoulderR',-.95+Math.sin(a)*.12,Math.cos(a)*.22,-.15);set('elbowR',-.45);set('shoulderL',-.35,0,.25);set('elbowL',-.4);add('chest',.35);add('head',.25);}
   else if(pose==='Polish'){set('shoulderL',-.9,0,.25);set('shoulderR',-.9,0,-.25);set('elbowL',-1.45);set('elbowR',-1.45+Math.sin(time*5)*.18);add('head',.28);}
   else if(pose==='Stack'){const l=(Math.sin(time*1.4)+1)/2;set('shoulderL',-.6-l,0,.2);set('shoulderR',-.6-l,0,-.2);set('elbowL',-.6+l*.3);set('elbowR',-.6+l*.3);add('chest',.2-l*.15);}
   else if(pose==='DrinkStanding'||pose==='Drink'||pose==='DrinkHip'){const lift=Math.max(0,Math.sin(time*1.2))**4,w=smooth(consumeTime/.35);if(!beerHeldNow){toward('shoulderR',-.5-lift*1.1,0,-.2,w);toward('elbowR',-.9-lift*1.2,0,0,w);}
    // DrinkHip: a bottle of coffee milk after the bath, the free hand on the hip, the chin up
    if(pose==='DrinkHip'){set('shoulderL',.15,0,.75);set('elbowL',-.3,0,-1.5);add('chest',-.06);add('head',-.12);}}
   else if(pose==='Sit'||pose==='Sleep'){set('head',.2);}
   // Jan-ken-pon (people/social.js sistersAtPlay): three pumps of the fist, then the throw
   // held out between them, round again.
   else if(pose==='Janken'){const c=(time*idleRate)%2.4;
    if(c<1.2){const pump=Math.abs(Math.sin(c/1.2*Math.PI*3));set('shoulderR',-.75-pump*.4,0,-.15);set('elbowR',-1.5+pump*.3);add('head',.06*pump);add('chest',.04*pump);}
    else{set('shoulderR',-1.35,0,-.1);set('elbowR',-.15);add('chest',.08);add('head',.1);}
    set('shoulderL',-.15,0,.4);set('elbowL',-1.25);}
   if(s.carrying){set('shoulderL',-1.15,0,.3);set('shoulderR',-1.15,0,-.3);set('elbowL',-.5);set('elbowR',-.5);}
  }
  // Under an umbrella (avatars/umbrella.js): the right upper arm forward and in, the forearm up, the hand in front of
  // the chest and still, so the canopy rides steady over the head while the legs and the other arm walk on.
  if(s.umbrella&&!onChair&&!s.riding&&!s.driving&&!s.carrying&&!s.climbing){set('shoulderR',-.22,0,.3);set('elbowR',-2.05);}
  // Drunk (tipsy 0–4, 2.5 is properly drunk): the body loses its line. A slow roll
  // through hips and chest, a lolling head, a stride that comes out uneven and arms held
  // out for balance; now and then a lurch. Standing, the whole body sways on its feet.
  const drunk=THREE.MathUtils.clamp((s.tipsy||0)/2.5,0,1);
  let drift=0;
  if(drunk>0&&!s.riding&&!s.airborne){
   const roll=Math.sin(time*1.7),lurch=Math.max(0,Math.sin(time*.43+Math.sin(time*.19)*2))**8;
   if(s.seated){add('head',.22*drunk+Math.sin(time*.6)*.06*drunk,Math.sin(time*.37)*.1*drunk,Math.sin(time*.5)*.12*drunk);add('chest',.08*drunk,0,Math.sin(time*.5)*.05*drunk);}
   else if(moving){
    const uneven=1+Math.sin(phase*.5)*.35*drunk;
    target.thighL.x*=uneven;target.thighR.x*=2-uneven;
    add('hips',0,0,roll*.12*drunk);add('chest',.06*drunk+lurch*.25*drunk,0,-roll*.14*drunk);
    add('head',.1*drunk,Math.sin(time*.8)*.15*drunk,roll*.18*drunk);
    add('shoulderL',0,0,.35*drunk);add('shoulderR',0,0,-.35*drunk);
    drift=roll*.07*drunk+lurch*Math.sign(Math.sin(time*.21))*.06*drunk;
   }else{
    add('hips',0,0,Math.sin(time*.9)*.06*drunk);add('chest',.04*drunk,0,-Math.sin(time*.9)*.08*drunk);
    add('head',.12*drunk,Math.sin(time*.4)*.12*drunk,Math.sin(time*.9+.6)*.12*drunk);
    add('thighL',0,0,.05*drunk);add('thighR',0,0,-.05*drunk);
    drift=Math.sin(time*.9)*.04*drunk;
   }
  }
  driftX+=(drift-driftX)*(1-Math.exp(-dt*6));
  if(s.airborne&&!s.seated){set('thighL',-.6);set('thighR',-.2);set('kneeL',1);set('kneeR',.6);set('shoulderL',-.3,0,1.6);set('shoulderR',-.3,0,-1.6);}
  // A feeling arriving brings its body with it, once.
  const expression=s.expression||'neutral';
  const conversing=!!s.conversing;
  attention+=((conversing?1:0)-attention)*(1-Math.exp(-dt*3));beatCool=Math.max(0,beatCool-dt);
  // In a conversation a big move would pull the body off the other person: it comes out
  // as their habit instead, and there is a breath between one move and the next, so a
  // run of lines does not set off a run of gestures.
  const beat=g=>{if(!conversing)return flourish(g);if(beatCool>0)return false;beatCool=3.5;return flourish(CONVERSATION_BIG.has(g)?habits[0]:g);};
  // Which move depends on who they are: a happy Typhoon throws a ta-da, a happy
  // Lighthouse keeper nods.
  if(expression!==lastExpression){lastExpression=expression;const g=style.feel[expression]||EMOTION_GESTURE[expression];if(g&&!s.seated&&!moving&&!gesture&&!STORY_POSES.has(s.pose))beat(g);}
  const talking=!!s.talking;
  if(lively){
   const free=!moving&&!s.seated&&!s.riding&&!s.airborne&&!s.sleeping&&!s.carrying&&!consumption&&(!s.pose||s.pose==='Idle')&&!s.heldProp;
   // Starting to say something, after a pause: the hands go with the words.
   if(talking&&!wasTalking&&quietFor>.8&&free&&!gesture&&random()<style.talkChance)beat(pick(style.talk));
   // Listening: little nods along, now and then their habit. Never the idle moves, which
   // look round the room or stretch, as if bored of you.
   if(conversing&&!talking){
    nodIn-=dt;if(nodIn<=0&&nodT<0){nodT=0;nodIn=between(listen.nodEvery);}
    if(free&&!gesture){quirkIn-=dt;if(quirkIn<=0){quirkIn=between(listen.quirkEvery);if(beatCool<=0){beatCool=2.5;flourish(pick(habits));}}}
    idleIn=Math.max(idleIn,4);
   }
   // Standing about with nothing to do: now and then, something of their own.
   else if(free&&!talking&&!gesture){idleIn-=dt;if(idleIn<=0){flourish(pick(style.idle));idleIn=idleWait();}}
   else idleIn=Math.max(idleIn,2);
  }
  // A listener's nod is a small dip of the head, not a whole move; the head leans a
  // little their way while they listen.
  if(nodT>=0){nodT+=dt;add('head',Math.sin(Math.min(1,nodT/.55)*Math.PI)*.13);if(nodT>=.55)nodT=-1;}
  if(attention>.01&&!talking)add('head',0,0,listen.tilt*tiltSide*attention);
  quietFor=talking?0:quietFor+dt;wasTalking=talking;
  if(s.waving&&!gesture)play('Wave');
  let gestureEyes=null;
  // A held move the scene names as a pose (s.pose, one of STORY_POSES) is played as that move while it is named: in over half
  // a second, and out over half a second once it is not (a new one comes in when the old one is out).
  const named=STORY_POSES.has(s.pose)&&gesture?.name!==s.pose?s.pose:null;
  if(named&&!posed)posed={name:named,t:0,d:Infinity,ramp:0};
  if(posed){const on=posed.name===named;posed.ramp=THREE.MathUtils.clamp(posed.ramp+(on?dt:-dt)/(RAMP_TIME[posed.name]||.5),0,1);posed.t+=dt;
   if(!on&&posed.ramp===0)posed=named?{name:named,t:0,d:Infinity,ramp:0}:null;}
  wrap=0;reading=0;basketWanted=false;plankWanted=0;shoulderWanted=0;
  const crabbing=gesture?.name==='CrabWalk'||posed?.name==='CrabWalk';
  if(crabbing){
   // which way he is moved (along his own left, the body's +x), unless the scene says (s.crab)
   const holder=avatar.root.parent;
   if(holder){avatar.root.updateWorldMatrix(true,false);const at=new THREE.Vector3().setFromMatrixPosition(holder.matrixWorld);
    if(holderSeen){const left=new THREE.Vector3(1,0,0).transformDirection(avatar.root.matrixWorld),side=at.clone().sub(lastHolder).dot(left);if(Math.abs(side)>1e-5)crabSide=Math.sign(side);}
    lastHolder.copy(at);holderSeen=true;}
   if(s.crab===1||s.crab===-1)crabSide=s.crab;
   if(moving)crabPhase+=speed/(CRAB.step*m.k)*dt;
  }
  // A move may change the arms and head while sitting; its standing legs and bounce must not pull the sitter through or off
  // the furniture (unless it says the legs are its own: a knee hiked up on the seat).
  const legs=onChair?['hips','thighL','kneeL','footL','thighR','kneeR','footR'].map(j=>[j,target[j].clone()]):null;let ownLegs=false;
  let jumpLift=null,jumpBase=0,jumpHips=null,jumpExact=false;
  if(gesture){gesture.t+=dt;if(gesture.t>=gesture.d)gesture=null;else{
   if(wind.g!==gesture)windRead(gesture,s,onChair);
   const r=applyGesture(wind.W>0?windTime(gesture):gesture,s,onChair);
   if(!legs&&r?.root!==undefined)targetRoot+=r.root;
   // (a jump keyed on the hips (JUMP): planted on the floor, free of it as far as its `lift`, over its standing height)
   if(!legs&&r?.lift!==undefined){jumpLift=r.lift;jumpBase=r.base;jumpHips=r.hips??null;jumpExact=!!r.exact;}
   // Some moves say where the eyes are (down on the book while calling out): unless the scene says otherwise.
   gestureEyes=r?.eyes||null;ownLegs||=!!r?.legs;
  }}
  // the named pose after the move, so a pose that binds the body (a cord round it) keeps it through a laugh
  if(posed&&posed.ramp>0){const r=applyGesture(posed,s,onChair);if(r?.eyes)gestureEyes=r.eyes;ownLegs||=!!r?.legs;if(!legs&&r?.root!==undefined)targetRoot+=r.root;}
  if(legs&&!ownLegs)for(const [j,pose] of legs)target[j].copy(pose);
  stanceStep(dt);
  if(gesture&&wind.g===gesture&&wind.W>0)windStep(gesture);
  torchArm(dt,s);
  // (the palms turned down on the thighs where the arms still rest there, once every pose and move has had them)
  if(onLap){const R=CHAIR_SIT.pixar.rest;for(const side of ['R','L']){const w=onLap.w*(1-smooth(target['shoulder'+side].distanceTo(onLap[side])/R.off)),k=side==='R'?1:-1;
   if(w>0)toward('hand'+side,R.hand[0],R.hand[1]*k,R.hand[2]*k,w);}}
  // Kneeling down and getting up take their time (0.8 s each way), however the kneel ends; seated, nobody kneels.
  const kneeling=gesture?.name==='KneelHug'&&!onChair&&(gesture.d===Infinity||gesture.t<gesture.d-.8);
  if(kneeling&&kneelRamp===0)kneelT=0;
  kneelRamp=THREE.MathUtils.clamp(kneelRamp+(kneeling?dt:-dt)/.8,0,1);kneelT+=dt;kneel=smooth(kneelRamp);
  if(kneel>0)kneelPose(kneel,kneelT);
  // Looking at someone: the head turns, the chest helps with a big turn, and the eyes
  // carry whatever is left over. `gaze` is a point in the world.
  let eyes=null;
  // The point looked at glides to a new person rather than jumping, and the look fades
  // in and out (and fades as they would have to turn right round), so a head never pops.
  const wantGaze=!!(s.gaze&&!s.sleeping);
  if(wantGaze){
   const g=s.gaze.isVector3?s.gaze:gazeLocal.set(...s.gaze);
   if(!hadGaze)gazeWorld.copy(g);else gazeWorld.lerp(g,1-Math.exp(-dt*8));
   hadGaze=true;
  }else if(gazeWeight<.01)hadGaze=false;
  if(hadGaze){
   gazeLocal.copy(gazeWorld);avatar.root.worldToLocal(gazeLocal);
   const yaw=Math.atan2(gazeLocal.x,gazeLocal.z),pitch=-Math.atan2(gazeLocal.y-m.headCentre,Math.hypot(gazeLocal.x,gazeLocal.z));
   const reach=1-THREE.MathUtils.smoothstep(Math.abs(yaw),2.0,2.6);
   gazeWeight+=((wantGaze?reach:0)-gazeWeight)*(1-Math.exp(-dt*6));
   const w=gazeWeight,turn=THREE.MathUtils.clamp(yaw,-1.35,1.35),tilt=THREE.MathUtils.clamp(pitch,-.45,.4);
   add('head',tilt*.8*w,turn*.62*w,0);add('chest',tilt*.15*w,turn*.3*w,0);
   if(w>.5)eyes=[THREE.MathUtils.clamp((yaw-turn*.62)*1.6,-1,1),THREE.MathUtils.clamp(tilt*.5,-.6,.6)];
   // Holding someone's eye, a quiet listener now and then looks off for a moment.
   if(eyes&&conversing){awayIn-=dt;if(awayIn<=0&&awayT<=0){if(random()<listen.glanceAway){awayT=.5+random()*.5;awaySide=random()<.5?-1:1;}awayIn=1.5+random()*2.5;}
    if(awayT>0){awayT-=dt;eyes=[awaySide*.75,.35];}}
  }
  // Knocked out flat on the back: arms and legs flung out, a knee up, the head lolling.
  // Or face down ('prone'): which way they went down holds until they are up again.
  const lying=s.lying===true||s.lying==='prone'?1:Math.max(0,Math.min(1,+s.lying||0));
  if(lie===0&&lying>0)prone=s.lying==='prone';
  lie+=(lying-lie)*(1-Math.exp(-dt*10));if(lie<.001)lie=0;
  const kneading=!prone&&gesture?.name==='LieKnead';let kneadWeight=0;
  if(lie>0){
   const l=lie,roll=Math.sin(time*1.7);
   for(const j of ['hips','spine','chest','neck','head','shoulderL','elbowL','handL','shoulderR','elbowR','handR','thighL','kneeL','footL','thighR','kneeR','footR'])target[j].multiplyScalar(1-l);
   if(prone){
    // Splat: the arms out flat on the ground either side (out to the side only, so they stay on it: a
    // reach forward would go into the pavement), the head turned onto its cheek, the knees bent so the
    // feet stand up in the air, swaying together slowly from side to side, the toes pointed.
    const sway=Math.sin(time*1.8),pump=Math.sin(time*1.8+1.3);
    add('shoulderL',.06*l,0,1.3*l);add('shoulderR',.06*l,0,-1.4*l);add('elbowL',-.12*l);add('elbowR',-.18*l);
    add('thighL',.08*l,.3*sway*l,.06*l);add('thighR',.08*l,.3*sway*l,-.06*l);
    add('kneeL',(1.5+.1*pump)*l);add('kneeR',(1.75-.1*pump)*l);add('footL',.5*l);add('footR',.45*l);
    const lift=PRONE_LIFT(m);add('neck',-lift*.45*l);add('head',-lift*.55*l,1.25*l,0);targetRoot*=1-l;
   }else{
    // "I'll BE the chair" (LieKnead), blended in from the knocked-out sprawl over half a second: on the back, the knees up
    // and the feet flat, the head resting on the floor with the back, both arms up kneading the air in slow rolls like the
    // chair's rollers, one arm half a turn after the other.
    kneadWeight=kneading?inOut(gesture.t,gesture.d,.5):0;const kw=kneadWeight*l,ko=l-kw;
    add('shoulderL',-.2*ko,0,1.35*ko);add('shoulderR',-.35*ko,0,-1.15*ko);add('elbowL',-.35*ko);add('elbowR',-.6*ko);
    add('thighL',-.12*ko,0,.2*ko);add('thighR',-.65*ko,0,-.14*ko);add('kneeR',1.05*ko);add('footL',.45*ko);add('footR',.25*ko);
    add('head',0,(.35+.12*roll)*ko,.08*roll*ko);
    if(kw>0){
     const r=gesture.t*Math.PI*1.1;
     for(const [side,k,o] of [['R',1,0],['L',-1,Math.PI]]){
      add('shoulder'+side,(-1.45+Math.sin(r+o)*.2)*kw,0,-.16*k*kw);add('elbow'+side,(-.9+Math.cos(r+o)*.4)*kw);add('hand'+side,Math.sin(r+o+.6)*.35*kw);
      add('thigh'+side,KNEAD.thigh*kw,0,-.06*k*kw);add('knee'+side,KNEAD.knee*kw);add('foot'+side,KNEAD.foot*kw);
     }
     const lift=SUPINE_LIFT(m);add('neck',lift*.5*kw);add('head',lift*.5*kw);
    }
    targetRoot*=1-l;
   }
  }
  // Ease every joint toward where it is going.
  if(onChair&&chairBlend<1){
   if(floorSit>0){
    // onto the floor: down through a squat, then back onto the bottom with the legs going out in front (and the same back up)
    const Q=FLOOR_SIT.squat,down=smooth(chairBlend/Q.at),out=smooth((chairBlend-Q.at)/(1-Q.at));
    for(const [j,x,z] of [['thighL',Q.thigh,Q.spread],['kneeL',Q.knee,0],['footL',Q.foot,0],['thighR',Q.thigh,-Q.spread],['kneeR',Q.knee,0],['footR',Q.foot,0]]){
     const sat=target[j].clone();target[j].set(x*down,0,z*down).lerp(sat,out);}
   }else for(const j of ['thighL','kneeL','footL','thighR','kneeR','footR'])target[j].multiplyScalar(chairBlend);
   targetRoot*=chairBlend;
  }
  targetHips=modeFade(dt,s.riding?'ride':s.climbing?'climb':onChair?'seat':moving?(s.running||speed>2.6?'run':'walk'):'stand',targetHips);
  dragStep(dt,!moving&&!s.riding&&!s.climbing&&!s.driving&&!s.airborne&&lie===0&&kneel===0&&plankWanted===0&&!(onChair&&floorSit>0));
  const k=1-Math.exp(-dt*14);
  // (getting down onto the floor or up from it, the legs keep exactly to the way down, which is eased already: so they are in
  // their shape on the floor the moment the bottom is)
  const legsOnTheWay=onChair&&chairBlend<1&&floorSit>0;
  for(const j of JOINTS){if((legsOnTheWay||jumpExact)&&LEG_JOINTS.includes(j))current[j].copy(target[j]);else current[j].lerp(target[j],k);bones[j].rotation.set(current[j].x,current[j].y,current[j].z);}
  // (a jump's legs and root are its own keyed curves (JUMP), which its feet are held to)
  if(jumpExact)rootY=targetRoot;else rootY+=(targetRoot-rootY)*(s.seated||s.riding?1-Math.exp(-dt*9):k);hipsY+=(targetHips-hipsY)*k;lean+=(targetLean-lean)*k;
  if(s.riding)rootY=targetRoot;
  avatar.root.position.x=s.riding?0:driftX;
  avatar.root.position.z=s.riding?.21*(s.bicycleFit||bicycleRiderFit(m)).scale:-seatSlide*chairBlend;
  // (a jump's height is over its standing height as its soles were measured, the hips' own breath since taken off: JUMP)
  avatar.root.position.y=rootY+(s.seated||s.riding?0:(s.floorHeight||0))+(jumpLift!==null?jumpBase-(jumpHips===null?0:m.hipY+hipsY-jumpHips):0);
  bones.hips.position.y=m.hipY+(s.riding?0:hipsY);
  bones.head.position.copy(headRestPosition);
  // The same eased envelope as the arms, with their time filter: a released or interrupted shrug settles home smoothly.
  shoulderLift+=(shoulderWanted-shoulderLift)*k;
  for(const side of ['L','R']){bones['shoulder'+side].position.copy(shoulderRest[side]);bones['shoulder'+side].position.y+=shoulderLift;}
  if(s.riding)poseAvatarOnBicycle(avatar,s.ridePhase||0,s.bicycleFit||bicycleRiderFit(m));
  else if(beerHeldNow||canGesture){
   // (a resident's glass of beer at a counter: played once the body is set on its seat, below, so the glass on the counter and
   // the rim on the lip are where that leaves them; the drinking arm below is left out)
  }
  else if(consumption&&!avatar.pixar&&!consumption.food&&s.heldProp?.userData?.drinkKind==='can'){
   // (a resident drinking a can: the sip as it was animated, in the time a sip is drunk in, 2.4 s: a quarter quicker)
   const t=Number.isFinite(s.consumeElapsed)?s.consumeElapsed:gesture?gesture.t:consumeTime%5,[a,b]=CAN_PARTS.sip;
   canCue={...playCanDrink(avatar,s.heldProp,a+Math.min(b-a,t*(b-a)/2.4),1),w:1};
  }
  else if(!(handoffT>=0&&!handoffConsuming&&!genericHold)&&(consumption||genericHold||consumeW>.001||sample(time-LAG*(1+lead)*drag,JOINTS.length*3+2)>.001)){
   // (eased in from where the animator had the arm and the head, and out back to it after: consumeW)
   const C=consumption||{lift:0,food:genericHold?false:consumeFood};consumeFood=C.food;
   CONSUME_JOINTS.forEach((j,i)=>consumeSaved[i].copy(bones[j].quaternion));headSaved.copy(bones.head.position);consumeShoulderSaved.copy(bones.shoulderR.position);
   // (the arm's reach starts from where it left the arm last frame, so its twist goes on from there: from the animator's arm
   // hanging down to a hand at the mouth was nearly a half turn, and the forearm's twist flipped as the hand came up)
   if(consumeWas){bones.shoulderR.quaternion.copy(consumeArm[0]);bones.elbowR.quaternion.copy(consumeArm[1]);bones.shoulderR.updateMatrixWorld(true);}
   bones.head.rotation.x+=drinkHeadTilt(s.heldProp,C.lift,C.food);
   if(genericHold&&s.heldProp?.userData?.drinkKind==='can')restCan(avatar,s.heldProp);
   else poseAvatarConsumption(avatar,C.lift,C.food,s.heldProp,C.food?null:C.arc,C.food?0:C.prepare);
   consumeArm[0].copy(bones.shoulderR.quaternion);consumeArm[1].copy(bones.elbowR.quaternion);consumeHad=true;
   if(genericHold&&s.heldProp?.userData?.drinkKind==='can'){
    // The real idle owner's solved target, before an interrupted release is blended from its displayed source.
    // The keyed layer may use it as its exit base once it fully owns the body; it must not return to a cached sip.
    canRestProp=s.heldProp;HANDOFF_JOINTS.forEach((j,i)=>canRest[i].copy(bones[j].quaternion));canRestHead.copy(bones.head.position);canRestShoulder.copy(bones.shoulderR.position);
    avatar.root.updateWorldMatrix(true,true);const frame=bones.shoulderR.parent,S=canSocket(m,s.heldProp),point=new THREE.Vector3(0,s.heldProp.userData.grip?.height??.06,0).applyQuaternion(S.quaternion).add(S.position);
    canRestRight.position.copy(frame.worldToLocal(bones.handR.localToWorld(point)));canRestRight.quaternion.copy(frame.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(bones.handR.getWorldQuaternion(new THREE.Quaternion())));canRestRight.elbow.copy(frame.worldToLocal(bones.elbowR.getWorldPosition(new THREE.Vector3())));
   }
   // (the hand a level behind the arm, but on the way back to hands in the pockets only half a level, and behind the back a
   // quarter: with the whole of it the arm is down by the side while the forearm is still bent for the mouth, and the hand or
   // the forearm goes into the hip or the back (tests/stance-release.test.mjs). The overlap gives way to the body, as it does
   // to what a hand holds.)
   const handLag=!consumption&&stanceHere?(stanceCarry==='behind'?.25:.5):1,lagged=lv=>sample(time-(lv?LAG*lead*drag:0)-(lv>1?handLag*LAG*drag:0),JOINTS.length*3+2);
   if(handoffT<0&&(consumeW<.999||lagged(2)<.999)){CONSUME_JOINTS.forEach((j,i)=>{const w=lagged(DRAG_LEVEL[JOINTS.indexOf(j)]);bones[j].quaternion.copy(consumeSaved[i].slerp(bones[j].quaternion,w));});
    bones.head.position.lerpVectors(headSaved,bones.head.position,lagged(1));bones.shoulderR.position.lerpVectors(consumeShoulderSaved,bones.shoulderR.position,lagged(1));bones.head.parent.updateMatrixWorld(true);}
  }
  // A can bought and drunk (actors.js drinkBought): the motion over the pose so far, blended in and out (the arm comes up
  // from where it hung to the can held at the waist, and goes back); the tab's moments as the motion has them.
  const canPart=avatar.pixar?null:gesture?.name==='DrinkCan'?CAN_PARTS.open:gesture?.name==='DrinkCanOpened'?CAN_PARTS.drink:null;
  if(canPart){
   // (blended in level by level within the motion's still beat at its start, out level by level from the can settled at
   // his waist: drink-can.js levelWeights; the face and the hands' cues by the hands' level)
   const t=canPart[0]+gesture.t,blend={in:gesture.t,out:gesture.d-gesture.t},weights=levelWeights(blend),w=weights[2];
   if(canUnderGesture===gesture){
    if(!canUnderRested&&weights.every(w=>w===1)&&canRestProp===s.heldProp){
     // With every keyed level at one, the under-pose has exactly zero visible contribution. Replace only that latent
     // base with the actual idle owner's rest, so the original fade-out ends holding the can rather than repeating a sip.
     canUnder.forEach((q,i)=>q.copy(canRest[i]));canUnderHead.copy(canRestHead);canUnderShoulder.copy(canRestShoulder);for(const key of ['position','quaternion','elbow'])canUnderRight[key].copy(canRestRight[key]);canUnderRested=true;
    }
    // The authored weights start at zero. Their base must therefore be the fitted pose actually displayed before play,
    // not the ordinary arm rebuilt above. At full weight the keyed performance/contacts are unchanged.
    HANDOFF_JOINTS.forEach((j,i)=>bones[j].quaternion.copy(canUnder[i]));
    bones.head.position.lerpVectors(canUnderHead,bones.head.position,weights[1]);bones.shoulderR.position.lerpVectors(canUnderShoulder,bones.shoulderR.position,weights[1]);avatar.root.updateMatrixWorld(true);
   }
   if(canLast<0)canLast=canPart[0]-1e-6;
   const cue=playCanDrink(avatar,s.heldProp,t,w,blend,canUnderGesture===gesture?canUnderRight:null);
   canCue={...cue,w};
   // (the tab's moments once this frame's pose is made: torn off where the hooked finger holds the ring now)
   for(const e of canEvents(canLast,t)){if(e==='tabOff')tearTab(s.heldProp,bones.handL);else if(e==='tabPocketed')pocketTab(s.heldProp);}
   canLast=t;
  }else{canLast=-1;if(!consumption||s.heldProp?.userData?.drinkKind!=='can')canCue=null;}
  if(beerCue&&!beerHeldNow){restBeer(avatar);beerCue=null;}
  // A hand with fingers rests a little curled, as a hand does, never splayed flat (a judge of the counter frames: "the
  // free hand is a stiff starfish"); what it holds closes it further (consume.js, table-drink.js set the grip after this).
  if(avatar.pixar?.grip){avatar.pixar.grip('L',s.heldProp?.userData?.food?1:.28);if(!consumption&&!s.heldProp)avatar.pixar.grip('R',.28);}
  // (the kit's hand rests as it is drawn, a little curled, and closes as far as the move asks (a fist, a grab), round what
  // it holds (the drink or dish in the right hand, what the work puts in either: consume.js heldGrip), or as far as a
  // performance holding something asks (avatar.handHeld: table-drink.js); all of it here, once a frame)
  // (a handle the hand closes right round: the umbrella's, a cleaning tool's, the steering wheel's rim, the handlebars)
  // (and what a story move has in the hand: the torch in the right fist, the paper's edges between the fingers)
  else if(avatar.grip)for(const side of ['L','R']){const held=side==='R'?s.heldProp||s.workHeld?.R:s.workHeld?.L,round=s.driving||s.riding||side==='R'&&(s.umbrella||s.tool||avatar.storyProps?.get?.('torch')?.parent===bones.handR);
   if(reading>0)closeHand(side,.5*reading);
   if(side==='L'&&canCue?.hookL*canCue?.w>.01){avatar.grip('L',canCue.hookL*canCue.w,'hook');continue;}   // (the forefinger hooked in a can's ring)
   if(beerCue&&side==='R'){const h=beerHand(avatar,s.heldProp,beerCue);avatar.grip('R',h.amount,h.shape);continue;}   // (a glass of beer, as animated)
   if(beerCue&&side==='L'&&beerCue.closeL*beerCue.w>.01){avatar.grip('L',beerCue.closeL*beerCue.w);continue;}
   avatar.grip(side,Math.max(handWish[side],held?heldGrip(held,m):0,round?1:0,avatar.handHeld?.[side]||0));}
  avatar.seatLevel=null;
  // (the seat's edge soft while the body sits down or stands up, hardening over SEAT_SETTLE once it is still on it: seat-support.js)
  seatSoft=onChair&&chairBlend<1?1:Math.max(0,seatSoft-dt/SEAT_SETTLE);const seatSoftness=()=>smooth(seatSoft);
  // These branches bypass standing contact entirely. Forget its internal support history while leaving their own
  // pose untouched, so standing again cannot resume a stale plank/landing correction after a long inactive interval.
  if(onChair||s.riding||s.sleeping||lie||plankWanted>0)surfaceFeet.reset();
  if(onChair&&!s.riding){
   // Keep sit/stand transitions continuous and use the actual clothing surface
   // as the contact point. Camera eye height never determines this support.
   if(chairBlend<1){
    groundFeet(s.floorHeight||0);const standingY=avatar.root.position.y;
    supportSeat(Number.isFinite(s.seatHeight)?s.seatHeight:.45,seatSoftness());
    // (onto the floor, the body is as low as the planted feet let it be, through the squat and back onto the bottom: neither
    // the feet nor the bottom ever below the floor)
    avatar.root.position.y=floorSit>0?Math.max(standingY,avatar.root.position.y):THREE.MathUtils.lerp(standingY,avatar.root.position.y,chairBlend);
   }else supportSeat(Number.isFinite(s.seatHeight)?s.seatHeight:.45,seatSoftness());
   // Sat on the floor, the heels rest on it, and nothing of the feet goes through it on the way down or up.
   // (a driver's heels on the cab's floor as well, measured: the chair's legs are a body's average, and soles hung 1.5 to
   // 1.9 cm over a car's floor or stood 1.4 in it)
   if(floorSit>0||s.driving&&Number.isFinite(s.floorHeight))heelsOnFloor(Number.isFinite(s.seatHeight)?s.seatHeight:.45,s.floorHeight||0,smooth((chairBlend-.8)/.2),chairBlend>=1);
   // where the seat is under the body, in its own frame: what it sits on keeps its cloth (towel-fit.js) on it
   avatar.seatLevel=chairBlend<1?null:(Number.isFinite(s.seatHeight)?s.seatHeight:.45)-avatar.root.position.y;
  }else if(!s.riding&&!s.sleeping&&!lie){
   avatar.pixar?.seat?.(0);
   // The previous lying/carried pose restores this tilt below. Contact needs the current standing frame now,
   // before measuring either sole; keep the legacy no-sampler pose order unchanged.
   if(s.groundSample&&plankWanted===0&&(lyingTilt||plankTilt))avatar.root.rotation.x=0;
   groundFeet(s.floorHeight||0,jumpLift!==null?{lift:jumpLift}:{airborne:!!s.airborne||['Tackle','Cheer','Hop','Gasp'].includes(gesture?.name)||!!FUN_POSES[gesture?.name]?.airborne});
   const offSurface=jumpLift!==null||!!s.airborne||kneel>0||plankWanted>0||['Tackle','Cheer','Hop','Gasp'].includes(gesture?.name)||!!FUN_POSES[gesture?.name]?.airborne;
   surfaceNativeNonQuiet=!!(onChair||s.riding||s.airborne||s.climbing||s.sleeping||lie||kneel||plankWanted||gesture||posed||s.pose||s.tipsy||s.carrying);
   surfaceFeet(dt,offSurface?{airborne:true}:s.groundSample?{...s,surfacePlan,surfaceTurn,surfaceGait}:s);
   // Kneeling rests on the knees as well as the toes: nothing on the body (a boot's leg, a knee in thick cloth) goes
   // below the floor; whichever is lowest touches it.
   if(kneel>0){const up=groundLying(s.floorHeight||0);if(up>0)avatar.root.position.y+=up;}
  }
  if(lie>0||lyingTilt){
   // On the back: tipped over about the hips so they lie where they stood, raised by the back of the head
   // (the biggest thing on them) so nothing goes through the floor.
   const l=THREE.MathUtils.smoothstep(lie,0,1),rest=Math.max(m.Rh*Math.max(m.headSX,m.headSY),m.depth/2);
   // A body faces -z: a quarter turn about x the positive way lays its back on the floor, face up, the head
   // behind where they stood; the hips stay on their mark. Face down is the quarter turn the other way, the
   // head in front of where they stood, resting on whatever on them is lowest (the cheek, the chest).
   avatar.root.rotation.x=(prone?-1:1)*Math.PI/2*l;
   avatar.root.position.z+=(prone?1:-1)*m.hipY*l;
   if(prone){const y=avatar.root.position.y;avatar.root.position.y=0;avatar.root.position.y=y*(1-l)+(groundLying(s.floorHeight||0))*l;}
   else{
    // Kneading, the body rests on whatever on it is lowest (the head, the back and the feet together); knocked out, on the
    // back of the head; between them, between the two.
    const standY=avatar.root.position.y,knockedOut=standY*(1-l)+rest*l;
    if(kneadWeight>0){avatar.root.position.y=0;const ground=groundLying(s.floorHeight||0);avatar.root.position.y=THREE.MathUtils.lerp(knockedOut,standY*(1-l)+ground*l,kneadWeight);}
    else avatar.root.position.y=knockedOut;
   }
   lyingTilt=l>0;
  }
  // Carried like a plank (CarriedPlank): tipped back about the hips onto the back, level, the hips staying over the mark,
  // and lifted until the underside of the body is at the carriers' mittens (CARRY.under above the floor), all of it eased in
  // with the move. (Where the underside would be is found with the body laid fully down, then put back as it is now.)
  if(plankWanted>0&&!lie){
   const W=plankWanted,th=Math.PI/2*W,standY=avatar.root.position.y,h=bones.hips.position.y,R=avatar.root;
   R.rotation.x=Math.PI/2;R.position.y=0;R.position.z=-h;const low=findUnderside();
   const plankY=(s.floorHeight||0)+CARRY.under-low;
   R.rotation.x=th;R.position.y=THREE.MathUtils.lerp(standY,plankY,W);R.position.z=-h*Math.sin(th);plankTilt=true;
  }else if(plankTilt&&!lie){avatar.root.rotation.x=0;plankTilt=false;}
  storyAfter(dt,s);
  squashStep(dt,s,!s.riding&&!s.sleeping&&!lie&&!lyingTilt&&!plankTilt);
  // The face: blinks, words, glances, and whatever it is feeling.
  blinkIn-=dt;if(blinkIn<=0&&blinkT<0){blinkT=0;blinkIn=1.8+Math.random()*3.8;}
  // A blink closes in a frame or two, holds, and opens a little slower (rigged eyes draw every step; the painted ones
  // are shut while it is past half, about the 0.13 s they always were).
  let blink=0;if(blinkT>=0){blinkT+=dt;blink=blinkT<.04?blinkT/.04:blinkT<.11?1:Math.max(0,1-(blinkT-.11)/.06);if(blinkT>=.17)blinkT=-1;}
  if(s.talking){talkT-=dt;if(talkT<=0){talkT=.09+Math.random()*.12;talkOpen=talkOpen?0:(Math.random()<.8?1:0);}}else talkOpen=0;
  glanceIn-=dt;if(glanceIn<=0){glanceIn=1.2+Math.random()*3;glance=Math.random()<.45?[0,0]:[(Math.random()-.5)*1.6,(Math.random()-.5)*.8];}
  let face=s.sleeping?'sleep':expression;
  // (drinking a can, the face as it was animated: the eyes on the can, shut for the deep swallows, a breath out, content)
  if(canCue){const w=canCue.w;blink=Math.max(blink,canCue.blink*w);talkOpen=Math.max(talkOpen,canCue.breath*w>.4?1:0);if(canCue.smile*w>.5&&['neutral','smile'].includes(face))face='content';}
  if(beerHeldNow){
   // (a resident's glass of beer at a counter (`drinkRest`, where it stands), as animated and timed for who drinks it, in the
   // time it needs, which the venue gives it (venue-service.js): taken off the counter, a sip or a fresh glass's first draught
   // (`drinkFirst`), set down and let go. drink-beer.js. Here, once the body is set on its seat: before it, the seat's lift
   // carried the glass in the hand 31 mm off its place on the counter)
   avatar.root.updateMatrixWorld(true);
   const style=beerStyleOf(avatar.recipe?.name),M=beerMotion(s.heldProp),plan=beerPlan(s.heldProp,style,{counter:true,first:!!s.drinkFirst});
   const t=Math.max(0,Math.min(plan.duration,s.consumeElapsed||0)),at=beerPlanAt(plan,t),rest={position:new THREE.Vector3(...s.drinkRest),quaternion:restTurn(avatar.root)};
   // (a new play only at its start: the parts join on one pose, and the jump in the motion's time from one to the next is no new play)
   beerCue={...playBeerDrink(avatar,s.heldProp,at.t,1,{motion:M,rest,blend:{in:t,out:plan.duration-t},style,dt,fresh:t<=dt+1e-9}),style,part:at.part};
  }
  // (drinking a glass of beer: the eyes on it, shut on the draught, the breath out after, content: drink-beer.js beerFace)
  let beerLook=null;if(beerCue){const f=beerFace(beerCue,beerCue.style,face);blink=Math.max(blink,f.blink);talkOpen=Math.max(talkOpen,f.talk);if(['neutral','smile','content'].includes(face))face=f.expression;beerLook=f.look;}
  avatar.paintFace({expression:face,blink,talk:talkOpen,look:canCue&&canCue.look*canCue.w>.15?[0,1]:beerLook||s.look||(headToW>.5?[0,0]:null)||eyes||gestureEyes||(face==='thinking'?[1,-1]:glance)});
  if(handoffT>=0){
   const duration=handoffConsuming?HANDOFF:HANDOFF_RELEASE,w=smooth(handoffT/duration);
   // The upper body/upper arm leads; the forearms and wrists follow seven game frames later. Both curves still reach
   // their actual target at the end of the same transfer, before the authored contact at .4 s in the accelerated fixture.
   HANDOFF_JOINTS.forEach((j,i)=>{const lag=DRAG_LEVEL[JOINTS.indexOf(j)]===2?LAG:0,blend=smooth((handoffT-lag)/(duration-lag));bones[j].quaternion.slerp(handoffFrom[i],1-blend);});
   bones.head.position.lerpVectors(handoffHead,bones.head.position,w);bones.shoulderR.position.lerpVectors(handoffShoulder,bones.shoulderR.position,w);avatar.root.updateMatrixWorld(true);
   // Quaternion blends need not stay inside a joint's Euler limits. Keep the actual wrist inside the same bounds,
   // after the exact first source frame; the post-update vessel fitter follows this hand instead of undoing it.
   if(handoffT>0)for(const side of ['L','R'])holdWrist(bones['hand'+side].quaternion,side);
  }
  // The post-update vessel fitter must keep this hand's eased turn and fit the new vessel into its actual socket.
  ownArmLast=!!(canCue?.w>0||beerHeldNow);
  genericDrinkLast=!!consumption&&!consumption.food&&!ownArmLast;lastDrinkProp=genericDrinkLast||genericHold?s.heldProp:null;
  avatar.drinkHandoff=genericDrinkLast||!!genericHold||handoffT>=0&&!consumption?.food;
 }

 /**
  * This body as it is dressed, sat in `joints` with its bottom on a seat `seat` high (found with the body put in the shape
  * for a moment, then put back), as it is drawn (a skirt's or a dress's cloth fitted as towel-fit.js fits it, lying on the
  * lap): how far ahead of the hip joints the backs of the shins and the shoes are below the seat's top (`shins`, in the
  * body's frame: a seat's front edge must be behind that, or they hang through it); how far the drawn leg reaches round the
  * thigh's line (`leg`: the thigh, or the trousers or shorts on it); whether cloth lies on the lap (`cloth`: a skirt, a dress,
  * a wrap); and `lap(f)`, the top of the lap (the thigh and what lies
  * on it) `f` of the way from the right hip to the knee, in the body's frame, with the thigh's line there (`axis`).
  */
 function seatedScan(joints,seat){
  const root=avatar.root,saved=JOINTS.map(j=>bones[j].rotation.toArray().slice(0,3)),y0=root.position.y,level=avatar.seatLevel;
  JOINTS.forEach(j=>bones[j].rotation.set(...(joints[j]||[0,0,0])));root.updateMatrixWorld(true);supportSeat(seat);root.updateMatrixWorld(true);
  const top=(seat-root.position.y)/root.scale.y;avatar.seatLevel=top;
  const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),p=new THREE.Vector3(),rest=new THREE.Vector3(),lapPoints=[];
  const at=n=>bones[n].getWorldPosition(new THREE.Vector3()).applyMatrix4(inv),hip=at('thighR'),knee=at('kneeR'),thigh=new THREE.Line3(hip,knee),thighL=new THREE.Line3(at('thighL'),at('kneeL')),near=new THREE.Vector3();
  let shins=Infinity,leg=m.legR,onLap=false;
  for(const mesh of root.children){if(!mesh.isSkinnedMesh||!mesh.visible||mesh.name.includes('outline'))continue;
   const g=mesh.geometry,I=g.attributes.skinIndex,F=g.attributes.towelFit,fit=F&&mesh.towelFit,names=mesh.skeleton.bones.map(b=>b.name);
   if(fit)fit.refresh();
   for(let i=0;i<g.attributes.position.count;i++){const bone=names[I.getX(i)],shin=/^(knee|foot)[LR]$/.test(bone),cloth=fit&&F.getX(i)>.5;
    if(!shin&&!cloth&&bone!=='thighR'&&bone!=='thighL')continue;
    mesh.getVertexPosition(i,p);if(cloth)fit.fitPoint(p,F.getX(i),rest.fromBufferAttribute(g.attributes.position,i));
    p.applyMatrix4(mesh.matrixWorld).applyMatrix4(inv);if(shin&&p.y<top)shins=Math.min(shins,p.z);
    if(!shin||cloth)lapPoints.push([p.x,p.y,p.z,cloth?F.getX(i):0]);
    if(cloth&&!onLap){const t=thigh.closestPointToPointParameter(p,false);onLap=t>.2&&t<1&&p.y>thigh.at(t,near).y;}
    if(bone==='thighR'&&!cloth){const t=thigh.closestPointToPointParameter(p,false);if(t>.1&&t<.9)leg=Math.max(leg,thigh.at(t,near).distanceTo(p));}}}
  JOINTS.forEach((j,i)=>bones[j].rotation.set(...saved[i]));root.position.y=y0;root.updateMatrixWorld(true);avatar.seatLevel=level;
  // (the top of whatever is drawn there, over [x, z]: the lap, or a skirt spread on the seat beside the hips)
  // (`cloth`: only a skirt's or a dress's cloth lying on the lap (towel-fit.js kind 2), not the legs of shorts or trousers,
  // nor a bath wrap, which rises round the body to the chest)
  // (`ceiling`: nothing above it counts: the part of a wrap or a dress that has left the lap to go up the body; `within`:
  // how far round the place to look, a mitten's own width for what lies under it)
  const topAt=(x,z,y,cloth=false,ceiling=Infinity,within=m.hand*1.1)=>{for(const [px,py,pz,c] of lapPoints)if(py>y&&py<ceiling&&(c>1.5||!cloth)&&Math.hypot(px-x,pz-z)<within)y=py;return y;};
  const lap=(f,cloth=false)=>{const c=hip.clone().lerp(knee,f);return {top:topAt(c.x,c.z,c.y+leg,cloth),axis:c};};
  // (the lap as a height field, a centimetre a cell: the top of what is drawn there, the legs and the cloth lying on them,
  // below the hips and a hand over them (above that a dress is going up the body); what a hand laid on the lap lies on)
  // (smooth: each point's height falls away a centimetre at a cell's width from it, so the field has no steps for the
  // solver to catch on, and a body drawn bigger or smaller finds the same hands)
  // (a hand over the thigh: over the nearer thigh's line where the point is, which rises to the knee when the knees are up
  // on the floor; over the hips' height alone, Miss Higa's house dress at her knees was left out and her hands went into it)
  const _a=new THREE.Vector3(),low=lapPoints.filter(([x,y,z])=>{_a.set(x,y,z);let d=Infinity,ay=hip.y;
   for(const l of [thigh,thighL]){const e=l.closestPointToPoint(_a,true,near).distanceToSquared(_a);if(e<d){d=e;ay=near.y;}}return y<Math.max(hip.y,ay)+leg+m.hand;});
  const cell=.012*m.k,cells=new Map(),fall=.01*m.k/(cell*cell);
  for(const [x,y,z] of low){const key=Math.floor(x/cell)+','+Math.floor(z/cell);(cells.get(key)||cells.set(key,[]).get(key)).push([x,y,z]);}
  const groundAt=(x,z)=>{const i=Math.floor(x/cell),j=Math.floor(z/cell);let h=-Infinity;
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const [px,py,pz] of cells.get((i+a)+','+(j+b))||[]){const v=py-fall*((px-x)**2+(pz-z)**2);if(v>h)h=v;}return h;};
  // (and how far a point is under the cloth that hangs off the lap (a dress draped over a thigh's side, or into the valley
  // between the thighs): nearer the thighs' lines than the nearest of the cloth, within a hand of it, is under it (negative:
  // outside it); the height field sees the cloth only from above)
  const legsAt=[thigh,thighL],fromLeg=p=>Math.min(...legsAt.map(l=>l.closestPointToPoint(p,true,near).distanceTo(p)));
  // (as a field over [x, z] too: in each column a centimetre and a half across, how near the cloth there comes to the thighs'
  // lines; a point nearer them than that is under it. Smooth as the height field is.)
  const bin=.015*m.k,drape=new Map(),fallD=.02*m.k/(bin*bin);
  for(const [x,y,z,c] of low)if(c>.5){const key=Math.floor(x/bin)+','+Math.floor(z/bin),q=new THREE.Vector3(x,y,z),d=fromLeg(q),was=drape.get(key);if(!was||d<was[0])drape.set(key,[d,x,z]);}
  const _u=new THREE.Vector3();
  const underCloth=drape.size?p=>{const i=Math.floor(p.x/bin),j=Math.floor(p.z/bin),own=fromLeg(_u.copy(p));let u=-Infinity;
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const e=drape.get((i+a)+','+(j+b));if(!e)continue;const v=e[0]-own-fallD*((e[1]-p.x)**2+(e[2]-p.z)**2);if(v>u)u=v;}
   return u;}:null;
  return {shins,leg,lap,topAt,groundAt,underCloth,cloth:onLap};
 }
 /**
  * The chair sit's shape for this body as it is dressed, on a seat `seat` high (`floor`: the floor's height under it; null in
  * a bath, where the legs are the soak's): the legs' joints (the thighs level on the seat; the shins hanging, or on a low
  * seat stretched forward so the shoes are not driven through the floor), where the backs of the shins are (seatedScan), and
  * where the mittens lie on the lap (worked out once, then kept).
  */
 const chairShapes=new Map();
 function chairShape(seat,floor){
  const ankle=floor===null?Infinity:seat+m.seatDrop-m.thigh*Math.cos(1.52)-floor-m.foot-m.legR*.28;
  const flex=ankle<m.shin*Math.cos(.07)?Math.acos(THREE.MathUtils.clamp(ankle/m.shin,0,1)):0;
  const key=avatar.root.children.filter(o=>o.isSkinnedMesh&&o.visible).map(o=>o.uuid).join('/')+'|'+seat.toFixed(3)+'|'+flex.toFixed(3);
  if(chairShapes.has(key))return chairShapes.get(key);
  const P=avatar.pixar?CHAIR_SIT.pixar:CHAIR_SIT.cartoon;
  const knee=flex>0?-P.thigh-flex:P.knee;
  const joints={thighL:[P.thigh,0,P.spread],thighR:[P.thigh,0,-P.spread],kneeL:[knee,0,0],kneeR:[knee,0,0],footL:[flex,0,0],footR:[flex,0,0]};
  const S=seatedScan(joints,seat);
  // where the right mitten lies: on top of the lap over the thigh, `hands` of the way to the knee (nearer the hips for arms
  // too short for that), never in it (a hand hung beside the hips goes through a skirt that lies on the lap)
  const root=avatar.root,saved=JOINTS.map(j=>bones[j].rotation.toArray().slice(0,3));
  // (a Pixar body resting its palms on its thighs: the shoulder found with its trunk slumped as it is drawn, and the arm
  // solved so, or the hand lands off the place it was aimed at)
  const slumped=avatar.pixar?{...joints,spine:[P.slump.spine,0,0],chest:[P.slump.chest,0,0]}:joints;
  const shoulderAt=J=>{JOINTS.forEach(j=>bones[j].rotation.set(...(J[j]||[0,0,0])));root.updateMatrixWorld(true);
   const p=root.worldToLocal(bones.shoulderR.getWorldPosition(new THREE.Vector3()));JOINTS.forEach((j,i)=>bones[j].rotation.set(...saved[i]));root.updateMatrixWorld(true);return p;};
  const reachArm=(m.upper+m.fore-m.hand*handShape(m).middle[1])*.97,reaches=(sh,q,slack=1)=>sh.distanceTo(new THREE.Vector3(...q))<=reachArm*slack;
  // (the hand's middle over the lap as far as a hand laid on it lies, a little pressed into the cloth; `palm`, a Pixar
  // body's own, in hand lengths)
  // (and how high the lap's top is over the thigh's line anywhere under a hand laid there, from its wrist to its
  // fingertips, `under`: a skirt's or a dress's cloth lying on it)
  const lapAt=(f,palm=null)=>{const L=S.lap(f),out=[L.axis.x,L.top+(palm===null?handOff(m,-.05):m.hand*palm),L.axis.z],reach=m.hand*handShape(m).half[1]/m.thigh;
   out.under=Math.max(...[-1,-.5,0,.5,1].map(u=>{const l=S.lap(THREE.MathUtils.clamp(f+u*reach,0,1));return l.top-l.axis.y;}));return out;};
  let place=null,rest=null;
  // (arms too short for the knees rest higher up the thigh, as a person's do; a body that reaches no point of its thighs,
  // Tetsuo, Chin and Mr Fujita with the low hip joints of their export of 28 October, keeps the mitten's place over the lap,
  // found and solved upright as it always was: leaned in to reach, they hunched over their laps with their arms straight)
  if(avatar.pixar){const R=P.rest,shoulder=shoulderAt(slumped);place=R.along.map(f=>lapAt(f,R.palm)).find(q=>reaches(shoulder,q,R.slack))||null;if(place)rest=R;}
  if(!place){const shoulder=shoulderAt(joints);place=[1,.8,.6,.4,.2,0].map(u=>lapAt(u*CHAIR_SIT.hands)).find(q=>reaches(shoulder,q))||lapAt(0);}
  let hands;
  // (the arm kept out of the legs as wide as they are drawn: a mitten laid on shorts lies on them, not in them; the elbow
  // by the side, as a sitter's is, not winged out over the next place on the bench or a chair's arm)
  // (the left the mirror of the right: the sit is the same both sides, and an arm solved on its own can settle elsewhere)
  const mirrored=A=>({...A,L:A.R,handL:A.handR});
  const shape={joints,rest,shins:S.shins,hands:()=>!(S.cloth||avatar.pixar)?null:hands??=mirrored(reachFor('ChairSit:'+key,{pose:()=>rest?slumped:joints,legs:avatar.pixar?S.leg*1.04:Math.max(S.leg*1.04,place.under||0),...(avatar.pixar?{}:{ground:S.groundAt,drape:S.underCloth}),only:'R',
   R:{touch:true,root:place,fingers:[0,-.3,1],elbow:m=>[-(m.width/2-m.armR*.4),m.hipY+m.torso*.3,m.depth*.3],seed:[-.55,.1,-.1,-.6,0],hand:rest?rest.hand:m.realHand?[-.3,0,0]:[0,0,0],flat:rest?.flat,clear:rest?.clear,bounds:LAP_BOUNDS}}))};
  chairShapes.set(key,shape);return shape;
 }
 /**
  * The floor sit's shape for this body as it is dressed, on a seat `h` above the floor (0: the floor itself): how far the
  * thighs rise (`a`) so the heels rest on the floor while the bottom rests on the seat (found with the body put in the shape
  * for a moment, then put back), its joints, where the backs of the shins are (`shins`, seatedScan: a cushion's front edge
  * goes behind them), and where the mittens lie on the thighs, on top of a skirt's cloth lying there (worked out once, then
  * kept).
  */
 const floorShapes=new Map();
 function floorShape(h){
  const key=avatar.root.children.filter(o=>o.isSkinnedMesh&&o.visible).map(o=>o.uuid).join('/')+'|'+h.toFixed(3);
  if(floorShapes.has(key))return floorShapes.get(key);
  const root=avatar.root,saved=JOINTS.map(j=>bones[j].rotation.toArray().slice(0,3)),y0=root.position.y;
  // the heels' height over the floor with the bottom on the seat, for thighs raised by a and knees bent by k
  const over=(a,k)=>{const J=floorJoints(a,k);JOINTS.forEach(j=>bones[j].rotation.set(...(J[j]||[0,0,0])));root.updateMatrixWorld(true);
   supportSeat(0);const bottom=-root.position.y,S=findSoles();return Math.min(S.L.y,S.R.y)-bottom+h;};
  // the thighs as high as the heels need (no lower than level: on a cushion they lie on it), then the knees bent to bring
  // the heels down to the floor
  let lo=0,hi=.9;for(let i=0;i<32;i++){const mid=(lo+hi)/2;if(over(mid,FLOOR_SIT.knee)<0)lo=mid;else hi=mid;}
  const a=(lo+hi)/2;let knee=FLOOR_SIT.knee;
  if(over(0,knee)>1e-4){let k0=knee,k1=FLOOR_SIT.bend;for(let i=0;i<32;i++){const mid=(k0+k1)/2;if(over(0,mid)>0)k0=mid;else k1=mid;}knee=(k0+k1)/2;}
  const joints=floorJoints(a,knee);
  // where the bottom rests (the seat, or the floor), in the body's frame with it sat there
  JOINTS.forEach(j=>bones[j].rotation.set(...(joints[j]||[0,0,0])));root.updateMatrixWorld(true);supportSeat(0);const rest=-root.position.y;
  // where on the thighs the mittens rest: as far toward the knees as `hands`, nearer the hips for arms too short for that;
  // on top of whatever lies on the lap (a skirt's or a dress's cloth), not in it
  // (and a dress that wraps the body, the house dress after the bath, lies on the lap too, as far up as a mitten's height
  // over the thigh: above that it is going up the body. A slim body, whose mittens do reach its thighs, laid them 2 cm
  // inside that cloth: Thao on a cushion, 26 November 2026. Not a bath towel, which lies close on the thighs and whose
  // cloth over a round belly is not a lap: Mr Fujita's mittens were held up in the air to it.)
  const S=seatedScan(joints,0),onLap=f=>{const L=S.lap(f,true),lying=S.cloth&&avatar.outfit==='afterbath'?S.topAt(L.axis.x,L.axis.z,L.axis.y+S.leg,false,L.axis.y+m.legR*1.15+handOff(m,.4),handOff(m,-.2)):L.top;
   return Math.max(0,Math.max(L.top,lying)-L.axis.y-m.legR*1.15);};
  const place=f=>[-m.hipX,m.hipY-m.thigh*f,m.legR*1.15+onLap(f)+handOff(m,-.05)],reachArm=(m.upper+m.fore-m.hand*handShape(m).middle[1])*.97;
  const put=J=>{JOINTS.forEach(j=>bones[j].rotation.set(...(J[j]||[0,0,0])));root.updateMatrixWorld(true);};
  // (a hand laid on a dress's cloth lies on it to its fingertips: nearer the hips where the cloth ends before them, or its
  // fingers hang over the hem)
  const tipOn=f=>!(onLap(f)>0)||onLap(Math.min(1,f+m.hand*(handShape(m).middle[1]-handShape(m).tip)/m.thigh))>0;
  put({});const local=[1,.85,.7,.55,.4].map(u=>u*FLOOR_SIT.hands).filter((f,i,all)=>tipOn(f)||i===all.length-1).map(f=>[f,bones.thighR.worldToLocal(root.localToWorld(new THREE.Vector3(...place(f))))]);
  // (measured in the body's own frame: a scene may have scaled it)
  put(joints);const inBody=p=>root.worldToLocal(p),shoulder=inBody(bones.shoulderR.getWorldPosition(new THREE.Vector3()));
  const along=(local.find(([,v])=>inBody(bones.thighR.localToWorld(v.clone())).distanceTo(shoulder)<=reachArm)||local.at(-1))[0];
  JOINTS.forEach((j,i)=>bones[j].rotation.set(...saved[i]));root.position.y=y0;root.updateMatrixWorld(true);
  // (a body whose mittens cannot lie on its thighs, short arms over a round body, puts them down beside its hips instead,
  // on what it sits on, the ends of the mittens on it)
  let hands;
  const shape={a,knee,joints,shins:S.shins,hands:()=>{if(hands!==undefined)return hands;
   // (the legs as thick as what is drawn on them, and the cloth on the lap as high as it lies anywhere under the hand, from
   // its wrist to its fingertips: the hand lies on it)
   const under=[-1,-.5,0,.5,1].map(u=>along+u*m.hand*handShape(m).half[1]/m.thigh);
   const A=reachFor('FloorSit:'+a.toFixed(3)+':'+knee.toFixed(3)+':'+along.toFixed(2),{pose:()=>joints,legs:avatar.pixar?0:Math.max(S.leg*1.04,...under.map(f=>m.legR*1.15+onLap(f))),...(avatar.pixar?{}:{ground:S.groundAt,drape:S.underCloth}),
    R:{touch:true,fingers:[0,-.3,1],on:['thighR',()=>place(along)],seed:[-.55,.1,-.1,-.5,0],hand:m.realHand?[-.3,0,0]:[0,0,0],bounds:LAP_BOUNDS}});
   const was=JOINTS.map(j=>bones[j].rotation.toArray().slice(0,3));put(joints);
   // (the arms as armTo sets them: the left's turns mirrored)
   for(const s of ['R','L']){const sg=s==='R'?1:-1,a=A[s],h=A['hand'+s]||[0,0,0];bones['shoulder'+s].rotation.set(a[0],a[1]*sg,a[2]*sg);bones['elbow'+s].rotation.set(a[3],(a[4]||0)*sg,0);bones['hand'+s].rotation.set(h[0],h[1]*sg,h[2]*sg);}
   root.updateMatrixWorld(true);
   // how near each mitten, as it is drawn, comes to its thigh: both of them, since each arm is solved on its own (an arm
   // just long enough can bring one mitten to the thigh and leave the other in the air), and the mitten's skin rather
   // than its envelope (TOUCH), which stands off the drawn mitten by a centimetre; to the lap as it is drawn (shorts, or a
   // skirt's cloth on it), which the mitten lies on
   // (the lap's top found once: the hand is thousands of points, and finding it for each took most of a floor sit's time)
   const q=new THREE.Vector3(),lap=onLap(along);let off=-Infinity;
   for(const s of ['R','L']){
    const thigh=new THREE.Line3(inBody(bones['thigh'+s].getWorldPosition(new THREE.Vector3())),inBody(bones['knee'+s].getWorldPosition(new THREE.Vector3())));
    let near=Infinity;for(const p of posedPoints(avatar,root,()=>true,1,new Set(['hand'+s])))near=Math.min(near,thigh.closestPointToPoint(p,true,q).distanceTo(p)-m.legR*1.15-lap);
    off=Math.max(off,near);
   }
   JOINTS.forEach((j,i)=>bones[j].rotation.set(...was[i]));root.updateMatrixWorld(true);
   if(off<.022*m.k)return hands=A;
   // (beside the hips the mittens rest on what is sat on, or on a skirt spread over it there: as near the hips as the skirt
   // lies flat, never where it rises to the waist, which a mitten laid on it would have to be held up over)
   const flat=x=>S.topAt(x,-FLOOR_SIT.behind*m.k,-Infinity,true),x0=-(m.hipX+m.legR*1.15+handOff(m,0,true)+FLOOR_SIT.side*m.k);
   let x=x0;for(let i=1;i<=8&&flat(x)>rest+m.legR*1.2;i++)x=x0-i*.01*m.k;
   // (the hand there is closed, below: as far off the hip and the floor as a fist lies)
   const side=[x,Math.max(rest+handOff(m,.2,true),flat(x)+handOff(m,-.05,true)),-FLOOR_SIT.behind*m.k];
   // (the fingers kept out of the cloth spread on the floor there; and the hand loosely closed, resting on its knuckles: a
   // hand hung open from a short arm beside a round middle put its fingers into the belly or the floor)
   hands=reachFor('FloorSitSide:'+a.toFixed(3)+':'+knee.toFixed(3),{pose:()=>joints,...(avatar.pixar?{}:{ground:S.groundAt,drape:S.underCloth}),
    R:{root:side,seed:[.1,0,-.2,-.15,0],hand:[0,0,0],fist:!avatar.pixar}});if(!avatar.pixar)hands.closed=1;return hands;}};
  floorShapes.set(key,shape);return shape;
 }
 /**
  * After the seat has the body: each foot's lowest point (the back of the heel) on the floor. Below it (sitting down onto
  * it, or a move under way), the thigh turns up at the hip and lifts it out; above it, the knee bends and lowers it onto the
  * floor, as far as `settle` (1 once sat), so a heel neither floats nor sinks and a thigh never dips into what it sits on.
  * The seat is found again after (`reseat`: once sat, not while sitting down), as the thighs carry the bottom too.
  */
 function heelsOnFloor(seat,floor,settle,reseat){
  const root=avatar.root,at=new THREE.Vector3();
  for(let pass=0;pass<3;pass++){
   const S=findSoles();let moved=false;
   for(const side of ['L','R']){const o=S[side];if(!Number.isFinite(o.y))continue;
    const gap=floor-(root.position.y+o.y),want=gap>0?gap:gap*settle;if(Math.abs(want)<1e-4)continue;
    // (the joint turns it by its lever: how far ahead of the joint the heel is; a knee over a heel cannot lower it)
    const joint=bones[(gap>0?'thigh':'knee')+side];root.worldToLocal(joint.getWorldPosition(at));const lever=o.z-at.z;
    if(gap<0&&lever<m.shin*.5)continue;
    joint.rotation.x-=THREE.MathUtils.clamp(want/Math.max(.05*m.k,lever),-.08,.08);joint.updateMatrixWorld(true);moved=true;}
   if(!moved)break;if(reseat)supportSeat(seat);
  }
 }
 /**
  * Heartbreak at the dead chair (KneelHug, 3a): down on the knees (and the tucked toes) in front of the seat, leaning over
  * it from the hips, the head laid on its right cheek with the face turned to his left, the right forearm along the seat
  * and the left arm round its front; once, after a moment, he nuzzles his face into it. k: how far down (0..1); t: how
  * long since it began. All of it held still: a head resting on a seat does not sway on it.
  */
 function kneelPose(k,t){
  const K=KNEEL,press=Math.sin(Math.PI*smooth((t-1.4)/1))*.12*k;
  toward('hips',K.hips,0,0,k);toward('spine',K.spine,0,0,k);toward('chest',K.chest,0,0,k);toward('neck',K.neck,0,0,k);toward('head',K.head[0],K.head[1]-press,K.head[2],k);
  const tuck=kneelTuck();for(const side of ['L','R']){toward('thigh'+side,K.thigh-K.hips,0,0,k);toward('knee'+side,K.knee,0,0,k);toward('foot'+side,K.foot+tuck,0,0,k);}
  armTo('R',K.armR,k,K.handR);armTo('L',K.armL,k,K.handL);
 }
 /**
  * Kneeling, the toes tucked under are on the floor with the knees (KneelHug). The body rests on whichever is lowest
  * (groundLying), and bare feet, or a thin shoe, reach less far below the ankle than a knee does below its joint: with the
  * knees holding the body up, the body kit's bare feet were left over the floor (Fujita's 6 mm, Thuan's in her swimsuit
  * 0.7 mm). So the kneel's foot is keyed for the body as it is dressed: the turn at the ankle, toes down (never more than
  * TUCK), that brings the feet's lowest point level with the knees' when the legs are in the kneel; it comes in with the
  * kneel's own ease, as the rest of the pose does. Worked out with the legs put in the kneel a moment (every other joint
  * straight), again when what is worn on the body changes.
  */
 const TUCK=.35;let tuckFor={key:null,turn:0};
 function kneelTuck(){
  const root=avatar.root,meshes=root.children.filter(o=>o.isSkinnedMesh&&o.visible),key=meshes.map(o=>o.uuid).join('/');
  if(key===tuckFor.key)return tuckFor.turn;
  const all=Object.values(bones),saved=all.map(b=>b.quaternion.clone()),K=KNEEL;
  const put=foot=>{for(const b of all)b.rotation.set(0,0,0);bones.hips.rotation.set(K.hips,0,0);
   for(const side of ['L','R']){bones['thigh'+side].rotation.set(K.thigh-K.hips,0,0);bones['knee'+side].rotation.set(K.knee,0,0);bones['foot'+side].rotation.set(foot,0,0);}root.updateMatrixWorld(true);};
  // (how far the feet's lowest point is over the lowest of the rest of the body, the knees: in the root's frame both)
  const over=a=>{put(K.foot+a);const f=findSoles();return Math.min(f.L.y,f.R.y)-(-groundLying(0)-root.position.y);};
  let turn=0,g=over(0);
  if(g>1e-7){const e=.01;for(let i=0;i<8&&Math.abs(g)>1e-7;i++){const d=(over(turn+e)-over(turn-e))/(2*e);if(Math.abs(d)<.02*m.k)break;turn=THREE.MathUtils.clamp(turn-g/d,-TUCK,TUCK);g=over(turn);}
   if(g<-1e-6)turn=0;}
  all.forEach((b,i)=>b.quaternion.copy(saved[i]));root.updateMatrixWorld(true);
  tuckFor={key,turn};return turn;
 }
 /** Toward a joint's pose by w (0..1) from wherever the body has it this frame (walking, sitting): no jump at the start. */
 const toward=(j,x,y,z,w)=>target[j].lerp(_pose.set(x,y,z),w);
 /** An arm toward [shoulder x, y, z, elbow x, elbow y] (and the wrist), written for the right arm: the left is its mirror. The
  *  arm swings forward or back first and turns in or out after (and the other way round going back), so an arm that ends
  *  across the chest goes round the front of it, never through its side. */
 const armTo=(side,a,w,hand)=>{const k=side==='R'?1:-1,later=smooth((w-.3)/.7),sh=target['shoulder'+side];if(solvedNow[side]&&w>=.999)pinWish[side]=true;
  sh.x+=(a[0]-sh.x)*w;sh.y+=(a[1]*k-sh.y)*later;sh.z+=(a[2]*k-sh.z)*later;
  toward('elbow'+side,a[3],(a[4]||0)*k,0,w);if(hand)toward('hand'+side,hand[0],hand[1]*k,hand[2]*k,w);};
 const mix=(a,b,u)=>a.map((v,i)=>v+((b[i]??0)-v)*u);
 /**
  * The torch in Tetsuo's right hand (TorchUp, TorchOff): the hand goes to his pocket and takes it (0.5 s), brings it up before
  * the chest, the beam forward and up, and clicks it on once it is there (TorchUp); clicks it off and lowers it to the waist,
  * pointing down (TorchOff); when neither is played any more, puts it back on the pocket and the hand down again. The arm
  * goes from wherever it is to the next place, eased; the torch is placed in the hand after the bones (storyAfter).
  */
 function torchArm(dt,s){
  const names=[gesture?.name,s.pose];
  const want=names.includes('TorchUp')?'up':names.includes('TorchOff')?'low':null;
  if(!want&&!avatar.storyProps?.has('torch'))return;
  const props=storyProps(avatar),T=torch,tor=props.give('torch');
  const ang=k=>reachFor(k==='up'?'TorchHigh':k==='low'?'TorchLow':'TorchPocket').R;
  const go=(goal,to,toW,d)=>{T.goal=goal;T.from=T.cur.slice();T.fromW=T.w;T.to=to;T.toW=toW;T.t=0;T.d=d;T.p0.copy(tor.position);T.q0.copy(tor.quaternion);};
  T.t+=dt;const done=()=>T.t>=T.d;
  if(want){
   if(T.at==='pocket'){if(T.goal!=='fetch')go('fetch',ang('pocket'),1,.65);else if(done()){avatar.root.updateMatrixWorld(true);props.torchTo('R');T.at='hand';}}
   if(T.at==='hand'&&T.goal!==want)go(want,ang(want),1,want==='up'?.75:.8);
  }else if(T.at==='hand'){if(T.goal!=='stow')go('stow',ang('pocket'),1,.7);else if(done()){props.torchTo('pocket');T.at='pocket';go('down',T.cur,0,.6);}}
  else if(T.w>0&&T.goal!=='down')go('down',T.cur,0,.6);
  if(T.from){const u=T.d>0?smooth(T.t/T.d):1;T.cur=T.from.map((v,i)=>v+(T.to[i]-v)*u);T.w=T.fromW+(T.toW-T.fromW)*u;}
  if(T.w>0)armTo('R',T.cur,T.w);
  // the click: on once it is up and held there; off the moment TorchOff begins, or it goes back
  tor.userData.torch.setOn(want==='up'&&T.at==='hand'&&T.goal==='up'&&done());
 }
 /** After the bones: the things the story's moves hold put where the hands are, and the head turned to `headTo`. */
 const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3(),_qa=new THREE.Quaternion(),_qb=new THREE.Quaternion(),_eA=new THREE.Euler();
 function storyAfter(dt,s){
  const props=avatar.storyProps;
  if(!props&&!wrap&&!reading&&!basketWanted&&!s.headTo&&headToW<.001)return;
  avatar.root.updateMatrixWorld(true);const root=avatar.root;
  const P=props||storyProps(avatar);
  // the torch in the hand: from where it was taken, to the grip, turned to the beam's way (forward and up, or down when
  // lowered); going back, to its place on the pocket
  const tor=P.get('torch');
  if(tor&&torch.at==='hand'&&tor.parent===bones.handR){
   const T=torch,u=T.d>0?smooth(T.t/T.d):1,hq=bones.handR.getWorldQuaternion(_qa).invert();
   if(T.goal==='stow'){const spot=pocketSpot(avatar);
    _a.copy(spot.position);bones.chest.localToWorld(_a);bones.handR.worldToLocal(_a);
    _qb.copy(hq).multiply(bones.chest.getWorldQuaternion(new THREE.Quaternion())).multiply(spot.quaternion);
    tor.position.lerpVectors(T.p0,_a,u);tor.quaternion.slerpQuaternions(T.q0,_qb,u);}
   else if(T.goal==='low'){
    // held low, it lies across the fist (along the hand's breadth), pointing the way that is more ahead of him
    const fwd=_b.set(0,0,1).transformDirection(root.matrixWorld),across=new THREE.Vector3(1,0,0).transformDirection(bones.handR.matrixWorld);
    if(across.dot(fwd)<0)across.negate();const up=new THREE.Vector3(0,1,0).transformDirection(bones.handR.matrixWorld),side=new THREE.Vector3().crossVectors(up,across).normalize();up.crossVectors(across,side);
    _qb.copy(hq).multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,up,across)));
    tor.position.lerpVectors(T.p0,_a.set(...handleAt(m,'R',TORCH_RADIUS)),u);tor.quaternion.slerpQuaternions(T.q0,_qb,u);}
   else{const pitch=-.42;
    _qb.copy(hq).multiply(root.getWorldQuaternion(new THREE.Quaternion())).multiply(new THREE.Quaternion().setFromEuler(_eA.set(pitch,0,0)));
    tor.position.lerpVectors(T.p0,_a.set(...handleAt(m,'R',TORCH_RADIUS)),u);tor.quaternion.slerpQuaternions(T.q0,_qb,u);}
   // lit, its light on his face: the middle of the face, a little below the eyes
   if(tor.userData.torch.on){tor.updateMatrixWorld(true);tor.userData.torch.aimAt(bones.head.localToWorld(_a.set(0,m.headCentre-m.headY-m.Rh*.25,m.Rh*.8)));}
  }
  // the paper: its two outer edges in the mittens (the right one always; the left as far as the paper reaches), the fold
  // away from the reader, opened as far as the hands are apart
  if(reading>0){
   const paper=P.give('newspaper');paper.visible=true;
   const mR=bones.handR.localToWorld(_a.set(...handleAt(m,'R',.002))),mL=bones.handL.localToWorld(_b.set(...handleAt(m,'L',.002)));root.worldToLocal(mR);root.worldToLocal(mL);
   const across=_c.subVectors(mL,mR),dist=across.length();across.normalize();
   const a=paper.userData.paper.setSpread(Math.min(dist/2,PAPER.leaf)),away=new THREE.Vector3(0,0,1).addScaledVector(across,-across.z).normalize();
   const up=new THREE.Vector3().crossVectors(away,across);
   // tilted back, its top away from him, the way a paper is read over the lap
   const tilt=SIT_READ.tilt*reading,c0=Math.cos(tilt),s0=Math.sin(tilt),up2=up.clone().multiplyScalar(c0).addScaledVector(away,s0);away.multiplyScalar(c0).addScaledVector(up,-s0);up.copy(up2);
   paper.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,up,away));
   const edge=new THREE.Vector3(-PAPER.leaf*Math.cos(a),-.07*m.k,-PAPER.leaf*Math.sin(a)).applyQuaternion(paper.quaternion);
   paper.position.copy(mR).sub(edge);
  }else{const paper=P.get('newspaper');if(paper)paper.visible=false;}
  // the basket on the head, once a move puts it there (it stays until it is taken)
  if(basketWanted)P.give('basketOnHead');
  // the cord: wound round her once her arms are pinned, from the hand up (built from her body as it stands then)
  const cord=P.get('dryerCord');
  if(wrap>=.8){const c=cord&&cord.userData.outfit===avatar.outfit?cord:(P.take('dryerCord'),P.give('dryerCord'));c.userData.outfit=avatar.outfit;
   c.visible=true;const n=c.userData.indexCount;c.geometry.setDrawRange(0,Math.max(3,Math.round(n*smooth((wrap-.8)/.2)/3)*3));}
  else if(cord)cord.visible=false;
  // the head turned to a point (headTo: in the world, [x, y, z], or [x, z] at the head's own height), the body as it is
  // (turned, not lifted, over a tenugui)
  headToW+=((s.headTo?1:0)-headToW)*(1-Math.exp(-dt*5));
  if(s.headTo){const h=s.headTo;if(h.isVector3)lastHeadTo.copy(h);else if(h.length===2)lastHeadTo.set(h[0],NaN,h[1]);else lastHeadTo.set(h[0],h[1],h[2]);}
  if(headToW>.001){
   const head=bones.head,centre=head.localToWorld(_a.set(0,m.headCentre-m.headY,0));
   const at=_b.copy(lastHeadTo);if(Number.isNaN(at.y))at.y=centre.y;
   const dir=at.sub(centre).normalize().applyQuaternion(bones.neck.getWorldQuaternion(_qa).invert());
   const face=_c.set(0,0,1).applyQuaternion(head.quaternion);
   // carried stiff as a plank, the head only turns, neither nodding nor going back (nothing of him bends: CarriedPlank)
   if(plankWanted>0){const up=new THREE.Vector3(0,1,0).applyQuaternion(head.quaternion);dir.addScaledVector(up,face.dot(up)-dir.dot(up));if(dir.lengthSq()<1e-6)dir.copy(face);dir.normalize();}
   // with a tenugui round the neck the head turns but does not go back further (the back of the head would come down on it)
   if(TENUGUI_OUTFITS.has(avatar.outfit)){const up=new THREE.Vector3(0,1,0).applyQuaternion(head.quaternion),over=dir.dot(up)-face.dot(up);if(over>0)dir.addScaledVector(up,-over).normalize();}
   const turn=new THREE.Quaternion().setFromUnitVectors(face,dir);
   const angle=2*Math.acos(Math.min(1,Math.abs(turn.w)));if(angle>1.3)turn.slerp(_qb.identity(),1-1.3/angle);
   head.quaternion.slerp(turn.multiply(head.quaternion),headToW);head.updateMatrixWorld(true);
  }
 }
 /** CrabWalk's legs while he is moved sideways: the leading foot steps out, the other closes in half a cycle later; each foot
  *  planted while it carries him (its stance moves back exactly as far as he goes), lifted by the knee while it swings. */
 function crabLegs(w){
  const C=CRAB,D=C.step*m.k,S=D*(1-C.swing),L=m.thigh+m.shin+m.foot*.5,lead=crabSide>0?'L':'R';
  for(const side of ['L','R']){
   const sg=side==='L'?1:-1,p=(((crabPhase+(side===lead?0:.5))%1)+1)%1,swinging=p<C.swing;
   const u=swinging?-S/2+S*smooth(p/C.swing):S/2-S*(p-C.swing)/(1-C.swing),lift=swinging?Math.sin(Math.PI*p/C.swing):0;
   const z=sg*BENT.spread+Math.asin(THREE.MathUtils.clamp((crabSide*u+sg*C.wide*m.k)/L,-.6,.6));
   const tx=BENT.thigh-lift*C.lift,kn=BENT.knee+lift*C.lift*1.7;
   toward('thigh'+side,tx-BENT.hips,0,z,w);toward('knee'+side,kn,0,0,w);toward('foot'+side,-(tx+kn),0,-z,w);
  }
 }
 /** The fit of a pair role for this body: its partner's (avatar.pair, set by playPair), else its own, as both roles. */
 const soloFits=new Map();
 function pairFit(R){
  const p=avatar.pair;if(p&&p.name===R.pair&&p.role===R.role&&p.fit)return p.fit[R.role];
  if(!soloFits.has(R.pair))soloFits.set(R.pair,fitPair(R.pair,avatar,avatar));return soloFits.get(R.pair)[R.role];
 }
 /**
  * The right arm bringing a drink (or a morsel) to the mouth, `lift` 0 (held low, in front of the chest) to 1 (at the lips).
  * The cartoon's short arm and big head need the upper arm raised to reach; a Pixar body drinks as a person does (the owner,
  * 27 October 2026: "Shouldn't the elbow be down when he is drinking"): the elbow hangs below the shoulder and a little
  * forward, the forearm folds up and turns across to the mouth (the angles measured on Meshy Johansson's bones, the hand
  * two fingers under his lips, where the rim of the glass comes to them: tools/pixar-sheet.mjs "sit drink").
  */
 /** The arm with a drink, lifted `lift` of the way, `w` of the way from where the body had it (eased in by the move or the pose
  *  that holds the drink: set at once, it jumped there in a frame). */
 function drinkArm(lift,w=1){
  if(beerHeldNow)return;
  if(avatar.pixar){toward('shoulderR',-.5-lift*.45,.35+lift*.6,-.1,w);toward('elbowR',-1.55-lift*.7,0,0,w);toward('handR',-.2*lift,0,0,w);}
  else{toward('shoulderR',-.6-lift*.95,0,-.25,w);toward('elbowR',-.85-lift*1.25,0,0,w);}
 }
 /** The leg's two lengths, hip to knee and knee to ankle, from the bones. */
 const legL=[bones.kneeL.position.length(),bones.footL.position.length()];
 /** The squat at thigh swing `a` (radians forward): the thigh's swing, the knee's fold and the foot's turn that keep the ankle
  *  under the hip and the sole flat (so the feet neither slide nor tip), and how far it brings the hips down (`dropAt`). */
 const shinAt=a=>Math.asin(Math.min(1,legL[0]*Math.sin(a)/legL[1]));
 const squatAt=a=>{const s=shinAt(a);return [-a,a+s,-s];};
 const dropAt=a=>legL[0]*(1-Math.cos(a))+legL[1]*(1-Math.cos(shinAt(a)));
 /** How fast the hips rise per radian the squat opens, at `a`. */
 const dropRate=a=>legL[0]*(Math.sin(a)+Math.tan(shinAt(a))*Math.cos(a));
 /** The squat that brings the hips `drop` metres down. */
 function squatFor(drop){if(!(drop>0))return 0;let lo=0,hi=1.35;if(drop>=dropAt(hi))return hi;for(let i=0;i<18;i++){const a=(lo+hi)/2;if(dropAt(a)<drop)lo=a;else hi=a;}return lo;}
 /** Jump (JUMP): the legs' squat, the hips' path over it, the arms, the trunk and the head. Returns the root's height over
  *  standing, `lift` (0 planted, 1 free of the floor), `base` (the body's standing height over its floor) and `exact` (the legs
  *  and the root as keyed, not followed: they are the move's own curves, and the feet are held to them). */
 function jumpMove(g,s){
  const J=JUMP,t=g.t,moving=(s.speed||0)>.08,floor=s.floorHeight||0;
  if(g.base===undefined){g.base=avatar.root.position.y-floor;g.flew=!!s.airborne;g.land=null;}
  const legs=(a,point=0)=>{if(moving)return;const [th,kn,ft]=squatAt(a);for(const side of ['L','R']){set('thigh'+side,th);set('knee'+side,kn);set('foot'+side,ft+point);}};
  // the arms: the right as keyed, the left a beat after it (less of a beat toward the end, so both are down as it ends)
  const hang=.13+clear;
  const arms=(keysX,keysZ,keysE,end)=>{for(const [side,k] of [['R',-1],['L',1]]){const lead=side==='R',u=lead?t:Math.max(0,t-J.lag*Math.min(1,Math.max(0,end-t)/.3)),f=lead?1:J.follow;
   set('shoulder'+side,keyed(u,keysX)*f,0,-k*(-hang+(keyed(u,keysZ)+hang)*f));set('elbow'+side,-.12+(keyed(u,keysE)+.12)*f);}};
  if(g.flew){
   // (flown by the scene: off at once, the legs pointed and tucked, then reaching for the floor a little bent with the feet at
   // the scene's floor; its stop is the impact (SQUASH sells it), and after it the knees give on from `give` m/s, slowing into
   // a squat as deep as how fast it came down asks, and stand)
   const H=J.hard,reach=keyed(t,[[.3,0],[.5,H.reach]]);
   if(g.land===null&&!s.airborne&&t>.05){g.land=t;g.vLand=THREE.MathUtils.clamp(-squash.airV||0,1,6);g.arm=[current.shoulderR.x,current.shoulderR.z,current.elbowR.x];g.a0=reach;}
   if(g.land===null){g.d=Math.max(g.d,t+.1);
    legs(Math.max(reach,keyed(t,[[0,0],[.1,.03],[.3,J.tuck],[.5,0]])),keyed(t,[[0,0],[.1,J.point],[.35,J.point*.5],[.5,0]]));
    arms([[0,0],[.15,-.3],[.45,-.35],[.7,-.5]],[[0,-hang],[.15,-2],[.45,-1.9],[.7,-1.3]],[[0,-.12],[.15,-.2],[.45,-.25],[.7,-.35]],Infinity);
    add('chest',keyed(t,[[0,0],[.12,-.08],[.5,0]]));add('head',keyed(t,[[0,0],[.1,-.1],[.5,-.06]]));
    return {root:moving?0:-dropAt(reach),lift:1,base:g.base,exact:!moving};}
   const tl=t-g.land,end=H.absorbFor+H.recover,a0=g.a0,L=legL[0]+legL[1];
   const deep=squatFor(dropAt(a0)+L*THREE.MathUtils.clamp(H.depth[0]+H.depth[1]*g.vLand,H.depth[2],H.depth[3]));
   const give=Math.min(H.give/dropRate(Math.max(a0,.05)),2.85*(deep-a0)/H.absorbFor);
   const a=keyed(tl,[[0,a0,give],[H.absorbFor,deep],[end,0]]);
   g.d=Math.max(g.d,g.land+end+.05);legs(a);
   const [x0,z0,e0]=g.arm;
   arms([[g.land,x0],[g.land+H.absorbFor,-.6],[g.land+end,0]],[[g.land,z0],[g.land+H.absorbFor,-.85],[g.land+end,-hang]],[[g.land,e0],[g.land+H.absorbFor,-.45],[g.land+end,-.12]],g.land+end);
   add('chest',keyed(tl,[[0,0],[H.absorbFor,J.chest[2]],[end,0]]));add('spine',keyed(tl,[[0,0],[H.absorbFor,J.spine[2]],[end,0]]));
   return {root:moving?0:-dropAt(a),lift:0,base:g.base,exact:!moving};
  }
  const T1=J.down,T2=T1+J.launch,T3=T2+J.flight,T4=T3+J.absorbFor,T5=T4+J.recover,top=T2+J.flight/2,up=T2+.1;
  // the squat: down into the crouch, open as it pushes (the feet leave as fast as the squat opens there), in the air nearly
  // straight with a little tuck at the top, reaching for the floor, closing as it lands, and opening to stand
  const A=J.squat,go=J.speed;
  const a=keyed(t,[[0,0],[T1,A.crouch],[T2,A.off,-go],[T2+J.reach,A.air],[top,A.tuck],[T3-J.reach,A.air],[T3,A.off,go],[T4,A.absorb],[T5,0]]);
  // (where the feet leave and meet the floor, and how fast the hips go there, measured on the body's own soles as it starts: a
  // shoe's sole is a millimetre or two off the ankle's squat, and a millimetre met a frame early halves the hips' speed there)
  g.cal??=calibrate(A.off);
  const {R0,v,base}=g.cal,grav=2*v/J.flight;
  // (in the air a little clear of where the feet would be: J.clear m/s off the legs' own speed at the take-off and the
  // landing, closing to nothing at either, so the feet leave and meet the floor once, not a frame early on a hair's error)
  const margin=(x,w)=>x>0&&x<w?J.clear*x*(1-x/w)**2:0;
  const R=t<=T2||t>=T3?-dropAt(a):R0+v*(t-T2)-grav*(t-T2)**2/2+margin(t-T2,J.flight/2)+margin(T3-t,J.flight/2),lift=t>T2&&t<T3?1:0;
  legs(a,keyed(t,[[T2+.06,0],[T2+.16,J.point],[T3-.22,J.point],[T3-.14,0]]));
  arms([[0,0],[T1,.5],[up,-.3],[up+.1,-.3],[T3,-.45,'auto'],[T4,-.6,'auto'],[T5,0]],
   [[0,-hang],[T1,-.3,-2],[up,-2.45],[up+.1,-2.4],[T3,-1.4,'auto'],[T4,-.85,'auto'],[T5,-hang]],
   [[0,-.12],[T1,-.35],[up,-.2],[up+.1,-.2],[T4,-.5],[T5,-.12]],T5);
  // (the trunk comes up out of its lean over the push and on into the air, never snapped back as it leaves)
  const trunk=k=>[[0,0],[T1,k[0]],[T2+J.arch,k[1]],[top+.05,0],[T3,0,'auto'],[T4,k[2]],[T5,0]];
  add('spine',keyed(t,trunk(J.spine)));add('chest',keyed(t,trunk(J.chest)));
  add('head',keyed(t,[[0,0],[T1-.03,J.head[0]],[T2+J.arch,J.head[1]],[top,0],[T4,J.head[2]],[T5,0]]));
  return {root:R,lift,base:g.cal.base,hips:g.cal.hips,exact:!moving};
 }
 /** The body's own planted height (over its floor, by its soles) standing and in the squat at `a`, and how fast the hips rise as
  *  that squat opens at JUMP.speed: the take-off's and the landing's place and speed. The legs are put back as they were. */
 function calibrate(a){
  const saved=LEG_JOINTS.map(j=>bones[j].rotation.clone()),planted=x=>{const [th,kn,ft]=squatAt(x);for(const side of ['L','R']){bones['thigh'+side].rotation.set(th,0,0);bones['knee'+side].rotation.set(kn,0,0);bones['foot'+side].rotation.set(ft,0,0);}
   const so=findSoles();return -Math.min(so.L.y,so.R.y);};
  const base=planted(0),e=.01,P=planted(a),rate=(planted(a-e)-planted(a+e))/(2*e);
  LEG_JOINTS.forEach((j,i)=>bones[j].rotation.copy(saved[i]));
  return {base,hips:bones.hips.position.y,R0:P-base,v:Math.max(rate,dropRate(a)*.5)*JUMP.speed};
 }
 function applyGesture(g,s,seated=false){
  const t=g.t,d=g.d,e=d===Infinity?1:env(t,d),q=d===Infinity?Math.min(1,t/.3):ease(t,d);
  // (an everyday arm raised from the side, at a natural pace: eased out of the stance and into the pose, RISE)
  const rise=RISE_OWN[g.name]||RISE_TIME,r=RISE.has(g.name)?(d===Infinity?smooth(t/rise[0]):inOut(t,d,...rise)):q;
  // (and from where the arm hangs, a little out from the side, not from straight down against it: held at its start while the
  // body winds up, the arm went in toward that and the hand into the hip)
  const hang=.13+clear;
  // the moves for Fujita's Ten Minutes of Heaven come in smoothly over half a second (big ones slower); a pose the scene
  // names comes in and goes out on its own ramp
  const raw=g.ramp!==undefined?g.ramp:THREE.MathUtils.clamp(Math.min(t/.5,d===Infinity?1:(d-t)/.5),0,1);
  const w=g.ramp!==undefined?smooth(g.ramp):inOut(t,d,...[RAMP_TIME[g.name]||FUN_POSES[g.name]?.ramp||PAIR_ROLES[g.name]?.ramp||.5].flat()),soak=s.seat==='Soak'||s.pose==='Soak';
  // (a move's fists: the hands closed (build.js grip) as far as the move has come in)
  const fists=FISTS[g.name];if(fists)for(const side of ['L','R'])if(fists[side])closeHand(side,fists[side]*w);
  switch(g.name){
   // A friendly wave: the upper arm out a little above the shoulder, the forearm up beside the head, swaying from the
   // elbow, the palm turned to the front. (A straight arm raised high and forward, the hand flat, reads as a salute: the
   // owner, 26 October 2026: "He shouldn't do the Hitler salute".)
   case 'Wave':set('shoulderR',-.22*r,0,-hang-(1.72-hang)*r);set('elbowR',-.12*(1-r),0,-1.45*r+Math.sin(t*9)*.32*r);set('handR',0,-.95*r,0);add('head',0,0,.08*r);break;
   case 'Bow':add('chest',.95*e*bowDepth);add('spine',.25*e*bowDepth);add('head',.2*e*bowDepth);set('shoulderL',.1,0,clear?.13+clear:.05);set('shoulderR',.1,0,clear?-.13-clear:-.05);break;
   case 'Nod':add('head',Math.sin(t*9)*.28*e);break;
   case 'ScratchHead':set('shoulderR',-1.55*r,0,-hang-(1.15-hang)*r);set('elbowR',-.12*(1-r)-2.2*r+Math.sin(t*16)*.12*r);add('head',.06*r,0,-.14*r);break;
   case 'HairTuck':set('shoulderL',-1.3*q,0,.95*q);set('elbowL',-2.25*q);add('head',0,0,.12*q);break;
   case 'HeelRock':set('shoulderL',.45*q,0,.1);set('shoulderR',.45*q,0,-.1);set('elbowL',-.9*q);set('elbowR',-.9*q);add('footL',Math.sin(t*5)*.22*e);add('footR',Math.sin(t*5)*.22*e);add('chest',Math.sin(t*5)*.04*e);break;
   case 'ChinTap':set('shoulderR',-1.2*r,0,-.3);set('elbowR',-1.9*r+Math.sin(t*11)*.14*r);add('head',.1*r,0,.1*r);break;
   case 'CollarTug':set('shoulderR',-1*r,0,-hang-(.25-hang)*r);set('elbowR',-.12*(1-r)-2.1*r);set('shoulderL',-1*r,0,hang+(.25-hang)*r);set('elbowL',-.12*(1-r)-2.1*r);add('head',-.12*r);break;
   case 'HeadShake':add('head',0,Math.sin(t*11)*.45*e);break;
   case 'Point':set('shoulderR',-1.5*r,.2,-.1);set('elbowR',-.05);add('head',0,-.15*r);break;
   case 'Shrug':set('shoulderL',-.3*e,0,.55*e+.13);set('shoulderR',-.3*e,0,-.55*e-.13);set('elbowL',-1.3*e);set('elbowR',-1.3*e);add('head',0,0,.2*e);break;
   case 'Clap':{const c=Math.abs(Math.sin(t*9));set('shoulderL',-1.2*r,0,.1+c*.35);set('shoulderR',-1.2*r,0,-.1-c*.35);set('elbowL',-.9*r);set('elbowR',-.9*r);break;}
   case 'Laugh':add('chest',-.24*e+Math.sin(t*16)*.07*e);add('head',-.32*e);set('shoulderL',-.85*e,0,.4);set('shoulderR',-.85*e,0,-.4);set('elbowL',-1.65*e);set('elbowR',-1.65*e);break;
   case 'Gasp':add('chest',-.18*e);add('head',-.12*e);set('shoulderL',-.7*e,0,.28);set('shoulderR',-.7*e,0,-.28);set('elbowL',-1.9*e);set('elbowR',-1.9*e);return {root:Math.sin(Math.PI*t/d)*.045};
   case 'Think':set('shoulderR',-1.25*q,0,-.35);set('elbowR',-1.95*q);set('shoulderL',-.4*q,0,.3);set('elbowL',-1.4*q);add('head',.12*q,0,.18*q);break;
   case 'LookAround':add('head',0,Math.sin(t*2.4)*.75*e);add('chest',0,Math.sin(t*2.4)*.2*e);break;
   case 'Stretch':set('shoulderL',-.2,0,2.8*e);set('shoulderR',-.2,0,-2.8*e);add('chest',-.25*e);add('head',-.3*e);break;
   // The villain's laugh: hunched over, rubbing the hands together, the shoulders shaking.
   case 'EvilLaugh':{const rub=Math.sin(t*13)*.12*q;
    set('shoulderL',-.95*q,0,.42*q);set('shoulderR',-.95*q,0,-.42*q);set('elbowL',-1.75*q,rub,0);set('elbowR',-1.75*q,rub,0);
    add('chest',.18*q+Math.sin(t*15)*.05*e);add('head',-.28*q+Math.sin(t*15)*.04*e);return {root:-.02*q};}
   // The wind-up before a cartoon dash: leaning back, a knee up, the arms drawn back.
   case 'WindUp':set('thighR',-1.0*q);set('kneeR',1.4*q);add('chest',-.28*q);add('head',-.1*q);set('shoulderL',.7*q,0,.2);set('shoulderR',.7*q,0,-.2);set('elbowL',-.6*q);set('elbowR',-.6*q);return {root:.03*q};
   // Putting something on a shelf at chest height: the right arm out, a little lean, up on the toes.
   case 'Shelve':{const reach=Math.sin(Math.PI*Math.min(1,t/d));
    set('shoulderR',-1.55*reach,0,-.08);set('elbowR',-.35+.2*reach);add('chest',.12*reach);add('head',-.08*reach);
    set('shoulderL',-.35*q,0,.15);set('elbowL',-.9*q);return {root:.025*reach};}
   case 'PickUp':add('chest',1.1*e);add('spine',.3*e);set('shoulderR',-1.3*e);set('thighL',-.5*e);set('thighR',-.5*e);set('kneeL',.9*e);set('kneeR',.9*e);return {root:-.08*e};
   case 'Fist':set('shoulderR',-2.4*q+Math.sin(t*8)*.2*q,0,-.1);set('elbowR',-.5*q);add('chest',-.1*q);break;
   // Fighting with bare hands: a straight punch, the other fist kept up by the chin.
   case 'Jab':case 'JabL':{
    const R=g.name==='Jab',a=R?'R':'L',b=R?'L':'R',sgn=R?1:-1;
    // Pulled back for a beat, snapped out, and brought home again.
    const out=t<.1?-(t/.1)*.3:t<.2?(t-.1)/.1:Math.max(0,1-(t-.2)/.22);
    set('shoulder'+a,-.9-.75*out,0,-sgn*.05);set('elbow'+a,-1.9+1.85*out);
    set('shoulder'+b,-1.05,0,sgn*.18);set('elbow'+b,-2.1);
    add('chest',.06*out,-sgn*.4*out);add('head',0,sgn*.12*out);
    return {root:-.02*q};}
   // Somebody in a suit coming at you: both arms up over the head, then down on you.
   case 'Swipe':{
    const up=t<.32?t/.32:Math.max(0,1-(t-.32)/.14),down=t<.32?0:Math.min(1,(t-.32)/.14)*Math.max(0,1-(t-.5)/.2);
    set('shoulderL',-2.7*up-1.2*down,0,.25);set('shoulderR',-2.7*up-1.2*down,0,-.25);set('elbowL',-.4*up);set('elbowR',-.4*up);
    add('chest',-.2*up+.45*down);add('head',-.15*up+.2*down);
    return {root:.04*up};}
   // Hit: knocked back a step, arms flung out, head snapped back.
   case 'Hurt':set('shoulderL',-.5*e,0,.9*e+.13);set('shoulderR',-.5*e,0,-.9*e-.13);set('elbowL',-.5*e);set('elbowR',-.5*e);add('chest',-.4*e);add('head',-.35*e,Math.sin(t*20)*.1*e);return {root:-.03*e};
   // A flying tackle: both arms thrown forward and closing round the other's middle, legs swept out behind
   // (the body's dive itself, leaning flat and off the ground, comes from whoever moves them: the film's lean/lift).
   case 'Tackle':set('shoulderL',-1.55*q,0,-.22*q);set('shoulderR',-1.55*q,0,.22*q);set('elbowL',-.75*q);set('elbowR',-.75*q);set('thighL',.55*q);set('thighR',.35*q);set('kneeL',.7*q);set('kneeR',.45*q);add('head',-.25*q);return {root:0};
   case 'Jump':return jumpMove(g,s);
   case 'Cheer':set('shoulderL',-.2,0,2.6*q);set('shoulderR',-.2,0,-2.6*q);set('elbowL',-.3);set('elbowR',-.3);return {root:Math.abs(Math.sin(t*7))*.1*e};
   case 'Hop':set('shoulderL',-.2,0,.9*e);set('shoulderR',-.2,0,-.9*e);add('head',-.15*e);return {root:Math.abs(Math.sin(t*8))*.12*e};
   case 'Stomp':set('shoulderL',-.2,0,.35);set('shoulderR',-.2,0,-.35);set('elbowL',-1.6*q);set('elbowR',-1.6*q);set('thighL',-.5*Math.max(0,Math.sin(t*9))*e);set('kneeL',.6*Math.max(0,Math.sin(t*9))*e);add('head',.18*e,Math.sin(t*14)*.1*e);add('chest',.12*e);break;
   case 'Slump':add('chest',.3*e);add('head',.4*e);set('shoulderL',.05,0,.03);set('shoulderR',.05,0,-.03);return {root:-.03*e};
   case 'Fidget':set('shoulderL',-.55*q,0,-.2*q);set('shoulderR',-.55*q,0,.2*q);set('elbowL',-.6*q);set('elbowR',-.6*q);add('head',.18*e,0,.25*e);add('hips',0,Math.sin(t*3)*.12*e);break;
   case 'SitEnjoyFood':{
    // Two open palms beside the dish, with a friendly lean and head tilt.
    set('shoulderL',-.70*q,.18*q,.62*q);set('shoulderR',-.70*q,-.18*q,-.62*q);
    set('elbowL',-1.35*q);set('elbowR',-1.35*q);
    set('handL',-1.25*q,.55*q,.25*q);set('handR',-1.25*q,-.55*q,-.25*q);
    add('chest',.05*e);add('head',-.06*e,0,.16*e);break;
   }
   case 'SitPresentFood':{
    // Support a plate with both hands, keeping the seated legs planted.
    set('shoulderL',-1.10*q,0,.22*q);set('shoulderR',-1.10*q,0,-.22*q);
    set('elbowL',-1.18*q);set('elbowR',-1.18*q);
    set('handL',-1.45*q,0,.18*q);set('handR',-1.45*q,0,-.18*q);
    add('head',-.08*e,0,-.10*e);break;
   }
   case 'SitPress':{
    // Seated, both hands reach across the table and press something flat (a strip of tape, a map, a poster):
    // lean in, arms forward and nearly straight, palms down, two firm presses.
    const press=Math.max(0,Math.sin(t*5.2))**2*.08*q;
    add('chest',.34*q);set('shoulderL',-1.48*q+press,0,.16*q);set('shoulderR',-1.48*q+press,0,-.16*q);
    set('elbowL',-.12*q);set('elbowR',-.12*q);set('handL',.6*q);set('handR',.6*q);add('head',.25*q);break;
   }
   // (a toast on a Pixar body: the glass raised in front of the face with the elbow bent, not a straight arm overhead)
   // (from where the arm was: its constant turn out, set at once, stepped in a frame)
   case 'SitToast':if(avatar.pixar){set('shoulderR',-1.35*q,.45*q,-.15*q);set('elbowR',-1.3*q);}else{toward('shoulderR',-1.9,0,-.2,inOut(t,d,.35));toward('elbowR',-.6,0,0,inOut(t,d,.35));}add('head',-.15*inOut(t,d,.35));break;
   case 'SitDrink':{const lift=Math.max(0,Math.sin(t*2.6))**2;drinkArm(lift,inOut(t,d,.35));break;}
   // Playful poses for photos: struck, held while the move lasts, and kept alive with a
   // little bounce. The head is big and the arms short, so every hand stays at or
   // below the cheek.
   case 'Heart':{
    // Hands together in front of the chest, elbows out: a heart, the idol way.
    set('shoulderL',-.8*q,0,.5*q);set('elbowL',-.45*q,0,-1.7*q);set('shoulderR',-.8*q,0,-.5*q);set('elbowR',-.45*q,0,1.7*q);
    add('head',.06*q,0,.22*q+Math.sin(t*3.2)*.04*q);set('hips',0,0,-.05*q);set('thighR',-.12*q);set('kneeR',.3*q);
    return {root:Math.abs(Math.sin(t*3.2))*.012*q};}
   case 'Peace':{
    // A hand up by the cheek, the other on the hip, and the hip out.
    set('shoulderR',-.55*q,0,-1.25*q);set('elbowR',-1.9*q,0,-.2*q);
    set('shoulderL',.15*q,0,.75*q);set('elbowL',-.3*q,0,-1.5*q);
    add('head',.06*q,-.1*q,-.24*q);set('hips',0,.15*q,-.07*q);set('thighL',-.15*q);set('kneeL',.4*q);break;}
   case 'Coy':{
    // A fingertip at the chin, a hand on the hip, a sideways look.
    set('shoulderR',-1.15*q,0,-.12*q);set('elbowR',-2.1*q);
    set('shoulderL',.15*q,0,.75*q);set('elbowL',-.3*q,0,-1.5*q);
    add('head',.12*q,.2*q,.2*q);add('chest',0,.12*q,-.05*q);set('hips',0,-.2*q,.08*q);set('thighR',-.1*q,0,-.06*q);set('kneeR',.3*q);break;}
   case 'CheekRest':{
    // The photo-booth pose: a palm cupping the cheek, the head tipped into it, shoulders up a
    // little, the other arm loose, one knee soft.
    set('shoulderR',-.55*q,.6*q,-1.58*q);set('elbowR',-1.92*q,.6*q,0);
    set('shoulderL',-.12*q,0,.16*q);set('elbowL',-.35*q);
    add('head',.1*q,-.08*q,.29*q+Math.sin(t*2)*.02*q);add('chest',.04*q,-.06*q,.04*q);set('hips',0,.06*q,.04*q);set('thighL',-.08*q);set('kneeL',.25*q);
    return {root:Math.abs(Math.sin(t*2))*.006*q};}
   case 'DoubleCheek':{
    // Both palms to the cheeks, elbows tucked, a little sway from side to side.
    set('shoulderR',-.55*q,.6*q,-1.58*q);set('elbowR',-1.92*q,.6*q,0);set('shoulderL',-.55*q,-.6*q,1.58*q);set('elbowL',-1.92*q,-.6*q,0);
    add('head',.1*q,0,Math.sin(t*2.6)*.12*q);add('chest',.05*q,0,-Math.sin(t*2.6)*.04*q);set('kneeL',.18*q);set('kneeR',.18*q);
    return {root:Math.abs(Math.sin(t*2.6))*.008*q};}
   case 'Tada':{
    // Arms flung wide and a heel kicked up behind.
    const pop=Math.min(1,t/.3);
    set('shoulderL',-.15*q,0,1.9*q);set('shoulderR',-.15*q,0,-1.9*q);set('elbowL',0,0,.2*q);set('elbowR',0,0,-.2*q);
    set('thighL',.35*q*pop);set('kneeL',1.3*q*pop);add('chest',-.12*q);add('head',-.15*q,0,.12*q);return {root:.03*q*pop};}
   case 'HandsOnHips':
    set('shoulderL',.15*q,0,.75*q);set('elbowL',-.3*q,0,-1.5*q);set('shoulderR',.15*q,0,-.75*q);set('elbowR',-.3*q,0,1.5*q);
    add('chest',-.12*q);add('head',-.12*q,0,Math.sin(t*2.2)*.08*q);set('thighL',0,0,.12*q);set('thighR',0,0,-.12*q);break;
   case 'HeelKick':
    // Fists under the chin and one foot kicked up behind.
    set('thighR',.45*q);set('kneeR',1.7*q+Math.sin(t*3)*.08*q);
    set('shoulderL',-1.2*q,0,-.2*q);set('shoulderR',-1.2*q,0,.2*q);set('elbowL',-1.6*q);set('elbowR',-1.6*q);
    add('head',.08*q,0,-.25*q);add('chest',.1*q,0,-.06*q);break;
   // Talking with the hands: raised from where they hang at a natural pace (RISE), and once up swaying with the words (eased
   // in over TALK_SWAY as the raise arrives: the raise is its own stroke, the hands coming up before the first word).
   case 'Talk':{const w=r*smooth((t-rise[0]*.8)/TALK_SWAY);
    // (the hands go round a little as they go, not to and fro on a line: arc-mastery)
    set('shoulderR',(-.55+Math.sin(t*3.1)*.25*w)*r,0,-hang+(hang-.2-Math.cos(t*3.1)*.12*w)*r);set('elbowR',-.12*(1-r)+(-1.1+Math.sin(t*4.3)*.3*w)*r);
    set('shoulderL',(-.35+Math.sin(t*2.3+1)*.2*w)*r,0,hang+(.2-hang+Math.cos(t*2.3+1)*.1*w)*r);set('elbowL',-.12*(1-r)+(-1+Math.sin(t*3.7)*.3*w)*r);add('head',Math.sin(t*2.6)*.06*w);break;}
   case 'DiscoPoint':case 'IdolDance':case 'AirGuitar':case 'RockBelt':case 'EnkaReach':case 'RobotDance':case 'ChickenDance':case 'JellyWobble':case 'DramaFinish':{
    const pose=musicPose(g.name,Number.isFinite(s.performBeat)?s.performBeat:t*112/60,s.performEnergy);
    for(const [joint,angles]of Object.entries(pose.joints))set(joint,...angles);
    return {root:pose.root};
   }
   case 'Kachashi':{
    // The kachāshī: hands up at head height, wrists turning, stepping from foot to foot.
    const w=Math.sin(t*5.5),step=Math.sin(t*2.75);
    set('shoulderL',-.4,0,1.9+w*.25);set('shoulderR',-.4,0,-1.9+w*.25);set('elbowL',0,0,1.1+w*.5);set('elbowR',0,0,-1.1+w*.5);
    set('hips',0,step*.2,step*.08);add('chest',0,-step*.2);add('head',0,step*.15,-step*.1);
    set('thighL',-Math.max(0,step)*.5);set('kneeL',Math.max(0,step)*.8);set('thighR',-Math.max(0,-step)*.5);set('kneeR',Math.max(0,-step)*.8);
    return {root:Math.abs(step)*.03};
   }
   case 'Crouch':set('thighL',-1.7,0,.25);set('thighR',-1.7,0,-.25);set('kneeL',2.3);set('kneeR',2.3);set('footL',-.6);set('footR',-.6);add('chest',.5);set('shoulderL',-.9,0,.1);set('shoulderR',-.9,0,-.1);set('elbowL',-.4);set('elbowR',-.4);return {root:-(m.thigh+m.shin)*.72};
   // Drying the hair: the forearm up, the elbow out, the mitten (and the dryer in it) well out from the side of
   // the head (the dryer's length between), waved in small, even strokes over it; the head tips a little into the warm air.
   case 'HairDry':{const w=Math.sin(t*5.5)*q;
    set('shoulderR',-1.3*q+w*.08,0,-1.6*q+w*.05);set('elbowR',-1.4*q+w*.1);add('head',0,0,-.08*q+Math.sin(t*2.75)*.03*q);break;}
   // A hand on a breaker's lever: the arm up and forward, nearly straight, and held there (a little lean in to it).
   case 'Switch':case 'SwitchHigh':{const high=g.name==='SwitchHigh';
    set('shoulderR',(high?-2.4:-1.98)*q,0,-.12*q);set('elbowR',-.12*q);add('chest',.06*q);add('head',(high?-.1:0)*q,0,0);
    if(high){set('shoulderL',-1.2*q,0,.1*q);set('elbowL',-.35*q);}break;}
   // Singing: Laugh's body held (the chest up, the head back, the free hand up), the microphone (a hair dryer will
   // do) held out before the chin in the right mitten, swaying with the tune.
   case 'Sing':{const sway=Math.sin(t*2.6)*q;
    add('chest',-.2*q);add('head',-.3*q,0,sway*.1);set('shoulderL',-.85*q,0,.4);set('elbowL',-1.65*q);
    set('shoulderR',-1.1*q,.5*q,-.2*q);set('elbowR',-1.35*q);add('hips',0,0,sway*.04);break;}
   case 'Phone':set('shoulderR',-.4,0,-.5);set('elbowR',-2.2);add('head',0,0,-.15);break;
   case 'FishIdle':set('shoulderL',-1,0,.1);set('shoulderR',-1,0,-.1);set('elbowL',-.6);set('elbowR',-.6);break;
   case 'Reel':set('shoulderL',-1,0,.1);set('elbowL',-.6);set('shoulderR',-1+Math.sin(t*9)*.25,0,-.2);set('elbowR',-.8+Math.cos(t*9)*.3);break;
   // ---- Fujita's Ten Minutes of Heaven (shot plan C2). Every hand is a closed mitten; where a prop is named, the mitten is
   // where the film's prop is gripped (it hangs from the hand bone, 6 cm into the mitten).
   // Carrying something small and precious (the coin, 1a): both mittens cupped together at the chest, the elbows in, the
   // head bent over them. It walks: the legs keep their step, the hands stay still.
   case 'CupHands':{const A=reachFor('CupHands');armTo('R',A.R,w,A.handR);armTo('L',A.L,w,A.handL);add('head',.2*w);add('chest',.04*w);break;}
   // Warming the coin against his cheek (1b): the right mitten holds it on the right cheek, the left mitten cupped over it,
   // the head tipped into them, the eyes shut (the face's 'content'), a whisper.
   case 'CoinToCheek':{const A=reachFor('CoinToCheek');add('chest',.05*w);add('head',.06*w,0,-.24*w+Math.sin(t*1.3)*.015*w);
    armTo('R',A.R,w);armTo('L',A.L,w);break;}
   // The deep bow (最敬礼, 1c): 45° from the hips with a straight back, the legs straight, the arms hanging along the
   // thighs; down in 0.6 s, held, up in 0.6 s (held longer with `hold`).
   case 'BowDeep':{const b=inOut(t,d,.6),a=Math.PI/4*b;
    add('hips',a);add('thighL',-a);add('thighR',-a);add('head',.08*b);
    armTo('R',[-a*.85,0,-.06,-.12],b);armTo('L',[-a*.85,0,-.06,-.12],b);break;}
   // Bowing while backing out of a room (8c): little bows, one after another, the hands together in front of the body
   // (or round whatever they carry), small steps backwards (the walk itself, above).
   case 'BowWalk':{const bob=.5-.5*Math.cos(t*Math.PI*2*.8);
    add('chest',(.36+.18*bob)*w);add('spine',.08*w);add('head',(.1+.08*bob)*w);
    armTo('R',[-.23,.73,-.11,-1.41],w);armTo('L',[-.23,.73,-.11,-1.41],w);break;}
   // Heartbreak at the dead chair (3a): see kneelPose.
   case 'KneelHug':break;   // posed in update(), from the kneel's own ease (kneelPose)
   // The noren pole flicks the breaker up behind her (3b), seated, reading: the right arm goes up and back over the
   // shoulder with the pole, a little flick at the top, and stays; the chest turns into it, the head stays down on the
   // book, the left hand keeps the place.
   case 'PoleFlick':{const r=inOut(t,d,.55,.5),f=smooth((t-.55)/.2);
    add('chest',.06*r,-.4*r,0);add('head',.5*r,.35*r,0);
    armTo('R',mix([-2.55,-.1,-.92,-1.46],[-2.83,.1,-.77,-.88],f),r);armTo('L',[.28,.15,-.3,-1.95],r);return {eyes:[0,.85]};}
   // Peeking through the slit of a noren (3e, 6c–e): close to the cloth, both mittens holding the slit open at eye height,
   // one each side of the face, and the head pushed forward into the gap.
   case 'Peek':{const A=reachFor('Peek');add('chest',.08*w);add('neck',.2*w);add('head',-.14*w);
    armTo('R',A.R,w,[0,.4,0]);armTo('L',A.L,w,[0,.4,0]);break;}
   // Holding something up high like a war banner (4a, the giant uchiwa in the right mitten): both arms up beside the head,
   // the chin up; it marches.
   case 'BannerUp':{const A=reachFor('BannerUp');add('chest',-.05*w);add('head',-.08*w);armTo('R',A.R,w);armTo('L',A.L,w);break;}
   // Fanning wildly (4b, the giant uchiwa in the right mitten): fast strokes from high at the side to low in front, the
   // wrist flicking, the body leaning into it with one foot forward; the left fist at the belly.
   case 'FanWild':{const p=Math.sin(t*Math.PI*2*2.2),u=(p+1)/2;
    add('chest',.2*w,.12*p*w,0);add('head',-.05*w);
    armTo('R',mix([-.81,-.03,-.39,-1.56],[-1.21,.17,.35,0],u),w,[.45*p,0,0]);armTo('L',[.16,.49,-.65,-2.13],w);
    if(!seated){toward('thighL',-.3,0,.04,w);toward('kneeL',.3,0,0,w);toward('thighR',.22,0,-.04,w);toward('footR',-.22,0,0,w);}break;}
   // Holding on in a gale (4c): both mittens clutching the tenugui at the sides of the neck (the ends are streaming
   // behind), leaning into the wind, one foot braced back.
   // (the head held where the reach laid the fists by it, not wandering on as a body standing easy does: its roll of 0.04
   // brought Fujita's jaw down 5 mm onto a fist, the kit's fingers 8 mm into it)
   case 'HoldOn':{const A=reachFor('HoldOn');add('chest',.12*w);toward('head',.05,0,0,w);armTo('R',A.R,w);armTo('L',A.L,w);
    if(!seated){toward('thighL',-.3,0,.04,w);toward('kneeL',.3,0,0,w);toward('thighR',.22,0,-.04,w);toward('footR',-.22,0,0,w);}break;}
   // Stopping someone without looking up (4d; standing or seated): the right arm out level, the mitten raised like a stop
   // sign, the left holding the book she reads, the head and eyes down on it.
   case 'FingerStop':add('head',.35*w);armTo('R',[-1.33,.07,.04,-.49],w,[-1.35,0,0]);armTo('L',[-.4,.54,-.05,-1.53],w);return {eyes:[0,.85]};
   // Taping a sign to a cloth (5a, 5b): both mittens pressed flat on it at chest height, pressing and smoothing; up on the
   // toes to reach (standing).
   case 'Tape':{const press=Math.max(0,Math.sin(t*4.2))**2*.07;add('chest',.06*w);
    armTo('R',[-1.14-press,.22,.1,-1.1+press],w,[-.9,0,0]);armTo('L',[-1.14-press,.22,.1,-1.1+press],w,[-.9,0,0]);
    if(!seated){add('footL',.3*w);add('footR',.3*w);}break;}
   // Holding something out, politely (5c, 11a, 12c): the right mitten forward with it, the left beside it, a little bow.
   // In the bath the right hand comes up out of the water with it, the left stays on the water.
   case 'Offer':add('chest',(soak?.08:.12)*w);add('head',.08*w);
    if(soak)armTo('R',[-1.59,.24,.04,-.55],w);
    else{armTo('R',[-1.28,.33,.16,-.46],w);armTo('L',[-.85,.41,.1,-.97],w);}break;
   // Reaching up and out to take something (5c): the right arm straight, up on the toes, leaning in.
   case 'Reach':{const strain=Math.sin(t*3.1)*.03;add('chest',.12*w);
    armTo('R',[-1.6+strain,.05,-.1,-.66],w);armTo('L',[.25,0,-.2,-.35],w);if(!seated){add('footL',.18*w);add('footR',.18*w);}break;}
   // "I'll BE the chair" (5e): with lying, flat on the back kneading the air (below, where lying is worked out); without,
   // the same kneading rolls in the air before the chest.
   case 'LieKnead':{const r=t*Math.PI*1.1;
    armTo('R',[-1.35+Math.sin(r)*.22,0,-.12,-.95+Math.cos(r)*.4],w,[Math.sin(r+.6)*.35,0,0]);
    armTo('L',[-1.35+Math.sin(r+Math.PI)*.22,0,-.12,-.95+Math.cos(r+Math.PI)*.4],w,[Math.sin(r+.6+Math.PI)*.35,0,0]);break;}
   // The coin raised like a grenade about to be thrown (6a, seated in the chair): held up in the right mitten a hand's breadth
   // from the right cheek, the left mitten a fist before the chest, hunched forward, tense; the face clear for the lens.
   case 'GrenadeCoin':{const A=reachFor('GrenadeCoin');add('chest',.12*w);add('head',.08*w);armTo('R',A.R,w);armTo('L',A.L,w);break;}
   // A hair dryer aimed like a pistol (6b): the right arm straight out ahead, the left mitten under the forearm steadying it.
   case 'Aim':add('head',.04*w);armTo('R',AIM_RIGHT,w);armTo('L',reachFor('Aim').L,w);break;
   // Holding one thing up to show it (8a: the tiny screwdriver, upright before his face like a sacred object).
   case 'HoldUp':armTo('R',reachFor('HoldUp').R,w);break;
   // Showing a fan of straws (9b–d): held up in the right mitten beside the right of the face (both read), chest to eye height.
   case 'HoldUpStraws':armTo('R',reachFor('HoldUpStraws').R,w);break;
   // Calling out without looking up (8b, seated at the bandai): the head turned to her left to call, the eyes still down on
   // the book in the left mitten, the pencil in the right still moving.
   case 'Call':{const pen=Math.sin(t*7)*.05;add('chest',.05*w,.1*w,0);add('head',.3*w,.5*w,0);
    armTo('R',[-.4,.61+pen,-.04,-1.66],w);armTo('L',[-.42,.66,-.03,-1.49],w);return {eyes:[-.5,.8]};}
   // Writing in the book held up out of the water (12d, soaking): the left mitten holds it open before her left shoulder,
   // just above the water, the right one writes in it, the head bent over it (the face clear of it).
   case 'WriteAbove':{const pen=Math.sin(t*6)*.05;add('head',.35*w,.3*w,0);
    armTo('R',[-1.84,.37+pen,.77,-.49],w);armTo('L',[-.93,.11,-.3,-1.52],w);return {eyes:[-.2,.85]};}
   // ---- Fujita's Back (story v7). Every hand a closed mitten. Each is held until the next move, or for as long as the scene
   // names it as a pose.
   // Stuck (ぎっくり腰, 1b–4b): bent level at the hips, the knees bent and forward and the bottom out behind so he stands over
   // his feet, the head lifted a little; the right mitten pressed to the small of his back, the left arm hanging bent,
   // not daring to move; frozen, but for a little shiver. CrabWalk (2a, 4a): the same, shuffling sideways the way he is
   // moved (crabLegs), both mittens on his back, the head turned a little the way he goes. CarriedBent (8a–8d): the
   // same rigid shape lifted (the scene lifts him): the legs hanging straight and stiff, the toes down, both mittens held to
   // his back.
   case 'BentStuck':case 'CrabWalk':case 'CarriedBent':{
    const carried=g.name==='CarriedBent',crab=g.name==='CrabWalk',J=bentJoints(carried?'carried':'stand',avatar.outfit),shiver=carried?0:Math.sin(t*23)*.005;
    for(const j of ['hips','spine','chest','neck','head'])toward(j,J[j][0]+(j==='chest'?shiver:0),J[j][1],J[j][2],w);
    if(!seated){if(crab&&(s.speed||0)>.08)crabLegs(w);else for(const j of ['thighL','kneeL','footL','thighR','kneeR','footR'])toward(j,...J[j],w);}
    const back=reachFor('BentBack');armTo('R',back.R,w,back.handR);
    if(carried||crab){const both=reachFor('BentBackL');armTo('L',both.L,w,both.handL);if(crab)add('head',0,crabSide*.25*w,0);}
    else armTo('L',[-1.35,.1,.14,-1.35+shiver*4],w);
    break;}
   // In the massage chair (4d, 5b, 6i): curled over his knees, the mittens on his thighs, and uncurling slowly as the rollers
   // work, over UNCURL.time, until he is half way (where the blackout catches him); `s.uncurl` (0 curled .. 1 upright) says
   // where he is instead. The head up to look ahead.
   case 'ChairUncurl':{
    const u=Number.isFinite(s.uncurl)?THREE.MathUtils.clamp(s.uncurl,0,1):UNCURL.half*smooth(t/UNCURL.time),J=chairJoints(1-u);
    for(const j of ['spine','chest','neck','head'])toward(j,...J[j],w);
    const A=reachFor('ChairCurl'),B=reachFor('ChairHalf'),f=u/UNCURL.half;
    // (and the hand's turn between the two: each place has its own, the palm laid on the thigh)
    const turn=h=>mix(A[h]||[0,0,0],B[h]||[0,0,0],f);armTo('R',mix(A.R,B.R,f),w,turn('handR'));armTo('L',mix(A.L,B.L,f),w,turn('handL'));break;}
   // Stuck in the chair in a new shape when the lights come back (7a, 7c, 7f): see ABSURD. Seated, the left knee is its own.
   case 'FrozenAbsurd':{const A=ABSURD;
    for(const j of ['spine','chest','neck','head'])toward(j,...A[j],w);
    const U=reachFor('AbsurdUp');armTo('R',U.R,w);const B=reachFor('AbsurdBack');armTo('L',B.L,w,B.handL);
    // seated, the left knee hiked up: the pelvis rolls onto the right buttock (the left one comes up off the seat as the thigh
    // lifts), the right thigh staying where it was on the seat
    if(seated){for(const j of ['thighL','kneeL','footL'])toward(j,...A[j],w);toward('hips',0,0,A.roll,w);add('spine',0,0,-A.roll*w);add('thighR',0,0,-A.roll*w);return {legs:true};}
    break;}
   // Carrying a person like a piece of furniture (8a–8d): both mittens forward under the load at the height of the hips,
   // palms up, the back straight and a little back, the knees bent ("Lift with your legs"); it walks.
   // Under a man carried like a plank (CarriedPlank), the mittens' tops at his underside: CarryFurniture under his body,
   // CarryLegs under his legs (CARRY). It walks: the step goes on under the arms.
   case 'CarryFurniture':case 'CarryLegs':{const A=reachFor(g.name),J=carryJoints(),strain=Math.sin(t*17)*.004;
    // The right hand takes the weight first; the left follows 0.1 s (six game frames) later into the same secure hold.
    const left=g.name==='CarryLegs'?Math.min(w,smooth((t-.1)/.5)):w;
    armTo('R',[A.R[0]+strain,...A.R.slice(1)],w,A.handR);armTo('L',[A.L[0]-strain,...A.L.slice(1)],left,A.handL);
    // The elbows come round the outside of the torso as the hands turn under the load, also from a walking arm swing.
    if(g.name==='CarryLegs'){add('shoulderR',0,0,-.06*Math.sin(Math.PI*w));add('shoulderL',0,0,.06*Math.sin(Math.PI*left));}
    toward('chest',...J.chest,w);add('head',.06*w);
    // leaning in a little from the hips with a straight back, the knees well bent (walking, the step goes on under it)
    if(!seated){const walk=(s.speed||0)>.08;toward('hips',...J.hips,w);
     if(walk){add('thighL',-CARRY.lean*w);add('thighR',-CARRY.lean*w);}
     else for(const j of ['thighL','kneeL','footL','thighR','kneeR','footR'])toward(j,...J[j],w);}
    return {eyes:[0,.45]};}
   // Carried stiff as a plank (8a–8d): on his back and level at the carriers' waist (the body is laid down and lifted in
   // update(), from `plank`), rigid: the back straight, the legs straight and together, the mittens folded on his belly, the
   // head turned to one side so the face shows (headTo turns it elsewhere). Nothing moves but the face.
   case 'CarriedPlank':{const P=PLANK,A=reachFor('PlankHands');
    for(const j of ['hips','spine','chest'])toward(j,0,0,0,w);
    toward('neck',0,P.turn*P.neck,0,w);toward('head',0,P.turn*(1-P.neck),0,w);
    for(const [side,k] of [['L',1],['R',-1]]){toward('thigh'+side,0,0,k*P.spread,w);toward('knee'+side,0,0,0,w);toward('foot'+side,0,0,-k*P.spread,w);}
    armTo('R',A.R,w,A.handR);armTo('L',A.L,w,A.handL);
    plankWanted=Math.max(plankWanted,w);return {legs:true};}
   // Wound up in her dryer's cord like a parcel (6d, 7a, 7b, 7e): the arms pinned straight down her sides first, then the cord
   // round her and them (storyAfter); the body held still (a laugh moves only her head), the feet together.
   case 'CordWrapped':{const pin=smooth(Math.min(1,raw/.4));
    for(const j of ['hips','spine','chest'])toward(j,0,0,0,w);
    armTo('R',[.02,0,-.07,-.04],pin,[0,0,0]);armTo('L',[.02,0,-.07,-.04],pin,[0,0,0]);
    if(!seated)for(const [j,z] of [['thighL',-.015],['thighR',.015],['kneeL',0],['kneeR',0],['footL',.015],['footR',-.015]])toward(j,0,0,z,w);
    add('head',.04*w,0,.1*w);wrap=Math.max(wrap,raw);break;}
   // Dazed under a basket (7a, 7b, 7e): the locker basket upside down on her head (storyAfter), both arms out before her
   // feeling for anything in the dark, slowly, the head tipped and wandering.
   case 'BasketHead':{const p=Math.sin(t*1.5),r=Math.sin(t*2.1+1);
    armTo('R',[-1.28+p*.1,.12,-.12,-.32+r*.12],w);armTo('L',[-1.28-p*.1,.12,-.12,-.32-r*.12],w);
    add('chest',.05*w);add('head',(.06+Math.sin(t*.8)*.03)*w,Math.sin(t*.6)*.12*w,.14*w);basketWanted=true;break;}
   // Reading the evening paper after his bath (3a, 3f, 4a, 5a; seated on the koagari edge): held open in both mittens low over
   // his lap (SIT_READ; storyAfter places it), so the torch on his pocket shows, the head bent over it; a Nod lifts the head
   // off it to look at someone, nods, and goes back to it.
   case 'SitRead':{const nod=gesture?.name==='Nod'?env(gesture.t,gesture.d):0,A=reachFor('SitRead');
    armTo('R',A.R,w,A.handR);armTo('L',A.L,w,A.handL);
    // a Nod brings the head up off the paper to look at someone (the Nod's own dip goes on over it); the paper stays in the lap
    add('head',(SIT_READ.down-(SIT_READ.down+.12)*nod)*w);reading=Math.max(reading,w);return {eyes:[0,.85*(1-nod)]};}
   // Putting the supply breaker back up without looking (6c, 7a; seated on her stool at the bandai): the chest turns toward
   // the wall and leans over her book, the left arm goes out to the side and up behind the head (reachBackPath), the end of
   // the mitten comes to the lever from above and behind her hair and pushes it up (0.2 s, once it is there: REACH_BACK.reach),
   // and holds it; the head turns back and stays down, the eyes on the account book in the right mitten. Back the same way:
   // over REACH_BACK.out at the end, or as the pose is let go.
   case 'ReachBack':{const R=REACH_BACK,A=reachBack(g,s),named=g.ramp!==undefined,r=named?w:inOut(t,d,.6,R.out);
    const p=Math.min(t/R.reach,named?g.ramp:(d-t)/R.out,1),push=smooth((t-R.reach)/.2)*smooth((p-.8)/.2);
    const a=mix(reachBackPath(A,Math.max(0,p)),A.up.L,push),wa=smooth(p/.22);
    toward('shoulderL',a[0],-a[1],-a[2],wa);toward('elbowL',a[3],-(a[4]||0),0,wa);toward('handL',0,0,0,wa);solvedNow.L=true;pinWish.L=true;   // (pinned from the start: the lever is timed to the mitten, which may not come late, tests/fujitas-back-moves)
    armTo('R',[-.42,.66,-.03,-1.49],w);toward('chest',R.lean,R.twist,0,r);add('head',R.down*w,-R.twist*.9*r,0);return {eyes:[0,.85]};}
   // The torch (6f, 7a, 7d): the arm is torchArm's; the body stands easy and calm.
   case 'TorchUp':add('chest',.02*w);break;
   case 'TorchOff':add('head',.05*w);break;
   // The funny poses (fun-poses.js): each writes its own body; a hand to the head is placed on this body's own head (REACH,
   // the pose's `reach`). Seated, the seat keeps the legs and the bottom where they are (update()).
   default:{const pose=EXPRESSIVE_POSES[g.name];if(pose){
    for(const [bone,angles] of Object.entries(pose.joints))toward(bone,...angles,w);
    // The small breath is layered over the held pose, never over a fixed root height.
    add('chest',Math.sin(t*2.4)*.012*w);add('head',0,0,Math.sin(t*1.2)*.008*w);break;
   }
    const F=FUN_POSES[g.name];
    if(F){if(F.grip)for(const side of ['L','R'])if(F.grip[side])closeHand(side,F.grip[side]*w);
     shoulderWanted=Math.max(shoulderWanted,(F.reach?.shoulderLift||0)*m.k*w);
     return F.play({t,d,w,q,e,m,seated,set,add,toward,armTo,grip:closeHand,reach:()=>reachFor('Fun:'+g.name,F.reach)})||null;}
    // A role of a pair pose (pair-poses.js): its body from the fit for this body and its partner (playPair; played alone,
    // the fit of this body with itself), the arms solved on the partner's body the first time (or by playPair, at once).
    const R=PAIR_ROLES[g.name];if(!R)break;
    const fit=pairFit(R);
    if(fit.grip)for(const side of ['L','R'])if(fit.grip[side])closeHand(side,fit.grip[side]*w);
    return R.play({t,d,w,q,e,m,seated,set,add,toward,armTo,fit,grip:closeHand,reach:()=>(solvedNow.L=solvedNow.R=true,fit.arms!==null?fit.arms:(fit.arms=solveRole(fit,(key,spec)=>reachFor('Pair:'+key,spec))))})||null;}
  }
  return null;
 }
 return {update,play,stop,style,gait,get gesture(){return gesture?.name||null;},get gestureTime(){return gesture?.t??0;},get consumption(){return consumption;},
  prepareSurface,
  beginSurfacePreparation(request){return surfaceFeet.beginPreparation({...request,meta:{...surfaceGait,phase,nativeSnapshot:surfaceNativeSnapshot}});},
  installPreparedFirstApproach(request){return surfaceFeet.installFirstApproach({...request,meta:{...surfaceGait,phase,nativeSnapshot:surfaceNativeSnapshot}});},
  get surfaceFirstApproach(){return surfaceFeet.firstApproachDiagnostics;},
  get surfaceFirstApproachAdmission(){return surfaceFeet.firstApproachAdmission;},
  consumeSurfacePreparation(owner,accept){return surfaceFeet.consumePreparation(owner,accept);},
  get surfacePreparation(){return surfaceFeet.preparationDiagnostics;},
  /** Helper.turn records intent or evaluates an admitted curve; no sampling/pose mutation here. */
  stepSurfaceTurn(dt,intent){return surfaceFeet.turn(dt,{...intent,phase});},
  cancelSurfaceTurn(owner,options){return surfaceFeet.cancelTurn(owner,options);},
  surfaceTurnSettled(owner){return surfaceFeet.turnSettled(owner);},
  releaseSurface(){surfaceFeet.release();},
  get surfaceSettled(){return surfaceFeet.settled;},
  get surfaceContact(){return surfaceFeet.diagnostics;},
  get surfaceTurnDiagnostic(){return surfaceFeet.turnDiagnostics;},
  resetSurface(){surfaceFeet.reset();surfaceTurnConsumed=new WeakMap();},
  /** Authored walk timing for the optional real-floor overlay and its independent geometry audit. */
  get surfaceGait(){return surfaceGait;},
  /** A can being drunk as animated (drink-can.js): this frame's cues and how far each contact was put right; or null. */
  get canCue(){return canCue;},
  /** A glass of beer being drunk as animated (drink-beer.js): this frame's cues and how far each contact was put right; or null. */
  get beerCue(){return beerCue;},
  /** The body this animates, and its reach solver (for a pair's arms, solved on the partner's body: pair-poses.js playPair). */
  get avatar(){return avatar;},solveReach:(key,spec)=>reachFor('Pair:'+key,spec)};
}
