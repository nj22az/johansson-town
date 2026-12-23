/** Remember only interrupted launches, never a save or the player's location.
 * A killed browser process cannot deliver pagehide; ordinary exits/reloads can. One interrupted launch is
 * often a moment (an evicted background tab, a dropped connection), so reduced graphics waits for a second
 * interruption in a row, and the game says so and offers the full look back (`recovering`). */
const KEY='johansson-startup-attempt-v1',SAFE='johansson-safe-graphics-v1',STRIKES=1;
export function createStartupRecovery({storage,now=()=>Date.now(),search='',events, schedule=setTimeout,cancel=clearTimeout}={}){
 const read=key=>{try{return storage?.getItem(key);}catch{return null;}};
 const write=(key,value)=>{try{storage?.setItem(key,value);}catch{}};
 const remove=key=>{try{storage?.removeItem(key);}catch{}};
 let prior=null;try{prior=JSON.parse(read(KEY)||'null');}catch{}
 const interrupted=!!prior&&['starting','entering'].includes(prior.stage)&&now()-prior.at>=0&&now()-prior.at<180000;
 const strikes=interrupted?(prior.strikes||1)+1:1;
 const requested=new URLSearchParams(search).get('graphics');
 // Only an explicit choice persists. The old automatic '1' marker could leave
 // a repaired game in plain rendering after every subsequent ordinary reload.
 const reduced=requested==='safe'||(requested!=='full'&&read(SAFE)==='manual');
 // A player's own request for the full look wins for that launch; a further crash counts on.
 const recovering=!reduced&&requested!=='full'&&strikes>STRIKES;
 const safe=reduced||recovering;
 if(reduced)write(SAFE,'manual');else remove(SAFE);
 let timer=null;
 const checkpoint=stage=>write(KEY,JSON.stringify({stage,at:now(),strikes}));
 const close=()=>{cancel(timer);remove(KEY);};
 events?.addEventListener('pagehide',close);
 checkpoint('starting');
 return {safe,reduced,interrupted,recovering,
  entering(){checkpoint('entering');},
  running(){cancel(timer);timer=schedule(()=>remove(KEY),45000);},
  failed(){cancel(timer);remove(KEY);},
  dispose(){close();events?.removeEventListener('pagehide',close);}
 };
}
/** The 16 October 2026 look on every device (the creator, 2026-10-19: "pre October 18 standard graphics is
 * what we are looking for"): desktop, tablet and phone differ only in drawing resolution and shadow detail.
 * Reduced graphics is a recovery mode or the player's own choice, never a device class. */
export function graphicsProfile({mobile=false,tablet=false,ios=false,safe=false,reduced=safe}={}){
 const phone=mobile&&!tablet;
 // iPhone Safari enforces a strict per-tab WebKit Jetsam RAM ceiling (~350-450 MB).
 // Allocating 3x DPR + 4x MSAA HalfFloat render targets (~240 MB VRAM) triggers "A problem repeatedly occurred".
 // Keep phones lean (1.5x DPR, 1.2M px cap, 0 MSAA, no shadow map, lazy shader compile), iPads balanced (1.75x, 2x MSAA),
 // and desktops full quality.
 const retina=tablet&&ios&&!safe;
 const canvasPixels=safe?650000:phone?1200000:retina?1900000:mobile?2000000:null;
 return Object.freeze({
  dpr:safe?1:phone?1.5:retina?1.75:mobile?1.75:2,
  shadows:!safe&&!phone,
  shadowSize:safe||phone?0:mobile?1024:2048,shadowRadius:26,
  antialias:false,
  samples:safe||phone?0:mobile?2:4,
  pixelBudget:canvasPixels??(mobile?2.0e6:4.6e6),
  superScale:safe||mobile?1:1.25,
  precompile:!safe&&!phone,
  preferHalfFloat:true,
  postprocess:!reduced,
  streamDetails:!safe,
  cinematic:!safe,
  quietOpening:safe,
  canvasPixels,retina});
}
/** Bound the screen buffer too; an offscreen cap alone leaves the native canvas large. */
export function drawingDpr({width,height,deviceDpr=1,profile,scale=1}){
 // Retain the old one-scene-pixel-per-CSS-pixel floor within the hard budget.
 const limit=profile.canvasPixels?Math.sqrt(profile.canvasPixels/Math.max(1,width*height)):Infinity;
 const native=Math.min(limit,deviceDpr||1,profile.dpr);
 return Math.min(limit,Math.max(1,native*scale));
}
