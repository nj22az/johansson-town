import * as THREE from '../../../vendor/three.module.js';
import {mergeGeometries} from '../../../vendor/BufferGeometryUtils.js';
import {shopProductTemplate} from '../../commerce/shop-product.js';

let carton;
// The warehouse stencil repeats on the short ends so the delivery can
// still be identified from the loading door when cases are stacked.
export function sakuraCarton(){
 if(carton)return carton;
 const {body,art,bounds}=shopProductTemplate('stock');
 const {x:w,y:h,z:d}=body.boundingBox.getSize(new THREE.Vector3());
 const ends=art.clone().scale((d/w)*.68,.64,(w+.002)/(d+.002)).rotateY(Math.PI/2).translate(0,h*.15,0);
 // Replace the lid with two flaps and kraft tape in the same plane.
 const shell=body.clone(),indices=[],normal=shell.attributes.normal;
 for(const i of shell.index.array)if(normal.getY(i)<.99)indices.push(i);
 shell.setIndex(indices);
 const paper=new THREE.Color().fromBufferAttribute(body.attributes.color,0);
 const lid=(depth,z,colour)=>{
  const panel=new THREE.PlaneGeometry(w,depth).rotateX(-Math.PI/2).translate(0,h,z);
  panel.setAttribute('color',new THREE.Float32BufferAttribute(Array(4).fill(colour.toArray()).flat(),3));
  return panel;
 };
 const flap=(d-.046)/2;
 const pieces=[shell,lid(.046,0,new THREE.Color(0xb4854e)),...[-1,1].map(side=>lid(flap,side*(d-flap)/2,paper))];
 const printed=mergeGeometries([art,ends]),sealed=mergeGeometries(pieces);
 printed.computeBoundingBox();sealed.computeBoundingBox();
 carton={body:sealed,art:printed,bounds:bounds.clone().union(printed.boundingBox)};
 ends.dispose();pieces.forEach(g=>g.dispose());
 return carton;
}
