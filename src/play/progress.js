/**
 * The island game loop's progression: goodwill points, levels and their titles, cosmetic unlocks, achievements and
 * the daily streak. Pure data and functions (no DOM, no three.js), so node can test it (tests/play-progress.test.mjs).
 *
 * The points are **Kukuru**, the Okinawan word for heart, mind and good feeling (Japanese kokoro). The island's own
 * word, like Minato Machi, and a warm one: what the town gives back is goodwill, not money (the wallet keeps yen) and
 * not the residents' friendship hearts (the conversation title's `data-hearts`), which "Hearts" would have collided
 * with. Players read it as "Kukuru · island goodwill" the first time (CURRENCY.gloss).
 *
 * The calendar day is the device's own local date (AGENTS.md, the owner's ruling of 26 October 2026: "they use normal
 * date device date"), as src/town-clock.js keeps it. src/progression/soft-quests.js keys its nudges on the
 * Europe/Stockholm date instead; the streak does not follow it, because a player in Okinawa or anywhere else should see
 * their streak turn over at their own midnight. deviceDayKey() gives the key; visitDay() takes any YYYY-MM-DD key.
 *
 * Everything here mutates the progress object it is given (the save keeps it) and returns what changed, so the HUD can
 * show it: award() -> {added, total, levelUp, newAchievements}.
 */

export const PROGRESS_VERSION=1;

/** The goodwill the island gives. `glyph` is drawn before the number in toasts. */
export const CURRENCY=Object.freeze({name:'Kukuru',gloss:'island goodwill',glyph:'♥'});

export const MAX_LEVEL=20;

/**
 * Points needed to reach each level, index = level (index 0 unused, level 1 starts at 0). A gentle curve: 40 per level
 * plus 6 per level squared, rounded to fives. Level 2 comes after two or three errands (45), level 10 after about a
 * week of easy play (845), level 20 (2925) after the whole stamp card, a hundred-odd errands and the keepsakes.
 */
export const LEVEL_POINTS=Object.freeze([0,...Array.from({length:MAX_LEVEL},(_,i)=>Math.round((40*i+6*i*i)/5)*5)]);

/** One title for each level: a newcomer becoming one of the island's own. */
export const LEVEL_TITLES=Object.freeze([
 '',
 'Newcomer',             // 1
 'Friendly Stranger',    // 2
 'Familiar Face',        // 3
 'Helping Hand',         // 4
 'Good Neighbour',       // 5
 'Corner-Shop Regular',  // 6
 'Trusted Courier',      // 7
 'Harbour Friend',       // 8
 'Lane Wanderer',        // 9
 'Town Favourite',       // 10
 'Festival Helper',      // 11
 'Shisa\'s Friend',      // 12
 'Coral Coast Rambler',  // 13
 'Lantern Bearer',       // 14
 'Island Storyteller',   // 15
 'Warm Welcome',         // 16
 'Kind Heart of Minato', // 17
 'Pillar of the Town',   // 18
 'Minato\'s Own',        // 19
 'Island Treasure',      // 20
]);

/**
 * Cosmetic unlocks, one or none per level: covers for the stamp card and journal (play-hud.css
 * `.play-journal[data-cover=...]`). The newest cover unlocked is the one shown. The World has no rideable bicycle and
 * the pocket camera's frames are its own, so only what the journal can show is offered.
 */
export const UNLOCKS=Object.freeze([
 {id:'cover-sea-glass',level:2,kind:'cover',name:'Sea-glass cover',description:'A pale sea-glass blue cover for your stamp card.'},
 {id:'cover-pandanus',level:4,kind:'cover',name:'Pandanus cover',description:'A woven pandanus-leaf cover, sun-warmed and green.'},
 {id:'cover-hibiscus',level:6,kind:'cover',name:'Hibiscus cover',description:'A warm hibiscus-red stamp card cover.'},
 {id:'cover-harbour',level:8,kind:'cover',name:'Harbour-night cover',description:'Deep harbour blue, like the quay after dark.'},
 {id:'cover-sunset',level:10,kind:'cover',name:'Sunset cover',description:'A sunset-gold stamp card cover.'},
 {id:'cover-coral',level:12,kind:'cover',name:'Coral cover',description:'Soft coral pink, from the reef past the breakwater.'},
 {id:'cover-bingata',level:15,kind:'cover',name:'Bingata cover',description:'A stamp card cover in bright bingata print.'},
 {id:'cover-lantern',level:18,kind:'cover',name:'Lantern cover',description:'Paper-lantern amber for evening walks.'},
 {id:'cover-treasure',level:20,kind:'cover',name:'Island Treasure cover',description:'A starred cover for the island\'s own treasure.'},
]);

/**
 * Keepsakes (achievements). Each `test(s)` reads the stats view: the counters recordStat() keeps, plus `level`,
 * `points`, `streak`, `bestStreak` and `daysVisited`. `reward` is a small Kukuru gift given once.
 * The stat keys the game records (see STAT_KEYS) are the integrator's contract.
 */
export const ACHIEVEMENTS=Object.freeze([
 {id:'first-stamp',name:'First Stamp',description:'Press your first stamp on the card.',reward:5,test:s=>s.stamps>=1},
 {id:'stamp-halfway',name:'Halfway Round',description:'Collect nine stamps.',reward:10,test:s=>s.stamps>=9},
 {id:'quarter-stamped',name:'A Quarter Stamped',description:'Collect every stamp in one quarter.',reward:10,test:s=>s.quartersComplete>=1},
 {id:'stamp-card-full',name:'Full Stamp Card',description:'Collect every stamp on the island.',reward:30,test:s=>s.stampCardsComplete>=1},
 {id:'first-errand',name:'First Delivery',description:'Finish your first errand.',reward:5,test:s=>s.errands>=1},
 {id:'errands-10',name:'Ten Kind Errands',description:'Finish ten errands.',reward:15,test:s=>s.errands>=10},
 {id:'errands-50',name:'The Town\'s Courier',description:'Finish fifty errands.',reward:30,test:s=>s.errands>=50},
 {id:'brisk-5',name:'Brisk and Cheerful',description:'Finish five errands briskly.',reward:10,test:s=>s.briskErrands>=5},
 {id:'streak-3',legacy:true,name:'Three Days Running',description:'Visit the island three days in a row.',reward:10,test:s=>s.bestStreak>=3},
 {id:'streak-7',legacy:true,name:'A Week on the Island',description:'Visit seven days in a row.',reward:20,test:s=>s.bestStreak>=7},
 {id:'days-30',legacy:true,name:'A Month of Mornings',description:'Visit on thirty different days.',reward:30,test:s=>s.daysVisited>=30},
 {id:'quarters-all',name:'Every Corner',description:'Stamp every quarter of the town.',reward:20,test:s=>s.quartersComplete>=5},
 {id:'walk-5k',legacy:true,name:'Sandal Miles',description:'Walk five kilometres in all.',reward:10,test:s=>s.walkedMetres>=5000},
 {id:'walk-20k',legacy:true,name:'Island Legs',description:'Walk twenty kilometres in all.',reward:15,test:s=>s.walkedMetres>=20000},
 {id:'level-10',name:'Town Favourite',description:'Reach level 10.',reward:0,test:s=>s.level>=10},
]);

/**
 * The counters the game should record with recordStat(progress,key,n). Others are kept too (any finite number), but
 * these are the ones the keepsakes read:
 * - stamps: +1 for each new stamp; quartersComplete: +1 when a quarter's last stamp is pressed;
 *   stampCardsComplete: +1 (once) when the whole card is full.
 * - errands: +1 for each delivered errand; briskErrands: +1 when it earned the brisk bonus.
 * - walkedMetres: metres travelled on foot (add them in batches, say every 50 m, not every frame).
 * streak, bestStreak and daysVisited are kept by visitDay(); level and points by award().
 */
export const STAT_KEYS=Object.freeze(['stamps','quartersComplete','stampCardsComplete','errands','briskErrands','walkedMetres']);

const ACHIEVEMENT_IDS=new Set(ACHIEVEMENTS.map(a=>a.id));
const DAY_RE=/^(\d{4})-(\d{2})-(\d{2})$/;
const MAX_AWARD=1000,MAX_POINTS=1e7,MAX_STATS=64,HISTORY=20;

const whole=(v,max=Number.MAX_SAFE_INTEGER)=>{const n=Number(v);return Number.isFinite(n)&&n>0?Math.min(max,Math.floor(n)):0;};
const finite=v=>{const n=Number(v);return Number.isFinite(n)&&n>=0?Math.min(n,1e12):0;};
const validDay=key=>{
 const m=typeof key==='string'&&DAY_RE.exec(key);if(!m)return null;
 const t=Date.UTC(+m[1],+m[2]-1,+m[3]),d=new Date(t);
 return d.getUTCFullYear()===+m[1]&&d.getUTCMonth()===+m[2]-1&&d.getUTCDate()===+m[3]?t:null;
};

/** The device's local calendar day, 'YYYY-MM-DD' (the device-calendar ruling; see the top of this file). */
export function deviceDayKey(date=new Date()){
 return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}

/** Whole calendar days from one day key to another (null if either is not a real date). */
export function daysBetween(fromKey,toKey){
 const a=validDay(fromKey),b=validDay(toKey);
 return a===null||b===null?null:Math.round((b-a)/86400000);
}

/** The level a points total has reached, 1..MAX_LEVEL. */
export function levelFor(points){
 const p=whole(points);let level=1;
 while(level<MAX_LEVEL&&p>=LEVEL_POINTS[level+1])level++;
 return level;
}

/** The title of a level (clamped to 1..MAX_LEVEL). */
export function titleFor(level){
 const l=Math.min(MAX_LEVEL,Math.max(1,Math.floor(Number(level))||1));
 return LEVEL_TITLES[l];
}

/** Points at which the level after `level` begins; null at the top level. */
export function nextLevelAt(level){
 const l=Math.min(MAX_LEVEL,Math.max(1,Math.floor(Number(level))||1));
 return l>=MAX_LEVEL?null:LEVEL_POINTS[l+1];
}

/** Unlocks earned on the way from level `from` (exclusive) to `to` (inclusive). */
export function unlocksBetween(from,to){return UNLOCKS.filter(u=>u.level>from&&u.level<=to);}

/** A fresh progress record. */
export function newProgress(){
 return {version:PROGRESS_VERSION,points:0,level:1,stats:{},achievements:{},unlocked:[],
  streak:{count:0,best:0,lastDay:null,days:0},history:[]};
}

/**
 * Anything (a save, null, a string, an old or tampered record) -> a sound progress record. The level and unlocks are
 * worked out again from the points, never trusted; unknown keepsakes are dropped; stats keep finite non-negative numbers.
 */
export function normalizeProgress(raw){
 const p=newProgress();
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return p;
 p.points=whole(raw.points,MAX_POINTS);
 p.level=levelFor(p.points);
 p.unlocked=unlocksBetween(0,p.level).map(u=>u.id);
 if(raw.stats&&typeof raw.stats==='object'&&!Array.isArray(raw.stats)){
  for(const [k,v] of Object.entries(raw.stats).slice(0,MAX_STATS))if(/^[a-zA-Z][\w-]{0,39}$/.test(k))p.stats[k]=finite(v);
 }
 if(raw.achievements&&typeof raw.achievements==='object'&&!Array.isArray(raw.achievements)){
  for(const [id,when] of Object.entries(raw.achievements))if(ACHIEVEMENT_IDS.has(id))p.achievements[id]=validDay(when)!==null?when:true;
 }
 const s=raw.streak&&typeof raw.streak==='object'?raw.streak:{};
 p.streak.lastDay=validDay(s.lastDay)!==null?s.lastDay:null;
 p.streak.count=p.streak.lastDay?Math.max(1,whole(s.count,100000)):0;
 p.streak.best=Math.max(p.streak.count,whole(s.best,100000));
 p.streak.days=Math.max(p.streak.lastDay?1:0,whole(s.days,100000));
 if(Array.isArray(raw.history))p.history=raw.history.filter(h=>h&&typeof h==='object').slice(-HISTORY).map(h=>({
  points:whole(h.points,MAX_AWARD),reason:typeof h.reason==='string'?h.reason.slice(0,80):'',kind:typeof h.kind==='string'?h.kind.slice(0,24):'',
 }));
 return p;
}

/** What the keepsakes read: the counters plus level, points and the streak's numbers. */
export function statsView(progress){
 const s=progress.stats||{};
 return new Proxy({},{get:(_,k)=>{
  if(k==='level')return progress.level;
  if(k==='points')return progress.points;
  if(k==='streak')return progress.streak?.count||0;
  if(k==='bestStreak')return progress.streak?.best||0;
  if(k==='daysVisited')return progress.streak?.days||0;
  return typeof k==='string'&&Number.isFinite(s[k])?s[k]:0;
 }});
}

/** Adds points with no keepsake check; returns the level-up (or null). */
function addPoints(progress,n){
 const from=progress.level;
 progress.points=Math.min(MAX_POINTS,progress.points+n);
 progress.level=levelFor(progress.points);
 if(progress.level===from)return null;
 const unlocks=unlocksBetween(from,progress.level);
 for(const u of unlocks)if(!progress.unlocked.includes(u.id))progress.unlocked.push(u.id);
 return {from,to:progress.level,title:titleFor(progress.level),unlocks};
}

/** Merges two level-ups into the span they cover together. */
const joinLevelUps=(a,b)=>!a?b:!b?a:{from:a.from,to:b.to,title:b.title,unlocks:[...a.unlocks,...b.unlocks]};

/**
 * Gives every keepsake whose test now passes, with its Kukuru gift. Repeats until nothing new is earned (a gift can
 * lift the level, and `level-10` reads the level). Returns {newAchievements, levelUp}.
 */
export function checkAchievements(progress,dayKey=deviceDayKey()){
 const earned=[];let levelUp=null;
 for(let pass=0;pass<ACHIEVEMENTS.length;pass++){
  const view=statsView(progress);
  const fresh=ACHIEVEMENTS.filter(a=>!a.legacy&&!progress.achievements[a.id]&&a.test(view));
  if(!fresh.length)break;
  for(const a of fresh){
   progress.achievements[a.id]=validDay(dayKey)!==null?dayKey:true;
   earned.push({id:a.id,name:a.name,description:a.description,reward:a.reward});
   if(a.reward)levelUp=joinLevelUps(levelUp,addPoints(progress,a.reward));
  }
 }
 return {newAchievements:earned,levelUp};
}

/**
 * Gives Kukuru for something done. `points` is clamped to a whole 0..1000; `reason` is what the toast says
 * ("Brisk delivery!"), `kind` a short tag for the history ('errand', 'stamp', 'daily' ...).
 * Returns {added, total, levelUp:{from,to,title,unlocks}|null, newAchievements:[{id,name,description,reward}]}.
 * A level-up's `to` and `title` include any keepsake gifts given in the same call.
 */
export function award(progress,{points=0,reason='',kind='',dayKey}={}){
 const added=whole(points,MAX_AWARD);
 let levelUp=added?addPoints(progress,added):null;
 if(added){
  progress.history.push({points:added,reason:String(reason).slice(0,80),kind:String(kind).slice(0,24)});
  if(progress.history.length>HISTORY)progress.history.splice(0,progress.history.length-HISTORY);
 }
 const check=checkAchievements(progress,dayKey);
 levelUp=joinLevelUps(levelUp,check.levelUp);
 return {added,total:progress.points,levelUp,newAchievements:check.newAchievements};
}

/**
 * Adds `n` (default 1) to a counter and gives any keepsake it completes. Returns
 * {value, levelUp, newAchievements}. Non-finite or negative `n` adds nothing.
 */
export function recordStat(progress,key,n=1,dayKey){
 if(typeof key!=='string'||!/^[a-zA-Z][\w-]{0,39}$/.test(key))return {value:0,levelUp:null,newAchievements:[]};
 const add=finite(n);
 if(!(key in progress.stats)&&Object.keys(progress.stats).length>=MAX_STATS)return {value:0,levelUp:null,newAchievements:[]};
 progress.stats[key]=finite((progress.stats[key]||0)+add);
 const check=checkAchievements(progress,dayKey);
 return {value:progress.stats[key],...check};
}

/**
 * The player is here on `dayKey` (deviceDayKey() by default). The first visit of a day carries the streak on from
 * yesterday, or starts it again at 1 after a gap; a later visit the same day changes nothing. A day key earlier than
 * the last one (the device clock went back) neither breaks nor extends the streak.
 * Returns {streak, firstVisitToday, levelUp, newAchievements}.
 */
export function visitDay(progress,dayKey=deviceDayKey()){
 const s=progress.streak;
 if(validDay(dayKey)===null)return {streak:s.count,firstVisitToday:false,levelUp:null,newAchievements:[]};
 const gap=s.lastDay?daysBetween(s.lastDay,dayKey):null;
 if(gap!==null&&gap<=0)return {streak:s.count,firstVisitToday:false,levelUp:null,newAchievements:[]};
 s.count=gap===1?s.count+1:1;
 s.best=Math.max(s.best,s.count);
 s.days+=1;
 s.lastDay=dayKey;
 const check=checkAchievements(progress,dayKey);
 return {streak:s.count,firstVisitToday:true,...check};
}

/** A small welcome gift for the first visit of a day: 10, plus 2 for each day of streak up to five more. */
export function dailyWelcome(streak){return 10+2*Math.min(5,Math.max(0,whole(streak)-1));}

/** What the HUD's level badge shows: {level,title,points,into,span,next}. At the top level span is 0. */
export function progressView(progress){
 const level=progress.level,base=LEVEL_POINTS[level],next=nextLevelAt(level);
 return {level,title:titleFor(level),points:progress.points,into:progress.points-base,span:next===null?0:next-base,next};
}

/** Every keepsake with whether it is earned, for the journal. */
export function achievementList(progress){
 return ACHIEVEMENTS.filter(a=>!a.legacy||progress.achievements[a.id]).map(a=>({id:a.id,name:a.name,description:a.description,reward:a.reward,earned:!!progress.achievements[a.id]}));
}
