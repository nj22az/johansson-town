// The island game loop's progression (src/play/progress.js) and its HUD (src/play/play-hud.js, on a tiny fake DOM).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
 CURRENCY,MAX_LEVEL,LEVEL_POINTS,LEVEL_TITLES,UNLOCKS,ACHIEVEMENTS,STAT_KEYS,
 newProgress,normalizeProgress,award,recordStat,levelFor,titleFor,nextLevelAt,visitDay,deviceDayKey,daysBetween,
 progressView,achievementList,dailyWelcome,
} from '../src/play/progress.js';
import {createPlayHud,formatDistance,PLAY_MOTION} from '../src/play/play-hud.js';

test('levels climb gently and every level has its own warm title',()=>{
 assert.equal(LEVEL_POINTS.length,MAX_LEVEL+1);
 assert.equal(LEVEL_POINTS[1],0);
 for(let l=2;l<=MAX_LEVEL;l++){
  assert.ok(LEVEL_POINTS[l]>LEVEL_POINTS[l-1],`level ${l} needs more than level ${l-1}`);
  if(l>2)assert.ok(LEVEL_POINTS[l]-LEVEL_POINTS[l-1]>=LEVEL_POINTS[l-1]-LEVEL_POINTS[l-2],`the step to ${l} does not shrink`);
  assert.equal(LEVEL_POINTS[l]%5,0);
 }
 assert.ok(LEVEL_POINTS[2]<=60,'the first level comes quickly');
 assert.ok(LEVEL_POINTS[MAX_LEVEL]<5000,'the top is reachable');
 const titles=LEVEL_TITLES.slice(1);
 assert.equal(titles.length,MAX_LEVEL);
 assert.equal(new Set(titles).size,MAX_LEVEL,'titles are unique');
 for(const t of titles)assert.match(t,/^[A-Z][A-Za-z' -]+$/);
 for(const t of titles)assert.doesNotMatch(t,/soldier|captain|commander|warrior|general|slayer|hunter|knight/i);
 assert.equal(titleFor(1),'Newcomer');assert.equal(titleFor(MAX_LEVEL),'Island Treasure');
 assert.equal(titleFor(0),'Newcomer');assert.equal(titleFor(99),'Island Treasure');assert.equal(titleFor('junk'),'Newcomer');
 assert.equal(CURRENCY.name,'Kukuru');
});

test('levelFor, nextLevelAt and progressView agree at every boundary',()=>{
 let last=1;
 for(let p=0;p<=LEVEL_POINTS[MAX_LEVEL]+500;p+=5){const l=levelFor(p);assert.ok(l>=last);last=l;}
 for(let l=1;l<=MAX_LEVEL;l++){
  assert.equal(levelFor(LEVEL_POINTS[l]),l);
  if(l>1)assert.equal(levelFor(LEVEL_POINTS[l]-1),l-1);
  assert.equal(nextLevelAt(l),l===MAX_LEVEL?null:LEVEL_POINTS[l+1]);
 }
 assert.equal(levelFor(-5),1);assert.equal(levelFor(NaN),1);assert.equal(levelFor(1e9),MAX_LEVEL);
 const p=newProgress();award(p,{points:LEVEL_POINTS[3]+7});
 assert.deepEqual(progressView(p),{level:3,title:'Familiar Face',points:LEVEL_POINTS[3]+7,into:7,span:LEVEL_POINTS[4]-LEVEL_POINTS[3],next:LEVEL_POINTS[4]});
});

test('unlocks and keepsakes are well-formed data',()=>{
 const ids=new Set();
 for(const u of UNLOCKS){
  assert.match(u.id,/^[a-z][a-z0-9-]+$/);assert.ok(!ids.has(u.id));ids.add(u.id);
  assert.ok(u.level>=2&&u.level<=MAX_LEVEL);assert.ok(['bell','frame','cover','bike'].includes(u.kind));
  assert.ok(u.name&&u.description);
 }
 const aIds=new Set();
 for(const a of ACHIEVEMENTS){
  assert.match(a.id,/^[a-z][a-z0-9-]+$/);assert.ok(!aIds.has(a.id));aIds.add(a.id);
  assert.equal(typeof a.test,'function');assert.ok(a.name&&a.description);assert.ok(a.reward>=0);
  assert.equal(a.test(new Proxy({},{get:()=>0})),false,`${a.id} is not earned by nothing`);
 }
 for(const k of STAT_KEYS)assert.ok(ACHIEVEMENTS.some(a=>String(a.test).includes(k)),`${k} is read by a keepsake`);
});

test('award adds points, reports a level-up with its title and unlocks, and keeps a short history',()=>{
 const p=newProgress();
 const small=award(p,{points:20,reason:'Bento delivered',kind:'errand'});
 assert.deepEqual([small.added,small.total,small.levelUp],[20,20,null]);
 const big=award(p,{points:LEVEL_POINTS[4]-20,reason:'Brisk delivery!',kind:'errand'});
 assert.equal(big.levelUp.from,1);assert.equal(big.levelUp.to,4);assert.equal(big.levelUp.title,'Helping Hand');
 assert.deepEqual(big.levelUp.unlocks.map(u=>u.id),['cover-sea-glass','cover-pandanus']);
 assert.deepEqual(p.unlocked,['cover-sea-glass','cover-pandanus']);
 assert.equal(p.history.at(-1).reason,'Brisk delivery!');
 for(const junk of [-10,NaN,'x',undefined,Infinity])assert.equal(award(p,{points:junk}).added,0);
 assert.equal(award(p,{points:99999}).added,1000,'one award is capped');
 for(let i=0;i<40;i++)award(p,{points:1});
 assert.equal(p.history.length,20);
});

test('keepsakes come from stats, once each, with their gift',()=>{
 const p=newProgress(),day='2026-12-09';
 const first=recordStat(p,'stamps',1,day);
 assert.deepEqual(first.newAchievements.map(a=>a.id),['first-stamp']);
 assert.equal(p.points,5);assert.equal(p.achievements['first-stamp'],day);
 assert.deepEqual(recordStat(p,'stamps',1,day).newAchievements,[],'not twice');
 let earned=[];
 for(let i=0;i<10;i++)earned.push(...recordStat(p,'errands',1,day).newAchievements.map(a=>a.id));
 assert.deepEqual(earned,['first-errand','errands-10']);
 assert.deepEqual(recordStat(p,'walkedMetres',20000,day).newAchievements.map(a=>a.id),['walk-5k','walk-20k']);
 assert.deepEqual(recordStat(p,'quartersComplete',5,day).newAchievements.map(a=>a.id),['quarter-stamped','quarters-all']);
 // Level 10 is itself a keepsake: a big award earns it in the same call.
 const r=award(p,{points:LEVEL_POINTS[10]-p.points,dayKey:day});
 assert.equal(r.levelUp.to,10);assert.ok(r.newAchievements.some(a=>a.id==='level-10'));
 assert.equal(recordStat(p,'stamps',NaN).value,2,'junk adds nothing');
 assert.equal(recordStat(p,'',1).value,0);
 assert.equal(achievementList(p).filter(a=>a.earned).length,Object.keys(p.achievements).length);
});

test('the streak carries over consecutive days, ignores repeat visits and restarts after a gap',()=>{
 const p=newProgress();
 assert.deepEqual(pick(visitDay(p,'2026-12-30')),{streak:1,firstVisitToday:true});
 assert.deepEqual(pick(visitDay(p,'2026-12-30')),{streak:1,firstVisitToday:false});
 assert.equal(visitDay(p,'2026-12-31').streak,2);
 const third=visitDay(p,'2027-01-01');
 assert.equal(third.streak,3,'across the new year');
 assert.ok(third.newAchievements.some(a=>a.id==='streak-3'));
 assert.equal(visitDay(p,'2027-01-04').streak,1,'a gap of two days starts again');
 assert.equal(p.streak.best,3);assert.equal(p.streak.days,4);
 assert.deepEqual(pick(visitDay(p,'2026-11-01')),{streak:1,firstVisitToday:false},'a clock set back changes nothing');
 assert.deepEqual(pick(visitDay(p,'2027-02-30')),{streak:1,firstVisitToday:false},'not a date');
 // Leap day.
 const q=newProgress();visitDay(q,'2028-02-28');assert.equal(visitDay(q,'2028-02-29').streak,2);assert.equal(visitDay(q,'2028-03-01').streak,3);
 assert.equal(daysBetween('2028-02-28','2028-03-01'),2);
 assert.match(deviceDayKey(new Date(2026,0,5,23,59)),/^2026-01-05$/);
 assert.equal(dailyWelcome(1),10);assert.equal(dailyWelcome(3),14);assert.equal(dailyWelcome(50),20);
});
const pick=({streak,firstVisitToday})=>({streak,firstVisitToday});

test('normalizeProgress turns junk into a sound record and never trusts a saved level',()=>{
 for(const junk of [null,undefined,'x',42,[],{points:'lots'}]){
  const p=normalizeProgress(junk);
  assert.equal(p.points,0);assert.equal(p.level,1);assert.deepEqual(p.unlocked,[]);assert.equal(p.streak.count,0);
 }
 const p=normalizeProgress({points:LEVEL_POINTS[5]+3,level:20,unlocked:['cover-treasure'],
  stats:{stamps:4,errands:-3,bad:NaN,'no spaces':1,__proto__x:2},achievements:{'first-stamp':'2026-12-01','made-up':true,'errands-10':42},
  streak:{count:'7',best:2,lastDay:'2026-12-08',days:9},history:[{points:5,reason:'ok'},null,'x']});
 assert.equal(p.level,5);assert.equal(p.points,LEVEL_POINTS[5]+3);
 assert.deepEqual(p.unlocked,UNLOCKS.filter(u=>u.level<=5).map(u=>u.id));
 assert.equal(p.stats.stamps,4);assert.equal(p.stats.errands,0);assert.equal(p.stats.bad,0);assert.ok(!('no spaces' in p.stats));
 assert.deepEqual(p.achievements,{'first-stamp':'2026-12-01','errands-10':true});
 assert.deepEqual(p.streak,{count:7,best:7,lastDay:'2026-12-08',days:9});
 assert.equal(p.history.length,1);
 assert.equal(visitDay(p,'2026-12-09').streak,8);
 const bad=normalizeProgress({streak:{count:5,lastDay:'yesterday'}});assert.equal(bad.streak.count,0);
 // A round trip through JSON keeps everything.
 assert.deepEqual(normalizeProgress(JSON.parse(JSON.stringify(p))),p);
});

// ---------- the HUD, on a tiny fake DOM ----------
class FakeElement{
 constructor(doc,tag){this.ownerDocument=doc;this.tagName=tag.toUpperCase();this.children=[];this.parentNode=null;this.attributes={};this.dataset={};this.style={};
  this.listeners={};this._text='';this.innerHTML='';this.hidden=false;
  const cls=new Set();this.classList={add:(...c)=>c.forEach(x=>cls.add(x)),remove:(...c)=>c.forEach(x=>cls.delete(x)),contains:c=>cls.has(c),
   toggle:(c,on=!cls.has(c))=>(on?cls.add(c):cls.delete(c),on)};this._cls=cls;}
 set className(v){this._cls.clear();String(v).split(/\s+/).filter(Boolean).forEach(c=>this._cls.add(c));}
 get className(){return [...this._cls].join(' ');}
 setAttribute(k,v){this.attributes[k]=String(v);if(k==='id')this.id=String(v);}
 getAttribute(k){return this.attributes[k]??null;}
 append(...nodes){for(const n of nodes){n.remove?.();n.parentNode=this;this.children.push(n);}}
 remove(){if(this.parentNode){const c=this.parentNode.children;c.splice(c.indexOf(this),1);this.parentNode=null;}}
 set textContent(v){this.children.forEach(c=>c.parentNode=null);this.children=[];this._text=String(v);}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
 addEventListener(t,fn){(this.listeners[t]||=[]).push(fn);}
 removeEventListener(t,fn){this.listeners[t]=(this.listeners[t]||[]).filter(f=>f!==fn);}
 click(){for(const fn of this.listeners.click||[])fn({target:this,type:'click'});this.parentNode?.bubble({target:this,type:'click'});}
 bubble(e){for(const fn of this.listeners[e.type]||[])fn(e);this.parentNode?.bubble(e);}
 focus(){this.ownerDocument.activeElement=this;}
 getContext(){return this.tagName==='CANVAS'?{scale(){},drawn:0}:null;}
 *walk(){for(const c of this.children){yield c;yield* c.walk();}}
 querySelectorAll(sel){return [...this.walk()].filter(e=>e.tagName===sel.toUpperCase());}
 find(pred){return [...this.walk()].find(pred);}
 findAll(pred){return [...this.walk()].filter(pred);}
}
function fakeDocument(){
 const doc={listeners:{},createElement:tag=>new FakeElement(doc,tag),
  addEventListener(t,fn){(doc.listeners[t]||=[]).push(fn);},removeEventListener(t,fn){doc.listeners[t]=(doc.listeners[t]||[]).filter(f=>f!==fn);},
  key(code,extra={}){const e={code,target:doc.activeElement,preventDefault(){},stopPropagation(){this.stopped=true;},...extra};for(const fn of doc.listeners.keydown||[])fn(e);return e;}};
 doc.body=new FakeElement(doc,'body');doc.documentElement=new FakeElement(doc,'html');doc.activeElement=doc.body;
 return doc;
}
function fakeClock(){
 let now=0,next=1;const jobs=new Map();
 return {schedule:(fn,ms)=>{const id=next++;jobs.set(id,{fn,at:now+ms});return id;},cancel:id=>jobs.delete(id),
  advance(ms){const end=now+ms;for(;;){const due=[...jobs].filter(([,j])=>j.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!due)break;jobs.delete(due[0]);now=due[1].at;due[1].fn();}now=end;},
  get pending(){return jobs.size;}};
}
const byClass=(root,c)=>root.findAll(e=>e.classList.contains(c));

test('formatDistance rounds so the chip does not flicker',()=>{
 assert.equal(formatDistance(143),'140 m');assert.equal(formatDistance(3),'here');assert.equal(formatDistance(23),'25 m');assert.equal(formatDistance(6),'5 m');assert.equal(formatDistance(1234),'1.2 km');
 assert.equal(formatDistance(undefined),'');assert.equal(formatDistance(-1),'');
 for(const k of ['normal','slow','exit','fast'])assert.ok(PLAY_MOTION[k]>=100&&PLAY_MOTION[k]<=400,`${k} is within the standard's 100–400 ms`);
});

test('the play HUD builds, shows the objective and progress, queues rewards and opens the journal',()=>{
 const doc=fakeDocument(),clock=fakeClock(),accepted=[],journal=[],setAside=[];
 const hud=createPlayHud({doc,schedule:clock.schedule,cancel:clock.cancel,reducedMotion:false,
  onAcceptErrand:id=>accepted.push(id),onSetAsideErrand:id=>setAside.push(id),onJournal:o=>journal.push(o)});
 const host=doc.body.children[0];
 assert.equal(host.id,'playHud');

 const chip=host.find(e=>e.id==='playObjective');
 assert.equal(chip.hidden,true);
 hud.setObjective({text:'Bring the bento to the Harbour Office',distance:143,bearing:Math.PI/2,icon:'errand'});
 assert.equal(chip.hidden,false);
 assert.match(chip.textContent,/Harbour Office· 140 m/);
 assert.equal(byClass(host,'play-compass')[0].style.transform,'rotate(90deg)');
 hud.clearObjective();assert.equal(chip.hidden,true);

 const p=newProgress();award(p,{points:60});
 hud.setProgress(progressView(p));
 const badge=host.find(e=>e.id==='playBadge');
 assert.equal(badge.textContent,'Journal');
 assert.equal(badge.getAttribute('aria-label'),'Open the island journal');
 assert.match(byClass(host,'play-journal-level')[0].textContent,/Level 2 · Friendly Stranger/);

 // Rewards: a toast, a keepsake card, then the level-up card after it.
 const result=award(newProgress(),{points:LEVEL_POINTS[3]});
 hud.showAward(result,{points:LEVEL_POINTS[3],reason:'Brisk delivery!'});
 hud.achievement({name:'First Stamp',description:'Press your first stamp.',reward:5});
 const toasts=host.find(e=>e.id==='playToasts');
 assert.equal(toasts.children.length,1);
 assert.match(toasts.textContent,/^\+\d+ Kukuru · Brisk delivery!$/);
 const cards=host.find(e=>e.id==='playCards');
 assert.match(cards.textContent,/Level 3Familiar Face/);
 assert.match(cards.textContent,/Sea-glass cover/);
 cards.children[0].click();clock.advance(PLAY_MOTION.exit);
 assert.match(cards.textContent,/Keepsake · \+5 KukuruFirst Stamp/,'the next card follows a tap');
 clock.advance(PLAY_MOTION.cardStay+PLAY_MOTION.exit+PLAY_MOTION.toastStay);
 assert.equal(cards.children.length,0);assert.equal(toasts.children.length,0,'everything leaves on its own');
 for(let i=0;i<5;i++)hud.toast({points:5,reason:`Stamp ${i}`});
 assert.equal(toasts.children.length,3,'three at a time, the rest wait');
 clock.advance(PLAY_MOTION.toastStay+PLAY_MOTION.exit);assert.equal(toasts.children.length,2);

 // The journal: stamps drawn by their own module, errands with Accept, keepsakes.
 let drawn=0;
 hud.setStamps([
  {id:'a',name:'Lighthouse',quarter:'Harbour',collected:true,drawFace:(ctx,size)=>{assert.equal(size,64);drawn++;}},
  {id:'b',name:'Fish Market',quarter:'Harbour',collected:false,drawFace:()=>{drawn++;}},
  {id:'c',name:'Old Well',quarter:'Kitahama',collected:true,drawFace:()=>{throw new Error('broken');}},
 ]);
 assert.equal(drawn,1,'only collected stamps are drawn, and a broken face is survived');
 assert.match(host.find(e=>e.id==='playPage-stamps').textContent,/2 of 3 stamps collected.*Harbour · 1\/2.*Kitahama · 1\/1/);
 const errands=[{id:'e1',title:'Bento for the Harbour Office',from:'Sakura',to:'Harbour Office',points:20,brisk:true},
  {id:'e3',title:'Soap for the onsen',detail:'Carrying to the onsen',points:15,brisk:true,briskLabel:'brisk bonus: 42s left',state:'active'},
  {id:'e2',title:'Letters',state:'done'}];
 hud.setErrands(errands);
 assert.match(host.find(e=>e.id==='playPage-errands').textContent,/brisk bonus: 42s left/,'the active errand says how long the brisk bonus has');
 const aside=host.find(e=>e.classList.contains('play-set-aside'));
 assert.equal(aside.tagName,'BUTTON');assert.match(aside.getAttribute('aria-label'),/Set aside: Soap/);
 hud.setErrands(errands.map(e=>e.id==='e3'?{...e,detail:'Carrying to the bathhouse',briskLabel:'brisk bonus: 41s left'}:e));
 assert.match(host.find(e=>e.id==='playPage-errands').textContent,/Carrying to the bathhouse.*41s left/);
 assert.equal(host.find(e=>e.classList.contains('play-set-aside')),aside);
 aside.click();assert.deepEqual(setAside,['e3'],'an active errand can be set aside from the journal');
 hud.setAchievements(achievementList(p));

 doc.key('KeyJ');
 assert.equal(hud.journalOpen,true);assert.deepEqual(journal,[true]);
 assert.equal(badge.getAttribute('aria-expanded'),'true');
 assert.equal(doc.activeElement.getAttribute('role'),'tab');
 hud.nextPage(1);assert.equal(hud.page,'errands');
 const accept=host.find(e=>e.classList.contains('play-accept'));
 assert.equal(accept.tagName,'BUTTON');assert.match(accept.getAttribute('aria-label'),/Accept: Bento/);
 accept.click();assert.deepEqual(accepted,['e1']);
 hud.moveFocus(1);assert.equal(doc.activeElement,accept,'the d-pad reaches the Accept button');
 assert.ok(doc.key('KeyW').stopped,'walk keys stay with the open journal');
 doc.key('Escape');
 assert.equal(hud.journalOpen,false);assert.deepEqual(journal,[true,false]);
 hud.openJournal('keepsakes');assert.equal(hud.page,'keepsakes');
 host.find(e=>e.id==='playJournalBackdrop').click();assert.equal(hud.journalOpen,false,'a tap outside closes it');
 doc.documentElement.classList.add('hud-photo');doc.key('KeyJ');assert.equal(hud.journalOpen,false,'not in photo mode');

 hud.destroy();
 assert.equal(doc.body.children.length,0);assert.equal(clock.pending,0);
 assert.equal((doc.listeners.keydown||[]).length,0);
});

test('walking, a welcome, stamps and a level change stay in the journal',async()=>{
 const {createPlay,restorePlay}=await import('../src/play/index.js');
 const {STAMPS}=await import('../src/play/stamps.js');
 const doc=fakeDocument(),state=restorePlay(),lines=[];
 const play=createPlay({doc,state,say:line=>lines.push(line)});
 try{
  for(const s of STAMPS.slice(0,6))play.update(.5,{x:s.x,z:s.z,yaw:0,minutes:600});
  assert.ok(state.progress.level>1);
  assert.ok(Object.keys(state.progress.achievements).length);
  assert.deepEqual(lines,[]);
  for(const id of ['playCards','playToasts'])assert.equal(doc.body.find(e=>e.id===id).children.length,0);
  assert.equal(doc.body.find(e=>e.id==='playObjective').hidden,true);
  play.openJournal();
  assert.ok(play.journalOpen);
  assert.match(byClass(doc.body,'play-journal-level')[0].textContent,new RegExp('Level '+state.progress.level+' '));
 }finally{play.dispose();}
});
