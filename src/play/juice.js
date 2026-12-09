/**
 * Game feel for the island play loop: soft synthesised sounds, small 3D puffs, rising numbers and
 * the breathing ring that marks where an errand goes.
 *
 * Everything here that moves follows docs/ANIMATION-STANDARD.md (the owner's ruling of 27 November
 * 2026, dylantarre/animation-principles). The skills read for this work (standard section 1, "Props,
 * falling and thrown things" and "The game's screens") are physics-intuition, arc-mastery,
 * game-development, gaming-entertainment, timing-calibration, accessible-motion and
 * notifications-toasts, with the register's calm-relaxation and friendliness-approachability.
 *
 * Register (standard section 2): **everyday**. These are rewards in a calm town, not fireworks: the
 * squash stays at 2-5%, nothing snaps, flashes or shakes the camera, and with the system's
 * reduced-motion setting on every effect becomes a fade with no travel (`accessible-motion`).
 *
 * Brief (standard section 4, step 1):
 * - burst: the stamp press (the player's own action) is the anticipation; the puff is its
 *   follow-through. Pieces leave over 0-6 game frames (overlap, "nothing stops all at once"), fly
 *   parabolas under their own weight and drag (arcs, physics), pop in with a small ease-out-back
 *   and leave with an ease-in fade.
 * - floatText: arrives with an ease-out pop and a 4% stretch that settles (squash), rises on a
 *   slight arc, holds to be read, contracts 4% before leaving (anticipation of the exit,
 *   `notifications-toasts`) and fades with an ease-in.
 * - ring: breathes on a 5 s cycle (calm-relaxation), 3% in scale; its beacon follows 9 frames
 *   later (follow-through). Reduced motion: still.
 *
 * Cheap on an iPhone: one InstancedMesh for every particle (capped at PARTICLE_CAP), pooled sprites
 * for the text and the glows, shared geometry and textures, and no allocation in update().
 *
 * Audio: nothing is recorded. Every sound is a few sine partials with a mallet's knock, like a
 * small marimba or kalimba, under a warm low-pass, well below the town's soundscape. sfx() never
 * throws, and does nothing without a running AudioContext.
 */

// ---------------------------------------------------------------------------------------------
// Pure easing and timeline helpers (node-testable; no THREE, no DOM).
// ---------------------------------------------------------------------------------------------

export const clamp01=t=>t<0?0:t>1?1:t;
/** Ease out: fast start, soft landing. "Default to ease out ... for element appearances" (slow-in-out-mastery). */
export const easeOutCubic=t=>{t=clamp01(t);const u=1-t;return 1-u*u*u;};
/** Ease in: soft start, quick finish. "Ease in for exits" (slow-in-out-mastery, timing-calibration). */
export const easeInCubic=t=>{t=clamp01(t);return t*t*t;};
export const easeInQuad=t=>{t=clamp01(t);return t*t;};
/** Ease in-out for autonomous motion (slow-in-out-mastery: "ease in out for autonomous animations"); calm-relaxation's breathe. */
export const easeInOutSine=t=>{t=clamp01(t);return .5-.5*Math.cos(Math.PI*t);};
/**
 * Ease out with a small overshoot ("Back", slow-in-out-mastery; "Pop 150-250ms ease-out-back",
 * playfulness-fun). The everyday register asks for a micro-overshoot at most (standard rule 5), so the
 * default s=1.0 overshoots by about 4% (the classic 1.70158 overshoots by 10%).
 */
export function easeOutBack(t,s=1){t=clamp01(t);const u=t-1;return 1+u*u*((s+1)*u+s);}

/**
 * Volume-preserving squash and stretch (squash-stretch-mastery: "When an object squashes, it must
 * widen"). `amount` > 0 stretches along y, < 0 squashes. In 3D the two other axes take 1/sqrt(1+amount)
 * so x*y*z = 1; in 2D (a sprite) the other axis takes 1/(1+amount) so x*y = 1.
 * Pass `out` to avoid an allocation in a frame loop.
 */
export function squashStretch(amount,dims=3,out={x:1,y:1,z:1}){
 const y=1+Math.max(-.9,amount);
 const side=dims===2?1/y:1/Math.sqrt(y);
 out.x=side;out.y=y;out.z=dims===2?1:side;return out;
}

/**
 * The shape of an arrival's squash over its own time t in 0..1: a stretch as it moves, then a small
 * squash past rest as it lands, easing to exactly 0 ("A settle eases out past rest and back, with a
 * micro-overshoot at most, and never snaps", standard rule 5; follow-through-overlapping "The Settling
 * Curve"). Peak is +1; the squash past rest is about a quarter of it; flat at both ends.
 */
const SETTLE_NORM=(()=>{let m=0;for(let i=0;i<=400;i++){const t=i/400;m=Math.max(m,Math.sin(1.5*Math.PI*t)*(1-t)*(1-t)*t);}return m;})();
export function settlePulse(t){t=clamp01(t);return Math.sin(1.5*Math.PI*t)*(1-t)*(1-t)*t/SETTLE_NORM;}

/**
 * A fade over a life in 0..1: in over `fadeIn` with ease-out, held, out over the last `fadeOut` with
 * ease-in ("ease out for what arrives, ease in for what leaves", standard section 3, the game's screens).
 * Never rises again after its peak.
 */
export function lifeAlpha(u,fadeIn=.08,fadeOut=.4){
 if(u<=0||u>=1)return 0;
 if(u<fadeIn)return easeOutCubic(u/fadeIn);
 const start=1-fadeOut;
 return u<=start?1:1-easeInCubic((u-start)/fadeOut);
}

/**
 * A tiny tween scheduler with a fixed pool: add() returns an id (or -1 when full), update(dt) advances
 * every tween, gives onUpdate its eased value, and at the end gives it the exact `to` value (a tween
 * always ends at rest) before onDone. update() allocates nothing.
 */
export function createTweenScheduler(capacity=32){
 const slots=Array.from({length:capacity},()=>({active:false,gen:0,t:0,delay:0,duration:1,from:0,to:1,ease:easeOutCubic,onUpdate:null,onDone:null}));
 let active=0;
 return {
  get active(){return active;},
  capacity,
  add({duration=.25,delay=0,from=0,to=1,ease=easeOutCubic,onUpdate=null,onDone=null}={}){
   for(let i=0;i<capacity;i++){const s=slots[i];if(s.active)continue;
    s.active=true;s.gen++;s.t=0;s.delay=Math.max(0,delay);s.duration=Math.max(1e-4,duration);s.from=from;s.to=to;s.ease=ease;s.onUpdate=onUpdate;s.onDone=onDone;active++;
    return i+s.gen*capacity;}
   return -1;
  },
  cancel(id){if(!(id>=0))return false;const i=id%capacity,s=slots[i];if(!s.active||Math.floor(id/capacity)!==s.gen)return false;s.active=false;s.onUpdate=s.onDone=null;active--;return true;},
  update(dt){
   if(!active)return;
   for(let i=0;i<capacity;i++){const s=slots[i];if(!s.active)continue;
    s.t+=dt;const local=s.t-s.delay;if(local<0)continue;
    const done=local>=s.duration;const v=done?s.to:s.from+(s.to-s.from)*s.ease(local/s.duration);
    s.onUpdate?.(v,done?1:local/s.duration);
    if(done){const cb=s.onDone;s.active=false;s.onUpdate=s.onDone=null;active--;cb?.();}}
  },
  clear(){for(const s of slots){s.active=false;s.onUpdate=s.onDone=null;}active=0;}
 };
}

/** A small seeded random (mulberry32), so tests and the sheets can repeat a burst exactly. */
export function seededRandom(seed=1){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}

/**
 * How each burst's pieces weigh and fly (physics-intuition: "What does this weigh?"). Paper and
 * petals are light and catch the air, so their drag is high and their gravity is a gentle 3-5 m/s²
 * ("Push physics past reality to feel more real"; a 9.8 m/s² fall reads as hail at this size).
 * Gravity gives each piece a parabola (arc-mastery: "Projectiles arc naturally"); the sideways
 * flutter is the secondary action, a third of the launch speed at most (secondary-action-mastery,
 * moderate 30-40%). Lives of 1.2-2.0 s: calm-relaxation's 400-800 ms+ "slow and deliberate", and
 * gaming-entertainment's 1000-2000 ms for a victory beat.
 */
export const BURSTS=Object.freeze({
 stamp:Object.freeze({count:16,up:[2.6,3.6],out:[.8,1.5],gravity:5,drag:2.4,life:[1.2,1.6],size:[.07,.1],aspect:.7,spin:[6,11],flutter:1.1,palette:[0xf6e7c8,0xe9b8a6,0x9fc7c0,0xf3d27a]}),
 deliver:Object.freeze({count:20,up:[2.4,3.2],out:[.7,1.3],gravity:3.2,drag:2.8,life:[1.5,2],size:[.08,.11],aspect:.62,spin:[3,6],flutter:1.5,palette:[0xef7f8f,0xf7c3c9,0xffd66b,0xfff3e0]}),
 levelup:Object.freeze({count:28,up:[3,4],out:[1,1.7],gravity:1.8,drag:1.8,life:[1.3,1.8],size:[.045,.07],aspect:1,spin:[1,2.5],flutter:.4,palette:[0xfff2b3,0xffd27a,0xbfe6ff,0xffffff]})
});
/** At most this many pieces exist at once; a new burst takes the oldest pieces when full. */
export const PARTICLE_CAP=40;
/** Pieces leave over 0-0.1 s (0-6 game frames; follow-through-overlapping's 2-4 frames at 24 fps per level, x2.5). */
export const SPAWN_STAGGER=.1;
/** The pop as a piece appears: 12% of its life, ~150-190 ms (playfulness-fun "Pop 150-250ms ease-out-back"). */
const POP=.12;

/**
 * The particles' state in flat typed arrays (no objects per piece), stepped with gravity and
 * frame-rate independent drag. Pure: the 3D layer only reads it.
 */
export function createParticleField(capacity=PARTICLE_CAP){
 const F=()=>new Float32Array(capacity);
 const f={capacity,alive:0,
  px:F(),py:F(),pz:F(),vx:F(),vy:F(),vz:F(),age:F(),life:F(),
  gravity:F(),drag:F(),flutter:F(),phase:F(),sx:F(),sy:F(),
  ax:F(),ay:F(),az:F(),spin:F(),r:F(),g:F(),b:F(),live:new Uint8Array(capacity)};
 /** The slot to use: a free one, or else the piece furthest through its life. */
 function slot(){let best=-1,bestU=-1;for(let i=0;i<capacity;i++){if(!f.live[i])return i;const u=f.age[i]/f.life[i];if(u>bestU){bestU=u;best=i;}}return best;}
 f.spawn=function(kind,x,y,z,rng=Math.random,tint=null){
  const k=BURSTS[kind]||BURSTS.stamp,n=Math.min(k.count,capacity);
  const range=(a)=>a[0]+(a[1]-a[0])*rng();
  for(let j=0;j<n;j++){
   const i=slot();if(!f.live[i])f.alive++;f.live[i]=1;
   const ang=rng()*Math.PI*2,out=range(k.out);
   f.px[i]=x+Math.cos(ang)*.08;f.py[i]=y;f.pz[i]=z+Math.sin(ang)*.08;
   f.vx[i]=Math.cos(ang)*out;f.vz[i]=Math.sin(ang)*out;f.vy[i]=range(k.up);
   f.age[i]=-rng()*SPAWN_STAGGER;f.life[i]=range(k.life);
   f.gravity[i]=k.gravity;f.drag[i]=k.drag;f.flutter[i]=k.flutter;f.phase[i]=rng()*Math.PI*2;
   const s=range(k.size);f.sx[i]=s;f.sy[i]=s*k.aspect;
   let ax=rng()-.5,ay=rng()-.5,az=rng()-.5;const l=Math.hypot(ax,ay,az)||1;f.ax[i]=ax/l;f.ay[i]=ay/l;f.az[i]=az/l;
   f.spin[i]=range(k.spin)*(rng()<.5?-1:1);
   const c=tint!==null&&j%2===0?tint:k.palette[Math.floor(rng()*k.palette.length)%k.palette.length];
   f.r[i]=((c>>16)&255)/255;f.g[i]=((c>>8)&255)/255;f.b[i]=(c&255)/255;
  }
  return n;
 };
 f.step=function(dt){
  if(!f.alive)return;
  for(let i=0;i<capacity;i++){if(!f.live[i])continue;
   const before=f.age[i];f.age[i]+=dt;if(f.age[i]>=f.life[i]){f.live[i]=0;f.alive--;continue;}
   if(f.age[i]<=0)continue;
   const h=before<0?f.age[i]:dt;
   const keep=Math.exp(-f.drag[i]*h);
   // The flutter: a sideways sway, as paper and petals rock on the air (secondary action, straight ahead).
   const sway=Math.sin(f.phase[i]+f.age[i]*7)*f.flutter[i]*h;
   f.vx[i]=f.vx[i]*keep+sway*f.az[i];f.vz[i]=f.vz[i]*keep-sway*f.ax[i];
   f.vy[i]=f.vy[i]*keep-f.gravity[i]*h;
   f.px[i]+=f.vx[i]*h;f.py[i]+=f.vy[i]*h;f.pz[i]+=f.vz[i]*h;
  }
 };
 f.clear=function(){f.live.fill(0);f.alive=0;};
 /** The piece's opacity (0 before it leaves and after it dies). */
 f.alpha=i=>f.live[i]&&f.age[i]>0?lifeAlpha(f.age[i]/f.life[i],.08,.4):0;
 /** The piece's size factor: pops in with a micro-overshoot, eases a little smaller as it fades. */
 f.scale=i=>{if(!f.live[i]||f.age[i]<=0)return 0;const u=f.age[i]/f.life[i];return u<POP?easeOutBack(u/POP):1-.35*easeInQuad((u-.6)/.4);};
 return f;
}

// ---------------------------------------------------------------------------------------------
// Sound: synthesised, soft, warm (no files, no samples).
// ---------------------------------------------------------------------------------------------

/**
 * The notes come from the Ryukyu scale (C E F G B), the sanshin's island mode, so every phrase
 * resolves the way the island's songs do.
 */
const N={C4:261.63,E4:329.63,G4:392,C5:523.25,E5:659.25,F5:698.46,G5:783.99,B5:987.77,C6:1046.5,E6:1318.51,G6:1567.98};
/** The bus level, before `volume`. The town's master is 0.38 and its bells 0.12-0.32 of that; these sit under them. */
export const SFX_LEVEL=.3;
/** Minimum seconds between two of the same sound (throttle). */
export const SFX_GAP=Object.freeze({tick:.045,pickup:.12,stamp:.25,deliver:.3,bell:.35,achievement:.6,levelup:1});
export const SFX_NAMES=Object.freeze(Object.keys(SFX_GAP));
/** Plucks sounding at once, at most (the rest are dropped, never queued). */
export const MAX_VOICES=24;

/**
 * The sound designs, as data: [kind, start s, frequency Hz, level, decay s].
 * kind: 'wood' a marimba bar (fundamental + its tuned 4th partial + a mallet knock), 'tine' a kalimba
 * (fundamental + a quiet inharmonic 5.9x shimmer), 'bell' a small bicycle bell (two detuned partials
 * beating at 6 Hz, plus 2.4x and 3.9x), 'thunk' a paper-on-wood stamp (low-passed noise and a falling
 * 140 to 90 Hz body).
 */
export const SFX_DESIGNS=Object.freeze({
 stamp:[['thunk',0,140,.9,.14],['tine',.07,N.G5,.42,.9],['tine',.19,N.C6,.38,1.1]],
 pickup:[['wood',0,N.C5,.45,.45],['wood',.09,N.G5,.42,.6]],
 deliver:[['wood',0,N.G5,.4,.5],['wood',.12,N.B5,.38,.5],['wood',.24,N.C6,.44,1.3],['wood',.24,N.C5,.16,1.1]],
 levelup:[['wood',0,N.C4,.22,1.1],['tine',0,N.C5,.34,.6],['tine',.1,N.E5,.34,.6],['tine',.2,N.F5,.34,.6],['tine',.3,N.G5,.36,.65],['tine',.42,N.B5,.36,.7],['tine',.56,N.C6,.42,.75]],
 achievement:[['wood',0,N.C5,.3,.9],['wood',.03,N.E5,.28,.9],['wood',.06,N.G5,.28,.9],['tine',.32,N.C6,.36,.9],['tine',.32,N.E6,.12,.7]],
 tick:[['tine',0,N.E6,.14,.06]],
 bell:[['bell',0,N.G6,.22,1.2],['bell',.17,N.G6,.15,1.1]]
});

const audioState=new WeakMap();
function stateFor(ctx){
 let s=audioState.get(ctx);if(s)return s;
 const master=ctx.createGain();master.gain.value=SFX_LEVEL;
 // Warm: nothing above ~3.4 kHz comes through strongly (no harsh top).
 const warm=ctx.createBiquadFilter();warm.type='lowpass';warm.frequency.value=3400;warm.Q.value=.4;
 master.connect(warm);warm.connect(ctx.destination);
 const len=Math.max(1,Math.floor((ctx.sampleRate||44100)*.25)),noise=ctx.createBuffer(1,len,ctx.sampleRate||44100),d=noise.getChannelData(0);
 const rnd=seededRandom(7);for(let i=0;i<len;i++)d[i]=rnd()*2-1;
 s={master,warm,noise,ends:new Float64Array(MAX_VOICES)};audioState.set(ctx,s);return s;
}
function freeVoice(s,now,until){for(let i=0;i<MAX_VOICES;i++)if(s.ends[i]<=now){s.ends[i]=until;return true;}return false;}
function partial(ctx,out,type,f,t,level,decay,attack=.004){
 const o=ctx.createOscillator(),e=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
 e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(Math.max(.0002,level),t+attack);e.gain.exponentialRampToValueAtTime(.0001,t+attack+decay);
 o.connect(e);e.connect(out);o.start(t);o.stop(t+attack+decay+.05);
 o.onended=()=>{try{o.disconnect();e.disconnect();}catch{}};
 return o;
}
function knock(ctx,s,out,t,centre,level,decay,q=1.2){
 const src=ctx.createBufferSource(),band=ctx.createBiquadFilter(),e=ctx.createGain();src.buffer=s.noise;
 band.type='bandpass';band.frequency.value=Math.min(3000,centre);band.Q.value=q;
 e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(Math.max(.0002,level),t+.002);e.gain.exponentialRampToValueAtTime(.0001,t+.002+decay);
 src.connect(band);band.connect(e);e.connect(out);src.start(t);src.stop(t+decay+.05);
 src.onended=()=>{try{src.disconnect();band.disconnect();e.disconnect();}catch{}};
}
function voiceNote(ctx,s,out,[kind,at,f,level,decay],t0){
 const t=t0+at;
 if(!freeVoice(s,ctx.currentTime,t+decay+.06))return false;
 if(kind==='wood'){ // marimba: 1 and the bar's tuned 4th partial, short; a soft mallet
  partial(ctx,out,'sine',f,t,level,decay);
  partial(ctx,out,'sine',f*4,t,level*.12,decay*.22);
  knock(ctx,s,out,t,f*2,level*.18,.025);
 }else if(kind==='tine'){ // kalimba: a round fundamental and a faint high shimmer
  partial(ctx,out,'sine',f,t,level,decay,.003);
  partial(ctx,out,'sine',f*5.9,t,level*.07,decay*.18,.003);
  knock(ctx,s,out,t,f*3,level*.08,.012,2);
 }else if(kind==='bell'){ // a small bicycle bell, softened: beating partials give its ring
  partial(ctx,out,'sine',f,t,level,decay,.002);
  partial(ctx,out,'sine',f*1.004,t,level*.6,decay*.9,.002);
  partial(ctx,out,'sine',f*2.4,t,level*.16,decay*.4,.002);
  partial(ctx,out,'sine',f*3.9,t,level*.06,decay*.25,.002);
 }else if(kind==='thunk'){ // paper pressed on wood: a dull knock with a falling body
  const o=ctx.createOscillator(),e=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.64,t+.08);
  e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(level*.7,t+.004);e.gain.exponentialRampToValueAtTime(.0001,t+decay);
  o.connect(e);e.connect(out);o.start(t);o.stop(t+decay+.05);o.onended=()=>{try{o.disconnect();e.disconnect();}catch{}};
  knock(ctx,s,out,t,700,level*.5,.05,.7);
 }
 return true;
}

/**
 * Play one of SFX_NAMES on `ctx`. Returns true when something was scheduled. Never throws; does
 * nothing without a context or while it is suspended (it asks it to resume, for next time).
 */
export function playSfx(ctx,name,volume=1){
 try{
  const design=SFX_DESIGNS[name];
  if(!design||!ctx||typeof ctx.createOscillator!=='function')return false;
  if(ctx.state!=='running'){try{ctx.resume?.()?.catch?.(()=>{});}catch{}return false;}
  const v=Math.max(0,Math.min(1.5,Number(volume)));if(!(v>0))return false;
  const s=stateFor(ctx);
  const out=ctx.createGain();out.gain.value=v;out.connect(s.master);
  const t0=ctx.currentTime+.01;let any=false;
  for(const note of design)any=voiceNote(ctx,s,out,note,t0)||any;
  return any;
 }catch{return false;}
}

// ---------------------------------------------------------------------------------------------
// Textures made in code (no images), shared.
// ---------------------------------------------------------------------------------------------

/** RGBA bytes of a soft radial shape: alpha(r) for r in 0..1 from the centre. White. */
export function radialTextureData(size,alphaAt){
 const data=new Uint8Array(size*size*4),h=(size-1)/2;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const r=Math.hypot(x-h,y-h)/h,i=(y*size+x)*4;
  data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(255*clamp01(alphaAt(r)));
 }
 return data;
}
const smooth=(a,b,x)=>{const t=clamp01((x-a)/(b-a));return t*t*(3-2*t);};
/** The glow: a soft disc, no hard edge ("No jagged edges"). */
export const glowAlpha=r=>1-smooth(0,1,r);
/** The ring: a soft band at 70-88% of the radius and a faint fill inside it. */
export const ringAlpha=r=>Math.max(smooth(.6,.74,r)*(1-smooth(.84,.97,r)),.12*(1-smooth(.5,.72,r)));

// ---------------------------------------------------------------------------------------------
// Timings (seconds), each from the guideline.
// ---------------------------------------------------------------------------------------------

export const TIMING=Object.freeze({
 /** floatText's whole life. Rise and hold long enough to read (timing-principle-mastery, "The Hold"). */
 textLife:1.3,
 /** Its pop: 250 ms (timing-calibration "Normal 200-300ms"; friendliness "Welcome fade 250-350ms"). */
 textPop:.25,
 /** Its rise, 0.9 m with ease-out over the whole life (slow-in-out-mastery: ease out for arrivals). */
 textRise:.9,
 /** Its sideways arc: 12% of the rise (arc-mastery, "10-20% of travel distance for subtle organic feel"). */
 textArc:.12,
 /** Its exit: the last 0.45 s, ease-in (notifications-toasts "Toast exit: 150-250ms" for the move; the fade is
  * stretched to 450 ms for the calm register, calm-relaxation "Fade transitions 400-600ms"). */
 textFade:.45,
 /** The contraction before it leaves: 4% over 100 ms (notifications-toasts: "contract slightly (95% scale) for 100ms"). */
 textExitDip:.04,textExitDipTime:.1,
 /** The stretch as it arrives: 4% (standard section 2, everyday squash 2-5%). */
 textStretch:.04,
 /** Reduced motion: a fade with no travel, 500 ms in and 700 ms out (accessible-motion: "extended duration (500ms+)",
  * "Avoid 150-400ms range"). */
 calmIn:.5,calmHold:.3,calmOut:.7,
 /** The ring's breath: 5 s (calm-relaxation "Breathing rhythm: 4-6 seconds per cycle"), 3% in scale
  * (calm-relaxation squash 2-5%; accessible-motion "Small scale changes (<5%)"). */
 ringBreath:5,ringBreathScale:.03,
 /** The beacon follows the ring 0.15 s later, 9 game frames (standard rule 5: 5-10 game frames a level). */
 ringLag:.15,
 /** The ring arrives over 400 ms with a micro-overshoot (friendliness "Slide in 300-400ms ease-out"; rule 5) and
  * leaves over 250 ms with ease-in (timing-calibration "Normal 200-300ms"). */
 ringIn:.4,ringOut:.25
});

// ---------------------------------------------------------------------------------------------
// createJuice
// ---------------------------------------------------------------------------------------------

const TEXT_POOL=6,GLOW_POOL=4;

/**
 * @param {object} o
 * @param {typeof import('three')} o.THREE
 * @param {import('three').Object3D} [o.scene]
 * @param {import('three').Camera} [o.camera]
 * @param {AudioContext|(()=>AudioContext|null)|null} [o.audio] the game's context, or a getter (looked up at each sfx)
 * @param {boolean|(()=>boolean)} [o.reducedMotion]
 * @param {()=>boolean} [o.enabled] the game's Sound setting (e.g. () => townAudio.enabled)
 * @param {number} [o.volume] 0..1.5, default 1
 * @param {()=>number} [o.now] seconds, for the throttle (default performance.now()/1000)
 * @param {()=>number} [o.random] for the bursts (default Math.random)
 * @param {()=>HTMLCanvasElement|OffscreenCanvas|null} [o.createCanvas] for floatText (default a DOM canvas)
 */
export function createJuice({THREE=null,scene=null,camera=null,audio=null,reducedMotion=false,enabled=null,volume=1,now=null,random=Math.random,createCanvas=null}={}){
 const clock=now||(()=>(globalThis.performance?.now?.()??Date.now())/1000);
 const reduced=()=>typeof reducedMotion==='function'?!!reducedMotion():!!reducedMotion;
 const lastPlayed=new Map();
 let level=volume,disposed=false;

 function context(){try{const c=typeof audio==='function'?audio():audio;return c&&typeof c.createOscillator==='function'?c:null;}catch{return null;}}

 function sfx(name,vol=1){
  try{
   if(disposed||!SFX_DESIGNS[name])return false;
   if(enabled&&!enabled())return false;
   const ctx=context();if(!ctx)return false;
   const t=clock(),gap=SFX_GAP[name]??.1,last=lastPlayed.get(name);
   if(last!==undefined&&t-last<gap)return false;
   const v=(typeof vol==='object'&&vol?vol.volume??1:vol)*level;
   const ok=playSfx(ctx,name,v);if(ok)lastPlayed.set(name,t);return ok;
  }catch{return false;}
 }

 // ---- 3D, built on first use -----------------------------------------------------------------
 const field=createParticleField(PARTICLE_CAP);
 const tweens=createTweenScheduler(16);
 let gfx=null;
 const visual=()=>!!(THREE&&scene&&!disposed);
 function build(){
  if(gfx||!visual())return gfx;
  const T=THREE;
  const geo=new T.CircleGeometry(.5,10);
  const fade=new T.InstancedBufferAttribute(new Float32Array(PARTICLE_CAP),1);fade.setUsage?.(T.DynamicDrawUsage);
  geo.setAttribute('aFade',fade);
  const mat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,side:T.DoubleSide});
  mat.userData.noInk=true;
  mat.onBeforeCompile=sh=>{
   sh.vertexShader='attribute float aFade;\nvarying float vFade;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n\tvFade = aFade;');
   sh.fragmentShader='varying float vFade;\n'+sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( diffuse, opacity * vFade );');
  };
  mat.customProgramCacheKey=()=>'johansson-juice-fade';
  const mesh=new T.InstancedMesh(geo,mat,PARTICLE_CAP);
  mesh.name='juice-particles';mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=8;mesh.userData.noInk=true;
  mesh.instanceMatrix.setUsage?.(T.DynamicDrawUsage);
  const white=new T.Color(1,1,1),zero=new T.Matrix4().makeScale(0,0,0);
  for(let i=0;i<PARTICLE_CAP;i++){mesh.setColorAt(i,white);mesh.setMatrixAt(i,zero);}
  scene.add(mesh);

  const glowTex=new T.DataTexture(radialTextureData(64,glowAlpha),64,64,T.RGBAFormat);
  glowTex.colorSpace=T.SRGBColorSpace;glowTex.magFilter=T.LinearFilter;glowTex.minFilter=T.LinearMipmapLinearFilter;glowTex.generateMipmaps=true;glowTex.needsUpdate=true;
  const glows=Array.from({length:GLOW_POOL},()=>{
   const m=new T.SpriteMaterial({map:glowTex,color:0xffe7b0,transparent:true,depthWrite:false,opacity:0});m.userData.noInk=true;
   const s=new T.Sprite(m);s.visible=false;s.renderOrder=8;s.userData.noInk=true;s.name='juice-glow';scene.add(s);
   return {sprite:s,age:0,busy:false};
  });

  gfx={mesh,geo,mat,fade,glowTex,glows,texts:[],ringGeo:null,ringTex:null,beaconGeo:null,beaconTex:null,rings:new Set(),
   _m:new T.Matrix4(),_p:new T.Vector3(),_q:new T.Quaternion(),_s:new T.Vector3(),_axis:new T.Vector3(),_c:new T.Color(),_v:new T.Vector3(),_ss:{x:1,y:1,z:1}};
  return gfx;
 }

 function glowAt(position,colour){
  const g=build();if(!g)return null;
  let pick=g.glows[0];for(const x of g.glows){if(!x.busy){pick=x;break;}if(x.age>pick.age)pick=x;}
  pick.busy=true;pick.age=0;pick.sprite.position.copy(position);pick.sprite.scale.setScalar(1.3);
  pick.sprite.material.color.set(colour??0xffe7b0);pick.sprite.material.opacity=0;pick.sprite.visible=true;
  return pick.sprite;
 }

 function burst(position,{kind='stamp',colour=null}={}){
  try{
   if(!visual()||!position)return 0;
   const g=build();
   if(reduced()){glowAt(position,colour??(kind==='deliver'?0xffc9d0:kind==='levelup'?0xfff0b8:0xffe7b0));return 0;}
   let tint=null;if(colour!==null&&colour!==undefined){g._c.set(colour);tint=g._c.getHex();}
   const n=field.spawn(BURSTS[kind]?kind:'stamp',position.x,position.y,position.z,random,tint);
   for(let i=0;i<PARTICLE_CAP;i++)if(field.live[i]&&field.age[i]<=0){g._c.setRGB(field.r[i],field.g[i],field.b[i]);g.mesh.setColorAt(i,g._c);}
   if(g.mesh.instanceColor)g.mesh.instanceColor.needsUpdate=true;
   g.mesh.visible=true;
   return n;
  }catch{return 0;}
 }

 // ---- floatText --------------------------------------------------------------------------------
 function makeCanvas(){
  if(createCanvas)return createCanvas();
  if(typeof document!=='undefined'&&document.createElement){const c=document.createElement('canvas');return c;}
  if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(256,96);
  return null;
 }
 function textSlot(){
  const g=build();if(!g)return null;
  for(const t of g.texts)if(!t.busy)return t;
  if(g.texts.length<TEXT_POOL){
   const canvas=makeCanvas();if(!canvas)return null;canvas.width=256;canvas.height=96;
   const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
   const m=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,depthTest:false,opacity:0});m.userData.noInk=true;
   const s=new THREE.Sprite(m);s.center.set(.5,0);s.visible=false;s.renderOrder=12;s.userData.noInk=true;s.name='juice-text';scene.add(s);
   const t={sprite:s,canvas,tex,busy:false,age:0,x:0,y:0,z:0,side:1,aspect:256/96};g.texts.push(t);return t;
  }
  let oldest=g.texts[0];for(const t of g.texts)if(t.age>oldest.age)oldest=t;return oldest;
 }
 function drawText(t,text){
  const c=t.canvas.getContext?.('2d');if(!c)return false;
  const w=t.canvas.width,h=t.canvas.height;
  c.clearRect(0,0,w,h);
  c.font='800 64px "Hiragino Maru Gothic ProN","M PLUS Rounded 1c","Nunito","Avenir Next","Arial Rounded MT Bold",system-ui,sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.lineWidth=10;c.strokeStyle='rgba(74,48,26,.85)';c.strokeText(text,w/2,h/2+2);
  c.fillStyle='#fff8e6';c.fillText(text,w/2,h/2+2);
  t.tex.needsUpdate=true;return true;
 }
 function floatText(position,text,{colour=null}={}){
  try{
   if(!visual()||!position)return null;
   const t=textSlot();if(!t)return null;
   if(!drawText(t,String(text??'').slice(0,12)))return null;
   t.busy=true;t.age=0;t.x=position.x;t.y=position.y;t.z=position.z;t.side=random()<.5?-1:1;
   t.sprite.material.color.set(colour??0xffffff);t.sprite.material.opacity=0;t.sprite.visible=true;
   t.sprite.position.set(t.x,t.y,t.z);t.sprite.scale.set(0,0,1);
   return t.sprite;
  }catch{return null;}
 }

 // ---- ring -------------------------------------------------------------------------------------
 function ring(position,{colour=0xffd27a,radius=1.2}={}){
  const g=build();
  const noop={setPosition(){},setVisible(){},dispose(){},get visible(){return false;}};
  if(!g)return noop;
  const T=THREE;
  if(!g.ringGeo){
   g.ringGeo=new T.PlaneGeometry(2,2);g.ringGeo.rotateX(-Math.PI/2);
   g.ringTex=new T.DataTexture(radialTextureData(128,ringAlpha),128,128,T.RGBAFormat);
   g.ringTex.colorSpace=T.SRGBColorSpace;g.ringTex.minFilter=T.LinearMipmapLinearFilter;g.ringTex.magFilter=T.LinearFilter;g.ringTex.generateMipmaps=true;g.ringTex.needsUpdate=true;
   // The beacon: an open column whose light fades upward, so the place reads from down the street.
   g.beaconGeo=new T.CylinderGeometry(.5,.5,1,20,1,true);g.beaconGeo.translate(0,.5,0);
   const col=new Uint8Array(4*64);for(let i=0;i<64;i++){const u=i/63;col[i*4]=col[i*4+1]=col[i*4+2]=255;col[i*4+3]=Math.round(255*(1-smooth(0,1,u))*smooth(0,.06,u));}
   g.beaconTex=new T.DataTexture(col,1,64,T.RGBAFormat);g.beaconTex.magFilter=T.LinearFilter;g.beaconTex.needsUpdate=true;
  }
  const group=new T.Group();group.name='juice-ring';group.userData.noInk=true;
  const ringMat=new T.MeshBasicMaterial({map:g.ringTex,color:colour,transparent:true,depthWrite:false,opacity:0,
   // Lifted and offset so it never fights the ground (JSY-STD-403, no z-fighting).
   polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});ringMat.userData.noInk=true;
  const disc=new T.Mesh(g.ringGeo,ringMat);disc.position.y=.04;disc.renderOrder=6;disc.userData.noInk=true;
  const beaconMat=new T.MeshBasicMaterial({map:g.beaconTex,color:colour,transparent:true,depthWrite:false,opacity:0,side:T.DoubleSide});beaconMat.userData.noInk=true;
  const beacon=new T.Mesh(g.beaconGeo,beaconMat);beacon.scale.set(radius*.7,5,radius*.7);beacon.renderOrder=6;beacon.userData.noInk=true;
  group.add(disc,beacon);if(position)group.position.copy(position);scene.add(group);
  const r={group,disc,beacon,ringMat,beaconMat,radius,phase:random()*TIMING.ringBreath,shown:0,target:1,age:0,alive:true};
  disc.scale.setScalar(radius);
  g.rings.add(r);
  const handle={
   setPosition(p){if(r.alive&&p)group.position.copy(p);},
   setVisible(v){if(!r.alive)return;const t=v?1:0;if(t===r.target)return;r.target=t;if(v){group.visible=true;}},
   dispose(){if(!r.alive)return;r.alive=false;g.rings.delete(r);scene.remove(group);ringMat.dispose();beaconMat.dispose();},
   get visible(){return r.alive&&r.target===1;}
  };
  return handle;
 }

 // ---- update -----------------------------------------------------------------------------------
 function update(dt){
  if(disposed)return;
  dt=Math.min(.1,Math.max(0,Number(dt)||0));
  tweens.update(dt);
  const g=gfx;if(!g)return;
  // Particles.
  if(field.alive){
   field.step(dt);
   const {_m,_p,_q,_s,_axis,fade}=g;const arr=fade.array;
   for(let i=0;i<PARTICLE_CAP;i++){
    const a=field.alpha(i),k=field.scale(i);arr[i]=a;
    if(!field.live[i]||k<=0){_m.makeScale(0,0,0);g.mesh.setMatrixAt(i,_m);continue;}
    _p.set(field.px[i],field.py[i],field.pz[i]);
    _axis.set(field.ax[i],field.ay[i],field.az[i]);_q.setFromAxisAngle(_axis,field.spin[i]*field.age[i]);
    _s.set(field.sx[i]*k,field.sy[i]*k,1);
    _m.compose(_p,_q,_s);g.mesh.setMatrixAt(i,_m);
   }
   g.mesh.instanceMatrix.needsUpdate=true;fade.needsUpdate=true;
   if(!field.alive)g.mesh.visible=false;
  }
  // Glows (reduced motion): opacity only, no travel.
  for(const x of g.glows){if(!x.busy)continue;x.age+=dt;const {calmIn,calmHold,calmOut}=TIMING,a=x.age;
   const o=a<calmIn?easeInOutSine(a/calmIn):a<calmIn+calmHold?1:1-easeInOutSine((a-calmIn-calmHold)/calmOut);
   x.sprite.material.opacity=.7*o;
   if(a>=calmIn+calmHold+calmOut){x.busy=false;x.sprite.visible=false;x.sprite.material.opacity=0;}}
  // Floating text.
  const calm=reduced();
  for(const t of g.texts){if(!t.busy)continue;t.age+=dt;const T=TIMING,life=calm?T.calmIn+T.calmHold+T.calmOut:T.textLife;
   if(t.age>=life){t.busy=false;t.sprite.visible=false;t.sprite.material.opacity=0;continue;}
   const H=.34,W=H*t.aspect;
   if(calm){ // accessible-motion: no rise, no pop, an extended fade
    const a=t.age,o=a<T.calmIn?easeInOutSine(a/T.calmIn):a<T.calmIn+T.calmHold?1:1-easeInOutSine((a-T.calmIn-T.calmHold)/T.calmOut);
    t.sprite.material.opacity=o;t.sprite.position.set(t.x,t.y+.35,t.z);t.sprite.scale.set(W,H,1);continue;}
   const u=t.age/life;
   const rise=easeOutCubic(u);
   // The arc: off the straight line by textArc of the rise at its widest, a half sine (arc-mastery).
   const off=Math.sin(Math.PI*rise)*T.textArc*T.textRise*.5*t.side;
   g._v.set(off,0,0);if(camera)g._v.applyQuaternion(camera.quaternion);
   t.sprite.position.set(t.x+g._v.x,t.y+rise*T.textRise,t.z+g._v.z);
   const pop=easeOutBack(t.age/T.textPop);
   const exitStart=life-T.textFade,dip=t.age>exitStart?1-T.textExitDip*easeInOutSine((t.age-exitStart)/T.textExitDipTime):1;
   squashStretch(T.textStretch*settlePulse(t.age/(T.textPop*2)),2,g._ss);
   t.sprite.scale.set(W*pop*dip*g._ss.x,H*pop*dip*g._ss.y,1);
   t.sprite.material.opacity=t.age<T.textPop?easeOutCubic(t.age/T.textPop):t.age<exitStart?1:1-easeInCubic((t.age-exitStart)/T.textFade);
  }
  // Rings.
  for(const r of g.rings){
   r.age+=dt;
   const goal=r.target,speed=goal>r.shown?1/TIMING.ringIn:1/TIMING.ringOut;
   r.shown=goal>r.shown?Math.min(goal,r.shown+dt*speed):Math.max(goal,r.shown-dt*speed);
   if(r.shown<=0&&goal===0){r.group.visible=false;continue;}
   const appear=goal===1?easeOutBack(r.shown,1):easeInCubic(r.shown); // in: ease-out with a micro-overshoot; out: ease-in
   const opacity=goal===1?easeOutCubic(r.shown):easeInCubic(r.shown);
   const b=calm?0:breath(r.age+r.phase);
   const bl=calm?0:breath(r.age+r.phase-TIMING.ringLag);
   // Stays readable from far off: never smaller on screen than at 40 m.
   let far=1;if(camera){const d=camera.position.distanceTo(r.group.position);far=Math.max(1,d/40);}
   const s=r.radius*far*(calm?1:.85+.15*appear)*(1+TIMING.ringBreathScale*b);
   r.disc.scale.set(s,1,s);
   r.ringMat.opacity=opacity*(.62+.22*b);
   r.beacon.scale.set(r.radius*.7*far,5*Math.min(far,2),r.radius*.7*far);
   r.beaconMat.opacity=opacity*(.16+.08*bl);
  }
 }
 /** 0..1..0 over TIMING.ringBreath, eased at both ends (calm-relaxation's breathe). */
 function breath(t){const c=TIMING.ringBreath,u=((t%c)+c)%c/c*2;return easeInOutSine(u>1?2-u:u);}

 function dispose(){
  if(disposed)return;disposed=true;tweens.clear();field.clear();
  const g=gfx;gfx=null;if(!g)return;
  scene.remove(g.mesh);g.geo.dispose();g.mat.dispose();g.mesh.dispose?.();
  for(const x of g.glows){scene.remove(x.sprite);x.sprite.material.dispose();}g.glowTex.dispose();
  for(const t of g.texts){scene.remove(t.sprite);t.sprite.material.dispose();t.tex.dispose();}
  for(const r of [...g.rings]){scene.remove(r.group);r.ringMat.dispose();r.beaconMat.dispose();}g.rings.clear();
  g.ringGeo?.dispose();g.ringTex?.dispose();g.beaconGeo?.dispose();g.beaconTex?.dispose();
 }

 return {
  sfx,burst,floatText,ring,update,dispose,
  setVolume(v){level=Math.max(0,Math.min(1.5,Number(v)||0));},
  get volume(){return level;},
  /** For tests and the sheets: the particle state, the live pieces and the pools. */
  get stats(){return {particles:field.alive,cap:PARTICLE_CAP,texts:gfx?gfx.texts.filter(t=>t.busy).length:0,glows:gfx?gfx.glows.filter(x=>x.busy).length:0,rings:gfx?gfx.rings.size:0};},
  field,tweens
 };
}
