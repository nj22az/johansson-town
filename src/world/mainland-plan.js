import {airportWalkSurface,airportLandAt,SHIOSAKI_AIRPORT_COAST,SHIOSAKI_AIRPORT as A} from './shiosaki-airport-plan.js';
/** Measured placement of the fictional Shiosaki coastal district, off Minato's
 * west coast. Local x is east; +z goes inland. All distances are metres. */
export const MAINLAND=Object.freeze({
 id:'mainland',name:'Shiosaki',origin:Object.freeze([-318,0,-280]),
 landing:Object.freeze([0,0,-8]),pier:Object.freeze({half:3.2,front:-25,back:-12}),
 minato:Object.freeze({stand:Object.freeze([2.15,-76.4]),facing:Math.PI}),
 duration:25,
 departures:Object.freeze({town:Object.freeze([3*60+55,5*60+20,7*60+20,10*60+20,12*60+40,15*60+10,16*60+30,19*60+20]),
  mainland:Object.freeze([4*60+45,6*60+15,8*60+35,11*60+35,14*60,16*60,17*60+40,20*60+5])}),
});
export const mainlandWorld=(x,z)=>[x+MAINLAND.origin[0],z+MAINLAND.origin[2]];
export const mainlandLocal=(x,z)=>[x-MAINLAND.origin[0],z-MAINLAND.origin[2]];
export const shoreZ=x=>-12+.055*Math.max(0,Math.abs(x)-13)+.0045*Math.max(0,Math.abs(x)-25)**2;
export const ridgeZ=x=>56.9+.9*Math.cos(x*.17)+.7*Math.sin(x*.31);
export const ridgeX=z=>49.1+.65*Math.sin(z*.26)+.65*Math.cos(z*.13);
export const onMainlandGround=(x,z)=> (Math.abs(x)<=ridgeX(z)&&z>=shoreZ(x)&&z<=ridgeZ(x))
 || (Math.abs(x)<=MAINLAND.pier.half&&z>=MAINLAND.pier.front&&z<=-11.9);
export function mainlandLandMass(x,z,r=0){const [u,v]=mainlandLocal(x,z);return onMainlandGround(u,v)||airportLandAt(u,v,r);}
export function mainlandSurface(x,z,r=0){
 const [u,v]=mainlandLocal(x,z),air=airportWalkSurface(u,v,r);
 if(air)return air;
 if(Math.abs(u)>52||v< -26||v>60)return null;
 if(!onMainlandGround(u,v)||r>0&&[[r,0],[-r,0],[0,r],[0,-r],[r*.71,r*.71],[-r*.71,r*.71],[r*.71,-r*.71],[-r*.71,-r*.71]].some(([dx,dz])=>!onMainlandGround(u+dx,v+dz)))return null;
 return {id:'shiosaki-shore',surface:Math.abs(u)<3.05&&v>-12?'stone':v<5?'stone':'grass',y:0};
}
export function mainlandSailing(location,minute){
 const schedule=MAINLAND.departures[location];if(!schedule)return null;
 const day=Math.floor(minute/1440)*1440;
 const departs=schedule.map(t=>t+day).find(t=>t>=minute)??schedule[0]+day+1440;
 return {departs,arrives:departs+MAINLAND.duration,wait:departs-minute,destination:location==='town'?'mainland':'town'};
}

/** Points from the small passenger launch's Minato berth, clear of the main
 * ferry's berth on the west face, via the outer approach to Shiosaki. */
export const SHIOSAKI_LAUNCH_PATH=Object.freeze([[8.9,-76.4],[10,-85],[18,-95],[37,-109],
 [41,-131],[4,-169],[-104,-206],[-250,-312],[-308,-325],[-313.2,-310.6],[-313.2,-299.8]].map(Object.freeze));
const cumulative=[0];
for(let i=1;i<SHIOSAKI_LAUNCH_PATH.length;i++){
 const a=SHIOSAKI_LAUNCH_PATH[i-1],b=SHIOSAKI_LAUNCH_PATH[i];cumulative.push(cumulative[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]));
}
export function shiosakiLaunchPose(u,from='town'){
 const path=SHIOSAKI_LAUNCH_PATH,total=cumulative.at(-1),sign=from==='town'?1:-1;
 const travel=Math.min(1,Math.max(0,u)),f=sign>0?travel:1-travel;
 const sample=d=>{
  const m=Math.min(total,Math.max(0,d));let i=1;while(i<cumulative.length-1&&cumulative[i]<m)i++;
  const t=(m-cumulative[i-1])/(cumulative[i]-cumulative[i-1]),a=path[i-1],b=path[i];
  return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
 };
 const [x,z]=sample(f*total),a=sample(f*total-2.4*sign),b=sample(f*total+2.4*sign);
 return {x,z,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])};
}
export function shiosakiLaunchOnClock(minutes){
 const day=Math.floor(minutes/1440)*1440;
 for(const from of ['town','mainland'])for(const m of MAINLAND.departures[from]){
  const t=minutes-day-m;if(t>= -4&&t<MAINLAND.duration+3)return {from,progress:Math.min(1,Math.max(0,t/MAINLAND.duration)),alongside:t<0||t>=MAINLAND.duration};
 }
 return null;
}

export const SHIOSAKI_OUTLINE=Object.freeze(Array.from({length:25},(_,i)=>-55+i*110/24).flatMap((x,i,a)=>
 i===a.length-1?[mainlandWorld(x,shoreZ(x)),mainlandWorld(x,64)]:[mainlandWorld(x,shoreZ(x))])
 .concat(Array.from({length:15},(_,i)=>{const x=55-(i+1)*110/15;return mainlandWorld(x,64+4*Math.sin((x+55)*.028));})));
export const SHIOSAKI_AIRFIELD_OUTLINE=Object.freeze(SHIOSAKI_AIRPORT_COAST.map(([x,z])=>mainlandWorld(x,z)));
export const SHIOSAKI_STREETS=Object.freeze([
 {width:4.7,points:[mainlandWorld(21.3,16.75),mainlandWorld(43,A.accessZ),mainlandWorld(96,A.accessZ),mainlandWorld(96,A.counter[2])]},
 {width:6.4,surface:'wood',points:[mainlandWorld(0,-25),mainlandWorld(0,-12)]},
 {width:4.7,points:[mainlandWorld(0,-12),mainlandWorld(0,27)]},
 {width:2.45,points:[mainlandWorld(0,16.75),mainlandWorld(21.03,16.75),mainlandWorld(21.03,21),mainlandWorld(22.6,21)]},
 {width:2.45,points:[mainlandWorld(0,25.6),mainlandWorld(-20.7,25.6),mainlandWorld(-20.7,30.5)]},
]);

/** One shared chain of surveyed game points between the shoreline and the
 * launch's open after rail. Steps uphill from quay to deck along the brow. */
export function launchGangwayPlan(port,shore,centre,rail){
 const mainland=port==='mainland',deckZ=rail.z, edge=mainland?MAINLAND.origin[0]+3.0:3.88;
 const ask=mainland?MAINLAND.origin[0]+.65:2.55,y=mainland?0:.098;
 return [shore,{x:ask,y,z:deckZ},{x:edge,y,z:deckZ},rail];
}
