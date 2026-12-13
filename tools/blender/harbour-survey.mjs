// Run from checkout root: node tools/blender/harbour-survey.mjs > survey.json
import {buildMainlandPort} from '../../src/world/mainland-port.js';
import {SHIOSAKI_GATES as gates,MAINLAND,SHIOSAKI_LAUNCH_PATH as path,launchRail,launchGangwayPlan,shiosakiLaunchPose} from '../../src/world/mainland-plan.js';
import {BREAKWATER,OUTER_PIER} from '../../src/world/layout.js';
import {SEA_LEVEL} from '../../src/world/ocean.js';
import {buildShiosakiLaunch,LAUNCH_ORIGIN_Y} from '../../src/world/shiosaki-launch.js';
const {group}=buildMainlandPort(),pieces=[],vessel=[];
group.traverse(o=>{
 if(!o.isMesh||o.parent!==group)return;
 const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
 o.updateMatrix();g.applyMatrix4(o.matrix);
 const colour=g.getAttribute('color');
 pieces.push([o.name,[...g.attributes.position.array],colour?[...colour.array]:o.material.color.toArray()]);
});
buildShiosakiLaunch((part,finish,rgb,pts)=>vessel.push([part,pts,rgb]));
const calls=[['town',1],['mainland',0],['town',0],['mainland',1]].map(([from,u])=>{
 const pose=shiosakiLaunchPose(u,from),rail=launchRail(pose),port=u===(from==='town'?1:0)?'mainland':'town';
 return {port,pose,brow:launchGangwayPlan(port,null,pose,rail).slice(2)};
});
const distance=path.slice(1).reduce((s,[x,z],i)=>s+Math.hypot(path[i][0]-x,path[i][1]-z),0);
const samples=Array.from({length:901},(_,i)=>shiosakiLaunchPose(i*.1/distance));
console.log(JSON.stringify({gates,pieces,vessel,calls,samples,path,level:SEA_LEVEL,origin:MAINLAND.origin,wall:BREAKWATER,pier:OUTER_PIER,boatY:LAUNCH_ORIGIN_Y}));
