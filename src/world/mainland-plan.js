import {linkspanSurface,LINKSPAN} from './shiosaki-linkspan-plan.js';
import {townShore,MAINLAND_RIM,hinterlandAt} from './mainland-hinterland-plan.js';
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
export const shoreZ=townShore;
// East rubble arm starts on the headland and bends away from the loading apron.
export const SHIOSAKI_BREAKWATER=Object.freeze({
 spine:Object.freeze([[46,shoreZ(46)+1.2],[43,-10.9],[36,-14.5],[30,-16.3],[23.8,-17.35]].map(Object.freeze)),
 navigationRadius:3.3,
});
export function distanceToShiosakiBreakwater(x,z){
 let distance=Infinity;
 const a=SHIOSAKI_BREAKWATER.spine;
 for(let i=1;i<a.length;i++){
  const [u,v]=a[i-1],[w,q]=a[i],dx=w-u,dz=q-v;
  const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
  distance=Math.min(distance,Math.hypot(x-u-t*dx,z-v-t*dz));
 }
 return distance;
}
export const ridgeZ=x=>56.9+.9*Math.cos(x*.17)+.7*Math.sin(x*.31);
export const ridgeX=z=>49.1+.65*Math.sin(z*.26)+.65*Math.cos(z*.13);
export const onMainlandGround=(x,z)=> (Math.abs(x)<=ridgeX(z)&&z>=shoreZ(x)&&z<=ridgeZ(x))
 || (Math.abs(x)<=MAINLAND.pier.half&&z>=MAINLAND.pier.front&&z<=-11.9);
export function mainlandLandMass(x,z,r=0){const [u,v]=mainlandLocal(x,z);return onMainlandGround(u,v)||!!linkspanSurface(u,v)||hinterlandAt(u,v,r)||airportLandAt(u,v,r)||distanceToShiosakiBreakwater(u,v)<=SHIOSAKI_BREAKWATER.navigationRadius+Math.max(0,r);}
export function mainlandSurface(x,z,r=0){
 const [u,v]=mainlandLocal(x,z),air=airportWalkSurface(u,v,r);
 const roRo=linkspanSurface(u,v,r);if(roRo)return roRo;
 if(air)return air;
 if(Math.abs(u)>52||v< -26||v>60)return null;
 if(!onMainlandGround(u,v)||r>0&&[[r,0],[-r,0],[0,r],[0,-r],[r*.71,r*.71],[-r*.71,r*.71],[r*.71,-r*.71],[-r*.71,-r*.71]].some(([dx,dz])=>!onMainlandGround(u+dx,v+dz)))return null;
 return {id:'shiosaki-shore',surface:shiosakiStreetAt(u,v)?.surface??(v<5?'stone':'grass'),y:0};
}
export function mainlandSailing(location,minute){
 const schedule=MAINLAND.departures[location];if(!schedule)return null;
 const day=Math.floor(minute/1440)*1440;
 const departs=schedule.map(t=>t+day).find(t=>t>=minute)??schedule[0]+day+1440;
 return {departs,arrives:departs+MAINLAND.duration,wait:departs-minute,destination:location==='town'?'mainland':'town'};
}

/** Points from the small passenger launch's Minato berth, clear of the main
 * ferry's berth on the west face, via the outer approach to Shiosaki. */
// Start parallel to the pier, beyond the cargo ship's stern. Make easting
// INSIDE the basin before turning out; neither bow nor stern cuts the east head.
export const SHIOSAKI_LAUNCH_PATH=Object.freeze([[8.9,-79.3],[8.9,-82],[9.7,-86],[10.9,-89.3],[13.2,-91.7],[16,-92.7],
 [21,-93],[34,-93],[40,-93.5],[45,-97.5],[48,-104],[48,-113],[45.5,-123],
 // The course goes outside both the airfield and Kitano, then approaches the
 // working basin from the open sea. A diagonal here used to cross the runway.
 [64,-124],[104,-137],[152,-151],[219,-150],[282,-152],[346,-158],
 [394,-177],[416,-214],[424,-257],[418,-301],[400,-339],[361,-359],[308,-367],
 [230,-367],[100,-367],[-50,-367],[-170,-364],[-230,-350],[-279,-333],
 [-308,-325],[-313,-310.6],[-313,-299.8]].map(Object.freeze));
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

export const SHIOSAKI_OUTLINE=Object.freeze(MAINLAND_RIM.map(([x,z])=>mainlandWorld(x,z)));
export const SHIOSAKI_AIRFIELD_OUTLINE=Object.freeze(SHIOSAKI_AIRPORT_COAST.map(([x,z])=>mainlandWorld(x,z)));
// Axis-aligned street centrelines in local metres. The map follows the full
// pedestrian connection. Paving limits trim to the existing market drains,
// school apron, residential paths, station tiles and airport carriageway.
export const RESIDENTIAL_LANES=Object.freeze([
 Object.freeze({x:-31.5,z:29.2,w:27,d:2.1,h:.025}),
 Object.freeze({x:-31.5,z:46.5,w:27,d:2.1,h:.025}),
 Object.freeze({x:-44.0,z:37.85,w:1.75,d:15.2,h:.025}),
]);
function street(name,width,a,b,trim,surface='stone'){
 const vertical=a[0]===b[0],axis=vertical?a[0]:a[1],half=width/2;
 const [lo,hi]=trim||[vertical?a[1]:a[0],vertical?b[1]:b[0]];
 const bounds=(start,end)=>vertical?[axis-half,axis+half,start,end]:[start,end,axis-half,axis+half];
 return Object.freeze({name,width,surface,points:Object.freeze([a,b].map(([x,z])=>Object.freeze(mainlandWorld(x,z)))),
  pave:!!trim,bounds:Object.freeze(bounds(lo,hi)),route:Object.freeze(bounds(vertical?a[1]:a[0],vertical?b[1]:b[0]))});
}
const [lower,upper,west]=RESIDENTIAL_LANES;
export const SHIOSAKI_STREETS=Object.freeze([
 street('Passenger pier',6.4,[0,-24],[0,-12],null,'wood'),
 street('Vehicle ferry road',5.7,[LINKSPAN.x,LINKSPAN.lip+.55],[LINKSPAN.x,6.35],null,'asphalt'),
 street('Harbour Lane',4.7,[0,-12],[0,27],[-.3,5]),
 // Two blocks around the fish counter and the net loft.
 street('Quay Road west',2.4,[-21,6.35],[0,6.35],[-22.2,-2.81],'asphalt'),
 street('Quay Road east',2.4,[0,6.35],[19,6.35],[2.81,20.2],'asphalt'),
 street('Market Street',2.4,[-21,6.35],[-21,lower.z],[6.35,28.15],'asphalt'),
 street('Fishmongers’ alley',1.45,[-21,15.25],[-6,15.25],[-21,-6]),
 street('Fishmongers’ turn',1.3,[-6,14.8],[-6,15.25],[14.15,15.975]),
 street('Fish counter passage',1.3,[-6,14.8],[0,14.8],[-6,-2.81]),
 street('Net Street',2.4,[19,6.35],[19,16.75],[6.35,16.75],'asphalt'),
 street('School Lane',1.38,[0,16.75],[21.18,16.75],[2.81,21.18]),
 street('School gate footway',1.45,[21.18,A.accessZ],[21.18,26.2],[16.06,26.925]),
 street('School threshold',1.84,[21.18,21],[22.6,21],[21.18,22.265]),
 // The east wing of the station already carries the first 16 m in stone.
 street('Station Row east',1.45,[0,26.2],[21.18,26.2],[16,21.18]),
 street('Station Row west',1.2,[-21,25.4],[0,25.4],[-21,-2.81]),
 street('Terrace return',1.44,[-19.1,lower.z],[-19.1,upper.z],[30.25,45.45]),
 street('Fukugi seaward lane',lower.d,[west.x,lower.z],[-19.1,lower.z]),
 street('Fukugi inland lane',upper.d,[west.x,upper.z],[-19.1,upper.z]),
 street('Fukugi west lane',west.w,[west.x,lower.z],[west.x,upper.z]),
 street('Airport Road',2.5,[21.18,A.accessZ],[96,A.accessZ],[20.75,41.25],'asphalt'),
 street('Terminal walk',2.2,[96,A.accessZ],[96,A.counter[2]]),
 street('Power station service entry',3,[39,12.95],[39,A.accessZ],[12.6,A.accessZ],'asphalt'),
]);
export function shiosakiStreetAt(x,z){
 // Harbour Lane and the airport have bespoke surfaces beyond the pavement cuts.
 for(const road of SHIOSAKI_STREETS){
  const b=road.route,p=road.bounds;
  if((x>=b[0]-.001&&x<=b[1]+.001&&z>=b[2]-.001&&z<=b[3]+.001)||(x>=p[0]&&x<=p[1]&&z>=p[2]&&z<=p[3]))return road;
 }
}
// Both berths are on the west side of the moored hull. Returning reverses
// the heading, so the same aft opening uses a different set of pier posts.
export function launchAisle(centre,dx){
 const c=Math.cos(centre.yaw),s=Math.sin(centre.yaw);
 return {x:centre.x+c*dx-2.14*s,y:centre.y??.35,z:centre.z-s*dx-2.14*c};
}
export function launchRail(centre){
 return launchAisle(centre,Math.cos(centre.yaw)>0?-1.35:1.35);
}
export const SHIOSAKI_GATES=Object.freeze([shiosakiLaunchPose(1,'town'),shiosakiLaunchPose(0,'mainland')]
 .map(centre=>launchRail(centre).z-MAINLAND.origin[2]));

/** One shared chain of surveyed game points between the shoreline and the
 * launch's open after rail. Steps uphill from quay to deck along the brow. */
export function launchGangwayPlan(port,shore,centre,rail){
 const mainland=port==='mainland',deckZ=rail.z, edge=mainland?MAINLAND.origin[0]+2.1:3.88;
 const ask=mainland?MAINLAND.origin[0]+.65:2.55,y=mainland?0:.098;
 return [shore,{x:ask,y,z:deckZ},{x:edge,y,z:deckZ},rail];
}
