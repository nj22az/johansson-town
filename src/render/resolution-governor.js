/** Adapt spatial resolution only. Never change the artwork or the lighting
 * when moving from a quiet interior to a busy street. */
export function createResolutionGovernor({retina=false}={}){
 // Integer steps make the return to native exact. On Apple touch devices
 // start at 64% of native pixels and probe upwards in small increments.
 let level=retina?8:10,time=0,frames=0,late=0,settled=0,cooldown=5;
 const reset=()=>{time=frames=late=0;};
 return {
  get scale(){return Math.max(retina ? .5 : 2/3,level/10);},
  sample(dt,{active=true}={}){
   if(!active){reset();settled=0;return false;}
   if(!(dt>0)||!Number.isFinite(dt))return false;
   cooldown-=dt;time+=dt;frames++;
   if(dt>1/28)late++;
   if(time<3)return false;
   const average=time/frames,window=time,lateShare=late/frames;
   reset();
   // Count late frames too: a high refresh display can hide recurring
   // hitches in the mean. Don't punish a stable 30 Hz power-saving mode.
   const fast=retina?average<1/52&&lateShare<.03:average<1/35;
   const slow=retina?average>1/28||lateShare>.18:average>1/24;
   settled=fast?settled+window:0;
   if(cooldown>0)return false;
   const before=level;
   if(slow)level=Math.max(retina?5:6,level-1);
   else if(settled>=(retina?9:12))level=Math.min(10,level+1);
   if(level===before)return false;
   settled=0;cooldown=6;
   return true;
  }
 };
}
