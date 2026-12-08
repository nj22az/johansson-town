import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';

// Can you see where to turn before you get there? (the driving-towns skill: "Place a landmark where it can be seen
// before the turn it identifies"; src/world/wayfinding.js, tools/wayfinding-audit.mjs.)
installDOM();globalThis.self=globalThis;
const {createTown}=await import('../src/world/town.js');const {createBusinesses}=await import('../src/world/businesses.js');
const {activeRoutes,groundHeight}=await import('../src/world/layout.js');
const {wayfinding,townCues,junctions,WAYFINDING}=await import('../src/world/wayfinding.js');
const {arrowFor,armDestination,WAYFINDING_POSTS}=await import('../src/world/wayfinding-posts.js');
const scene=new THREE.Scene(),sites=createBusinesses();
const world=createTown({scene,sites,townMode:'peninsula',mobile:true,shadows:false,register(){},enter(){},onAction(){},getPlayerPosition:()=>new THREE.Vector3()});
scene.updateMatrixWorld(true);
const report=wayfinding({routes:activeRoutes(),cues:townCues({sites,landmarks:world.landmarks||[],scene,THREE}),colliders:world.colliders,ground:groundHeight});

test('coming up to every fork in Minato, something in sight names it 12 m before you reach it',()=>{
 assert.ok(report.approaches>100,`the streets have their junctions (${report.approaches} approaches)`);
 assert.deepEqual(report.missing.map(m=>`${m.junction.join(', ')} along ${m.route}`),[]);
 assert.equal(WAYFINDING.lead,12,'three seconds on a bicycle at 15 km/h');
});

test('every signpost stands clear of the way, one plate for each way in, and never names a private home',()=>{
 const posts=world.signposts.posts;assert.equal(posts.length,WAYFINDING_POSTS.length);
 for(const p of posts){
  assert.ok(p.plates.length>=3,`${p.at}: a plate for each way in`);
  for(const plate of p.plates){assert.ok(plate.lines.length>0&&plate.lines.length<=3);for(const line of plate.lines)assert.doesNotMatch(line,/home|house/i);}
  assert.ok(Math.hypot(p.spot[0]-p.at[0],p.spot[1]-p.at[1])<6,'by its junction');
 }
 // The plates: a lettered face to the rider, a steel back, each at its own height so none cuts another.
 const signs=[];world.signposts.group.traverse(o=>{if(o.userData.signPlate)signs.push(o);});
 for(const post of world.signposts.group.children){const ys=post.children.filter(o=>o.userData.signPlate).map(o=>o.position.y);assert.equal(new Set(ys.map(y=>y.toFixed(2))).size,ys.length);}
 assert.ok(signs.length>=WAYFINDING_POSTS.length*3);
});

test('arrows are as the rider sees them, and a way is signed to the nearest public place in its direction',()=>{
 // Riding north (+z) into a junction at the origin: east (+x) is on the left in three.js (right hand is -x).
 assert.equal(arrowFor([0,0],[0,-12],[0,12]),'↑');
 assert.equal(arrowFor([0,0],[0,-12],[-12,0]),'→');
 assert.equal(arrowFor([0,0],[0,-12],[12,0]),'←');
 const places=[{name:'Shop',x:30,z:0},{name:'School',x:0,z:40}];
 assert.equal(armDestination([0,0],{route:'lane',from:[12,0]},places),'Shop');
 assert.equal(armDestination([0,0],{route:'island-coast-walk',from:[12,0]},places),'Coast walk');
 assert.equal(armDestination([0,0],{route:'lane',from:[-12,0]},places),null);
 assert.ok(junctions(activeRoutes()).length>30);
});
