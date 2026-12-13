import {LINKSPAN as P} from './shiosaki-linkspan-plan.js';
import {mainlandWorld} from './mainland-plan.js';
import {TOWN_UNBERTHING,TOWN_BERTHING,HARBOUR_MOUTH,roundedTrack,passage} from './ferry-paths.js';
import {timeFerryPassage} from './ferry-sailing-profile.js';

export const SHIOSAKI_MARU_PORT=Object.freeze({
 title:'Shiosaki vehicle ferry berth',landing:Object.freeze(mainlandWorld(P.x+2.01,P.crown-.4)),
 height:P.level,berth:Object.freeze(mainlandWorld(P.x,P.shipZ)),yaw:0,
});
// The airport causeway and Kitano are distinct navigation hazards. The
// deep-water circuit goes north/east around both and comes up into the bay
// from the south; at Minato the old western harbour entrance is unchanged.
const OFFSHORE=[[-68,-111],[-39,-159],[120,-147],[296,-135],[387,-154],
 [437,-205],[447,-289],[418,-357],[356,-390],[255,-396],[49,-391],[-147,-391],[-275,-385]];
const [x,z]=SHIOSAKI_MARU_PORT.berth;
const outer=[x,z-60],line=[x,z-34];
const rounded=(points,r=34)=>roundedTrack(points,points.slice(2).map((_,i,a)=>i<3||i>a.length-4?17:r));
const legsFor=(keys,indices,minutes,labels)=>indices.map((to,i)=>({to,minutes:minutes[i],kind:labels[i]}));

function out(){
 const h=TOWN_UNBERTHING.keys,seas=rounded([h.at(-1),HARBOUR_MOUTH,...OFFSHORE,outer,line]);
 const keys=[...h,...seas.slice(1,-1),[...line,0],[x,z-12,0],[x,z,0]];
 const n=keys.length;
 return passage(keys,legsFor(keys,[TOWN_UNBERTHING.astern,h.length-1,n-3,n-2,n-1],
  [2,2.5,50,2.85,1.9],['astern','swing','sea','approach','berthing']));
}
function back(){
 const h=TOWN_BERTHING.keys,seas=rounded([outer,...OFFSHORE.toReversed(),HARBOUR_MOUTH,h[0]]);
 const keys=[[x,z,0],[x,z-32,0],[x,z-52,0],[x,z-57,120],[...outer,180],...seas.slice(1,-1),...h];
 const turnEnd=keys.length-h.length;
 return passage(keys,legsFor(keys,[2,4,turnEnd,turnEnd+3,keys.length-1],
  [3.7,2.8,50,1.8,2.9],['astern','swing','sea','swing','berthing']));
}
export const SHIOSAKI_MARU_COURSES=Object.freeze({
 'town:mainland':timeFerryPassage(out()),
 'mainland:town':timeFerryPassage(back()),
});
export const SHIOSAKI_MARU_MINUTES=62; // town-clock window, including lead-in margin
