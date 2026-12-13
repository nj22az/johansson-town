import * as THREE from '../../vendor/three.module.js';

// An original single-car coastal tramway. Chainage is measured from the
// platform centre, positive to the east. Beyond both portal planes the
// rails follow the bore into the ridge. No camera tricks or visibility mask.
const mouth=25.8, axis=51.1, radius=24, spring=2.55, bore=2.4;
const end=100*Math.PI/180, handoff=80*Math.PI/180;
export const TUNNEL=Object.freeze({mouth,axis,radius,spring,bore,railGauge:1.42,
 handoff:mouth+radius*handoff,end:mouth+radius*end});
export function railPoint(chainage,lateral=0){
 const d=Math.abs(chainage),theta=Math.max(0,d-mouth)/radius;
 return {
  x:Math.sign(chainage)*(Math.min(d,mouth)+(radius-lateral)*Math.sin(theta)),
  z:axis+radius-(radius-lateral)*Math.cos(theta)
 };
}
export function coachPose(d){
 // Fit the coach to its two bogie centres; the chord midpoint is inboard
 // on a bend. Solving across the tangent avoids a yaw snap at the portal.
 const half=3.96;
 let h=half;
 for(let i=0;i<3;i++){
  const a=railPoint(d-h),b=railPoint(d+h);
  h*=2*half/Math.hypot(b.x-a.x,b.z-a.z);
 }
 const a=railPoint(d-h),b=railPoint(d+h);
 return {x:(a.x+b.x)/2,z:(a.z+b.z)/2,yaw:-Math.atan2(b.z-a.z,b.x-a.x)};
}

// The surveyed terrace has x=24.80 and 26.04 m columns either side of
// each portal. Excise five cells between them, otherwise the rising ground
// would form a solid plug across the arch. The deck spans this excavation.
export const portalCell=(i,j)=>(i===29||i===70)&&j>=42&&j<47;
export function tunnelGrade(x,y,z,j){
 const u=Math.abs(x);
 if(u<25){
  if(j>=44&&j<=46)return [-.39,z];
  return [y,z];
 }
 if(j===42&&u<44)return [y,Math.max(z,48.02)];
 if(j<43||u>=58||z>85)return [y,z];
 const r=Math.abs(Math.hypot(u-mouth,z-axis-radius)-radius);
 const factor=Math.max(0,Math.min(1,(9-r)/4,(58-u)/3,(85-z)/3));
 const salt=6.72+.57*Math.sin(.53*x+.31*z)+.27*Math.cos(1.76*z-.61*x);
 return [Math.max(y,factor*(u<26.1&&j<=47?5.68:salt)),z];
}

export function buildRailBores({group,box,rail,collider,shadows}){
 const pos=[],rgb=[];
 const color=new THREE.Color();
 function quad(a,b,c,d,hex,k=1){
  color.setHex(hex).multiplyScalar(k);
  for(const p of [a,b,c,a,c,d]){
   pos.push(...p);rgb.push(color.r,color.g,color.b);
  }
 }
 for(const s of [-1,1]){
  const front=(y,z,x=mouth)=>[s*x,y,axis+z];
  const at=(d,y,z)=>{const a=railPoint(s*d,z);return [a.x,y,a.z];};
  const arc=(i,r=bore)=>{
   const a=Math.PI*i/24;
   return [spring+r*Math.sin(a),-r*Math.cos(a)];
  };
  // Concrete spandrels over a true open arch, segmented stone voussoirs
  // projecting from the wall, and a weathered coping carrying the bank.
  for(let i=0;i<24;i++){
   const a=arc(i),b=arc(i+1),c=arc(i,2.77),d=arc(i+1,2.77);
   quad(front(...a),front(...b),front(5.81,b[1]),front(5.81,a[1]),0xada790);
   const p=i===11||i===12?25.59:25.65;
   quad(front(...a,p),front(...c,p),front(...d,p),front(...b,p),[0xd7c9ae,0xc3b89e,0xcabea5][i%3]);
   for(const [a0,b0] of [[a,b],[c,d]])quad(front(...a0,p),front(...b0,p),front(...b0),front(...a0),0x6e7061);
  }
  for(const k of [-1,1]){
   box('stone',[s*26.368,2.77,axis+k*2.77],[1.136,6.08,.74]);
   box('rib',[s*25.693,1.169,axis+k*2.56],[.16,2.765,.394]);
   box('plinth',[s*25.69,2.551,axis+k*2.65],[.317,.173,.492]);
   box('beam',[s*25.619,1.199,axis+k*2.965],[.388,2.701,.287]);
   for(const y of [.57,1.29,2.01])box('oldYellow',[s*25.392,y,axis+k*2.965],[.076,.21,.241]);
   // Return cheeks bridge the transition to the ridge mesh.
   quad(front(-.21,k*3.13,24.78),front(5.692,k*3.13,26.057),
     front(5.695,k*3.13,26.54),front(-.21,k*3.13,26.54),0x888678);
  }
  box('rib',[s*26.162,5.854,axis],[1.053,.145,6.47]);
  box('lime',[s*26.147,5.959,axis],[1.092,.109,6.516]);
  // Embed the shoes below the exposed apron cell; the invert continues
  // under the ballast all the way round the turn.
  box('soil',[s*25.432,-.612,axis],[3.77,.564,10.36]);
  // One fenced right-of-way, continuous with the existing platform guards.
  rail(s*21.742,48.226,7.075);rail(s*21.757,53.79,7.034);
  for(const z of [48.226,53.79])collider('Rail cutting guard',s*21.86,z,7.72,.133,0,1.26);
  collider('Tunnel retaining bank',s*37.414,53,24.428,10.08,0,6);
  // A swept lining, not a dark card. Pigment falls away in the first
  // eight metres; the bend physically hides the entire car before handoff.
  const profile=[[-.42,-bore],...Array.from({length:25},(_,i)=>arc(i)),[-.42,bore]];
  const steps=34;
  for(let i=0;i<steps;i++){
   const a=mouth+i*radius*end/steps,b=mouth+(i+1)*radius*end/steps;
   for(let j=1;j<profile.length;j++){
    const u=profile[j-1],v=profile[j];
    quad(at(a,...u),at(a,...v),at(b,...v),at(b,...u),i%4?0x777267:0x646059,
     .032+.69*Math.exp(-.47*i));
   }
  }
  const track=[18,...Array.from({length:steps+1},(_,i)=>mouth+i*radius*end/steps)];
  for(let i=1;i<track.length;i++){
   const a=track[i-1],b=track[i],k=.045+.95*Math.exp(-.48*(i-1));
   quad(at(a,-.28,-2.42),at(a,-.28,2.42),at(b,-.28,2.42),at(b,-.28,-2.42),0x695b52,k);
   for(const z of [-.71,.71]){
    const sec=[[-.188,z-.043],[.022,z-.043],[.022,z+.043],[-.188,z+.043]];
    for(let n=1;n<4;n++){
     const u=sec[n-1],v=sec[n];
     quad(at(a,...u),at(a,...v),at(b,...v),at(b,...u),n===2?0xa9abab:0x3c4748,k);
    }
   }
  }
  for(let d=18.296;d<TUNNEL.end;d+=.64){
   const {x,z}=railPoint(s*d);
   box('beam',[x,-.221,z],[.212,.139,2.31],[0,-s*Math.max(0,d-mouth)/radius,0]);
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
 const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.93}));
 m.name='Shiosaki · twin curved rail bores';m.castShadow=m.receiveShadow=shadows;group.add(m);
}
