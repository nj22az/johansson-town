import * as T from '../../vendor/three.module.js';

// Profiles run from the open sweatband up to the crown in head radii.
const profiles={
 cap:[[1.06,.31],[1.08,.46],[1.04,.67],[.91,.89],[.72,1.04],[.46,1.15],[.19,1.19],[0,1.2]],
 captain:[[1.065,.31],[1.08,.53],[1.21,.78],[1.22,.93],[1.14,1.02],[.84,1.1],[.4,1.13],[0,1.14]],
 helmet:[[1.11,.3],[1.115,.49],[1.06,.74],[.92,.96],[.7,1.12],[.4,1.2],[0,1.23]],
 workcap:[[1.055,.27],[1.075,.51],[1.13,.6],[1.14,.86],[1.095,1.015],[.98,1.09],[.69,1.12],[.32,1.13],[0,1.13]],
 straw:[[1.025,.48],[1.02,.66],[.96,1.025],[.91,1.14],[.82,1.19],[.62,1.18],[.43,1.12],[0,1.11]],
 bucket:[[1.04,.46],[1.04,.62],[.965,1.025],[.89,1.13],[.76,1.16],[.52,1.14],[0,1.13]],
 beanie:[[1.08,.22],[1.105,.48],[1.05,.74],[.9,1.01],[.69,1.19],[.43,1.29],[0,1.33]],
 beret:[[1.045,.39],[1.06,.48],[1.24,.64],[1.26,.78],[1.16,.94],[.9,1.075],[.58,1.14],[0,1.18]]
};
export const fittedHat=id=>Object.hasOwn(profiles,id);
const rise=(hat,z)=>hat==='captain'?.115*z:hat==='workcap'?.055*z:.075*z;
export function tuckWeight(hat,x,y,z){
 const edge=profiles[hat][0][1]+rise(hat,T.MathUtils.clamp(z,-1,1));
 return T.MathUtils.smoothstep(y,edge-.19,edge+.015);
}
export function addFittedHat(list,recipe,m,{part,ball,M}){
 const {hat,hatColour:c}=recipe.outfit,R=m.Rh,X=R*m.headSX,Y=R*m.headSY,H=m.headCentre;
 const dark=new T.Color(c).multiplyScalar(.58),shade=new T.Color(c).multiplyScalar(.9);
 const ink='#24273a',cream='#ffefc6',gold='#ecb74d';
 const matrix=M(0,H,0,0,0,0,X,Y,R);
 function piece(g,colour,outline=1){
  const mesh=part(list,g,'head',colour,matrix);
  if(outline!==1)mesh.attributes.ink.array.fill(outline);
 }
 function shell(rows,colour,warp=null,outline=1){
  const n=28,g=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),n);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const a=Math.floor(i/rows.length)*2*Math.PI/n;
   const [r,y]=rows[i%rows.length],sn=Math.sin(a),cs=Math.cos(a);
   let v=[r*sn,y+rise(hat,cs)*Math.min(1,r),r*cs];
   if(warp)v=warp(v,a,r,y);
   p.setXYZ(i,...v);
  }
  g.computeVertexNormals();piece(g,colour,outline);
 }
 const shape=([x,y,z],a,r,h)=>{
  if(hat==='beret'){
   const t=T.MathUtils.smoothstep(h,.48,1.04);
   return [x+.185*t,y-.105*t*x,z];
  }
  if(hat==='workcap'&&h>.51){
   const f=1+.016*Math.cos(12*a)*r;
   return [x*f,y,z*f];
  }
  return [x,y,z];
 };
 const path=(points,r,colour)=>piece(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),9,r,4,false),colour,.22);
 const button=(x,y,z,r,scale,colour)=>ball(list,R*r,[x*X,H+y*Y,z*R],'head',colour,scale,10,5);
 const profile=profiles[hat],[[radius,base]]=profile;
 shell([[radius-.09,base+.075],[radius-.09,base+.018],[radius,base],...profile.slice(1)],c,shape);
 if(hat==='workcap'){
  shell([[1.055,.28],[1.083,.305],[1.09,.46],[1.078,.48]],shade);
  shell([[1.087,.34],[1.09,.372]],c==='#f4f1ea'?'#a83839':cream,null,.3);
  return;
 }
 if(hat==='straw'||hat==='bucket'){
  const straw=hat==='straw',edge=straw?1.79:1.415,drop=straw?.145:.34;
  const brim=([x,y,z],a,r)=>[x,y+Math.pow(Math.max(0,(r-1)/(edge-1)),2)*(.034*Math.cos(3*a)+.035*Math.cos(a)),z];
  shell([[1,base-.035],[edge-.09,base-drop-.04],[edge,base-drop],[edge-.015,base-drop+.043],[edge-.12,base-drop+.038],[1,base+.052]],c,brim);
  shell([[edge,base-drop-.01],[edge+.009,base-drop+.021],[edge-.017,base-drop+.045]],dark,brim,.32);
  shell([[1.055,base+.045],[1.04,base+.19],[1.01,base+.205]],straw?'#973e33':dark);
  if(!straw)shell([[1.055,base+.085],[1.054,base+.105]],cream,null,.12);
  return;
 }
 if(hat==='beret'||hat==='beanie'){
  if(hat==='beret'){
   shell([[1.05,.385],[1.075,.4],[1.075,.48]],dark);
   button(.185,1.21,0,.068,[1,1.25,1],dark);
  }else{
   shell([[1.065,.2],[1.132,.22],[1.15,.275],[1.14,.47],[1.12,.52],[1.08,.54]],dark);
   shell([[1.15,.31],[1.15,.345]],cream,null,.15);
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    path(profile.slice(1).map(([r,y])=>[r*Math.sin(a),y+rise(hat,Math.cos(a))*r,r*Math.cos(a)]),.014,dark);
   }
  }
  return;
 }
 if(hat==='helmet'){
  shell([[1.09,.28],[1.205,.265],[1.21,.32],[1.115,.365]],c);
  for(const x of [-.25,.25])path([[x,.49,1.04],[x,.96,.78],[x,1.2,.35],[x,1.23,0],[x,1.16,-.38],[x,.88,-.77],[x,.44,-1.04]],.047,c);
  return;
 }
 const captain=hat==='captain';
 shell([[1.063,.31],[1.09,.33],[1.096,captain?.52:.39],[1.072,captain?.545:.41]],captain?ink:dark);
 // The bill follows the sweatband at its root. Roll its edge down at both temples.
 const bill=new T.Shape();
 bill.moveTo(-.91,.45);bill.bezierCurveTo(-1.04,1.26,-.64,1.58,0,1.58);
 bill.bezierCurveTo(.64,1.58,1.04,1.26,.91,.45);
 bill.quadraticCurveTo(0,1.48,-.91,.45);
 const g=new T.ExtrudeGeometry(bill,{depth:.045,bevelSize:.014,bevelThickness:.012,bevelSegments:1,curveSegments:11});
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getY(i);
  p.setXYZ(i,x,.365+rise(hat,1)-.12*x*x-.095*(z-1)-p.getZ(i),z);
 }
 g.computeVertexNormals();piece(g,captain?ink:c);
 if(captain){
  path([[-.87,.51,.73],[-.52,.51,.974],[0,.49,1.118],[.52,.51,.974],[.87,.51,.73]],.028,gold);
  button(0,.895,1.212,.157,[1,1,.28],ink);
  button(0,.895,1.25,.102,[1,1,.2],gold);
 }else{
  for(let i=0;i<6;i++){
   const a=(i+.5)*Math.PI/3;
   path(profile.slice(1).map(([r,y])=>[r*Math.sin(a),y+rise(hat,Math.cos(a))*Math.min(1,r),r*Math.cos(a)]),.012,dark);
  }
  button(0,1.21,0,.08,[1,.6,1],dark);
  // A cream rising sun over two short harbour waves.
  button(0,.79,1.032,.094,[1,1,.27],cream);
  for(const y of [.625,.68])path([[-.145,y,1.052],[-.07,y+.018,1.06],[.06,y-.01,1.066],[.145,y,1.052]],.017,cream);
 }
}
