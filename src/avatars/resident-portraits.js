// The eight sculpted forms keep their Blender silhouettes. For the other faces
// these are offsets from the original form, so a saved jaw or cheek edit survives.
// Across the temples, jaw taper, cheek fullness, crown taper, corner strength.
const contours={
 Nhung:        ['oval',        -.03, .05, .06, -.06,.10],
 Chin:         ['narrow',       .05,-.20, .04,  .12,.40],
 'Mrs Sato':   ['round',        .05,-.16, .08,  .20,.07],
 'Miss Higa':  ['oval',         .02, .10, .08, -.12,.13],
 'Officer Mori':['oval',        .02,-.31,-.02,  .14,.36],
 Riku:         ['oval',         .06,-.12, .07, -.15,.03],
 'Kōji':       ['oval',         .03,-.28, .02, -.08,.26],
 'Ms Uezu':    ['oval',        -.04, .02,-.02,  .16,.20],
 'Ms Ganaha':  ['oval',         .05,-.21, .08,  .07,.04],
 Ryo:          ['square',      -.07, .16,-.03, -.06,.49],
 Ren:          ['oval',        -.01, .05, .05,  .07,.33],
 Aya:          ['oval',         .01, .14, .02, -.18,.03],
 Jun:          ['round',        .06,-.22, .04,  .09,.29],
 Kai:          ['narrow',      -.02, .04, .10, -.05,.23],
 'Mr Fujita':  ['soft-square',  0,0,0,.045,0],
 'Cold-storage kid':['diamond',-.02,-.21,-.05, -.13,.12],
 Hana:         ['soft-square', -.03, .19, .02,  .03,.23],
 Daichi:       ['pear',        -.06, .12,-.04,  .10,.05],
 Masaru:       ['square',      -.01, .22, .02, -.12,.38],
 Yoshiko:      ['heart',        .02,-.04, .08,  .04,.02],
 'Mr Tanabe':  ['narrow',       .03,-.31,-.02, -.10,.33],
 Naoko:        ['heart',       -.05,-.12, .03, -.12,.20],
 Hiroshi:      ['soft-round',   .01,-.19, .01,  .12,.12],
 Fumiko:       ['wide',        -.02,-.13, .04, -.03,.27],
 Kenta:        ['round',       -.07, .09,-.02,  .15,.30],
};
export function residentContour(r,profile){
 const row=contours[r.name];
 if(!row||row[0]!==r.head.form||profile.sculpt)return profile;
 const [,width,jaw,cheek,crown,corners]=row;
 return {...profile,width:profile.width+width,taper:profile.taper+jaw,cheek:profile.cheek+cheek,
  crown:profile.crown+crown,corners:Math.min(.75,profile.corners+corners)};
}

// Individual eyelid curves in face canvas coordinates. Top and bottom have
// independent heights and curvature. The corner rises toward the temple.
// Christina, Sverker and Erik have their own measured curves in sculpts/.
// Mr Fujita alone uses the captain's closed crescent drawing.
function eye(rx,topAmp,botAmp,pTop,pBot,corner,iris,lash,detail={}){
 return {rx,ry:Math.max(topAmp,botAmp),topAmp,botAmp,pTop,pBot,corner,off:corner*.18,
  irx:iris,iry:iris,iy:0,pupil:.52,cut:0,slant:0,highlight:1,lash,flick:0,lower:0,lashes:0,
  warmIris:1,lidShadow:1,...detail};
}
export const residentEyes={
 Johansson:eye(12.5,9.3,8.2,.53,.62,-.32,7.35,3.55,{cut:.26,iy:-.49,lower:1,pupil:.57,highlight:.76}),
 Thao:eye(13.15,7.85,6.1,.89,.92,1.48,7.55,2.9,{iry:7.8,iy:.54,pupil:.5,flick:3.85,lashes:.65,highlight:.94}),
 Thuan:eye(12.7,9.3,7.3,.73,.85,.82,8.1,2.85,{iry:8.7,flick:3.4,iy:.35,lashes:.76,pupil:.51,highlight:.87}),
 Nhung:eye(10.9,8.6,6.1,.71,.86,1.15,7.05,2.7,{flick:2.35,lashes:.55,iry:7.6,iy:.48}),
 Chin:eye(13,8,6,.45,.95,-.3,6.65,3.35,{cut:.28,slant:.09}),
 Tetsuo:eye(11.5,6.8,5.9,.68,.78,1.4,5.55,3.0,{pupil:.55,cut:.22,slant:.26,lower:1}),
 'Mrs Sato':eye(10.8,8.5,4.7,.74,.98,-1.7,6.85,2.7,{iy:.65,flick:1.55}),
 'Miss Higa':eye(10.6,10.8,7.4,.51,.86,.75,7.75,2.8,{flick:2.3,lashes:.53,iy:.42}),
 'Officer Mori':eye(10.2,10,8.2,.69,.52,-2.35,6.85,3.05,{lower:1,pupil:.55,iy:.36}),
 Vy:eye(12.2,10.7,9.2,.56,.67,.22,8.45,2.65,{iry:9.7,iy:.42,cut:.075,slant:-.03,flick:2.4,pupil:.54,lashes:.48,highlight:1.04}),
 Riku:eye(11.7,13.4,11.9,.43,.48,1.2,9.55,3.1,{iry:10.15,iy:.85,pupil:.57}),
 'Kōji':eye(11.9,7.2,7.6,.64,.44,-.8,7.0,2.95,{iy:.45,cut:.12,slant:-.18,lower:1}),
 'Ms Uezu':eye(12.9,7.4,5.9,.94,.88,2.7,7.1,3.2,{flick:4.7,lashes:.73}),
 'Ms Ganaha':eye(11.1,9.8,7.8,.53,.74,-1.1,7.8,2.9,{flick:2.7,lashes:.42}),
 Ryo:eye(12.5,6.9,5.3,.82,.59,1.8,5.8,3.3,{pupil:.56,cut:.19,slant:.32}),
 Ren:eye(10.3,12.3,8.9,.67,.67,2.1,8.25,3.35,{iry:8.68,pupil:.58,iy:.7}),
 Aya:eye(13.1,9.4,6.2,.85,1.14,1.65,7.45,3.05,{flick:3.8,lashes:.85}),
 Jun:eye(12.6,8.6,4,.93,.8,-1.25,6.85,3.05,{cut:.17,slant:-.13,iy:1.2}),
 Kai:eye(12.9,6.2,4.3,.76,.68,-.6,5.45,3.2,{cut:.29,slant:.1,lower:1}),
 'Cold-storage kid':eye(11.7,8.4,8.1,.49,.79,1.9,6.95,3.5,{cut:.2,slant:.2}),
 Hana:eye(12,12.5,9.6,.54,.67,-1.35,8.9,3.1,{lashes:.62,flick:3.7}),
 Daichi:eye(10.4,11.9,9.1,.71,.53,-2.7,7.6,2.75,{iy:.5,cut:.1,slant:-.26}),
 Masaru:eye(11.1,10.5,8.6,.39,.66,.5,8.45,3.3,{iy:.85,pupil:.6}),
 Yoshiko:eye(12.2,10.9,7.7,.72,.95,2.1,8.15,3.25,{lashes:.81,flick:4.4}),
 'Mr Tanabe':eye(10.2,6.8,6.1,.53,.73,-1,5.9,3.15,{cut:.28,lower:1}),
 Naoko:eye(12,9.1,5.7,.64,1.2,-.55,7.45,2.85,{flick:3.7,lashes:.72}),
 Hiroshi:eye(10.7,9.3,5.3,.67,1,-1.55,6.5,3,{cut:.1,iy:.8}),
 Fumiko:eye(10.1,9.9,6.2,.46,.9,1.45,7.15,3.15,{flick:2.1,lashes:.51}),
 Kenta:eye(11.3,9.5,8.4,.51,.58,-1.8,6.5,3.2,{cut:.29,slant:-.08,lower:1,iy:-.8}),
};

// Open the same lids for a double take. Keep the drawn corners, the lash and
// the balance of upper and lower lid, even for the little shock pupils.
export function reactionEye(e,state){
 const shock=state==='shock',worry=state==='worry';
 const stretch=shock?1.55:worry?1.2:1.42;
 const topAmp=Math.min(17,e.topAmp*stretch+1),botAmp=Math.min(16,e.botAmp*stretch+1);
 const iris=shock?.41:worry?1:.94;
 return {...e,rx:e.rx*(worry?1.02:1.07),ry:Math.max(topAmp,botAmp),topAmp,botAmp,
  pTop:.25+.5*e.pTop,pBot:.25+.5*e.pBot,cut:0,slant:0,
  irx:e.irx*iris,iry:e.iry*iris,pupil:shock?1:e.pupil,highlight:shock?0:e.highlight};
}

// Half width and depth of the smile, difference in corner height, then
// the width and height of a gasp and how far its lower lip pulls sideways.
export const mouthDrawings={
 Johansson:[14,3,-3,10,7,3],Thuan:[15,9,1,7,12,-1],Thao:[16,6,-2,11,8,-2],
 Nhung:[13,5,2,7,9,2],Chin:[17,5,-4,12,10,4],Tetsuo:[13,2,2,8,6,-3],
 'Mrs Sato':[18,9,-1,11,13,1],'Miss Higa':[14,7,1,6,9,0],Sverker:[16,4,-4,11,6,4],
 'Officer Mori':[12,7,0,9,17,1],Vy:[12,7,-3,6,14,-3],Riku:[16,10,3,14,16,2],
 Christina:[17,8,1,8,10,1],'Kōji':[19,8,-3,13,12,-2],Erik:[15,4,3,9,6,-4],
 'Ms Uezu':[14,4,-2,8,8,2],'Ms Ganaha':[15,8,2,9,12,-1],Ryo:[12,3,1,7,5,1],
 Ren:[18,11,-4,15,14,3],Aya:[13,6,-1,7,10,-1],Jun:[20,7,1,14,8,-2],
 Kai:[14,3,4,8,5,3],'Mr Fujita':[15,5,1,12,7,0],'Cold-storage kid':[15,6,-4,12,9,-4],
 Hana:[13,9,2,9,13,2],Daichi:[14,6,3,10,15,-3],Masaru:[15,10,1,12,14,1],
 Yoshiko:[12,5,-2,6,11,1],'Mr Tanabe':[11,3,0,7,6,0],Naoko:[14,7,-4,8,12,-3],
 Hiroshi:[17,6,-1,10,11,2],Fumiko:[18,7,3,13,9,3],Kenta:[13,4,4,9,8,4],
};

// A brow goes from the bridge to the temple and tapers back to its root.
// The first pair is the root, followed by two cubic segments. Resting
// mouths have one cubic each, except the specialised grins and cat mouth.
function portrait(style,brow,rest,cheek,pen=2.7){
 return {style,brow,rest,cheek,pen};
}
export const portraitParts={
 Thuan:{brow:[-14,2,-6,-5,6,-6,16,2,6,-2,-3,-1,-14,5],
  browHeight:.84,pen:2.1,cheek:1.6,style:'soft',rest:[-11,-1,-5,3,4,4,11,-2],smile:[-14,-2,-8,6,6,7,14,-3],nose:'curve'},
 Vy:{brow:[-12,0,-6,-3,7,-4,13,3,6,0,-3,1,-12,3],
  browHeight:.84,pen:2.1,cheek:1.25,style:'bud',rest:[-9,-1,-4,3,3,4,10,-2],smile:[-12,-1,-6,8,6,6,12,-3],nose:'snub'},
 Johansson:portrait('dry',[-17,-2,-8,-7,8,-9,18,0,8,-2,-4,4,-16,5],[-13,1,-6,2,8,4,13,-3],1.7,2.95),
 Thao:{nose:'button',noseScale:.52,...portrait('smile',[-15,3,-6,-6,9,-7,15,2,7,-2,-3,-3,-14,5],[-12,-1,-5,5,5,4,12,-2],1.47,2.1)},
 Nhung:portrait('small',[-14,1,-6,-4,8,-6,16,1,7,-2,-4,0,-13,4],[-10,0,-4,2,5,4,10,-1],1.35,2.15),
 Chin:portrait('soft',[-13,-1,-2,-4,10,-4,15,0,8,2,-6,4,-13,4],[-10,-1,-7,4,7,3,11,0],1.12),
 Tetsuo:portrait('flat',[-15,0,-3,-2,8,-9,16,-3,9,-4,2,3,-14,5],[-11,2,-4,1,8,3,12,-1],1.24,3),
 'Mrs Sato':portrait('smile',[-12,2,-10,-6,5,-8,14,2,4,-3,-5,-2,-11,5],[-16,-2,-7,9,7,8,16,-1],1.42),
 'Miss Higa':portrait('smile',[-13,0,-6,-5,6,-3,14,3,5,0,-4,-1,-13,3],[-10,0,-4,4,4,3,10,-2],1.32,2.2),
 Sverker:portrait('smile',[-16,-3,-5,-5,9,-4,17,4,6,0,-9,2,-16,3],[-14,1,-5,6,7,3,13,-4],1.53,3.2),
 'Officer Mori':portrait('smile',[-13,-5,-6,-4,8,1,16,5,8,6,-7,2,-14,0],[-10,-2,-5,6,5,5,10,0],1.16),
 Riku:portrait('smile',[-11,0,-4,-5,8,-5,13,0,6,0,1,3,-10,5],[-13,-3,-7,5,4,7,14,-1],1.18,2.9),
 Christina:portrait('smile',[-12,1,-8,-6,5,-7,13,1,5,-3,-4,-3,-12,4],[-12,-1,-5,5,6,6,13,-1],1.28,2.2),
 'Kōji':portrait('grin',[-14,2,-10,-6,8,-6,15,4,6,0,-5,0,-13,6],[-15,-2,-9,9,7,6,16,-3],1.44,3.1),
 Erik:portrait('smile',[-17,-1,-9,-5,7,-8,17,2,5,-1,-4,4,-16,6],[-11,2,-3,2,8,4,12,-4],1.5,3),
 'Ms Uezu':portrait('smile',[-15,2,-7,0,8,-9,17,0,9,-4,1,3,-14,5],[-12,1,-5,2,6,1,12,-2],1.53,2.35),
 'Ms Ganaha':portrait('smile',[-13,2,-8,-7,7,-6,12,2,4,-1,-5,-2,-12,5],[-10,0,-6,5,5,4,10,-1],1.24,2.25),
 Ryo:portrait('flat',[-16,2,-5,-2,8,-6,15,-3,4,0,0,4,-15,7],[-13,0,-8,1,7,2,12,0],1.39,3),
 Ren:portrait('grin',[-11,1,-4,-1,6,-7,13,-4,7,0,0,3,-11,6],null,1.14),
 Aya:portrait('small',[-14,3,-6,-4,5,-5,15,0,7,-1,1,0,-13,6],[-11,0,-5,5,6,3,11,-2],1.54,2.2),
 Jun:portrait('smile',[-16,-3,-7,-5,10,-7,17,4,6,1,-7,5,-15,4],[-16,-1,-9,7,6,9,17,-2],1.6,3.3),
 Kai:portrait('soft',[-15,-2,0,-3,6,-6,16,0,6,1,-6,5,-15,4],[-10,2,-4,4,6,2,11,-3],1.32,3.1),
 'Cold-storage kid':portrait('tongue',[-9,1,-4,-3,5,-5,11,-3,6,2,-3,5,-9,6],[-11,2,-4,5,6,1,13,-4],1.06,3),
 Hana:portrait('dry',[-11,-2,-4,-5,9,-1,12,4,6,1,-4,0,-11,2],[-8,-1,-3,4,5,4,9,-2],1.19,2.2),
 Daichi:portrait('small',[-12,-5,-5,-6,3,1,12,3,3,4,-5,-2,-12,-1],[-9,-2,-4,1,6,5,10,1],1.2),
 'Mr Fujita':portrait('teeth',[-15,-1,-11,-8,8,-7,17,5,6,0,-5,1,-14,6],null,1.46,3.3),
 Masaru:portrait('bud',[-10,0,-5,-5,5,-4,10,1,5,1,-3,3,-9,5],[-11,-3,-6,6,7,8,12,-2],1.12),
 Yoshiko:portrait('pout',[-14,1,-4,-6,7,-8,14,0,6,-2,-4,0,-13,5],[-7,1,-3,-1,4,2,7,0],1.26,2.45),
 'Mr Tanabe':portrait('flat',[-15,-4,-5,-6,9,-3,14,4,5,1,-7,1,-14,3],[-12,1,-3,-1,6,0,13,1],1.34,3.15),
 Naoko:portrait('tongue',[-14,1,-6,-2,3,-6,16,2,6,-1,-3,0,-13,4],[-11,1,-4,3,7,4,12,-5],1.56,2.1),
 Hiroshi:portrait('cat',[-13,-4,-3,-6,2,3,14,3,3,6,-6,-1,-12,1],null,1.21),
 Fumiko:portrait('open',[-12,0,-8,-7,7,-4,14,4,7,1,0,-1,-11,4],[-12,1,-4,5,7,2,11,-4],1.37,2.35),
 Kenta:portrait('lopsided',[-14,-3,-5,-4,7,-2,15,3,6,2,-4,2,-13,2],[-12,0,-4,6,6,3,11,-5],1.3,2.9),
};

// Keep the resident's smile width and tilt as the corners lift.
for(const [name,parts] of Object.entries(portraitParts)){
 const [w,d,k]=mouthDrawings[name];
 parts.smile??=[-w,-1-k*.5,-w*.53,d*1.27,w*.49,d*1.23,w,-1+k*.5];
}
