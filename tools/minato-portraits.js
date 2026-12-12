import {handleAt} from '../src/avatars/build.js';
import * as T from '../vendor/three.module.js';

// Three grilled rice dumplings on a bamboo skewer. Local +Y runs from the fist to the bite.
export function mitarashi(){
 const skewer=new T.Group();skewer.name='Mitarashi dango';
 const bamboo=new T.Mesh(new T.CylinderGeometry(.0036,.0039,.29,12),new T.MeshStandardMaterial({color:0xe6b671}));
 bamboo.position.y=.069;skewer.add(bamboo);
 const cream=new T.Color(0xffedc4),syrup=new T.Color(0xd67b2f),toast=new T.Color(0x883b19);
 for(let i=0;i<3;i++){
  const g=new T.SphereGeometry(.038,40,28),p=g.attributes.position;
  const colors=[];
  for(let k=0;k<p.count;k++){
   let x=p.getX(k)/.038,y=p.getY(k)/.038,z=p.getZ(k)/.038;
   const fleck=Math.sin(9*x+2*i+3*y)*Math.sin(7*y+z*4)+.48*Math.sin(16*y-12*x);
   const sauce=T.MathUtils.smoothstep(y+.22*fleck+.12*Math.sin(6*x+i),-.4,.95);
   const c=cream.clone().lerp(syrup,.08+.87*sauce).lerp(toast,T.MathUtils.smoothstep(fleck+.45*y,.98,1.56));
   colors.push(c.r,c.g,c.b);
   p.setXYZ(k,x*.039*(1+.024*fleck),y*.035,z*.039*(1+.019*fleck));
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const ball=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.36}));
  ball.position.set(i===1?.002:0,.107+.063*i,0);skewer.add(ball);
 }
 return skewer;
}

export function bite(av,{height=-.124,depth=.211,lean=.53,forward=.25,twist=.72}={}){
 const b=av.bones,m=av.measure,V=T.Vector3;
 av.root.updateWorldMatrix(true,true);
 const axis=new V(lean,1,-forward).normalize();
 const bite=b.head.localToWorld(new V(0,m.headCentre-m.headY+height,depth));
 const grip=bite.clone().addScaledVector(axis,-.233);
 const shoulder=b.shoulderR.getWorldPosition(new V()),A=b.elbowR.position.length(),B=b.handR.position.length();
 // Line the axis through the hollow of the closed hand, thumb towards the tip.
 const across=new V(0,0,-1).cross(axis).normalize().applyAxisAngle(axis,twist);
 const down=axis.clone().cross(across).normalize();
 const orientation=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(across,down,axis));
 const wrist=grip.clone().sub(new V(...handleAt(m,'R',.0038)).applyQuaternion(orientation));
 const direction=wrist.clone().sub(shoulder),distance=direction.length();direction.normalize();
 const pole=new V(-.5,-1,.3);pole.addScaledVector(direction,-pole.dot(direction)).normalize();
 const along=(A*A-B*B+distance*distance)/(2*distance);
 const elbow=shoulder.clone().addScaledVector(direction,along).addScaledVector(pole,Math.sqrt(Math.max(0,A*A-along*along)));
 function aim(joint,child,target){
  const local=target.clone().sub(joint.getWorldPosition(new V())).normalize().applyQuaternion(joint.parent.getWorldQuaternion(new T.Quaternion()).invert());
  joint.quaternion.setFromUnitVectors(child.position.clone().normalize(),local);
  joint.updateWorldMatrix(true,true);
 }
 aim(b.shoulderR,b.elbowR,elbow);aim(b.elbowR,b.handR,wrist);
 b.handR.quaternion.copy(b.handR.parent.getWorldQuaternion(new T.Quaternion()).invert()).multiply(orientation);
 av.grip('R',1);
 const snack=mitarashi();snack.position.copy(grip);snack.quaternion.setFromUnitVectors(new V(0,1,0),axis);
 return {snack,distance,reach:A+B,grip,bite};
}

import {buildAvatar} from '../src/avatars/build.js';
import {recipeFor} from '../src/avatars/cast.js';

// The three poses are for stills. Add the returned roots under an unscaled scene,
// with the camera looking from +Z. None of these modifies a resident’s save.
export function helper(){
 const vy=recipeFor('Vy');
 const avatar=buildAvatar({...vy,outfit:{...vy.outfit,top:'shirt',topColour:'#fffaf0',
  accent:'#987044',bottomColour:'#22202a'}},{faceSize:768});
 const {bones:b,measure:m,root}=avatar;
 root.rotation.y=.14;
 b.shoulderL.rotation.set(-1.04,-.30,.72);
 b.elbowL.rotation.set(-2.14,.28,.1);
 b.handL.rotation.set(-.31,-1.35,-.38);
 b.shoulderR.rotation.set(-.54,-.05,-.13);
 b.elbowR.rotation.set(-.59,.08,1.22);
 b.head.rotation.set(-.04,.05,.06);
 avatar.paintFace({expression:'smile',gaze:[.13,.05]});

 // Blend between the kit's open and closed hand for just the thumb and little finger.
 const {position:p,skinIndex:s}=avatar.body.geometry.attributes;
 const hand=avatar.body.skeleton.bones.indexOf(b.handL),open=p.array.slice();
 avatar.grip('L',1);
 const smooth=T.MathUtils.smoothstep;
 for(let i=0;i<p.count;i++){
  if(s.getX(i)!==hand)continue;
  const x=open[i*3],y=open[i*3+1],z=open[i*3+2];
  const depth=(m.shoulderY-m.upper-m.fore-y)/m.hand;
  const w=Math.max(smooth(z/m.hand,.59,.78),smooth(-z/m.hand,.30,.445)*smooth(depth,.46,1));
  p.setXYZ(i,x+w*(p.getX(i)-x),y+w*(p.getY(i)-y),z+w*(p.getZ(i)-z));
 }
 p.needsUpdate=true;
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=100;
 const c=canvas.getContext('2d');
 c.fillStyle='#174350';c.fillRect(0,0,256,100);
 c.fillStyle='#fff4c9';c.fillRect(8,8,240,84);
 c.fillStyle='#242237';c.font='bold 72px sans-serif';c.fillText('VY',82,75);
 c.fillStyle='#d74836';c.beginPath();c.arc(47,50,21,0,Math.PI*2);c.fill();
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const badge=new T.Mesh(new T.PlaneGeometry(.049,.01975),new T.MeshStandardMaterial({map}));
 badge.position.set(.039,.053,.069);badge.rotation.y=.27;b.chest.add(badge);
 return avatar;
}

export function headTilt(){
 const avatar=buildAvatar(recipeFor('Thuan'),{faceSize:768});
 avatar.root.rotation.y=0;
 avatar.bones.neck.rotation.set(0,0,.355*.22);
 avatar.bones.head.rotation.set(-.137,.138,.355*.78,'ZXY');
 avatar.paintFace({expression:'hope',gaze:[.02,.15]});
 return avatar;
}

export function dangoPortrait(){
 const avatar=buildAvatar(recipeFor('Thao'),{faceSize:768});
 avatar.root.rotation.y=0;
 avatar.bones.head.rotation.set(.02,-.02,-.03);
 avatar.paintFace({expression:'happy',gaze:[0,0]});
 const group=new T.Group();group.add(avatar.root);
 const {snack}=bite(avatar,{twist:.5});
 group.add(snack);
 return {group,avatar,snack};
}
