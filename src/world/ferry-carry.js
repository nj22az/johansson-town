import {FERRY_STEP} from './ferry-walk.js';

/** Standing feet retain their nearest real floor at joins; an airborne body lands on the highest valid floor below. */
export function playerFerryFloor(walk,p,radius=.32,airborne=false){
 if(!walk)return null;
 return (!airborne&&walk.floorAt(p.x,p.z,p.y,FERRY_STEP,radius))||walk.floorBelow(p.x,p.z,p.y,FERRY_STEP,radius);
}

/** Keep feet in the frame of the floor they actually stand on, including the separately hinged access parts. */
export function holdFerrySupport(run,walk,position){
 if(!run?.ferry||!walk)return null;
 walk.update();const floor=walk.floorAt(position.x,position.z,position.y,.3);
 if(!floor)return null;
 const part=floor.floor.part,object=part==='ship'?run.ferry:run.ferry.userData[part];
 if(!object)return null;object.updateWorldMatrix(true,false);
 return {object,at:object.worldToLocal(position.clone()),yaw:run.ferry.rotation.y,part};
}
export function carryFerrySupport(held,position){
 if(!held)return false;
 held.object.updateWorldMatrix(true,false);position.copy(held.object.localToWorld(held.at.clone()));return true;
}
