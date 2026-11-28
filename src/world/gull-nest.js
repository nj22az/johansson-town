import * as THREE from '../../vendor/three.module.js';
import {GLTFLoader} from '../../vendor/GLTFLoader.js';
import {assetURL} from '../assets.js';
import {GULL_HOME} from './gull-home-layout.js';
import {registerDetail} from './detail-stream.js';

/** Original CAD-first, Blender-authored static prop. Its bottom meets the actual
 * Sakura upper roof; no independent roof coordinates or procedural substitute. */
export function buildGullNest(world,{shadows=false}={}){
 const frame=world.group.getObjectByName(GULL_HOME.frame),root=new THREE.Group();root.name='Sakura rooftop gull nest';
 root.position.fromArray(GULL_HOME.nest);root.userData.purpose={for:'The harbour gulls',why:GULL_HOME.why};
 root.userData.authoring='CAD plan and section, then Blender; tools/blender/build-gull-nest.py';
 if(frame)frame.add(root);
 let pending=null;
 const state={root,status:frame?'idle':'missing roof',loaded:false,
  load(){
   if(state.loaded)return Promise.resolve(true);if(pending)return pending;
   if(!frame||typeof document==='undefined')return Promise.resolve(false);
   state.status='loading';const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
   pending=fetch(assetURL('models/gull-nest.glb'),{signal:controller.signal})
    .then(response=>{if(!response.ok)throw Error('Gull nest HTTP '+response.status);return response.arrayBuffer();})
    .then(bytes=>new GLTFLoader().parseAsync(bytes,''))
    .then(gltf=>{gltf.scene.traverse(mesh=>{if(mesh.isMesh){mesh.castShadow=shadows;mesh.receiveShadow=true;mesh.userData.staticProp=true;}});
     root.add(gltf.scene);state.loaded=true;state.status='ready';return true;})
    .catch(error=>{state.status='failed';console.warn('Sakura gull nest unavailable:',error.message);return false;})
    .finally(()=>{clearTimeout(timer);pending=null;});
   return pending;
  }};
 if(frame){const at=root.getWorldPosition(new THREE.Vector3());registerDetail(world,{id:'sakura-gull-nest',requiredNearby:true,x:at.x,z:at.z,radius:65,priority:0,load:state.load});}
 return state;
}
