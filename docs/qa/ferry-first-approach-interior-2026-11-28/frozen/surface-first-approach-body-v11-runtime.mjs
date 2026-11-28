// One source-only, fixed-clock body channel for the declared upright/unit/static shore family.
// No native/model mutation, target fit, phase change or amplitude/time scan belongs here.
const SIDES=['L','R'];
const GUARD=15*Math.PI/180;
const Q=u=>u*u*u*(10+u*(-15+6*u));
const squared=v=>v[0]*v[0]+v[1]*v[1]+v[2]*v[2];
const distance=(a,b)=>Math.sqrt(squared(a.map((x,i)=>x-b[i])));
const finite=values=>values.every(Number.isFinite);

function entryAndOffsets({clock,packet,plan,rawRows,natives}){
 const K=clock.firstLanding,N=clock.count,M=clock.totalTicks,dt=clock.dt;
 const history=packet.actualHistory,failures=[];
 if(dt!==1/60||!(0<K&&K<N&&N<M)||M-N!==42||history.length!==3)
  return{accepted:false,reason:'body action has no declared fixed clock/three actual rows',failures};
 const [old,previous,last]=history;
 if(old.tick!==40||previous.tick!==41||last.tick!==42||
    old.time+dt!==previous.time||previous.time+dt!==last.time)
  return{accepted:false,reason:'body action actual three-row spacing differs from fixed dt',
   actualSpacing:{ticks:history.map(r=>r.tick),times:history.map(r=>r.time),dt},failures};
 const y=[old.hip.y,previous.hip.y,last.hip.y],H=K*dt,J=N*dt,T=M*dt,
  h=last.time-previous.time,k=previous.time-old.time;
 // Use the existing contact-history nonuniform three-point arithmetic. IEEE addition of nominal dt
 // need not make either subtracted native timestamp spacing bit-identical to nominal dt.
 const velocity=y[2]*((2*h+k)/(h*(h+k)))+y[1]*(-(h+k)/(h*k))+y[0]*(h/(k*(h+k))),
  acceleration=y[2]*(2/(h*(h+k)))+y[1]*(-2/(h*k))+y[0]*(2/(k*(h+k)));
 const native=natives[0],initial=clock.rows[0],raw=rawRows[0];
 const nominalWanted=plan.hipHeight(initial.phase)-(native.hipCenter.y-initial.base.y)-plan.postureDrop;
 const plannedSupportY=-Math.min(...SIDES.map(s=>raw.poses[s].gap));
 const nominalValue=native.hipCenter.y+nominalWanted+plannedSupportY;
 const simplifiedValue=initial.base.y+plan.hipHeight(initial.phase)-plan.postureDrop;
 const residualValue=y[2]-nominalValue;
 const coefficients=[residualValue,H*velocity,H*H*acceleration/2];
 const rows=clock.rows.map(row=>{
  const t=row.time;
  const B=t<=H?Q(t/H):t<=J?1:1-Q((t-J)/(T-J));
  let e=0;
  if(t<=H){const s=t/H,s2=s*s,s3=s2*s,s4=s3*s,s5=s4*s;
   e=coefficients[0]*(1-10*s3+15*s4-6*s5)+
     coefficients[1]*(s-6*s3+8*s4-3*s5)+
     coefficients[2]*(s2-3*s3+3*s4-s5);}
  return{tick:row.tick,time:t,B,e};
 });
 return{accepted:true,rows,entry:{
  source:'actual ticks40/41/42; backward finite-history jet, not a cold-entry C2 claim',
  tick:42,times:history.map(r=>r.time),actualHipY:y,dt,actualSpacing:{h,k},
  derivativeArithmetic:'same nonuniform three-point weights/order as surface-contact-history-v02 derivatives',
  actualVelocity:velocity,actualAcceleration:acceleration,
  nominalRightVelocity:0,nominalRightAcceleration:0,
  nominalJetSource:'existing distanceAt integrated quintic: dPrime(0)=dDoublePrime(0)=0; flat retained route; C2 hipHeight; ideal held sole projection0',
  nominalSourceArithmetic:{ordinaryNativeHipY:native.hipCenter.y,baseY:initial.base.y,
   phase:initial.phase,hipHeight:plan.hipHeight(initial.phase),postureDrop:plan.postureDrop,
   wanted:nominalWanted,plannedSupportY,computedValue:nominalValue,
   simplifiedValue,arithmeticDifference:nominalValue-simplifiedValue},
  residual:{value:residualValue,velocity,acceleration,normalizedCoefficients:coefficients,
   bases:['1-10s^3+15s^4-6s^5','s-6s^3+8s^4-3s^5','s^2-3s^3+3s^4-s^5']},
  knots:{K,N,M,dt,H,J,T},tinyResidualPolicy:'retain measured e/velocity/acceleration and computed row supportY; no magnitude snap',
 }};
}

// Store every row/side, including rows after a refusal. Rows are predictions, never actual history.
function inspectRows(context,offsets,amplitude=null){
 const {clock,plan,natives,rawRows,budget}=context,rows=[],failures=[];
 let lower=0,upper=Infinity;
 const constraint=(row,kind,low,high,side=null)=>{
  row.constraints.push({kind,side,low:Number.isFinite(low)?low:String(low),high:Number.isFinite(high)?high:String(high)});
  if(!(Number.isFinite(low)||low===-Infinity)||!(Number.isFinite(high)||high===Infinity))
   failures.push({tick:row.tick,side,reason:'nonfinite body constraint',kind,low,high});
  lower=Math.max(lower,low);upper=Math.min(upper,high);
 };
 for(let tick=0;tick<=clock.totalTicks;tick++){
  const native=natives[tick],step=clock.rows[tick],raw=rawRows[tick],shape=offsets[tick];
  const wanted=plan.hipHeight(step.phase)-(native.hipCenter.y-step.base.y)-plan.postureDrop;
  const row={tick,time:step.time,phase:step.phase,ordinaryHipCenter:native.hipCenter.toArray(),
   wanted,B:shape.B,e:shape.e,constraints:[],sides:{},rawFree:{...raw.free},
   plannedSupportY:-Math.min(...SIDES.map(s=>raw.poses[s].gap))};
  for(const side of SIDES){
   const f=native.feet[side],hip=f.thigh.position.toArray(),knee=f.knee.position.toArray(),
    nativeAnkle=f.foot.position.toArray(),target=raw.poses[side].ankle.toArray(),
    A=distance(hip,knee),B=distance(knee,nativeAnkle),reserve=Math.sqrt(A*A+B*B+2*A*B*Math.cos(GUARD)),
    inner=Math.abs(A-B)+1e-5,numericCeiling=A+B-1e-5,
    dx=hip[0]-target[0],dz=hip[2]-target[2],horizontalSquared=dx*dx+dz*dz,
    v=hip[1]+wanted+shape.e-target[1],radicand=reserve*reserve-horizontalSquared,
    loadedHorizontal=Math.hypot(dx,dz),
    loadedRadicand=reserve*reserve-loadedHorizontal*loadedHorizontal,
    drop=loadedHorizontal<=reserve?target[1]+Math.sqrt(loadedRadicand)-hip[1]:-Infinity;
   const detail={hip,knee,nativeAnkle,target,rawMatrix:raw.poses[side].matrix.toArray(),
    rawGap:raw.poses[side].gap,free:raw.free[side],A,B,reserve,inner,numericCeiling,
    horizontalSquared,verticalBeforeAmplitude:v,radicand,
    loadedHorizontal,loadedRadicand,loadedDrop:drop};
   row.sides[side]=detail;
   if(!finite([...hip,...knee,...nativeAnkle,...target,A,B,reserve,inner,numericCeiling,
      horizontalSquared,v,raw.poses[side].gap])||radicand<0){
    failures.push({tick,side,reason:'body action has invalid raw support/radial domain'});continue;}
   if(raw.poses[side].gap< -1e-9)failures.push({tick,side,reason:'unchanged raw sole clearance refused',gap:raw.poses[side].gap});
   const verticalMaximum=Math.sqrt(radicand),
    verticalMinimum=Math.sqrt(Math.max(0,inner*inner-horizontalSquared));
   detail.verticalReachRoots=[v-verticalMaximum,v+verticalMaximum];
   detail.positiveBranchMaximumDrop=v-verticalMinimum;
   if(shape.B>0){
    constraint(row,'both outer15degree roots',(v-verticalMaximum)/shape.B,(v+verticalMaximum)/shape.B,side);
    constraint(row,'positive vertical branch and numeric inner reach',-Infinity,(v-verticalMinimum)/shape.B,side);
    if(!raw.free[side])constraint(row,'scheduled wanted owns original min branch',(wanted+shape.e-drop)/shape.B,Infinity,side);
   }else{
    const d=Math.sqrt(horizontalSquared+v*v);
    if(v<0||d>reserve||d<inner||d>numericCeiling)
     failures.push({tick,side,reason:'zero-envelope row cannot be repaired',distance:d,reserve,inner,numericCeiling,v});
    if(!raw.free[side]&&wanted+shape.e>drop)
     failures.push({tick,side,reason:'zero-envelope wanted branch exceeds loaded limit',wanted:wanted+shape.e,drop});
   }
  }
  const unamplifiedPosture=plan.postureDrop-shape.e;
  if(shape.B>0)constraint(row,'both existing authoring bounds',
   (budget.minimum-unamplifiedPosture)/shape.B,(budget.maximum-unamplifiedPosture)/shape.B);
  else if(unamplifiedPosture<budget.minimum||unamplifiedPosture>budget.maximum)
   failures.push({tick,reason:'zero-envelope posture outside existing authoring bounds',unamplifiedPosture,budget});
  if(amplitude!==null){
   row.offset=shape.e-amplitude*shape.B;
   row.effectivePosture=plan.postureDrop-row.offset;
   row.scheduledWanted=wanted+row.offset;
   row.loadedLimit=Math.min(...SIDES.filter(s=>!raw.free[s]).map(s=>row.sides[s].loadedDrop));
   row.pelvis=Math.min(row.scheduledWanted,row.loadedLimit);
   row.expectedHipY=native.hipCenter.y+row.pelvis+row.plannedSupportY;
   if(!finite([row.offset,row.effectivePosture,row.scheduledWanted,row.loadedLimit,row.pelvis,row.expectedHipY])||
      row.pelvis!==row.scheduledWanted||row.effectivePosture<budget.minimum||row.effectivePosture>budget.maximum)
    failures.push({tick,reason:'strict single-candidate min/budget arithmetic refused'});
   for(const side of SIDES){const s=row.sides[side],shifted=s.hip.slice();shifted[1]+=row.pelvis;
    s.finalShiftedHip=shifted;s.finalDistance=distance(shifted,s.target);
    s.finalVertical=shifted[1]-s.target[1];
    s.numericClamp=Math.max(s.inner,Math.min(s.numericCeiling,s.finalDistance));
    if(!Number.isFinite(s.finalDistance)||s.finalVertical<0||s.finalDistance>s.reserve||s.numericClamp!==s.finalDistance)
     failures.push({tick,side,reason:'strict single-candidate full radial arithmetic refused',distance:s.finalDistance,reserve:s.reserve,inner:s.inner,numericCeiling:s.numericCeiling});
   }
  }
  rows.push(row);
 }
 return{rows,failures,lower,upper};
}

export function fitFirstApproachBody(context){
 const shape=entryAndOffsets(context),audit={kind:'ONE whole frozen first-approach body prediction; no actual movement',
  budget:{...context.budget},entry:shape.entry||null,shapeFailure:shape.accepted?null:shape,
  amplitudeSelection:'single finite strict common-interval midpoint; max amplitude-space margin only; strict recheck, no fallback or scan'};
 if(!shape.accepted)return{accepted:false,reason:shape.reason,audit};
 const fit=inspectRows(context,shape.rows),low=Math.max(0,fit.lower),high=fit.upper;
 audit.unfittedRows=fit.rows;audit.interval={lower:low,upper:high};audit.domainFailures=fit.failures;
 if(fit.failures.length||!Number.isFinite(low)||!Number.isFinite(high)||!(0<=low&&low<high))
  return{accepted:false,reason:'whole body action has no finite strict-interior amplitude domain',audit};
 // New explicit authoring policy: maximize amplitude-space interval margin, not a Cartesian/anatomical margin.
 // Select once; an unrepresentable strict interior refuses without a boundary fallback or nextUp/search.
 const amplitude=low+(high-low)/2;
 audit.singleAmplitude=amplitude;
 if(!Number.isFinite(amplitude)||!(low<amplitude&&amplitude<high))return{accepted:false,reason:'single body midpoint has no representable strict interior',audit};
 const check=inspectRows(context,shape.rows,amplitude);
 audit.checkedRows=check.rows;audit.strictFailures=check.failures;
 if(check.failures.length)return{accepted:false,reason:'single body amplitude failed unchanged full arithmetic',audit};
 const action={amplitude,entry:shape.entry,budget:{...context.budget},
  offsets:shape.rows.map(r=>({...r,offset:r.e-amplitude*r.B})),audit};
 return{accepted:true,action,audit};
}

// Actual-R/terminal readmission reuses this exact A/e/B and clock; never refits or replaces the body action.
export function auditFrozenFirstApproachBody(context,action){
 const inspected=inspectRows(context,action.offsets,action.amplitude);
 const fromTick=context.fromTick??0,remainingFailures=inspected.failures.filter(row=>row.tick>fromTick);
 return{accepted:remainingFailures.length===0,kind:'frozen A/e/B remaining recheck; not a new fit',fromTick,
  amplitude:action.amplitude,entry:action.entry,budget:action.budget,
  rows:inspected.rows,failures:remainingFailures,
  historicalRowsNotReadmitted:inspected.failures.filter(row=>row.tick<=fromTick)};
}
