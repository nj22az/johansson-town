import * as THREE from '/workspace/nj22az.github.io/johansson-town/vendor/three.module.js';
const TAU=.35;
const integratedEase=u=>2.5*u**4-3*u**5+u**6;

/** One retained, straight, flat, actual shore route. No generic turn/port clock. */
export function firstApproachGeometry(path,phase0=0){
 if(phase0!==0||!Array.isArray(path)||path.length<2)return null;
 const points=path.map(p=>new THREE.Vector3(...(p.pos||p))),start=points[0],delta=points.at(-1).clone().sub(start),axis=delta.clone();axis.y=0;
 if(axis.lengthSq()===0)return null;axis.normalize();let length=0;
 for(let i=0;i<points.length;i++){const p=points[i],offset=p.clone().sub(start);if(Math.abs(p.y-start.y)>1e-12||offset.clone().cross(axis).length()>1e-10)return null;if(i){const step=p.clone().sub(points[i-1]);if(step.dot(axis)<0)return null;length+=step.length();}}
 if(!(length>0))return null;
 return{points,length,axis,phase0,terminalPhase:Math.PI*1.5,stepSpanHorizontal:Math.PI*length/(Math.PI*1.5-phase0)};
}

/** Freeze real root points first, then derive phase from the EXACT measured XZ distance operation. */
export function createFirstApproachClock({geometry,plan,dt=1/60,tailFrames=42}){
 if(!geometry||dt!==1/60||tailFrames!==42||Math.abs(plan.stepSpanHorizontal-geometry.stepSpanHorizontal)>1e-12)return null;
 const cap=Math.min(1.1,plan.maxHorizontalSpeed),count=Math.ceil((geometry.length/cap+TAU)/dt),duration=count*dt;
 if(!(cap>0)||duration<2*TAU)return null;
 const peak=geometry.length/(duration-TAU);if(peak>cap)return null;
 const cumulative=[0];for(let i=1;i<geometry.points.length;i++)cumulative.push(cumulative.at(-1)+geometry.points[i].distanceTo(geometry.points[i-1]));
 const pointAt=d=>{if(d>=geometry.length)return geometry.points.at(-1).clone();let index=1;while(cumulative[index]<d)index++;return geometry.points[index-1].clone().lerp(geometry.points[index],(d-cumulative[index-1])/(cumulative[index]-cumulative[index-1]));};
 const distanceAt=t=>t<=0?0:t>=duration?geometry.length:t<TAU?peak*TAU*integratedEase(t/TAU):t>duration-TAU?geometry.length-peak*TAU*integratedEase((duration-t)/TAU):peak*(t-TAU*.5);
 const rows=[{tick:0,time:0,base:geometry.points[0].clone(),selfDistance:0,speed:0,phase:geometry.phase0,moving:false}];let phase=geometry.phase0;
 for(let tick=1;tick<=count+tailFrames;tick++){const base=pointAt(distanceAt(Math.min(tick,count)*dt)),previous=rows.at(-1).base,selfDistance=Math.hypot(base.x-previous.x,base.z-previous.z),speed=selfDistance/dt;
  phase+=Math.min(plan.nominalPhaseRate,Math.PI*speed/plan.stepSpanHorizontal)*dt;
  rows.push({tick,time:tick*dt,base,selfDistance,speed,phase,moving:selfDistance>0,terminal:tick===count,tail:tick>count});}
 const firstLanding=rows.find(row=>row.phase>=Math.PI*.5)?.tick;if(!firstLanding||firstLanding>=count)return null;
 return{kind:'retained-static-shore-first-approach',dt,count,tailFrames,totalTicks:count+tailFrames,duration,peak,cap,length:geometry.length,firstLanding,phase0:geometry.phase0,terminalPhase:rows[count].phase,axis:geometry.axis.clone(),points:geometry.points.map(p=>p.clone()),rows,at(time){const tick=Math.round(time/dt);return rows[tick]||null;}};
}
