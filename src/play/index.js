import {STAMPS,stampById,normalizeStampState,collectStamp,drawStampFace,buildStampMarkers} from './stamps.js';
import {normalizeErrandState,offerErrands,acceptErrand,abandonErrand,briskRemaining,errandTarget,checkArrival,errandTemplate,errandPlace,errandDayKey,pointsFor} from './errands.js';
import {normalizeProgress,award,recordStat,progressView,achievementList,deviceDayKey,UNLOCKS,CURRENCY} from './progress.js';
import {createPlayHud} from './play-hud.js';
import {createJuice} from './juice.js';
import {satoRamenOpen} from '../world/sato-ramen-layout.js';
import {izakayaOpen} from '../people/social.js';
import {fishCounterOpen} from '../world/fish-market.js';
import {bathhouseCoffeeOpen} from '../people/bathhouse-duty.js';
import {ganahaAtWindow} from '../people/ganaha.js';
import {sakuraOpenAt} from '../commerce/sakura-rota.js';
import {clinicOpenAt} from '../people/clinic-hours.js';
import {onsenOpen} from '../world/onsen-layout.js';

/**
 * The journal tracks deliberate interactions: use the stamp stand, or collect
 * and hand over an accepted errand at its destination. Nothing is awarded
 * for loading, walking, waiting or opening the journal.
 */
export const STAMP_POINTS=10,QUARTER_POINTS=15,CARD_POINTS=50;
export const STAMP_REACH=1.85,ERRAND_REACH=2.15;
/** The saved shape, from anything (a missing save, an old one, junk). */
export function restorePlay(raw){
 const r=raw&&typeof raw==='object'?raw:{};
 return {stamps:normalizeStampState(r.stamps),errands:normalizeErrandState(r.errands),progress:normalizeProgress(r.progress)};
}

/** Whether an errand's giver is at their place at this town minute. Places without hours here count as open. */
const HOURS={
 'sato-ramen':satoRamenOpen,izakaya:izakayaOpen,'fish-auction':fishCounterOpen,'kissa-higa':bathhouseCoffeeOpen,port:ganahaAtWindow,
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
 diary=()=>{},audio=null,audioEnabled=null,groundHeight=()=>0,reducedMotion=()=>false,journalKey='KeyT',now=()=>Date.now(),
 register=null,getPlayer=null,canOpenJournal=()=>true,onJournal=()=>{}}={}){
 const play=state;
 let hud=null,juice=null,markers=null,errandAnchor=null,dirty=false,frame={paused:true,minutes:NaN};
 const journalOpen=()=>!!hud?.journalOpen;
 const current=()=>getPlayer?.()||frame;
 const canUse=p=>!!p&&!p.paused&&!p.inside&&!journalOpen()&&Number.isFinite(p.x)&&Number.isFinite(p.z);
 const canReach=(p,x,z,r)=>canUse(p)&&Math.hypot(p.x-x,p.z-z)<=r
  &&(!Number.isFinite(p.y)||Math.abs(p.y-groundHeight(x,z))<.8);

 if(doc)try{
  hud=createPlayHud({doc,root:doc.body,journalKey,currency:CURRENCY,reducedMotion,minimal:true,canOpen:canOpenJournal,
   onAcceptErrand:id=>accept(id),onSetAsideErrand:setAside,
   onJournal:open=>{if(open)refreshJournal();juice?.sfx('tick');onJournal(open);}});
 }catch(e){console.warn('Play journal unavailable',e);}
 try{juice=createJuice({THREE,scene,camera,audio,reducedMotion,enabled:audioEnabled});}catch(e){console.warn('Play feedback unavailable',e);}
 try{
  if(THREE&&scene&&doc?.createElement){
   markers=buildStampMarkers(THREE,STAMPS,{groundHeight,reducedMotion,makeCanvas:()=>doc.createElement('canvas'),quiet:true});
   const stands=markers?.group;
   if(stands){stands.name='stamp-stands';scene.add(stands);}
   for(const {root,stamp} of markers?.markers||[]){
    root.userData.reach=STAMP_REACH;root.userData.sameLevel=true;root.userData.explicitReach=true;
    register?.(root,'Press stamp: '+stamp.name,()=>useStamp(stamp.id));
   }
   if(register){
    errandAnchor=new THREE.Group();errandAnchor.name='Errand handover at doorway';errandAnchor.visible=false;
    errandAnchor.userData.reach=ERRAND_REACH;errandAnchor.userData.sameLevel=true;errandAnchor.userData.explicitReach=true;errandAnchor.userData.promptPenalty=-1.05;
    scene.add(errandAnchor);register(errandAnchor,'Collect errand',()=>useErrand(errandAnchor.userData.placeId));
   }
  }
 }catch(e){console.warn('Stamp stands unavailable',e);}

 const cover=()=>{const got=UNLOCKS.filter(u=>u.kind==='cover'&&play.progress.unlocked.includes(u.id));return got.at(-1)?.id||null;};
 function showProgress(){hud?.setProgress(progressView(play.progress));hud?.setCover?.(cover());}
 function give(points,reason,kind,stats=[]){
  const day=deviceDayKey();
  award(play.progress,{points,reason,kind,dayKey:day});
  for(const [key,n=1] of stats)recordStat(play.progress,key,n,day);
  showProgress();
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
  for(const t of offerErrands(play.errands,errandDayKey(),{isOpen:giverOpen,minutes:current().minutes}))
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

 function useStamp(id){
  const s=stampById(id);if(!s||!canReach(current(),s.x,s.z,STAMP_REACH))return false;
  const res=collectStamp(play.stamps,id,new Date(now()));
  if(!res.fresh)return false;
  markers?.markCollected(id);
  juice?.sfx('stamp');
  diary(`Pressed the ${s.name} stamp on the island stamp card.`,{kind:'discovery',weight:1,id:'stamp-'+id});
  give(STAMP_POINTS,`Stamp: ${s.name}`,'stamp',[['stamps']]);
  if(res.completedQuarter){give(QUARTER_POINTS,`Every stamp in ${res.completedQuarter}`,'stamp',[['quartersComplete']]);}
  if(res.completedAll)give(CARD_POINTS,'The whole stamp card','stamp',[['stampCardsComplete']]);
  dirty=true;save();return true;
 }

 function arrive(ev){
  const t=ev.errand;
  if(ev.type==='picked-up'){
   juice?.sfx('pickup');
   say(`${ev.who}: "${ev.line}"`,4);
  }else{
   juice?.sfx('deliver');
   say(`${ev.who}: "${ev.line}"`,4);
   diary(`Carried ${t.item} from ${t.giver} to ${t.receiver}.`,{kind:'discovery',weight:1,id:'errand-'+t.id,who:[t.receiver]});
   const stats=[['errands']];if(ev.brisk)stats.push(['briskErrands']);
   give(ev.points,ev.brisk?'Brisk delivery!':'Delivered',ev.brisk?'brisk':'errand',stats);
  }
  dirty=true;save();
 }

 function useErrand(placeId){
  const p=current(),target=errandTarget(play.errands);
  if(!target||target.placeId!==placeId||!canReach(p,target.x,target.z,ERRAND_REACH)||!giverOpen(target.placeId,p.minutes))return false;
  const ev=checkArrival(play.errands,p.x,p.z,now(),ERRAND_REACH);
  if(!ev)return false;
  syncErrandAnchor(p);arrive(ev);return true;
 }

 function syncErrandAnchor(p){
  if(!errandAnchor)return;
  const target=errandTarget(play.errands);
  errandAnchor.visible=!!(target&&canUse(p)&&giverOpen(target.placeId,p.minutes));
  if(!errandAnchor.visible)return;
  errandAnchor.position.set(target.x,groundHeight(target.x,target.z)+.9,target.z);
  errandAnchor.userData.placeId=target.placeId;
  if(errandAnchor.userData.hit)errandAnchor.userData.hit.label=target.label;
 }

 let shownSecond=null;
 function update(dt,view={}){
  frame=view;
  if(hud?.journalOpen&&play.errands.active?.stage==='carry'){
   const seconds=Math.ceil(briskRemaining(play.errands,now()));
   if(seconds!==shownSecond){shownSecond=seconds;hud.setErrands(errandCards());}
  }
  if(markers?.group)markers.group.visible=!view.inside;
  if(!view.inside){
   markers?.update(dt,view.x,view.z,play.stamps,camera);
   for(const {root,stamp} of markers?.markers||[])root.userData.visualReady=!play.stamps.collected[stamp.id];
  }
  syncErrandAnchor(view);
  juice?.update(view.paused?0:dt);
 }

 function dispose(){
  try{markers?.dispose();}catch{}
  try{errandAnchor?.removeFromParent();juice?.dispose();}catch{}
  try{hud?.destroy();}catch{}
 }

 showProgress();
 return {
  update,dispose,accept,useStamp,useErrand,
  closeJournal(){hud?.closeJournal();},
  openJournal(page){refreshJournal();hud?.openJournal(page);},
  toggleJournal(){if(!hud?.journalOpen)refreshJournal();hud?.toggleJournal();},
  get journalOpen(){return !!hud?.journalOpen;},
  /** True once since the last deliberate change. */
  takeDirty(){const d=dirty;dirty=false;return d;},
  get state(){return play;},
 };
}
