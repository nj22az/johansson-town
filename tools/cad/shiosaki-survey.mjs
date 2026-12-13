/** Export the fictional Shiosaki level in east/inland/elevation metres for CAD.
 * Run from the checkout with node tools/cad/shiosaki-survey.mjs /path/survey.json.
 * Buildings are purpose-selected plan envelopes, not invented survey precision.
 */
import fs from 'node:fs';
import * as T from '../../vendor/three.module.js';
import {MAINLAND,shoreZ,SHIOSAKI_STREETS,SHIOSAKI_BREAKWATER,SHIOSAKI_LAUNCH_PATH,SHIOSAKI_GATES} from '../../src/world/mainland-plan.js';
import {SHIOSAKI_AIRPORT as A,SHIOSAKI_AIRPORT_COAST} from '../../src/world/shiosaki-airport-plan.js';
import {MAINLAND_PORT_PLAN as P} from '../../src/world/mainland-port.js';
import {MAINLAND_TOWN as F} from '../../src/world/mainland-fishing-town.js';
import {MAINLAND_HOME_PLOTS as H} from '../../src/world/mainland-addresses.js';
import {MAINLAND_SCHOOL as S} from '../../src/world/mainland-school.js';
import {STATION_PLAN as R} from '../../src/world/mainland-station.js';
import {SHIOSAKI_COOP as C} from '../../src/world/mainland-coop.js';
import {SHIOSAKI_BANKS as B} from '../../src/world/mainland-landform.js';
import {buildShiosakiTerrain} from '../../src/world/mainland-terrain.js';
import {MAINLAND_RIM} from '../../src/world/mainland-hinterland-plan.js';
import {TUNNEL} from '../../src/world/shiosaki-tunnels.js';
import {SHIOSAKI_RETURNS_YARD as Y,SHIOSAKI_FREIGHT_DESK as F} from '../../src/world/shiosaki-distribution-plan.js';
import {LINKSPAN} from '../../src/world/shiosaki-linkspan-plan.js';
import {SEA_LEVEL} from '../../src/world/ocean.js';
const stages=[...process.argv.slice(2)]; if(!stages.length)throw Error('Provide output JSON path.');
const extra=stages[1]?JSON.parse(fs.readFileSync(stages[1],'utf8')):{};
const tunnel={mouth:TUNNEL.mouth,axis:TUNNEL.axis,radius:TUNNEL.radius,gauge:TUNNEL.railGauge,spring:TUNNEL.spring,clearRadius:TUNNEL.bore,wingMin:47.96,wingMax:54.24,railY:.022}, region=MAINLAND_RIM, civic=(extra.civic??[]).map(b=>({...b,outline:rectLater(b)}));
function rectLater({x,z,w,d}){return [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];}
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
const bounds=([l,r,b,t])=>[[l,b],[r,b],[r,t],[l,t]];
const {origin:[ox,,oz]}=MAINLAND;
const g=buildShiosakiTerrain(new T.Group());
const geo=g.getObjectByName('Raised coral terrace behind seawall').geometry;
const p=geo.attributes.position.array,indices=geo.index.array;
const contours=[];
for(const h of [2,4,6,8,10,12,14,16,18,20,22,24,26,28]){
 const lines=[];
 for(let i=0;i<indices.length;i+=3){
  const pts=[];
  for(let k=0;k<3;k++){
   const j=indices[i+k]*3,l=indices[i+(k+1)%3]*3;
   const a=p[j+1],b=p[l+1];if((a>=h)===(b>=h))continue;
   const u=(h-a)/(b-a);pts.push([p[j]+u*(p[l]-p[j]),p[j+2]+u*(p[l+2]-p[j+2])]);
  }
  if(pts.length===2)lines.push(pts);
 }
 if(lines.length)contours.push({h,lines});
}
const buildings=[
 ['Passenger shelter',P.shelter.x,P.shelter.z,P.shelter.width,P.shelter.depth,'harbour'],
 ['Fish landing and auction shed',P.fishHouse.x,P.fishHouse.z,P.fishHouse.width,P.fishHouse.depth,'harbour'],
 ['Fish counter',F.market.x,F.market.z,F.market.w,F.market.d,'market'],
 ['Net loft',F.loft.x,F.loft.z,F.loft.w,F.loft.d,'market'],
 ['Market lane west house',F.houses[0].x,F.houses[0].z,F.houses[0].w,F.houses[0].d,'home'],
 ['Market lane east house',F.houses[1].x,F.houses[1].z,F.houses[1].w,F.houses[1].d,'home'],
 ['Fish co-op cold store',-30,13.7,8.75,9.02,'market'],
 ['Shiosaki freight desk',F.x,F.z,F.depth,F.width,'market'],
 ...H.map(h=>[h.address,h.x,h.z,h.w,h.d,'home']),
 ['Station passenger hall',0,32.48,7.86,14.4,'transport'],
 ['Station west wing',-9.15,32.45,11.3,12.3,'transport'],
 ['Station east wing',9.15,32.45,11.3,12.3,'transport'],
 ['School classroom',34.5,33.52,13.23,8.35,'civic'],
 ['Coastal power station',39.3,-1.7,11,6.1,'utility'],
 ['Airport passenger terminal',A.terminal[0],A.terminal[1]+2.2,28,6.1,'transport']
].map(([name,x,z,w,d,kind])=>({name,kind,x,z,w,d,outline:rect(x,z,w,d)}));
const fields={
 'Car ferry linkspan':rect(LINKSPAN.x,(LINKSPAN.lip+LINKSPAN.crown)/2,LINKSPAN.width,LINKSPAN.crown-LINKSPAN.lip),
 'Passenger pier':rect(P.pier.x,P.pier.z,P.pier.width,P.pier.length),
 'School grounds':bounds([S.bounds.minX,S.bounds.maxX,S.bounds.minZ,S.bounds.maxZ]),
 'Co-op service yard':bounds(C.yard),
 'Sakura wholesale bottle returns':bounds([Y.rect.minX,Y.rect.maxX,Y.rect.minZ,Y.rect.maxZ]),
 'Plant service court':bounds([31.1,46.9,-5.5,12.5]),
 'Platform':bounds([-22,22,38.8,R.platformEdge]),
 'Public terminal apron':bounds([A.publicApron.minX,A.publicApron.maxX,A.publicApron.minZ,A.publicApron.maxZ]),
 'Airside apron':rect(104,37.4,55,14.4),
 'Runway':bounds([A.runway.from,A.runway.to,A.runway.z-A.runway.width/2,A.runway.z+A.runway.width/2]),
};
const coast=Array.from({length:85},(_,i)=>[-62+i*124/84,shoreZ(-62+i*124/84)]);
const data={datum:{east:ox,inland:oz,sea:SEA_LEVEL,units:'metres'},coast,airportCoast:SHIOSAKI_AIRPORT_COAST,
 roads:SHIOSAKI_STREETS.map(r=>({name:r.name,surface:r.surface,width:r.width,points:r.points.map(([x,z])=>[x-ox,z-oz]),edge:bounds(r.route)})),
 breakwater:SHIOSAKI_BREAKWATER.spine,rail:{track:R.track},tunnel,region,civic,fields,buildings,contours,
 banks:B.map(([name,l,r,b,t,courses])=>({name,outline:bounds([l,r,b,t]),height:courses*.235})),
 access:{ferry:[0,-8],ferryGates:SHIOSAKI_GATES.map(z=>[2.65,z]),station:R.entrance,school:S.gate.filter((_,i)=>i!==1),
  departure:A.counter.filter((_,i)=>i!==1),coop:C.door.filter((_,i)=>i!==1),shoreCabinet:[43,5.36]},
 launch:SHIOSAKI_LAUNCH_PATH.map(([x,z])=>[x-ox,z-oz])};
fs.writeFileSync(stages[0],JSON.stringify(data));
