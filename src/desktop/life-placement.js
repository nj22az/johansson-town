/** The life save stores land x/z only. A real ferry floor cannot be restored through that format: keep the prior safe
 * checkpoint, or let selection use its existing home fallback. The caller supplies world coordinates and a refreshed
 * ferry walk query (null for an interior); crew ownership alone does not exclude a person still walking ashore.
 */
export function flatGroundLifePose(position,{yaw=0,quaternion=null,atHome=false,ferryWalk=null,radius=.32}={}){
 // The same 0.3 m support window as holdFerrySupport, with the player's complete standing envelope.
 if(ferryWalk?.floorAt(position.x,position.z,position.y,.3,radius))return null;
 if(quaternion){
  // Project the entity's world +z direction, rather than using its parent's local Euler yaw.
  const {x,y,z,w}=quaternion;yaw=Math.atan2(2*(x*z+w*y),1-2*(x*x+y*y));
 }
 return {x:position.x,z:position.z,yaw,atHome};
}
