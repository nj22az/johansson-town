/**
 * Noren in the sea breeze: the cloth that tells you a shop is open also moves.
 *
 * Everyday register (docs/ANIMATION-STANDARD.md): a slow breath of air, never a
 * flap. Each panel hangs from its pole (geometry pivoted at the top edge,
 * userData.clothSway set by its builder) and swings a few degrees on two eased
 * sine rates -- a long swell and a smaller, faster ripple at 40% of it
 * (secondary action) -- with neighbouring panels phase-offset so the follow-
 * through travels along the pole instead of the whole curtain moving as one
 * board. Pure function of time, so a frozen audit step lands on a real pose.
 */
export function clothSwayAngle(time,phase=0){
 return Math.sin(time*1.05+phase)*.045+Math.sin(time*2.25+phase*1.7)*.018;
}

/** Every tagged cloth panel under root, with its rest pose held. Call before static batching. */
export function collectCloth(root){
 const cloth=[];
 root.traverse(o=>{
  if(!o.isMesh||!o.userData.clothSway)return;
  o.userData.staticProp=false; // live cloth is never batched into the frontage
  cloth.push({mesh:o,restX:o.rotation.x,restZ:o.rotation.z,phase:o.userData.clothSway.phase||0});
 });
 return cloth;
}

export function swayCloth(cloth,time){
 for(const {mesh,restX,restZ,phase} of cloth){
  if(!mesh.visible)continue;
  mesh.rotation.x=restX+clothSwayAngle(time,phase);
  mesh.rotation.z=restZ+Math.sin(time*.8+phase*1.3)*.012;
 }
}
