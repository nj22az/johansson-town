import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {townCalendarAt} from '../src/town-clock.js';
import {rotaWeek} from '../src/people/ferry-crew.js';
import {KISSA,KISSA_MENU,KISSA_NOTICE,KISSA_SEATS,KISSA_KEEPER,KISSA_REGULARS,KISSA_SUPPLY,kissaOpen,kissaOnDuty,kissaShutterDown,
 kissaPassable,kissaVisitAt,kissaPeopleAt} from '../src/commerce/kissa-higa.js';
import {canonicalDay} from '../src/people/canonical-day.js';
import {createNeighbours} from '../src/people/neighbours.js';
import {residentPlan} from '../src/people/social.js';
import {WORLD_CAST} from '../src/people/residents.js';
import {homeRoutine} from '../src/people/home-life.js';
import {createCastAI} from '../src/people/schedules.js';
import {createKissaClosing,inKissaHiga} from '../src/commerce/kissa-higa.js';
import {higaFrontage} from '../src/world/okinawa/higa-liquor-dressing.js';
import {createTown} from '../src/world/town.js';
import {createBusinesses} from '../src/world/businesses.js';
import {createNavigation} from '../src/people/navmesh.js';
import {standingHitsRect} from '../physics.js';
import {castMember} from '../src/people/cast.js';
import {ACCOUNTS} from '../src/commerce/merchandising.js';
import {sakuraTillOpen} from '../src/commerce/sakura-rota.js';
import {feedPlace} from '../src/feed/places.js';
import {createKit,trs} from '../src/world/okinawa/kit.js';
import {shopHouse} from '../src/world/okinawa/houses.js';
import {HIGA_FRAME,HIGA_ATLAS,KISSA_MODELS,KISSA_CHAIRS,higaPoint} from '../src/world/okinawa/higa-liquor-dressing.js';

/**
 * Kissa Higa, Christina's morning coffee shop in the old Higa Liquor (the owner, 30 October 2026;
 * commerce/kissa-higa.js, briefs/higa-kissaten/progress.md): its hours and its shutter, her morning round it, the
 * regulars from their own days, the seats they sit on and the room they are drawn in, the menu, where its bread comes
 * from, its Meshy models and its place in the storyteller. Every number is the data's, so the world, the residents and
 * the stories read the same.
 */
installDOM();
const DAY=1440,minute=m=>((m%DAY)+DAY)%DAY;
/** The first town day from day 10000 with this weekday (and, if asked, this ferry rota week). */
function dayWith(weekday,rota=null){
 for(let d=10000;d<10100;d++){const m=d*DAY+720;if(townCalendarAt(m).weekday===weekday&&(rota===null||rotaWeek(m)===rota))return d*DAY;}
 throw new Error('no such day');
}
const at=(day,h,m=0)=>day+Math.round(h*60)+m;

test('open Monday to Friday, 07:00 to 09:30, and never at the weekend',()=>{
 for(let w=0;w<7;w++){const day=dayWith(w),weekday=w>=1&&w<=5;
  assert.equal(kissaOpen(at(day,7,0)),weekday,`7:00 on weekday ${w}`);assert.equal(kissaOpen(at(day,9,29)),weekday);
  assert.equal(kissaOpen(at(day,6,59)),false);assert.equal(kissaOpen(at(day,9,30)),false);assert.equal(kissaOpen(at(day,12,0)),false);
  if(!weekday)assert.equal(kissaShutterDown(at(day,8,0)),1,'the shutter stays down at the weekend');}
});

test('the shutter goes up while she is at the front, and comes down only once she is out on the pavement',()=>{
 const tue=dayWith(2);
 assert.equal(kissaShutterDown(at(tue,6,49)),1);assert.equal(kissaShutterDown(at(tue,6,54)),0);assert.equal(kissaShutterDown(at(tue,9,43)),0);
 assert.equal(kissaShutterDown(at(tue,9,48)),1);
 for(let m=KISSA.shutterUp;m<KISSA.shutterUp+KISSA.roll;m++)assert.ok(kissaShutterDown(at(tue,0,m+1))<=kissaShutterDown(at(tue,0,m)),'rolls up steadily');
 assert.ok(KISSA.arrive<KISSA.shutterUp,'she is at the front before it goes up');
 assert.ok(KISSA.out+3<=KISSA.shutterDown,'she is out three minutes before it starts down');
 assert.ok(kissaPassable(at(tue,0,KISSA.out))&&kissaPassable(at(tue,0,KISSA.shutterDown+KISSA.roll*.3)),'and the way out is open while she goes');
 assert.ok(!kissaPassable(at(tue,0,KISSA.leave)),'shut by the time she goes up to the bath');
 assert.ok(kissaPassable(at(tue,0,KISSA.open))&&kissaPassable(at(tue,0,KISSA.close-1)),'open the whole time it serves');
});

test('Christina works the bathhouse lobby, not the old shop, with Saturday J-Mart unchanged',()=>{
 const mon=dayWith(1),sat=dayWith(6);
 assert.equal(canonicalDay('Christina',mon+390).stand.sequence,'higa-garden');
 assert.equal(canonicalDay('Christina',mon+630).place,'onsen-duty');
 assert.match(canonicalDay('Christina',mon+630).activity,/coffee/);
 assert.doesNotMatch(canonicalDay('Christina',mon+700).activity,/coffee/);
 assert.equal(canonicalDay('Christina',sat+660).place,'kitahama-shop');
 for(const name of ['Christina',...KISSA_REGULARS.map(r=>r.name)])for(let m=405;m<590;m+=5)
  assert.notEqual(canonicalDay(name,mon+m).place,'kissa-higa',name+' does not visit the closed storefront');
});

test('nobody shares a seat, and everybody seated is there while it is open',()=>{
 for(const day of [dayWith(1,0),dayWith(1,1),dayWith(3,0),dayWith(5,1)])for(let m=0;m<DAY;m++){
  const taken=new Map();
  for(const r of KISSA_REGULARS){const v=kissaVisitAt(r.name,day+m);if(!v)continue;
   assert.ok(kissaOpen(day+m),r.name+' only while it is open');
   assert.ok(!taken.has(v.id),`${r.name} and ${taken.get(v.id)} on ${v.id} at ${m}`);taken.set(v.id,r.name);}
  if(kissaOpen(day+m))assert.ok(kissaPeopleAt(day+m).includes(KISSA.keeper),'she is behind the counter whenever it is open');
 }
});

test('the relocated frontage remains shut and tells the player where coffee moved',()=>{
 globalThis.self=globalThis;const entries=[],actions=[];
 const world=createTown({scene:new THREE.Scene(),sites:createBusinesses(),mobile:true,shadows:false,
  register:(o,label,fn)=>entries.push({o,label,fn}),enter(){},onAction:(...args)=>actions.push(args),getPlayerPosition:()=>null});
 const frontage=world.quarters.higa;
 const buy=entries.find(e=>e.label==='Order the morning set'),look=entries.find(e=>e.label==='Look at Kissa Higa');
 assert.ok(buy&&look);
 for(const m of [405,460,600,660,720]){
  world.minutes=4*DAY+m;world.updateHours(world.minutes);
  assert.equal(frontage.shutter.scale.y,1);
  assert.equal(frontage.aboard.visible,false);
  assert.equal(buy.o.visible,false);
  buy.fn();assert.equal(actions.at(-1)[0],'read');
  look.fn();assert.match(actions.at(-1)[2],/Umi-no-yu/);
 }
});

test('the notice rolls on its slats without shrinking; the lamps and board follow the keeper’s opening and closing',()=>{
 const front=higaFrontage(),mon=4*DAY;
 front.update(mon+409);const base=front.paper.geometry.attributes.position.array.slice();
 front.update(mon+KISSA.shutterUp+KISSA.roll/2);
 assert.equal(front.paper.visible,true,'the paper remains attached halfway through the roll');
 const moved=front.paper.geometry.attributes.position.array;
 for(let i=1;i<moved.length;i+=3)assert.ok(Math.abs(moved[i]-base[i]-1.62)<1e-5,'each paper corner rises on the same slats');
 assert.equal(front.lights.emissiveIntensity,0,'she is outside while opening');assert.equal(front.aboard.visible,true);
 front.update(mon+420);assert.equal(front.paper.visible,false);assert.equal(front.lights.emissiveIntensity,1);
 front.update(mon+582);assert.equal(front.lights.emissiveIntensity,0,'she is outside after washing up');
 front.update(mon+584+KISSA.roll);assert.equal(front.aboard.visible,false,'she takes the board in at the closing operation');
});

test('shop-frame conversions and facings point at the counter, table and shutter',()=>{
 const frame=new THREE.Matrix4().makeRotationY(-Math.PI/2);frame.setPosition(9.55,0,8.4);
 for(const [x,z] of [[-1.66,.44],[1.3,2.7],[-.55,-1.15],[.3,4.12]]){
  const p=new THREE.Vector3(x,0,z).applyMatrix4(frame);
  assert.ok(Math.hypot(p.x-higaPoint(x,z)[0],p.z-higaPoint(x,z)[1])<1e-9);
 }
 const facing=(at,yaw,to)=>{
  const dx=to[0]-at[0],dz=to[1]-at[1],dot=(-Math.sin(yaw)*dx-Math.cos(yaw)*dz)/Math.hypot(dx,dz);
  assert.ok(dot>.999,'yawFacing convention faces its intended object');
 };
 for(const s of Object.values(KISSA_SEATS))facing(s.at,s.yaw,s.height===.46?higaPoint(s.at[1]-8.4,-.45):higaPoint(1.3,2.1));
 facing(KISSA_KEEPER.at,KISSA_KEEPER.yaw,higaPoint(-.9,.44));
 facing(KISSA_KEEPER.front,KISSA_KEEPER.frontYaw,higaPoint(.3,3.7));
 for(const d of [4,6,11]){
  assert.equal(townCalendarAt(d*DAY).weekday,d===6?3:1);
  for(const m of [419.999,420,569.999,570])assert.equal(kissaOpen(d*DAY+m),m>=420&&m<570);
  assert.equal(kissaVisitAt('Tetsuo',d*DAY+504.999)?.id,'stool-2');
  assert.equal(kissaVisitAt('Tetsuo',d*DAY+505),null);
  assert.equal(kissaVisitAt('Officer Mori',d*DAY+510)?.id,'stool-2');
 }
});

test('the actual street planner keeps former customers away from the closed frontage',()=>{
 const mon=dayWith(1);
 for(const name of ['Tetsuo','Officer Mori']){
  const profile=WORLD_CAST.find(p=>p.name===name);
  for(let m=420;m<570;m+=5)assert.notEqual(residentPlan(profile,mon+m).place,'kissa-higa');
 }
});

test('the drawn shutter and doors stay open for an occupant, then close slowly with the keeper still outside',()=>{
 const mon=4*DAY;let people=[{x:8,y:.08,z:8.4}];
 const front=higaFrontage({getOccupants:()=>people});
 front.update(mon+580);front.update(mon+590);
 assert.equal(front.shutter.visible,false,'a customer is not shut in at 09:50');
 assert.ok(front.shutterSolid.minY>100&&front.doorSolid.minY>100,'both colliders allow egress');
 assert.equal(front.closingHeld,true);assert.equal(front.aboard.visible,false,'service still ends at 09:30');
 assert.equal(inKissaHiga({x:5.6,y:.08,z:8.4}),true,'a body crossing the threshold has not cleared it');
 assert.equal(inKissaHiga({x:5.4,y:0,z:8.4}),false,'a body wholly on the pavement has cleared it');
 assert.equal(inKissaHiga({x:8,y:3.4,z:8.4}),false,'the upper floor is not a customer');
 people=[];front.update(mon+591);assert.equal(front.shutter.visible,false,'no instant slam after they step out');
 front.update(mon+591+KISSA.roll/2);assert.ok(Math.abs(front.shutter.scale.y-.5)<1e-8);assert.equal(front.closingHeld,true);
 front.update(mon+591+KISSA.roll+.001);assert.equal(front.shutter.scale.y,1);assert.equal(front.closingHeld,false);
 const closing=createKissaClosing();closing.update(mon+590,true);closing.update(mon+591);
 assert.equal(closing.update(mon+592,true),0,'someone re-entering stops the close');
 assert.equal(closing.update(5*DAY,true),0,'a clock/day change cannot shut somebody in either');
 assert.equal(closing.update(6*DAY+600),1,'another day resets the delay');
});

test('the seats are where the room draws them, at the heights the room has',async()=>{
 const near=(a,b,what)=>assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-9,what+': '+a+' versus '+b);
 [-1.66,-1.12,-.58].forEach((x,i)=>near(KISSA_SEATS['stool-'+i].at,higaPoint(x,.44),'stool '+i));
 KISSA_CHAIRS.forEach(c=>near(KISSA_SEATS[c.id].at,higaPoint(c.at[0],c.at[2]),c.id));
 near(KISSA_KEEPER.at,higaPoint(-.9,-1.15),'the keeper');
 // The stools' tops, as drawn: a ray down onto the built room at each seat.
 const kit=createKit(),group=new THREE.Group(),frame={x:HIGA_FRAME.origin[0],z:HIGA_FRAME.origin[1],yaw:-Math.PI/2};
 kit.at(frame.x,frame.z,frame.yaw,()=>shopHouse(kit,{w:HIGA_FRAME.W*2,d:HIGA_FRAME.D*2,interior:'kissaten',seed:41,awning:false}),0);
 kit.finish(group);group.updateMatrixWorld(true);
 for(const k of ['stool-0','stool-1','stool-2']){const s=KISSA_SEATS[k];
  const hit=new THREE.Raycaster(new THREE.Vector3(s.at[0],1.5,s.at[1]),new THREE.Vector3(0,-1,0)).intersectObject(group,true)[0];
  assert.ok(hit,k+' is drawn');assert.ok(Math.abs(hit.point.y-(HIGA_FRAME.floor+s.height))<.005,`${k}: seat at ${hit.point.y.toFixed(3)}`);}
 // The chair is a Meshy model: its seat height measured on the model itself, fitted to its 0.86 m (kissa-higa-props.js).
 const glb=await readFile(new URL('../assets/models/kissaten/'+KISSA_MODELS['bentwood-chair'].file,import.meta.url));
 const jl=glb.readUInt32LE(12),g=JSON.parse(glb.toString('utf8',20,20+jl)),bin=20+jl+8;
 const acc=g.accessors[g.meshes[0].primitives[0].attributes.POSITION],view=g.bufferViews[acc.bufferView];
 const pos=new Float32Array(glb.buffer.slice(glb.byteOffset+bin+(view.byteOffset||0)+(acc.byteOffset||0),glb.byteOffset+bin+(view.byteOffset||0)+(acc.byteOffset||0)+acc.count*12));
 let y0=Infinity,y1=-Infinity,x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
 for(let i=0;i<pos.length;i+=3){y0=Math.min(y0,pos[i+1]);y1=Math.max(y1,pos[i+1]);x0=Math.min(x0,pos[i]);x1=Math.max(x1,pos[i]);z0=Math.min(z0,pos[i+2]);z1=Math.max(z1,pos[i+2]);}
 const s=KISSA_MODELS['bentwood-chair'].size.h/(y1-y0),cx=(x0+x1)/2,cz=(z0+z1)/2;let seat=0;
 for(let i=0;i<pos.length;i+=3){const x=(pos[i]-cx)*s,y=(pos[i+1]-y0)*s,z=(pos[i+2]-cz)*s;if(Math.abs(x)<.1&&z>-.05&&z<.1&&y<.7)seat=Math.max(seat,y);}
 assert.ok(Math.abs(seat-KISSA_SEATS['chair-0'].height)<.015,`the chair's seat is ${seat.toFixed(3)} m up`);
});

test('the menu: the coffee at one price, the morning set at the coffee’s; English for the player, Japanese on the paper',()=>{
 assert.deepEqual(KISSA_MENU.map(i=>i.id),['morning-set','blend','iced']);
 for(const i of KISSA_MENU){assert.equal(i.cost,300,i.name);assert.ok(!/[぀-ヿ一-龯]/.test(i.name+i.text+i.label),i.name+' reads English');assert.ok(/[ァ-ヿ]/.test(i.jp));}
 assert.ok(!/[぀-ヿ一-龯]/.test(KISSA_NOTICE.en));assert.match(KISSA_NOTICE.en,/Umi-no-yu lobby, weekdays 10:00–11:30/);
});

test('each printed sign has its own atlas rectangle, so the shutter notice cannot overwrite the menu',()=>{
 const regions=Object.entries(HIGA_ATLAS).filter(([,v])=>Array.isArray(v));
 for(const [id,[x,y,w,h]] of regions){
  assert.ok(x>=0&&y>=0&&x+w<=HIGA_ATLAS.w&&y+h<=HIGA_ATLAS.h,id+' fits the sheet');
  for(const [other,[xx,yy,ww,hh]] of regions)if(id<other)
   assert.ok(x+w<=xx||xx+ww<=x||y+h<=yy||yy+hh<=y,id+' and '+other+' do not paint over one another');
 }
});

test('its bread and milk are on Sakura’s account, taken at the till the afternoon before; Sakura is shut before nine',()=>{
 const a=ACCOUNTS.sakura['kissa-higa'];assert.ok(a,'Kissa Higa has an account');assert.equal(a.owner,KISSA.keeper);
 assert.deepEqual(a.lines,['bread','milk']);assert.ok(a.goods.some(g=>/beans/.test(g))&&a.goods.some(g=>/eggs/.test(g)));
 for(let w=1;w<=5;w++){const day=dayWith(w);
  assert.equal(sakuraTillOpen(at(day,6,45)),false,'nobody to buy from on the way down at a quarter to seven');
  // The afternoon before: Sunday for Monday (Sakura is shut on Saturdays, open on Sundays), the day before otherwise.
  assert.equal(sakuraTillOpen(at(day-DAY,17,0)),true,`the till is open at five the day before weekday ${w}`);}
 assert.ok(KISSA_SUPPLY.every(s=>s.what&&s.from&&s.why));
});

test('three Meshy models, light enough for a phone, each with its provenance; the storyteller has a morning place',async()=>{
 const provenance=JSON.parse(await readFile(new URL('../art/kissaten/meshy/provenance.json',import.meta.url),'utf8'));
 for(const [id,spec] of Object.entries(KISSA_MODELS)){
  const glb=await readFile(new URL('../assets/models/kissaten/'+spec.file,import.meta.url));
  const jl=glb.readUInt32LE(12),g=JSON.parse(glb.toString('utf8',20,20+jl));
  const tris=g.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+(p.indices!==undefined?g.accessors[p.indices].count:g.accessors[p.attributes.POSITION].count)/3,0);
  assert.ok(tris<=3200,`${id}: ${tris} triangles`);assert.ok(glb.length<256*1024,`${id}: ${glb.length} bytes`);
  assert.equal(provenance.models.find(m=>m.id===id)?.verdict,'use',id+' won its audit');
 }
 const place=feedPlace('kissa-higa');assert.ok(place,'a story place');
 for(const name of place.regulars)assert.ok(name===KISSA.keeper||KISSA_REGULARS.some(r=>r.name===name),name+' is there by the data');
 assert.ok(kissaOpen(place.shot.time),'its shot is in its hours');
 assert.deepEqual(place.regulars,kissaPeopleAt(place.shot.time),'the story cast is actually there at the photographed time');
 assert.ok(!place.things.join(' ').match(/[぀-ヿ一-龯]/),'its things read English');
});
