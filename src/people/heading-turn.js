/** Everyday heading changes: one quiet pose-to-pose turn, flat at both ends.
 * Pure scalar state; callers apply yaw in their own local/world quaternion frame.
 * Quintic smootherstep peaks at 1.875, so duration enforces the angular speed cap.
 * Small changes to a moving target are tolerated without restarting a turn forever;
 * a material retarget or external pose change starts from the actual rendered yaw.
 * An already aligned travelling heading is accepted without movement or delay.
 * For a new fixed target, pass null as prior state and {exact:true} to settle it
 * exactly, including an intentional correction smaller than the facing tolerance.
 */
export const headingDifference=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
const ease=t=>t*t*t*(t*(6*t-15)+10);
const EPS=1e-9;
export function stepHeadingTurn(previous,currentYaw,targetYaw,dt,{maxSpeed=3,minDuration=.35,targetTolerance=.02,exact=false}={}){
 if(!Number.isFinite(currentYaw)||!Number.isFinite(targetYaw))throw new Error('Heading turn requires finite current and target yaw');
 if(!(maxSpeed>0)||!(minDuration>0)||!(targetTolerance>=0))throw new Error('Heading turn limits must be positive');
 const budget=Math.max(0,Number.isFinite(dt)?dt:0);
 const deltaNow=headingDifference(currentYaw,targetYaw);
 if(!exact&&(!previous||previous.elapsed>=previous.duration)&&Math.abs(deltaNow)<=targetTolerance){
  const state={from:currentYaw,target:currentYaw+deltaNow,delta:deltaNow,duration:0,elapsed:0,yaw:currentYaw};
  return {yaw:currentYaw,done:true,turning:false,consumed:0,state};
 }
 let state=previous;
 if(!state||Math.abs(headingDifference(state.target,targetYaw))>(exact?EPS:targetTolerance)||Math.abs(headingDifference(state.yaw,currentYaw))>(exact?EPS:targetTolerance)||!exact&&state.elapsed>=state.duration&&Math.abs(deltaNow)>targetTolerance){
  const delta=deltaNow;
  state={from:currentYaw,target:currentYaw+delta,delta,duration:Math.abs(delta)<=EPS?0:Math.max(minDuration,1.875*Math.abs(delta)/maxSpeed),elapsed:0,yaw:currentYaw};
 }
 if(state.duration===0||state.elapsed>=state.duration)return {yaw:state.yaw,done:true,turning:false,consumed:0,state};
 const consumed=Math.min(budget,state.duration-state.elapsed),elapsed=Math.min(state.duration,state.elapsed+consumed);
 // Apply only this curve's increment to the actual rendered heading. A moving
 // parent can make a small yaw change between samples; correcting it on top of
 // the planned turn would otherwise exceed the speed cap near the curve's peak.
 const yaw=currentYaw+state.delta*(ease(elapsed/state.duration)-ease(state.elapsed/state.duration));
 const done=elapsed>=state.duration&&Math.abs(headingDifference(yaw,targetYaw))<=(exact?EPS:targetTolerance);
 state={...state,elapsed,yaw};
 return {yaw,done,turning:!done,consumed,state};
}
