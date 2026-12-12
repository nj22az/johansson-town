// Screen proportions for the town's cartoon cast. The modelled edition, saved
// sliders and the player's own drawings keep their original data.
const leads={
 Johansson:{originalSize:0,fromBrow:'strong',eyes:'heavy',size:.42,width:.54,spacing:.64,brows:'strong',pace:.78,tilt:-.032},
 Thuan:{originalSize:.62,originalSpacing:.6,originalWidth:.78,fromBrow:'straight',eyes:'almond',size:.98,width:.72,spacing:.94,brows:'arched',pace:1.04,tilt:.055},
 Thao:{originalSpacing:.54,originalWidth:.6,fromBrow:'tapered',eyes:'drawn',size:.97,width:.75,spacing:.92,brows:'arched',pace:.91,tilt:-.065},
 Vy:{originalSize:.72,originalSpacing:.6,originalWidth:.56,fromBrow:'thin',eyes:'dewy',size:.98,width:.63,spacing:.85,brows:'straight',pace:1.18,tilt:.09},
 Riku:{fromBrow:'thick',eyes:'round',style:'sparkle',size:.68,width:.54,spacing:.81,brows:'thick',pace:1.12,tilt:-.08},
 Nhung:{fromBrow:'straight',eyes:'almond',size:.68,spacing:.67,brows:'arched',pace:.96,tilt:.04},
 Chin:{originalSize:.45,fromBrow:'straight',eyes:'narrow',style:'heavy',size:.74,spacing:.79,brows:'thick',pace:1.09,tilt:-.05},
 'Mrs Sato':{originalSize:.45,fromBrow:'arched',eyes:'gentle',style:'sleepy',size:.58,spacing:.65,brows:'arched',pace:.84,tilt:.04},
 'Officer Mori':{originalSize:.62,fromBrow:'worried',eyes:'round',style:'almond',size:.79,spacing:.79,brows:'worried',pace:.95,tilt:-.04},
 Reiko:{fromBrow:'straight',eyes:'almond',style:'cat',size:.88,spacing:.86,brows:'arched',pace:1.1,tilt:.07},
};
const supporting=new Set(['Tetsuo','Miss Higa','Sverker','Christina','Kōji','Erik','Ms Uezu','Ms Ganaha','Ryo','Ren','Aya','Jun','Kai','Cold-storage kid','Hana','Daichi','Mr Fujita','Masaru','Yoshiko','Mr Tanabe','Naoko','Hiroshi','Fumiko','Kenta']);
export function castPerformance(name){
 return Object.hasOwn(leads,name)?leads[name]:supporting.has(name)?ensemble:null;
}
const ensemble={pace:1,tilt:.045};

export function cartoonFace(r){
 const p=castPerformance(r.name);
 if(!p)return r;
 const glasses=r.glasses.style!=='none'&&r.glasses.enabled;
 const eyes=r.eyes,brows=r.brows,mouth=r.mouth;
 const match=eyes.style===p.eyes;
 // Keep the Studio's adjustments relative to the character's neutral drawing.
 const fit=(value,origin,target)=>Math.min(1,Math.max(0,target+value-origin));
 const boost=(x,amount)=>x+amount*(1-x);
 return {...r,
  // The optician's frames fit Tetsuo's recessed, sculpted sockets exactly.
  eyes:r.head.form==='lean'?eyes:{...eyes,style:match&&p.style?p.style:eyes.style,
   size:match?fit(eyes.size,p.originalSize??.5,p.size):boost(eyes.size,glasses?.18:.53),
   spacing:match?fit(eyes.spacing,p.originalSpacing??.5,p.spacing):boost(eyes.spacing,glasses?.25:.54),
   width:match&&p.width!=null?fit(eyes.width,p.originalWidth??.5,p.width):eyes.width},
  brows:{...brows,style:match&&brows.style===p.fromBrow?p.brows:brows.style,
   size:boost(brows.size,.78),height:r.name==='Thuan'?brows.height:boost(brows.height,glasses?.07:.13)},
  mouth:{...mouth,size:boost(mouth.size,.56),width:boost(mouth.width,mouth.style==='small'?.55:.23)},
  blush:boost(r.blush,r.age==='child'?.32:.12)};
}

// Dialogue is text only. Pose the mouth on held drawings, with a breath
// between phrases. Change the stress and rounding on the return phrase.
const phrases=[
 ['narrow','wide','narrow','','round','round','','narrow','wide','narrow','','',''],
 ['round','narrow','','wide','narrow','round','','narrow','','',''],
];
const ease=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
function emphasis(t){
 // A short preparation, downstroke, overshoot, then settle.
 if(t<.12)return -.18*ease(t/.12);
 if(t<.42)return -.18+1.18*ease((t-.12)/.30);
 if(t<.69)return 1-1.08*ease((t-.42)/.27);
 return -.08+.08*ease((t-.69)/.18);
}
export function createLineReading(name){
 const profile=castPerformance(name);
 if(!profile)return null;
 let time=0,phrase=0,nod=0,tilt=0;
 const rest={nod:0,tilt:0,accent:0,syllable:''};
 const pace=profile.pace,beat=.105;
 return (dt,talking)=>{
  if(talking){
   time+=Math.min(.25,dt)*pace;
   while(time>=phrases[phrase].length*beat){
    time-=phrases[phrase].length*beat;phrase=1-phrase;
   }
   const side=phrase?-1:1;
   nod=.066*emphasis(time);
   tilt=side*profile.tilt*emphasis(time-.09);
   return {nod,tilt,accent:time<beat*2?2:time<beat*3?1:0,syllable:phrases[phrase][Math.floor(time/beat)]};
  }
  if(time>0)phrase=1-phrase;
  time=0;
  if(Math.abs(nod)+Math.abs(tilt)<.0001)return rest;
  const decay=Math.exp(-dt*15);
  nod*=decay;tilt*=decay;
  return {nod,tilt,accent:0,syllable:''};
 };
}
