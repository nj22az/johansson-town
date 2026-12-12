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
// Thao, Christina, Sverker and Erik have their own measured curves in sculpts/.
// Mr Fujita alone uses the captain's closed crescent drawing.
function eye(rx,topAmp,botAmp,pTop,pBot,corner,iris,lash,detail={}){
 return {rx,ry:Math.max(topAmp,botAmp),topAmp,botAmp,pTop,pBot,corner,off:corner*.18,
  irx:iris,iry:iris,iy:0,pupil:.52,cut:0,slant:0,highlight:1,lash,flick:0,lower:0,lashes:0,
  warmIris:1,lidShadow:1,...detail};
}
export const residentEyes={
 Johansson:eye(12,10,9,.48,.52,-.65,7,4.2,{cut:.38,iy:-1,lower:1}),
 Thuan:eye(12.7,9.3,7.3,.73,.85,.82,8.1,2.85,{iry:8.7,flick:3.4,iy:.35,lashes:.76,pupil:.51,highlight:.87}),
 Nhung:eye(10.9,8.6,6.1,.71,.86,1.15,6.7,3.1,{flick:2.5}),
 Chin:eye(13,8,6,.45,.95,-.3,6.4,3.8,{cut:.35,slant:.09}),
 Tetsuo:eye(11.5,6.8,5.9,.68,.78,1.4,5.1,3.2,{cut:.23,slant:.26,lower:1}),
 'Mrs Sato':eye(10.8,8.5,4.7,.74,.98,-1.7,6.6,3,{iy:.85}),
 'Miss Higa':eye(10.6,10.8,7.4,.51,.86,.75,7.4,3.3,{flick:2.3,lashes:1}),
 'Officer Mori':eye(10.2,10,8.2,.69,.52,-2.35,6.2,3.3,{lower:1}),
 Vy:eye(12.2,10.7,9.2,.56,.67,.22,8.45,2.65,{iry:9.7,iy:.42,cut:.075,slant:-.03,flick:2.4,pupil:.54,lashes:.48,highlight:1.04}),
 Riku:eye(11.7,13.4,11.9,.43,.48,1.2,9.3,3.5,{iy:.7,pupil:.6}),
 'Kōji':eye(11.9,7.2,7.6,.64,.44,-.8,6.8,3.1,{cut:.14,slant:-.18,lower:1}),
 'Ms Uezu':eye(12.9,7.4,5.9,.94,.88,2.7,6.9,3.8,{flick:5.5}),
 'Ms Ganaha':eye(11.1,9.8,7.8,.53,.74,-1.1,7.5,3.6,{flick:2.7}),
 Ryo:eye(12.5,6.9,5.3,.82,.59,1.8,5.5,3.6,{cut:.21,slant:.32}),
 Ren:eye(10.3,12.3,8.9,.67,.67,2.1,7.9,4,{pupil:.57,iy:.7}),
 Aya:eye(13.1,9.4,6.2,.85,1.14,1.65,7.2,3.4,{flick:4,lashes:1}),
 Jun:eye(12.6,8.6,4,.93,.8,-1.25,6.7,3.2,{cut:.19,slant:-.13,iy:1.2}),
 Kai:eye(12.9,6.2,4.3,.76,.68,-.6,5.2,3.7,{cut:.36,slant:.1,lower:1}),
 'Cold-storage kid':eye(11.7,8.4,8.1,.49,.79,1.9,6.5,4.2,{cut:.24,slant:.2}),
 Hana:eye(12,12.5,9.6,.54,.67,-1.35,8.7,3.5,{lashes:1,flick:3.7}),
 Daichi:eye(10.4,11.9,9.1,.71,.53,-2.7,7.2,2.8,{cut:.12,slant:-.26}),
 Masaru:eye(11.1,10.5,8.6,.39,.66,.5,8.3,3.7,{iy:.6,pupil:.6}),
 Yoshiko:eye(12.2,10.9,7.7,.72,.95,2.1,8,4.1,{lashes:1,flick:4.4}),
 'Mr Tanabe':eye(10.2,6.8,6.1,.53,.73,-1,5.5,3.5,{cut:.31,lower:1}),
 Naoko:eye(12,9.1,5.7,.64,1.2,-.55,7,3.6,{flick:4.9}),
 Hiroshi:eye(10.7,9.3,5.3,.67,1,-1.55,6.3,3.3,{cut:.12,iy:.8}),
 Fumiko:eye(10.1,9.9,6.2,.46,.9,1.45,7,3.9,{flick:2.1}),
 Kenta:eye(11.3,9.5,8.4,.51,.58,-1.8,6.1,3.3,{cut:.32,slant:-.08,lower:1,iy:-.8}),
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
