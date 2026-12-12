import * as THREE from '../../../vendor/three.module.js';

// A temporary copy for the orbit viewer. Materials share the shop's
// printed sheets, which outlive any one inspection.
export function heldModel(pieces,yaw=0){
 const group=new THREE.Group(),inner=new THREE.Group();
 for(const m of pieces){
  const copy=new THREE.Mesh(m.geometry.clone(),m.material.clone());
  copy.position.copy(m.position);copy.rotation.copy(m.rotation);copy.scale.copy(m.scale);
  inner.add(copy);
 }
 const bounds=new THREE.Box3().setFromObject(inner);
 inner.position.copy(bounds.getCenter(new THREE.Vector3())).negate();
 group.add(inner);group.rotation.y=yaw;
 group.userData.radius=bounds.getSize(new THREE.Vector3()).length()/2;
 group.userData.dispose=()=>inner.children.forEach(m=>{m.geometry.dispose();m.material.dispose();});
 return group;
}

// Print directly on the top face, so a paper ticket never needs a second
// coplanar surface. The little counter stacks share one sheet.
export function counterPrints(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
 const c=canvas.getContext('2d');
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 const material=new THREE.MeshStandardMaterial({map,roughness:.72});
 let serial=0;
 return function print(mesh,title,legend){
  const cell=serial++,x=cell%4*256,y=Math.floor(cell/4)*96;
  c.save();c.translate(x,y);
  c.fillStyle='#'+mesh.material.color.getHexString();c.fillRect(0,0,256,96);
  c.fillStyle='#fff3cf';c.fillRect(4,4,248,81);
  c.fillStyle='#173c4a';c.textAlign='left';c.textBaseline='middle';
  c.font='900 30px sans-serif';c.fillText(title,16,32,175);
  c.font='bold 19px sans-serif';c.fillText(legend,16,65,215);
  c.fillStyle='#dd482c';
  for(let i=0;i<5;i++){
   c.beginPath();c.arc(221+11*Math.cos(i*1.257),31+11*Math.sin(i*1.257),7,0,Math.PI*2);c.fill();
  }
  c.restore();
  const uv=mesh.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++){
   const top=Math.floor(i/4)===2;
   uv.setXY(i,(x+(top?4+248*uv.getX(i):120))/1024,1-(y+(top?85-81*uv.getY(i):90))/512);
  }
  mesh.material.dispose();mesh.material=material;
 };
}
