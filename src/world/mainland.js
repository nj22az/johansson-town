import * as THREE from '../../vendor/three.module.js';
import {MAINLAND} from './mainland-plan.js';
import {buildShiosakiTerrain} from './mainland-terrain.js';
import {buildMainlandPort} from './mainland-port.js';
import {buildShiosakiCoop} from './mainland-coop.js';
import {buildMainlandFishingTown} from './mainland-fishing-town.js';
import {buildMainlandStation} from './mainland-station.js';
import {buildMainlandSchool} from './mainland-school.js';
import {buildMainlandResidentialLane} from './mainland-residential-lane.js';
import {buildShiosakiPlant} from './mainland-power.js';
import {buildShiosakiLinkspan} from './shiosaki-linkspan.js';
import {buildMainlandDistribution} from './mainland-distribution.js';
import {buildMainlandCivic} from './mainland-civic.js';
import {buildMainlandAirport} from './mainland-airport.js';
import {batchStaticProps} from '../render/static-props.js';

export function buildMainland({parent,colliders,register,sites,enter,stationState,shadows=false}){
 const group=new THREE.Group(),onRead=(a,b,c)=>register(a,b,c);
 group.name='Shiosaki mainland district';group.position.set(...MAINLAND.origin);parent.add(group);
 // The sliding berth leaves move along z. Do not freeze them when copying
 // district-local colliders into the world grid.
 const worldSolids={push(...rs){for(const c of rs){
  const copy={...c,x:c.x+MAINLAND.origin[0],z:c.z+MAINLAND.origin[2]};
  if(c.moving)Object.defineProperty(copy,'z',{enumerable:true,get:()=>c.z+MAINLAND.origin[2]});
  colliders.push(copy);
 }}};
 // Builders emit local colliders. Mutable station gate stays linked to the
 // walking grid by using the world-origin native constructor for that builder.
 const shifted=[];
 const port=buildMainlandPort({parent:group,colliders:shifted,register:onRead,shadows});
 const town=buildMainlandFishingTown({parent:group,colliders:shifted,register:onRead,shadows});
 const coop=buildShiosakiCoop({parent:group,colliders:shifted,register:onRead,shadows});
 const linkspan=buildShiosakiLinkspan({parent:group,colliders:shifted,register:onRead,shadows});
 const distribution=buildMainlandDistribution({parent:group,colliders:shifted,register:onRead,shadows});
 const terrain=buildShiosakiTerrain(group,{shadows,colliders:shifted});
 buildShiosakiPlant({parent:group,colliders:shifted,register:onRead});
 const civic=buildMainlandCivic({parent:group,colliders:shifted,register:onRead,shadows});
 const airport=buildMainlandAirport({parent:group,colliders:shifted,register:onRead,shadows});
 worldSolids.push(...shifted);
 const station=buildMainlandStation({parent,colliders,register:onRead,origin:MAINLAND.origin,state:stationState,shadows});
 const school=buildMainlandSchool({parent,colliders,origin:MAINLAND.origin,register:onRead});
 const lane=buildMainlandResidentialLane({parent,colliders,origin:MAINLAND.origin,register:onRead,registerStory:onRead,sites,enter,shadows});
 // The station gate, coach and school clock have their own dynamic transforms.
 for(const staticGroup of [group,lane.group])batchStaticProps(staticGroup);
 function update(dt,minutes,{suppressAirport=false}={}){port.update(minutes);airport.update(dt,minutes,{suppress:suppressAirport});civic.update(minutes);station.update(dt,{minutes});town.update(minutes);school.update(dt,{minutes});}
 return {group,station,school,lane,port,town,coop,terrain,airport,civic,distribution,linkspan,update};
}
