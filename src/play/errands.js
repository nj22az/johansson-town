/**
 * Island errands: small fetch-and-carry favours that send Johansson across town.
 *
 * A keeper at one of the town's open places hands over something (a warm bento, a cool box of fish, a parcel off the
 * boat) and asks for it to be taken to another place's door. Collect it, carry it, hear the thank-you. There is no
 * failure and no deadline: an errand stays open until it is delivered or set aside, across midnight too. Carrying it
 * briskly (within a generous time for the distance, at a walk of about 1.4 m/s; a bicycle makes it easy) earns half as
 * many points again. Points are not yen: the web purse is unlimited (AGENTS.md), so they only count.
 *
 * Five errands are offered each calendar day, chosen from the day key alone. The day key is the device's local date
 * (AGENTS.md, the owner's device-calendar ruling of 26 October 2026, which the town clock, rotas and schedules share);
 * `errandDayKey()` makes one. At most one errand is under way at a time.
 *
 * Every place is a business or public door that stands in the town today, with the keeper the cast names for it
 * (people/cast.js PLACES). No private home is a drop-off, no retired resident speaks, and the closed counters
 * (the dessert counter, Blue Coral, Higa Liquor's shop) are never used. Where a layout module is pure data its point is
 * imported; where the source also builds meshes the point is copied here, and tests/play-errands.test.mjs checks each
 * copy against its source so the two cannot drift.
 *
 * Pure: no DOM, no WebGL. The state is a plain object for the save; functions change it in place and return results.
 */
import {IZAKAYA_DOOR,SATO_RAMEN_DOOR} from '../world/dining-layout.js';
import {HARBOUR_OFFICE} from '../world/business-layout.js';
import {ONSEN_DOOR} from '../world/onsen-layout.js';
import {DOCK_WORKSHOP_PLOT} from '../world/dock-workshop-layout.js';
import {SCHOOL} from '../world/school-layout.js';
import {POLICE_STATION} from '../world/police-station-layout.js';

const round2=v=>Math.round(v*100)/100;
const place=(id,name,who,[x,z],source)=>Object.freeze({id,name,who,x:round2(x),z:round2(z),source});

/**
 * The doors errands start and end at: id (people/cast.js PLACES key), name, keeper (a live cast name), and x, z of the
 * spot outside the door where the player stands.
 */
export const ERRAND_PLACES=Object.freeze([
 place('sato-ramen','Sato Ramen','Mrs Sato',SATO_RAMEN_DOOR,'world/dining-layout.js SATO_RAMEN_DOOR'),
 place('izakaya','Minato Izakaya','Thao',IZAKAYA_DOOR,'world/dining-layout.js IZAKAYA_DOOR'),
 // town-grid.js MARKET_DOOR (copied: town-grid imports the shop builders).
 place('sakura','Sakura Shōten','Thuan',[-5.5,-28.5],'world/town-grid.js MARKET_DOOR'),
 place('office','Johansson Harbour Office','Sverker',[HARBOUR_OFFICE.door[0],HARBOUR_OFFICE.door[2]],'world/business-layout.js HARBOUR_OFFICE.door'),
 // The post and parcels window is Ms Ganaha's, in the Port Terminal hall (port-building.js PORT_BUILDING.hallDoor, copied).
 place('port','the Port Terminal post window','Ms Ganaha',[5.6,-42.6],'world/port-building.js PORT_BUILDING.hallDoor'),
 // On the walk in front of Kōji's fish counter, where a customer stands (fish-market.js FISH_COUNTER, copied).
 place('fish-auction','the fish counter','Kōji',[22.25,-39.6],'world/fish-market.js FISH_COUNTER front'),
 place('workshop','Chin & Tetsuo Repairs','Tetsuo',[DOCK_WORKSHOP_PLOT.door[0],DOCK_WORKSHOP_PLOT.door[2]],'world/dock-workshop-layout.js DOCK_WORKSHOP_PLOT.door'),
 // The old Front-Row shop, where the town's paper is printed in the evenings (west-shops.js westShopDoor, copied).
 place('books','the Front-Row press','Nhung',[-6.9,1.6],"world/west-shops.js westShopDoor('frontrow')"),
 place('onsen','Umi-no-yu','Christina',ONSEN_DOOR,'world/onsen-layout.js ONSEN_DOOR'),
 // Christina's spot out front of the old liquor shop (commerce/kissa-higa.js KISSA_KEEPER.front, copied).
 place('kissa-higa','Umi-no-yu morning coffee','Christina',ONSEN_DOOR,'world/onsen-layout.js ONSEN_DOOR'),
 place('koban','the police station','Officer Mori',[POLICE_STATION.face-.65,POLICE_STATION.entrance.z],'world/police-station-layout.js POLICE_STATION entrance'),
 place('school','the island school','Miss Higa',[SCHOOL.genkan.x,SCHOOL.building.minZ-1.4],'world/school-layout.js SCHOOL.genkan'),
 // The clinic's own door on the town hall's field face (school.js; people/canonical-day.js points.clinic).
 place('clinic','the town hall clinic','Nhung',[34.1,35.1],'people/canonical-day.js clinic'),
]);
const PLACE_BY_ID=new Map(ERRAND_PLACES.map(p=>[p.id,p]));
export const errandPlace=id=>PLACE_BY_ID.get(id)||null;

/** Walking factor over the straight line: streets and lanes do not run straight. */
const ROUTE_FACTOR=1.3;
/** A walk, in m/s, and how generous the brisk time is over that walk. */
export const WALK_SPEED=1.4;
const BRISK_SLACK=1.6,BRISK_GRACE=30;
export const POINTS_MIN=10,POINTS_MAX=40,BRISK_BONUS=1.5;

const template=(id,from,to,item,ask,thanks)=>{
 const a=PLACE_BY_ID.get(from),b=PLACE_BY_ID.get(to);
 if(!a||!b)throw new Error('errand '+id+': unknown place');
 const metres=Math.round(Math.hypot(a.x-b.x,a.z-b.z)*ROUTE_FACTOR);
 return Object.freeze({id,from,to,item,ask,thanks,giver:a.who,receiver:b.who,metres,
  briskSeconds:Math.ceil(metres/WALK_SPEED*BRISK_SLACK+BRISK_GRACE)});
};

/**
 * The errands. `ask` is the giver's line at pick-up, `thanks` the receiver's at the door; each short (70 characters at
 * most), in the keeper's own voice. `metres` is an approximate walk; `briskSeconds` the brisk allowance for carrying it.
 */
export const ERRAND_TEMPLATES=Object.freeze([
 template('bento-office','sato-ramen','office','a warm bento',
  'Sverker forgot lunch again. Take him this bento while it’s warm?',
  'Still warm! Mrs Sato spoils me. Thank you kindly.'),
 template('fish-izakaya','fish-auction','izakaya','a cool box of gurukun',
  'Thao wants these for tonight. Keep the lid on, they’re on ice.',
  'Gurukun! Fried whole tonight. You’re a lifesaver.'),
 template('parcel-sakura','port','sakura','a parcel off the morning boat',
  'This came on the boat for Sakura. Mind, it says this way up.',
  'Oh, the new teacups! Thank you. Stay for a cup of tea?'),
 template('valves-workshop','port','workshop','a small box of radio valves',
  'Radio valves for Tetsuo, from Naha. Gently does it, please.',
  'Valves at last. That old shortwave set will sing again.'),
 template('crackers-koban','sakura','koban','a box of rice crackers',
  'Officer Mori’s desk tin is empty again. Take him these crackers?',
  'Crackers for the night desk! Tell Thuan I said thank you.'),
 template('soap-onsen','sakura','onsen','a carton of bath soap',
  'Christina asked for soap for the bath. Here, it isn’t heavy.',
  'Soap for the washing stools. Thank you, dear. Come and soak.'),
 template('coffee-school','kissa-higa','school','a flask of morning coffee',
  'My granddaughter never stops for breakfast. Take her this flask?',
  'Grandma’s coffee! Now I can face the times tables.'),
 template('drawings-press','school','books','a folder of pupils’ drawings',
  'The class drew the harbour for the town paper. Take them over?',
  'Lovely drawings. They’ll go on the front page this week.'),
 template('gauge-onsen','workshop','onsen','a mended boiler gauge',
  'The bath’s boiler gauge, mended. Christina will want it back.',
  'My gauge! The bath will be nice and hot tonight. Thank you.'),
 template('stew-koban','izakaya','koban','a pot of warm stew',
  'Officer Mori has a long night ahead. Take him some stew?',
  'Thao’s stew? That will keep me going till dawn. Thank you.'),
 template('notice-press','koban','books','a lost-and-found notice',
  'Someone lost a straw hat. Could the paper print this notice?',
  'A straw hat, found by the pier. It goes in this week’s paper.'),
 template('envelope-clinic','port','clinic','a padded envelope from Naha',
  'Something for the doctor, off the boat. Careful, it rattles.',
  'The bandages I ordered. Thank you, that saves me a trip.'),
 template('fuses-workshop','office','workshop','a crate of spare fuses',
  'These fuses came off the cargo boat for Tetsuo. Would you?',
  'Fuses! The whole island will thank you, one switch at a time.'),
 template('soup-school','sato-ramen','school','a pot of miso soup',
  'Soup for the staff room. Miss Higa works through her lunch.',
  'Mrs Sato’s miso! Please thank her for me. It smells lovely.'),
]);
const TEMPLATE_BY_ID=new Map(ERRAND_TEMPLATES.map(t=>[t.id,t]));
export const errandTemplate=id=>TEMPLATE_BY_ID.get(id)||null;

/** Points for an errand: 10 for the shortest walk, 40 for the longest, and half as many again when brisk. */
export function pointsFor(errand,brisk=false){
 const t=typeof errand==='string'?TEMPLATE_BY_ID.get(errand):errand;
 if(!t||!Number.isFinite(t.metres))return 0;
 const lo=SHORTEST,hi=LONGEST,share=hi>lo?(t.metres-lo)/(hi-lo):0;
 const base=Math.round(POINTS_MIN+(POINTS_MAX-POINTS_MIN)*Math.min(1,Math.max(0,share)));
 return brisk?Math.round(base*BRISK_BONUS):base;
}
const SHORTEST=Math.min(...ERRAND_TEMPLATES.map(t=>t.metres)),LONGEST=Math.max(...ERRAND_TEMPLATES.map(t=>t.metres));

/** The day key for errands: the device's local date, YYYY-MM-DD (the device-calendar ruling). */
export function errandDayKey(date=new Date()){
 const p=n=>String(n).padStart(2,'0');
 return date.getFullYear()+'-'+p(date.getMonth()+1)+'-'+p(date.getDate());
}

export const ERRANDS_PER_DAY=5;
const DAY_KEY=/^\d{4}-\d{2}-\d{2}$/;
const SALT='jt-errands-v1';
function hash32(text){
 let h=2166136261>>>0;
 for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}
 return h>>>0;
}

/** The day's five errand ids, from the day key alone; each from a different giver, so the town shares the asking. */
export function dailyErrandIds(dayKey){
 let seed=hash32(String(dayKey)+SALT)||1;
 const pool=ERRAND_TEMPLATES.map(t=>t.id);
 for(let i=pool.length-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const j=seed%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];
 }
 const out=[],givers=new Set();
 for(const id of pool){const t=TEMPLATE_BY_ID.get(id);if(givers.has(t.from))continue;givers.add(t.from);out.push(id);if(out.length===ERRANDS_PER_DAY)break;}
 return out;
}

const STAGES=new Set(['pickup','carry']);
/** A clean state from anything a save might hold. `total` is the points earned over all errands. */
export function normalizeErrandState(raw){
 const r=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 const day=typeof r.day==='string'&&DAY_KEY.test(r.day)?r.day:null;
 const offered=day&&Array.isArray(r.offered)?[...new Set(r.offered.filter(id=>TEMPLATE_BY_ID.has(id)))].slice(0,ERRANDS_PER_DAY):[];
 let active=null;
 const a=r.active;
 if(a&&typeof a==='object'&&TEMPLATE_BY_ID.has(a.id)&&STAGES.has(a.stage))
  active={id:a.id,stage:a.stage,startedAt:Number.isFinite(a.startedAt)?a.startedAt:null};
 const done={};
 if(r.done&&typeof r.done==='object'&&!Array.isArray(r.done))
  for(const [id,n] of Object.entries(r.done))if(TEMPLATE_BY_ID.has(id)&&Number.isFinite(n)&&n>=1)done[id]=Math.floor(n);
 const total=Number.isFinite(r.total)&&r.total>0?Math.floor(r.total):0;
 return {day,offered,active,done,total};
}

/** Roll the day's offers if the day key is new (an errand under way carries over). */
function ensureDay(state,dayKey){
 if(typeof dayKey==='string'&&DAY_KEY.test(dayKey)&&state.day!==dayKey){state.day=dayKey;state.offered=dailyErrandIds(dayKey);}
 if(!Array.isArray(state.offered))state.offered=[];
 return state;
}

/**
 * The errands that can be taken now: today's offers not yet delivered, whose giver is open. `isOpen(placeId, minutes)`
 * is optional (town minutes); a place it answers false for is left out until it opens. Nothing is offered while an errand
 * is under way.
 */
export function offerErrands(state,dayKey,{isOpen=null,minutes=null}={}){
 ensureDay(state,dayKey);
 if(state.active)return [];
 const check=typeof isOpen==='function'&&Number.isFinite(minutes);
 return state.offered.map(id=>TEMPLATE_BY_ID.get(id)).filter(t=>t&&(!check||isOpen(t.from,minutes)!==false));
}

/** Take an offered errand: it is under way, and the giver's door is the first stop. */
export function acceptErrand(state,id,nowMs){
 const t=TEMPLATE_BY_ID.get(id);
 if(!t)return {ok:false,reason:'unknown'};
 if(state.active)return {ok:false,reason:state.active.id===id?'already':'busy'};
 if(!Array.isArray(state.offered)||!state.offered.includes(id))return {ok:false,reason:'not-offered'};
 state.active={id,stage:'pickup',startedAt:Number.isFinite(nowMs)?nowMs:null};
 return {ok:true,errand:t,target:errandTarget(state)};
}

/** Where to go next, for a compass or the HUD: the giver's door to collect, then the receiver's to deliver. */
export function errandTarget(state){
 const a=state?.active,t=a&&TEMPLATE_BY_ID.get(a.id);
 if(!t)return null;
 const pickup=a.stage==='pickup',p=PLACE_BY_ID.get(pickup?t.from:t.to);
 return {x:p.x,z:p.z,stage:a.stage,placeId:p.id,
  label:pickup?'Collect '+t.item+' at '+p.name:'Hand over '+t.item+' at '+p.name};
}

/**
 * Call only after deliberate interaction at the door. At the giver’s door the item is handed over ('picked-up', the giver's line, and the brisk
 * time starts); at the receiver's it is delivered ('delivered', the thank-you, the points). Otherwise null.
 */
export function checkArrival(state,x,z,nowMs,radius=2.5){
 const a=state?.active,t=a&&TEMPLATE_BY_ID.get(a.id);
 if(!t||!Number.isFinite(x)||!Number.isFinite(z))return null;
 const p=PLACE_BY_ID.get(a.stage==='pickup'?t.from:t.to);
 if(Math.hypot(x-p.x,z-p.z)>radius)return null;
 if(a.stage==='pickup'){
  state.active={id:t.id,stage:'carry',startedAt:Number.isFinite(nowMs)?nowMs:null};
  return {type:'picked-up',errand:t,who:t.giver,line:t.ask,brisk:false,points:0};
 }
 const brisk=Number.isFinite(nowMs)&&Number.isFinite(a.startedAt)&&nowMs-a.startedAt<=t.briskSeconds*1000;
 const points=pointsFor(t,brisk);
 state.active=null;
 state.done=state.done&&typeof state.done==='object'?state.done:{};
 state.done[t.id]=(state.done[t.id]||0)+1;
 state.total=(Number.isFinite(state.total)?state.total:0)+points;
 if(Array.isArray(state.offered))state.offered=state.offered.filter(id=>id!==t.id);
 return {type:'delivered',errand:t,who:t.receiver,line:t.thanks,brisk,points};
}

/** Seconds of brisk bonus left while carrying (negative once it has run out), or null before pickup. */
export function briskRemaining(state,nowMs){
 const a=state?.active,t=a&&TEMPLATE_BY_ID.get(a.id);
 if(!t||a.stage!=='carry'||!Number.isFinite(a.startedAt)||!Number.isFinite(nowMs))return null;
 return t.briskSeconds-(nowMs-a.startedAt)/1000;
}

/** Set the errand aside, with no penalty; it stays on today's list to take again. */
export function abandonErrand(state){
 if(!state?.active)return false;
 state.active=null;
 return true;
}
