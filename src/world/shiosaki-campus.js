import * as THREE from '../../vendor/three.module.js';
import {applyWorldUV} from '../render/world-uv.js';

// Blender static batches in a synchronous module: no proxy roof on the first frame.
// Coordinates relative to the school and airfield datums, mm packed little endian.
export function mountCampusShell(parent, name, model, x, z, finish, shadows){
 const bytes=Uint8Array.from(atob(model.data),c=>c.charCodeAt(0)), view=new DataView(bytes.buffer);
 const start=model.points*6,n=(bytes.length-start)/2;
 const xyz=new Float32Array(n*3),rgb=new Float32Array(n*3),colour=new THREE.Color();
 const sources=[];let cursor=0;
 for(const [where,tint,count] of model.runs){
  sources.push({where,start:cursor,count});
  colour.set('#'+tint);
  for(let i=0;i<count;i++,cursor++){
   const idx=view.getUint16(start+cursor*2,true)*6;
   for(let j=0;j<3;j++)xyz[cursor*3+j]=view.getInt16(idx+j*2,true)/1000;
   colour.toArray(rgb,cursor*3);
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.BufferAttribute(xyz,3));
 geometry.setAttribute('color',new THREE.BufferAttribute(rgb,3));
 geometry.computeVertexNormals();
 const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.83,map:finish});
 if(finish)applyWorldUV(material,1.42);
 const shell=new THREE.Mesh(geometry,material);
 shell.position.set(x,0,z);shell.castShadow=shadows;shell.receiveShadow=true;
 shell.name=name;shell.userData.kitSources=sources;shell.userData.keepPhysicalStrict=true;
 parent.add(shell);return shell;
}
