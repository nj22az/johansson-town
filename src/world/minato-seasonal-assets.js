import * as THREE from '../../vendor/three.module.js';
import {GLTFLoader} from '../../vendor/GLTFLoader.js';
import {assetURL} from '../assets.js';
import {ambience} from '../audio/soundscape.js';

const assets=new Map();
function original(file){
 if(!assets.has(file)){
  const request=new GLTFLoader().loadAsync(assetURL('models/seasonal/'+file)).then(({scene})=>scene).catch(()=>{assets.delete(file);return null;});
  assets.set(file,request);
 }
 return assets.get(file);
}

export const cicadaActive=(minutes,rain=false)=>!rain&&ambience({minutes}).aburazemi>.08;

/** Follow the existing afternoon soundscape. No second recording, interaction or progress state. */
export function mountGajumaruCicada(park,site){
 park.updateWorldMatrix(true,true);
 const caster=new THREE.Raycaster(new THREE.Vector3(site.x,1.42,site.z-1.6),new THREE.Vector3(0,0,1),0,1.63);
 const contact=caster.intersectObjects(park.children,true).find(hit=>hit.face&&hit.normal&&Math.abs(hit.normal.y)<.65);
 if(!contact)return ()=>{};
 const normal=contact.normal.clone().transformDirection(contact.object.matrixWorld);
 const yaw=Math.atan2(normal.x,normal.z);
 const perch=new THREE.Group();
 perch.name='Minato cicada perch';
 const point=contact.point.clone().addScaledVector(normal,.005);
 perch.position.copy(park.worldToLocal(point));perch.rotation.y=yaw;perch.visible=false;park.add(perch);
 let requested=false;
 return (minutes,rain)=>{
  perch.visible=cicadaActive(minutes,rain);
  if(!perch.visible||requested)return;
  requested=true;
  original('minato-cicada.glb').then(source=>{
   if(!source)return;
   const body=source.clone(true);body.name='Minato cicada';perch.add(body);
  });
 };
}

/** A single fabric windsock on the existing window thread, with two offset trailing creases. */
export function hangSakuraWindsock(pivot,drop,paper,isCurrent){
 let model,hook;
 original('sakura-koinobori.glb').then(source=>{
  if(!source||!isCurrent())return;
  model=source.clone(true);
  model.name='Sakura Indigo Koinobori';
  hook=new THREE.Group();hook.name='Sakura Windsock Mount';hook.position.y=-drop;
  model.position.set(.0476,-.04964,0);model.scale.setScalar(.68);
  paper.visible=false;hook.add(model);pivot.add(hook);
 });
 return (time,phase)=>{
  if(!model)return;
  const gust=.5+.5*Math.sin(time*.85+phase);
  hook.rotation.z=-.13+.09*gust;
  hook.rotation.y=.09*Math.sin(time*.63+phase);
  model.traverse(o=>{
   if(!o.morphTargetInfluences?.length)return;
   o.morphTargetInfluences[0]=.42*gust*Math.sin(time*1.6+phase);
   o.morphTargetInfluences[1]=.30*gust*Math.sin(time*1.6+phase+.95);
  });
 };
}
