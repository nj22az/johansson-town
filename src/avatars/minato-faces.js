import {residentEyes,mouthDrawings} from './resident-portraits.js';
// Screen proportions for the town's cartoon cast. The modelled edition, saved
// sliders and the player's own drawings keep their original data.
const performers={
 Johansson:{originalSize:0,fromBrow:'strong',eyes:'heavy',size:.42,width:.54,spacing:.64,brows:'strong',pace:.78,tilt:-.032},
 Thuan:{originalSize:.62,originalSpacing:.6,originalWidth:.78,fromBrow:'straight',eyes:'almond',size:.96,width:.68,spacing:.76,brows:'arched',pace:1.04,tilt:.055},
 Thao:{originalSpacing:.54,originalWidth:.6,fromBrow:'tapered',eyes:'drawn',size:.97,width:.75,spacing:.92,brows:'arched',pace:.91,tilt:-.065},
 Vy:{originalSize:.72,originalSpacing:.6,originalWidth:.56,fromBrow:'thin',eyes:'dewy',size:.96,width:.60,spacing:.74,brows:'straight',pace:1.18,tilt:.09},
 Riku:{fromBrow:'thick',eyes:'round',size:.68,width:.54,spacing:.81,brows:'thick',pace:1.12,tilt:-.08},
 Nhung:{fromBrow:'straight',eyes:'almond',size:.68,spacing:.67,brows:'arched',pace:.96,tilt:.04},
 Chin:{originalSize:.45,fromBrow:'straight',eyes:'narrow',size:.74,spacing:.79,brows:'thick',pace:1.09,tilt:-.05},
 'Mrs Sato':{originalSize:.45,fromBrow:'arched',eyes:'gentle',size:.58,spacing:.65,brows:'arched',pace:.84,tilt:.04},
 'Officer Mori':{originalSize:.62,fromBrow:'worried',eyes:'round',size:.79,spacing:.79,brows:'worried',pace:.95,tilt:-.04},
 Reiko:{fromBrow:'straight',eyes:'almond',style:'cat',size:.88,spacing:.86,brows:'arched',pace:1.1,tilt:.07},
 // Keep the wearer's selected parts. Only redirect a resident's own original drawing.
 Tetsuo:{eyes:'sleepy',fromBrow:'thick',brows:'angled',fromMouth:'flat',mouth:'dry',pace:.73,tilt:-.021,nod:.035},
 'Miss Higa':{eyes:'gentle',size:.59,spacing:.64,fromBrow:'arched',brows:'tapered',fromMouth:'smile',mouth:'soft',pace:.98,tilt:.067,nod:.052},
 Sverker:{eyes:'drawn',originalSize:.44,size:.89,spacing:.92,fromBrow:'straight',brows:'thick',fromMouth:'smile',mouth:'lopsided',pace:.75,tilt:.051,nod:.043},
 Christina:{eyes:'drawn',spacing:.87,size:.83,originalSpacing:.54,fromBrow:'thin',brows:'arched',fromMouth:'smile',mouth:'wide',pace:.83,tilt:-.055,nod:.048},
 'Kōji':{eyes:'dot',size:.82,spacing:.8,fromBrow:'straight',brows:'rounded',fromMouth:'grin',mouth:'wide',pace:1.07,tilt:.078,nod:.095},
 Erik:{eyes:'drawn',originalSize:.46,size:.94,spacing:.97,fromBrow:'bushy',brows:'strong',fromMouth:'smile',mouth:'smirk',pace:.88,tilt:-.036,nod:.08},
 'Ms Uezu':{eyes:'gentle',size:.79,spacing:.76,fromBrow:'arched',brows:'angled',fromMouth:'smile',mouth:'dry',pace:1.03,tilt:-.05,nod:.046},
 'Ms Ganaha':{eyes:'gentle',size:.63,spacing:.62,fromBrow:'arched',brows:'rounded',fromMouth:'smile',mouth:'bud',pace:1.11,tilt:.06,nod:.074},
 Ryo:{eyes:'almond',size:.86,spacing:.85,fromBrow:'straight',brows:'thick',fromMouth:'flat',mouth:'dry',pace:.86,tilt:-.016,nod:.05},
 Ren:{eyes:'bright',size:.89,spacing:.7,fromBrow:'thick',brows:'angled',pace:1.19,tilt:.096,nod:.1},
 Aya:{eyes:'gentle',size:.88,spacing:.89,fromBrow:'arched',brows:'tapered',fromMouth:'small',mouth:'soft',pace:1.02,tilt:-.069,nod:.039},
 Jun:{eyes:'sleepy',size:.98,spacing:.99,fromBrow:'bushy',brows:'bushy',fromMouth:'smile',mouth:'wide',pace:.79,tilt:.08,nod:.083},
 Kai:{eyes:'narrow',size:.71,spacing:.72,fromBrow:'straight',brows:'strong',fromMouth:'soft',mouth:'smirk',pace:.81,tilt:.029,nod:.034},
 'Mr Fujita':{eyes:'squint',size:.71,spacing:.63,fromBrow:'arched',brows:'bushy',pace:.89,tilt:-.075,nod:.09},
 'Cold-storage kid':{eyes:'heavy',size:.8,spacing:.84,fromBrow:'thick',brows:'short',fromMouth:'tongue',mouth:'smirk',pace:1.22,tilt:-.087,nod:.085},
 Hana:{eyes:'round',size:.83,spacing:.88,fromBrow:'worried',brows:'rounded',fromMouth:'dry',mouth:'bud',pace:1.13,tilt:.07,nod:.06},
 Daichi:{eyes:'droopy',size:.72,spacing:.64,fromBrow:'thin',brows:'worried',fromMouth:'small',mouth:'lopsided',pace:.94,tilt:-.082,nod:.073},
 Masaru:{eyes:'sparkle',size:.67,spacing:.85,fromBrow:'thick',brows:'short',fromMouth:'bud',mouth:'smile',pace:1.14,tilt:.051,nod:.078},
 Yoshiko:{eyes:'lashes',size:.85,spacing:.85,fromBrow:'thick',brows:'arched',pace:.97,tilt:-.056,nod:.038},
 'Mr Tanabe':{eyes:'sleepy',size:.49,spacing:.54,fromBrow:'bushy',brows:'thick',pace:.71,tilt:.038,nod:.037},
 Naoko:{eyes:'almond',size:.9,spacing:.99,fromBrow:'thin',brows:'tapered',fromMouth:'tongue',mouth:'smirk',pace:1.17,tilt:-.092,nod:.052},
 Hiroshi:{eyes:'gentle',size:.84,spacing:.83,fromBrow:'worried',brows:'worried',pace:.9,tilt:.065,nod:.072},
 Fumiko:{eyes:'dot',size:.68,spacing:.69,fromBrow:'straight',brows:'rounded',fromMouth:'open',mouth:'lopsided',pace:1.06,tilt:-.046,nod:.061},
 Kenta:{eyes:'tired',size:.89,spacing:.79,fromBrow:'thick',brows:'straight',pace:.77,tilt:-.043,nod:.042},
};
export function castPerformance(name){
 return Object.hasOwn(performers,name)?performers[name]:null;
}

// Each brow is a closed pair of cubic curves, from the bridge to the temple
// and back. The mouth has an independent outline for rest and a lifted smile.
const portraitParts={
 Thuan:{brow:[-14,2,-6,-5,6,-6,16,2,6,-2,-3,-1,-14,5],
  cheek:1.6,style:'soft',rest:[-11,-1,-5,3,4,4,11,-2],smile:[-14,-2,-8,6,6,7,14,-3],nose:'curve'},
 Vy:{brow:[-12,0,-6,-3,7,-4,13,3,6,0,-3,1,-12,3],
  cheek:1.25,style:'bud',rest:[-9,-1,-4,3,3,4,10,-2],smile:[-12,-1,-6,8,6,6,12,-3],nose:'snub'}
};
export function cartoonFace(r){
 const p=castPerformance(r.name);
 if(!p)return r;
 const glasses=r.glasses.style!=='none'&&r.glasses.enabled;
 const eyes=r.eyes,brows=r.brows,mouth=r.mouth;
 const parts=portraitParts[r.name];
 const match=eyes.style===p.eyes;
 const drawn=match?residentEyes[r.name]:null;
 // Keep the Studio's adjustments relative to the character's neutral drawing.
 const fit=(value,origin,target)=>Math.min(1,Math.max(0,target+value-origin));
 const boost=(x,amount)=>x+amount*(1-x);
 return {...r,
  // The optician's frames fit Tetsuo's recessed, sculpted sockets exactly.
  eyes:{...eyes,style:drawn?'drawn':eyes.style,drawn,
   ...(r.head.form==='lean'?{}:{
   size:match?fit(eyes.size,p.originalSize??.5,p.size):boost(eyes.size,glasses?.18:.53),
   spacing:match?fit(eyes.spacing,p.originalSpacing??.5,p.spacing):boost(eyes.spacing,glasses?.25:.54),
   width:match&&p.width!=null?fit(eyes.width,p.originalWidth??.5,p.width):eyes.width})},
  nose:parts&&r.nose.style===parts.nose?{...r.nose,size:r.nose.size*.42}:r.nose,
  brows:{...brows,curve:brows.style===p.fromBrow?parts?.brow:null,style:match&&brows.style===p.fromBrow?p.brows:brows.style,
   size:boost(brows.size,.78),height:parts&&brows.style===p.fromBrow?brows.height*.84:boost(brows.height,glasses?.07:.13)},
  mouth:{...mouth,curves:parts?.style===mouth.style?parts:null,drawing:mouthDrawings[r.name],style:mouth.style===p.fromMouth?p.mouth:mouth.style,size:boost(mouth.size,.56),width:boost(mouth.width,mouth.style==='small'?.55:.23)},
  cheekWidth:parts?.cheek,blush:boost(r.blush,r.age==='child'?.32:.12)};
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
   nod=(profile.nod??.066)*emphasis(time);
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
