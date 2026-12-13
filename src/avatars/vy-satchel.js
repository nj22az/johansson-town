import * as THREE from '../../vendor/three.module.js';
import {figureLight} from './figure-light.js';
import {panels} from './vy-satchel-mesh.js';

// Landscape book bag worn in front to clear Vy’s hair and the launch backrest.
// Merge the Blender panels into one draw, using just the strap for this pose.
const cache=new Map();
export function vySatchel(worn=true){
 const strap=worn?'shoulder':'peg';
 if(!cache.has(strap)){
  const xyz=[],rgb=[],faces=[];
  for(const [pose,hex,positions,indices] of panels){
   if(pose!=='both'&&pose!==strap)continue;
   const offset=xyz.length/3,colour=new THREE.Color('#'+hex);
   for(const v of positions)xyz.push(v/10000);
   for(let i=0;i<positions.length;i+=3)rgb.push(colour.r,colour.g,colour.b);
   for(const index of indices)faces.push(offset+index);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geo.setIndex(faces);
  const flat=geo.toNonIndexed();flat.computeVertexNormals();
  cache.set(strap,new THREE.Mesh(flat,figureLight(new THREE.MeshLambertMaterial({vertexColors:true}))));
 }
 const mesh=cache.get(strap).clone();
 mesh.name='Vy school satchel';mesh.receiveShadow=true;
 return mesh;
}
