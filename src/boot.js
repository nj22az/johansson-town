import {installIconControls} from './ui/icon-controls.js';
import {createStartupRecovery} from './render/startup-recovery.js';
// Count interruptions during model download/decoding too, before game.js exists.
window.__JOHANSSON_STARTUP_RECOVERY__??=createStartupRecovery({storage:(()=>{try{return globalThis.sessionStorage;}catch{return null;}})(),search:location.search,events:globalThis});
// The island models use the regular game animator. Keep the optional film comparison separate.
const isPhone=/iPhone|iPod/.test(navigator.userAgent)||(matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<700);
// On iPhone Safari, avoid decoding islandCast GLBs concurrently with town creation to stay well below WebKit's Jetsam RAM ceiling.
const islandCast=isPhone?Promise.resolve():import('./avatars/pixar.js').then(p=>p.loadIslandCast()).catch(error=>console.warn('Island cast unavailable:',error));
const pixarAsked=(()=>{const q=new URLSearchParams(location.search).get('pixar');return q!==null&&q!==''&&q!=='0';})();
const pixarBodies=pixarAsked
 ?import('./avatars/pixar.js').then(p=>p.loadPixarBodies()).catch(error=>console.warn('Pixar bodies unavailable:',error)):null;
// Benches and vending machines already have usable local stand-ins and hydrate
// through the detail stream. Their downloads must not gate the first town frame.
const status=document.querySelector('#bootStatus');
const startup=window.__JOHANSSON_STARTUP__;if(startup){startup.codeMs=performance.now()-startup.startedAt;startup.modelsMs=0;startup.stage='building';}
status.textContent='Building the town…';
// One frame for the status to be painted (or a moment, in a tab in the background): the town's build holds the page.
await new Promise(resolve=>{requestAnimationFrame(()=>setTimeout(resolve,0));setTimeout(resolve,120);});
window.__JOHANSSON_LOADING__?.start('controls');
await import('../touch-ui.js?ui=controls-3');
window.__JOHANSSON_LOADING__?.complete('controls');
window.__JOHANSSON_LOADING__?.start('code');
// Never let a slow cast GLB download stall the web title screen indefinitely (max 4.5s wait, continues hydrating in background).
await Promise.race([
 Promise.all([islandCast,pixarBodies]),
 new Promise(resolve=>setTimeout(resolve,4500))
]);
await import('./game.js?snappy=1');
void import('../webmcp.js').then(()=>import('../webmcp-characters.js')).catch(error=>console.warn('Town browser tools unavailable:',error));

installIconControls();
