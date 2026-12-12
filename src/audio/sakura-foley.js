// Short filtered bursts through the existing town mixer. No audio files,
// extra context, or permanent sound sources. Reuse the same grain buffer.
let noise;
// Fixtures are on the ground floor. A packet in the player's hand always
// uses the normal gain, independently of where they opened the viewer.
export function fixtureGain(listener,x,z){
 if(!listener||(listener.y??0)>=1.5)return 0;
 const d=Math.hypot(listener.x-x,listener.z-z);
 const t=Math.max(0,Math.min(1,(d-1)/5));
 return 1-t*t*(3-2*t);
}
export function sakuraFoley(ctx,out,kind,volume=1){
 if(!(volume>0))return;
 const now=ctx.currentTime;
 if(!noise||noise.sampleRate!==ctx.sampleRate){
  noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
  const a=noise.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 }
 function burst(delay,hz,end,span,gain,q=1){
  const at=now+delay,source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain();
  source.buffer=noise;filter.type='bandpass';filter.Q.value=q;
  filter.frequency.setValueAtTime(hz,at);filter.frequency.exponentialRampToValueAtTime(end,at+span);
  env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(Math.max(.0001,gain*volume),at+.008);
  env.gain.exponentialRampToValueAtTime(.0001,at+span);
  source.connect(filter).connect(env).connect(out);
  source.start(at,Math.random()*.25);source.stop(at+span+.01);
 }
 switch(kind){
  case 'slide':
   burst(0,480,180,.11,.26);burst(.03,1700,420,.54,.11);
   burst(.12,680,320,.43,.09);break;
  case 'seal':burst(0,280,110,.18,.36);burst(.014,1700,500,.06,.12);break;
  case 'foil':
   for(let i=0;i<6;i++)burst(.027*i,3200+i*420,1300,.047,.07+Math.random()*.06);
   break;
  case 'bottle':burst(0,900,450,.12,.17);burst(.02,3800,2900,.14,.12,12);break;
  case 'paper':burst(0,3300,900,.16,.09);burst(.056,1900,2300,.17,.07);break;
  case 'put':burst(0,420,150,.13,.24);break;
 }
}
