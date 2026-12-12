import * as THREE from '../../../vendor/three.module.js';

// Measurements in metres, relative to the upper surface of the tray.
// Each portion is emitted into the case batch and can be lifted out alone.
const tau=2*Math.PI;
const profile=(points,n=20)=>new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),n);
function bun(part,at,i){
 const dough=profile([[0,0],[.025,0],[.037,.005],[.042,.016],[.041,.029],[.035,.04],[.022,.049],[.011,.052],[.005,.047],[0,.046]],60);
 const p=dough.attributes.position;
 // Gather the dough into spiral pleats, pinched shut in the middle.
 for(let j=0;j<p.count;j++){
  const y=p.getY(j),x=p.getX(j),z=p.getZ(j),t=y/.052;
  const a=Math.atan2(z,x),fold=(.5+.5*Math.cos(10*a+4*t+i))**2;
  const k=1-.145*fold*t*t+.016*Math.sin(3*a+i);
  p.setXYZ(j,x*k,y-.005*t*t*fold,z*k);
 }
 dough.computeVertexNormals();
 part(dough,[0xffedcd,0xffefd7,0xffeac8,0xfff0d7][i],at);
}

function chicken(part,at,i){
 const [x,y,z]=at;
 // Rolled lip, printed bands and an ivory interior, all one continuous wall.
 const courses=[
  [0,0],[.026,0],[.028,.004],[.029,.01],[.030,.014],[.034,.032],
  [.035,.036],[.036,.041],[.037,.043],[.035,.045],[.033,.043],[.025,.004],[0,.004]
 ];
 for(let k=1;k<courses.length;k++){
  const paper=[3,5,7].includes(k)?0xc73628:k===4?0xf9aa2a:0xffeac2;
  part(profile(courses.slice(k-1,k+1)),paper,at);
 }
 for(let k=0;k<5;k++){
  const a=tau*k/4+i*.48,r=k===4?0:.020;
  const g=new THREE.IcosahedronGeometry(.016,1),p=g.attributes.position;
  for(let n=0;n<p.count;n++){
   const v=new THREE.Vector3().fromBufferAttribute(p,n);
   const rough=1+.14*Math.sin(256*v.x+630*v.z+i)*Math.cos(391*v.y+k);
   p.setXYZ(n,v.x*rough,v.y*rough,v.z*rough);
  }
  g.computeVertexNormals();
  const centre=[x+r*Math.cos(a),y+(k===4?.057:.041)+.002*Math.sin(a),z+r*Math.sin(a)];
  part(g,[0xaf501e,0xd47a26,0xc2621e,0xc98034,0xcc6c23][k],centre);
  for(let n=0;n<6;n++){
   const b=n*2.4+i+k,h=.004+.002*n,d=Math.sqrt(.016**2-h*h);
   part(new THREE.IcosahedronGeometry(.0036,0),n%2?0xf4b94f:0xe79131,
    [centre[0]+d*Math.cos(b),centre[1]+h,centre[2]+d*Math.sin(b)]);
  }
 }
}

function cornDog(part,at,i){
 const [x,y,z]=at,r=.017;
 part(new THREE.CapsuleGeometry(r,.085,5,16),[0xd78930,0xe29b3b,0xcd742c][i],[x,y+r,z],[0,0,Math.PI/2]);
 part(new THREE.CylinderGeometry(.0025,.0025,.074,8),0xf4cf91,[x+.094,y+r,z],[0,0,Math.PI/2]);
 // Two ribbons follow the batter's curved surface all the way across.
 for(const side of [-1,1]){
  const path=[];
  for(let j=0;j<=36;j++){
   const t=j/36,a=.65*Math.sin(t*tau*4+i*.7)+side*.23;
   path.push(new THREE.Vector3(.08*(t-.5)+side*.003,r+(r+.0006)*Math.cos(a),(r+.0006)*Math.sin(a)));
  }
  part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),48,side<0?.0015:.0011,6,false),side<0?0xc62714:0xffd341,at);
 }
}

export function warmerPortion(part,id,at,i){
 ({nikuman:bun,karaage:chicken,amedog:cornDog})[id](part,at,i);
}
