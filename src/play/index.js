import {STAMPS,stampById,normalizeStampState,nearbyStamp,collectStamp,nearestUncollected,drawStampFace,buildStampMarkers} from './stamps.js';
import {normalizeErrandState,offerErrands,acceptErrand,abandonErrand,briskRemaining,errandTarget,checkArrival,errandTemplate,errandPlace,errandDayKey,pointsFor} from './errands.js';
import {normalizeProgress,award,recordStat,visitDay,progressView,achievementList,dailyWelcome,deviceDayKey,UNLOCKS,CURRENCY} from './progress.js';
import {createPlayHud} from './play-hud.js';
import {createJuice} from './juice.js';
import {satoRamenOpen} from '../world/sato-ramen-layout.js';
import {izakayaOpen} from '../people/social.js';
import {fishCounterOpen} from '../world/fish-market.js';
import {kissaOpen} from '../commerce/kissa-higa.js';
import {ganahaAtWindow} from '../people/ganaha.js';
import {sakuraOpenAt} from '../commerce/sakura-rota.js';
import {clinicOpenAt} from '../people/clinic-hours.js';
import {onsenOpen} from '../world/onsen-layout.js';

/**
 * Island play (the owner, 9 December 2026: "gamify Johansson world make it fun to play"): three small loops over the
 * town as it is, none of which can be failed.
 *
 * - The Shima stamp card (stamps.js): twenty stamp stands at public places in every quarter. Walk up to one and it
 *   presses itself onto the card.
 * - Errands (errands.js): five a day, from the town's own keepers, carried door to door. Accepted from the journal;
 *   picked up and handed over by walking to the door. Quick hands earn a "brisk" bonus; slow ones still earn the rest.
 * - Kukuru, the island's goodwill (progress.js): points from both, levels with warm titles, keepsakes and stamp card
 *   covers, and a daily welcome that grows with a streak of days.
 *
 * The journal (play-hud.js) holds the card, the day's errands and the keepsakes; the HUD's objective chip points the way
 * to the errand's next door or the nearest stamp not yet pressed. Feedback (juice.js) is quiet: a soft chime, a puff of
 * paper, a "+10" that rises and goes. Kept in the save as `state.play`, per player, through the year's turn.
 */

export const STAMP_POINTS=10,QUARTER_POINTS=15,CARD_POINTS=50;
const WALK_BATCH=50,CHECK_EVERY=.2,TELEPORT=6;

/** The saved shape, from anything (a missing save, an old one, junk). */
export function restorePlay(raw){
 const r=raw&&typeof raw==='object'?raw:{};
 return {stamps:normalizeStampState(r.stamps),errands:normalizeErrandState(r.errands),progress:normalizeProgress(r.progress)};
}

/** Whether an errand's giver is at their place at this town minute. Places without hours here count as open. */
const HOURS={
 'sato-ramen':satoRamenOpen,izakaya:izakayaOpen,'fish-auction':fishCounterOpen,'kissa-higa':kissaOpen,port:ganahaAtWindow,
 sakura:sakuraOpenAt,clinic:clinicOpenAt,onsen:onsenOpen,
};
export function giverOpen(placeId,minutes){
 const f=HOURS[placeId];
 if(!f||!Number.isFinite(minutes))return true;
 try{return !!f(minutes);}catch{return true;}
}

/** Relative bearing of a target for the HUD's arrow: 0 straight ahead, positive to the right (game.js forward is (-sin yaw,-cos yaw)). */
export function bearingTo(yaw,x,z,tx,tz){
 const heading=Math.atan2(-(tx-x),-(tz-z));
 let b=yaw-heading;
 while(b>Math.PI)b-=2*Math.PI;while(b<-Math.PI)b+=2*Math.PI;
 return b;
}

const capital=s=>String(s||'').replace(/^./,c=>c.toUpperCase());
const placeName=id=>errandPlace(id)?.name||id;

/**
 * The play layer. Everything it is handed is optional apart from `state`, so the node boot (a stub DOM, no WebGL)
 * builds it without drawing anything.
 */
export function createPlay({THREE=null,scene=null,camera=null,doc=globalThis.document,state,save=()=>{},say=()=>{},
 diary=()=>{},audio=null,audioEnabled=null,groundHeight=()=>0,reducedMotion=()=>false,journalKey='KeyT',now=()=>Date.now()}={}){
 const play=state;
 let hud=null,juice=null,markers=null,ring=null,welcomed=false,checkIn=0,walkStep=0,last=null,minutesNow=NaN,dirty=false;
 const v3=(x,y,z)=>THREE?new THREE.Vector3(x,y,z):{x,y,z};

 try{
  hud=createPlayHud({doc,root:doc?.body,journalKey,currency:CURRENCY,reducedMotion,
   onAcceptErrand:id=>accept(id),
   onSetAsideErrand:setAside,
   onJournal:open=>{if(open)refreshJournal();juice?.sfx('tick');}});
 }catch(e){console.warn('Play HUD unavailable',e);hud=null;}
 try{juice=createJuice({THREE,scene,camera,audio,reducedMotion,enabled:audioEnabled});}catch(e){console.warn('Play feedback unavailable',e);juice=null;}
 try{
  if(THREE&&scene&&doc?.createElement){
   markers=buildStampMarkers(THREE,STAMPS,{groundHeight,reducedMotion,makeCanvas:()=>doc.createElement('canvas')});
   if(markers?.group){markers.group.name='stamp-stands';scene.add(markers.group);}
  }
 }catch(e){console.warn('Stamp stands unavailable',e);markers=null;}

 const cover=()=>{const got=UNLOCKS.filter(u=>u.kind==='cover'&&play.progress.unlocked.includes(u.id));return got.at(-1)?.id||null;};
 function showProgress(){hud?.setProgress(progressView(play.progress));hud?.setCover?.(cover());}
 function report(result,info){
  if(!result)return;
  hud?.showAward(result,info);
  if(result.levelUp){juice?.sfx('levelup');diary(`Reached level ${result.levelUp.to}: ${result.levelUp.title}.`,{kind:'discovery',weight:2,id:'play-level-'+result.levelUp.to});}
  else if(result.newAchievements?.length)juice?.sfx('achievement');
  showProgress();
 }
 /** Award points, then the stats that go with them, reporting each level-up and keepsake once. */
 function give(points,reason,kind,stats=[]){
  const day=deviceDayKey();
  report(award(play.progress,{points,reason,kind,dayKey:day}),{points,reason});
  for(const [key,n=1] of stats)report(recordStat(play.progress,key,n,day),{});
 }

 function stampCards(){
  return STAMPS.map(s=>({id:s.id,name:s.name,quarter:s.quarter,collected:!!play.stamps.collected[s.id],
   drawFace:(ctx,size)=>drawStampFace(ctx,s,size,{inked:true})}));
 }
 function errandCards(){
  const out=[];
  const active=play.errands.active;
  if(active){
   const t=errandTemplate(active.id);
   if(t){
    const left=briskRemaining(play.errands,now());
    const briskLabel=active.stage!=='carry'?'brisk bonus once collected'
     :left==null?'brisk bonus'
     :left>=0?`brisk bonus: ${Math.ceil(left)}s left`:'brisk bonus gone — it still counts';
    const stage=active.stage==='carry'?`Carrying to ${t.receiver} at ${placeName(t.to)}`:`Collect from ${t.giver} at ${placeName(t.from)}`;
    out.push({id:t.id,title:capital(t.item),detail:stage,points:pointsFor(t),brisk:true,briskLabel,state:'active'});
   }
  }
  for(const t of offerErrands(play.errands,errandDayKey(),{isOpen:giverOpen,minutes:minutesNow}))
   out.push({id:t.id,title:capital(t.item),detail:`${t.giver} at ${placeName(t.from)}, for ${t.receiver} at ${placeName(t.to)}`,points:pointsFor(t),brisk:false,state:'available'});
  return out;
 }
 function refreshJournal(){
  hud?.setStamps(stampCards());
  hud?.setErrands(errandCards());
  hud?.setAchievements(achievementList(play.progress));
  showProgress();
 }

 function accept(id){
  const r=acceptErrand(play.errands,id,now());
  if(!r.ok){if(r.reason==='busy')say('One errand at a time: finish the one you are carrying first.');return false;}
  juice?.sfx('bell');
  const t=r.errand;
  say(`Errand: collect ${t.item} from ${t.giver} at ${placeName(t.from)}.`,4);
  hud?.closeJournal();
  dirty=true;save();
  return true;
 }

 function setAside(id){
  if(play.errands.active?.id!==id||!abandonErrand(play.errands))return false;
  juice?.sfx('tick');
  say('Errand set aside. No points lost.',4);
  refreshJournal();
  dirty=true;save();
  return true;
 }

 function pressStamp(id,x,z){
  const res=collectStamp(play.stamps,id,new Date(now()));
  if(!res.fresh)return;
  const s=stampById(id);
  markers?.markCollected(id);
  const y=groundHeight(s.x,s.z)+1.6;
  juice?.sfx('stamp');juice?.burst(v3(s.x,y,s.z),{kind:'stamp',colour:0xc0262d});juice?.floatText(v3(s.x,y+.3,s.z),`+${STAMP_POINTS}`);
  say(`Stamped: ${s.name} (${res.count} of ${res.total}). ${s.flavour}`,4);
  diary(`Pressed the ${s.name} stamp on the island stamp card.`,{kind:'discovery',weight:1,id:'stamp-'+id});
  give(STAMP_POINTS,`Stamp: ${s.name}`,'stamp',[['stamps']]);
  if(res.completedQuarter){give(QUARTER_POINTS,`Every stamp in ${res.completedQuarter}`,'stamp',[['quartersComplete']]);}
  if(res.completedAll){give(CARD_POINTS,'The whole stamp card!','stamp',[['stampCardsComplete']]);juice?.burst(v3(s.x,y,s.z),{kind:'levelup'});}
  dirty=true;save();
 }

 function arrive(ev){
  const t=ev.errand,p=errandPlace(ev.type==='picked-up'?t.from:t.to);
  const at=p?v3(p.x,groundHeight(p.x,p.z)+1.5,p.z):null;
  if(ev.type==='picked-up'){
   juice?.sfx('pickup');
   say(`${ev.who}: "${ev.line}"`,4);
  }else{
   juice?.sfx('deliver');
   if(at){juice?.burst(at,{kind:'deliver'});juice?.floatText(at,`+${ev.points}`);}
   say(`${ev.who}: "${ev.line}"`,4);
   diary(`Carried ${t.item} from ${t.giver} to ${t.receiver}.`,{kind:'discovery',weight:1,id:'errand-'+t.id,who:[t.receiver]});
   const stats=[['errands']];if(ev.brisk)stats.push(['briskErrands']);
   give(ev.points,ev.brisk?'Brisk delivery!':'Delivered',ev.brisk?'brisk':'errand',stats);
  }
  dirty=true;save();
 }

 function welcome(){
  welcomed=true;
  const v=visitDay(play.progress,deviceDayKey());
  if(v.firstVisitToday){
   const pts=dailyWelcome(v.streak);
   const reason=v.streak>1?`Welcome back · ${v.streak} days in a row`:'Welcome to the island';
   report(v,{});
   give(pts,reason,'welcome');
   save();
  }
  showProgress();
 }

 function objective(x,z,yaw){
  const target=errandTarget(play.errands);
  if(target){
   const d=Math.hypot(target.x-x,target.z-z);
   ring?.setPosition(v3(target.x,groundHeight(target.x,target.z),target.z));ring?.setVisible(true);
   hud?.setObjective({text:target.label,distance:d,bearing:bearingTo(yaw,x,z,target.x,target.z),icon:'errand'});
   return;
  }
  ring?.setVisible(false);
  const n=nearestUncollected(play.stamps,x,z);
  if(n)hud?.setObjective({text:`Stamp: ${n.stamp.name}`,distance:n.distance,bearing:bearingTo(yaw,x,z,n.stamp.x,n.stamp.z),icon:'stamp'});
  else hud?.clearObjective();
 }

 let shownSecond=null;
 function update(dt,{paused=false,x=0,z=0,yaw=0,inside=null,minutes=NaN}={}){
  minutesNow=minutes;
  if(hud?.journalOpen&&play.errands.active?.stage==='carry'){
   const seconds=Math.ceil(briskRemaining(play.errands,now()));
   if(seconds!==shownSecond){shownSecond=seconds;hud.setErrands(errandCards());}
  }
  if(!welcomed)welcome();
  const outdoors=!inside;
  if(markers?.group)markers.group.visible=outdoors;
  if(outdoors)markers?.update(dt,x,z,play.stamps,camera);
  juice?.update(paused?0:dt);
  if(paused||!outdoors){hud?.clearObjective();ring?.setVisible(false);last=null;return;}
  // Metres walked, in batches; a jump (a door, a ferry crossing, a respawn) is not a walk.
  if(last){const step=Math.hypot(x-last.x,z-last.z);if(step<TELEPORT)walkStep+=step;}
  last={x,z};
  if(walkStep>=WALK_BATCH){const n=Math.floor(walkStep);walkStep-=n;report(recordStat(play.progress,'walkedMetres',n,deviceDayKey()),{});dirty=true;}
  if((checkIn-=dt)>0)return;
  checkIn=CHECK_EVERY;
  if(!ring&&juice&&THREE){try{ring=juice.ring(v3(0,0,0),{colour:0xffd27a});ring.setVisible(false);}catch{ring=null;}}
  const s=nearbyStamp(play.stamps,x,z);
  if(s)pressStamp(s.id,x,z);
  const ev=checkArrival(play.errands,x,z,now());
  if(ev){arrive(ev);if(hud?.journalOpen)refreshJournal();}
  objective(x,z,yaw);
 }

 function dispose(){
  try{markers?.dispose();}catch{}
  try{ring?.dispose();juice?.dispose();}catch{}
  try{hud?.destroy();}catch{}
 }

 showProgress();
 return {
  update,dispose,accept,
  openJournal(page){refreshJournal();hud?.openJournal(page);},
  toggleJournal(){if(!hud?.journalOpen)refreshJournal();hud?.toggleJournal();},
  get journalOpen(){return !!hud?.journalOpen;},
  /** True once since the last call when something worth saving changed (walked metres). */
  takeDirty(){const d=dirty;dirty=false;return d;},
  get state(){return play;},
 };
}
