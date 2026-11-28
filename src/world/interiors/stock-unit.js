import * as THREE from '../../../vendor/three.module.js';

/** Extract one actual displayed instance without changing the shelf. Keep its
 * geometry, wrapper, print, flavour UV shift, tint and world transform. The
 * caller hides the original counted slot only when its stock transaction commits. */
export function copyStockUnit({spec,pair},slot){
 if(!Number.isInteger(slot)||slot<0||slot>=spec.capacity)return null;
 const instance=new THREE.Matrix4();pair[0].getMatrixAt(slot,instance);if(Math.abs(instance.determinant())<1e-10)return null;
 pair[0].updateWorldMatrix(true,false);const basis=new THREE.Matrix4().multiplyMatrices(pair[0].matrixWorld,instance),inverse=basis.clone().invert();
 const group=new THREE.Group();group.name='Sakura '+spec.name+' · counted unit '+slot;group.userData.stockUnit={item:spec.id,slot};group.userData.dynamicProp=true;
 basis.decompose(group.position,group.quaternion,group.scale);
 for(const source of pair){
  source.updateWorldMatrix(true,false);source.getMatrixAt(slot,instance);
  let geometry=source.geometry;
  if(geometry.attributes.atlasShift){geometry=geometry.clone();const shift=source.geometry.attributes.atlasShift;
   geometry.setAttribute('atlasShift',new THREE.InstancedBufferAttribute(new Float32Array([shift.getX(slot),shift.getY(slot)]),2));}
  const mesh=new THREE.InstancedMesh(geometry,source.material,1);mesh.name=source.name+' · unit '+slot;
  mesh.setMatrixAt(0,inverse.clone().multiply(source.matrixWorld).multiply(instance));
  if(source.instanceColor){const colour=new THREE.Color();source.getColorAt(slot,colour);mesh.setColorAt(0,colour);}
  mesh.userData={...source.userData,staticProp:false,dynamicProp:true,stockUnit:{item:spec.id,slot}};mesh.renderOrder=source.renderOrder;mesh.layers.set(0);group.add(mesh);
 }
 group.updateMatrixWorld(true);return group;
}
