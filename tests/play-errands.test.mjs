import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
 ERRAND_TEMPLATES,ERRAND_PLACES,ERRANDS_PER_DAY,WALK_SPEED,errandPlace,errandTemplate,errandDayKey,dailyErrandIds,
 normalizeErrandState,offerErrands,acceptErrand,errandTarget,checkArrival,abandonErrand,briskRemaining,pointsFor,
} from '../src/play/errands.js';
import {PLACES,CAST_NAMES} from '../src/people/cast.js';
import {RETIRED} from '../src/people/roster.js';
import {MARKET_DOOR} from '../src/world/town-grid.js';
import {westShopDoor} from '../src/world/west-shops.js';
import {PORT_BUILDING} from '../src/world/port-building.js';
import {FISH_COUNTER} from '../src/world/fish-market.js';
import {KISSA_KEEPER} from '../src/commerce/kissa-higa.js';
import {SCHOOL} from '../src/world/school-layout.js';

const DAY='2026-12-09';
const near=(a,b,tol=.05)=>Math.abs(a-b)<=tol;

test('every errand runs between two distinct, open, staffed places of the town',()=>{
 assert.ok(ERRAND_TEMPLATES.length>=10);
 assert.ok(Object.isFrozen(ERRAND_TEMPLATES)&&ERRAND_TEMPLATES.every(Object.isFrozen));
 const ids=new Set();
 for(const t of ERRAND_TEMPLATES){
  assert.ok(!ids.has(t.id),'unique id '+t.id);ids.add(t.id);
  assert.notEqual(t.from,t.to,t.id);
  for(const [placeId,who] of [[t.from,t.giver],[t.to,t.receiver]]){
   const p=errandPlace(placeId),entry=PLACES[placeId];
   assert.ok(p,'known errand place '+placeId);
   assert.ok(entry,'cast.js PLACES has '+placeId);
   assert.ok(!entry.closed,placeId+' is not closed');
   assert.ok(entry.keepers.includes(who),who+' keeps '+placeId);
   assert.ok(CAST_NAMES.includes(who),who+' is in the live cast');
   assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.z));
  }
  assert.ok(t.metres>5,t.id+' is a real walk');
  assert.ok(t.briskSeconds>t.metres/WALK_SPEED,t.id+' brisk time is generous for a walk');
 }
});

test('no retired resident, closed counter or private home appears',()=>{
 const banned=/\b(Emi|Mai|Nakamura|Zenzai|Blue Coral|Higa Liquor|liquor shop|Postman|Barfly|Reiko|Dr Ken|Kakazu|Sakurai|Shimabukuro|Ōshiro|Kinjō|Harbour master|Gran Higa|Grandmother Higa)\b/;
 const retiredNames=RETIRED.flatMap(r=>[r.name,...r.was]);
 const homes=new Set(RETIRED.map(r=>r.home).filter(h=>!['clinic','izakaya'].includes(h)));
 for(const p of ERRAND_PLACES){
  assert.ok(!['zenzai','blue-coral','higa-liquor'].includes(p.id));
  assert.ok(!homes.has(p.id),p.id+' is no retired home');
  assert.ok(!/home|house|flat|kitahama|kitano/i.test(p.id),p.id+' is not a private home');
 }
 for(const t of ERRAND_TEMPLATES){
  const text=[t.item,t.ask,t.thanks,t.giver,t.receiver].join(' ');
  assert.doesNotMatch(text,banned,t.id);
  for(const n of retiredNames)if(n.length>3)assert.ok(!text.includes(n),t.id+' names retired '+n);
 }
});

test('lines are short, English and free of yen',()=>{
 for(const t of ERRAND_TEMPLATES)for(const line of [t.ask,t.thanks,t.item]){
  assert.ok(line.length<=70,t.id+': '+line);
  assert.doesNotMatch(line,/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|¥|\byen\b/u,t.id);
 }
});

test('copied door points match their sources',()=>{
 const at=id=>errandPlace(id);
 assert.ok(near(at('sakura').x,MARKET_DOOR[0])&&near(at('sakura').z,MARKET_DOOR[1]));
 const books=westShopDoor('frontrow');assert.ok(near(at('books').x,books[0])&&near(at('books').z,books[1]));
 assert.ok(near(at('port').x,PORT_BUILDING.hallDoor[0])&&near(at('port').z,PORT_BUILDING.hallDoor[2]));
 // The customer's side of the fish counter (okinawa/quarters.js: C.z + C.d/2 + .9).
 assert.ok(near(at('fish-auction').x,FISH_COUNTER.x)&&near(at('fish-auction').z,FISH_COUNTER.z+FISH_COUNTER.d/2+.9,.4));
 assert.ok(near(at('kissa-higa').x,KISSA_KEEPER.front[0])&&near(at('kissa-higa').z,KISSA_KEEPER.front[1]));
 // The clinic door on the town hall's field face, inside the clinic wing.
 const wing={minX:33.0,maxX:SCHOOL.building.maxX};
 assert.ok(at('clinic').x>=wing.minX&&at('clinic').x<=wing.maxX);
 assert.ok(near(at('clinic').z,SCHOOL.building.minZ-1.4));
});

test('three offers a day, deterministic from the day key, each from a different giver',()=>{
 const a=dailyErrandIds(DAY),b=dailyErrandIds(DAY);
 assert.deepEqual(a,b);
 assert.equal(a.length,ERRANDS_PER_DAY);
 assert.equal(new Set(a.map(id=>errandTemplate(id).from)).size,ERRANDS_PER_DAY);
 const keys=['2026-12-01','2026-12-02','2026-12-03','2026-12-04','2026-12-05','2026-12-06'];
 assert.ok(new Set(keys.map(k=>dailyErrandIds(k).join())).size>1,'the days differ');
 const s1=normalizeErrandState(null),s2=normalizeErrandState({});
 assert.deepEqual(offerErrands(s1,DAY).map(t=>t.id),offerErrands(s2,DAY).map(t=>t.id));
 assert.equal(s1.day,DAY);assert.deepEqual(s1.offered,a);
 offerErrands(s1,'2026-12-10');assert.deepEqual(s1.offered,dailyErrandIds('2026-12-10'));
});

test('the day key is the device local date',()=>{
 assert.equal(errandDayKey(new Date(2026,0,5,23,59)),'2026-01-05');
 assert.equal(errandDayKey(new Date(2028,1,29,0,1)),'2028-02-29');
});

test('a closed giver is not offered until it opens',()=>{
 const s=normalizeErrandState({});
 const all=offerErrands(s,DAY);
 const shut=all[0].from;
 const some=offerErrands(s,DAY,{isOpen:(id)=>id!==shut,minutes:600});
 assert.ok(!some.some(t=>t.from===shut));
 assert.equal(some.length,all.length-1);
 assert.equal(offerErrands(s,DAY,{isOpen:()=>false}).length,all.length,'no minutes: no check');
});

test('pick up, carry, deliver: lines, points and the record',()=>{
 const s=normalizeErrandState({});
 const [t]=offerErrands(s,DAY);
 const t0=1_000_000;
 assert.equal(checkArrival(s,0,0,t0),null,'nothing under way');
 const r=acceptErrand(s,t.id,t0);
 assert.ok(r.ok);
 const from=errandPlace(t.from),to=errandPlace(t.to);
 assert.deepEqual(errandTarget(s),{x:from.x,z:from.z,stage:'pickup',placeId:from.id,label:'Collect '+t.item+' at '+from.name});
 assert.equal(checkArrival(s,to.x,to.z,t0+1000),null,'the receiver first does nothing');
 const up=checkArrival(s,from.x+1,from.z-1,t0+60_000);
 assert.equal(up.type,'picked-up');assert.equal(up.line,t.ask);assert.equal(up.points,0);
 assert.equal(s.active.stage,'carry');assert.equal(s.active.startedAt,t0+60_000);
 assert.equal(errandTarget(s).label,'Hand over '+t.item+' at '+to.name);
 assert.equal(checkArrival(s,to.x+3,to.z,t0+70_000),null,'outside the radius');
 const done=checkArrival(s,to.x,to.z,t0+70_000);
 assert.equal(done.type,'delivered');assert.equal(done.line,t.thanks);assert.equal(done.brisk,true);
 assert.equal(done.points,pointsFor(t,true));
 assert.equal(s.active,null);assert.equal(s.done[t.id],1);assert.equal(s.total,done.points);
 assert.equal(errandTarget(s),null);
 assert.ok(!offerErrands(s,DAY).some(x=>x.id===t.id),'a delivered errand leaves today’s list');
 assert.equal(offerErrands(s,DAY).length,ERRANDS_PER_DAY-1);
});

test('brisk only within the generous time; a slow delivery still counts',()=>{
 const t=ERRAND_TEMPLATES.reduce((a,b)=>b.metres>a.metres?b:a);
 const run=carry=>{
  const s=normalizeErrandState({day:DAY,offered:[t.id]});
  acceptErrand(s,t.id,0);
  const from=errandPlace(t.from),to=errandPlace(t.to);
  checkArrival(s,from.x,from.z,0);
  return checkArrival(s,to.x,to.z,carry*1000);
 };
 const walk=run(t.metres/WALK_SPEED),bike=run(t.metres/4.5),slow=run(t.briskSeconds+1),hour=run(3600);
 assert.equal(walk.brisk,true,'a steady walk is brisk');
 assert.equal(bike.brisk,true);
 assert.equal(slow.brisk,false);assert.equal(hour.brisk,false);
 assert.equal(hour.type,'delivered','no failure, however long');
 assert.equal(slow.points,pointsFor(t,false));
 assert.equal(walk.points,Math.round(pointsFor(t,false)*1.5));
});

test('points scale gently with distance, 10 to 40, half again for brisk',()=>{
 const pts=ERRAND_TEMPLATES.map(t=>pointsFor(t));
 assert.equal(Math.min(...pts),10);assert.equal(Math.max(...pts),40);
 const sorted=[...ERRAND_TEMPLATES].sort((a,b)=>a.metres-b.metres);
 for(let i=1;i<sorted.length;i++)assert.ok(pointsFor(sorted[i])>=pointsFor(sorted[i-1]));
 assert.equal(pointsFor('no-such'),0);
 assert.equal(pointsFor(sorted[0].id,true),15);
});

test('only one errand at a time; setting one aside has no penalty',()=>{
 const s=normalizeErrandState({});
 const [a,b]=offerErrands(s,DAY);
 assert.ok(acceptErrand(s,a.id,0).ok);
 assert.deepEqual(acceptErrand(s,b.id,0),{ok:false,reason:'busy'});
 assert.equal(acceptErrand(s,a.id,0).reason,'already');
 assert.deepEqual(offerErrands(s,DAY),[],'nothing offered while one is under way');
 assert.equal(acceptErrand(normalizeErrandState({}),'no-such',0).reason,'unknown');
 const other=ERRAND_TEMPLATES.find(t=>!s.offered.includes(t.id));
 assert.ok(abandonErrand(s));assert.equal(s.active,null);assert.equal(abandonErrand(s),false);
 // The brisk clock is readable while carrying, so the journal can say how long is left.
 const t=ERRAND_TEMPLATES[0],s2={day:null,offered:[t.id],active:null,done:{},total:0};
 acceptErrand(s2,t.id,1000);assert.equal(briskRemaining(s2,2000),null,'no brisk clock before pickup');
 const from=errandPlace(t.from);checkArrival(s2,from.x,from.z,10000);
 assert.ok(Math.abs(briskRemaining(s2,10000)-t.briskSeconds)<1e-9);
 assert.ok(briskRemaining(s2,10000+(t.briskSeconds+5)*1000)<0,'and it runs negative once the bonus has gone');
 assert.equal(acceptErrand(s,other.id,0).reason,'not-offered');
 assert.equal(s.total,0);assert.deepEqual(s.done,{});
 assert.ok(offerErrands(s,DAY).some(t=>t.id===a.id),'it can be taken again');
});

test('an errand under way carries over midnight',()=>{
 const s=normalizeErrandState({});
 const [a]=offerErrands(s,DAY);acceptErrand(s,a.id,0);
 offerErrands(s,'2026-12-10');
 assert.equal(s.active.id,a.id);assert.equal(s.day,'2026-12-10');
});

test('junk saves normalise to a clean state',()=>{
 const clean={day:null,offered:[],active:null,done:{},total:0};
 for(const junk of [undefined,null,42,'x',[],true,{day:7,offered:'a',active:'b',done:[],total:-5}])
  assert.deepEqual(normalizeErrandState(junk),clean);
 const id=ERRAND_TEMPLATES[0].id,id2=ERRAND_TEMPLATES[1].id;
 const s=normalizeErrandState({day:DAY,offered:[id,id,'gone',id2,...ERRAND_TEMPLATES.slice(2,ERRANDS_PER_DAY+1).map(t=>t.id)],
  active:{id,stage:'flying',startedAt:3},done:{[id]:2.7,gone:4,[id2]:-1,x:NaN},total:Infinity,extra:1});
 assert.deepEqual(s,{day:DAY,offered:[id,id2,...ERRAND_TEMPLATES.slice(2,ERRANDS_PER_DAY).map(t=>t.id)],active:null,done:{[id]:2},total:0});
 assert.deepEqual(normalizeErrandState({active:{id,stage:'carry',startedAt:'soon'},total:55.9}).active,{id,stage:'carry',startedAt:null});
 assert.equal(normalizeErrandState({total:55.9}).total,55);
 assert.equal(normalizeErrandState({day:'yesterday',offered:[id]}).offered.length,0);
 const back=normalizeErrandState(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(back,s,'round trip through JSON');
});
