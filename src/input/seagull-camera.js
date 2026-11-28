import * as THREE from '../../vendor/three.module.js';

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
/** Follow real bird translation without a chase-camera lag through roofs. Only
 * the small eye offset and head direction settle; the horizon never banks. */
export function createSeagullLens(){
 const offset=new THREE.Vector3(),target=new THREE.Vector3(),rotation=new THREE.Euler(0,0,0,'YXZ');
 let yaw=0,pitch=0,ready=false;
 return {reset(){ready=false;},apply(camera,bird,dt=0){
  if(!bird?.eye||!bird.position||!bird.forward)return false;
  const direction=bird.forward,flat=Math.hypot(direction.x,direction.z),toYaw=flat>1e-8?Math.atan2(-direction.x,-direction.z):yaw;
  const toPitch=THREE.MathUtils.clamp(Math.atan2(direction.y,flat),-.65,.5),alpha=ready?1-Math.exp(-8*Math.max(0,dt)):1;
  target.copy(bird.eye).sub(bird.position);offset.lerp(target,alpha);
  yaw+=wrap(toYaw-yaw)*alpha;pitch=THREE.MathUtils.lerp(pitch,toPitch,alpha);ready=true;
  camera.position.copy(bird.position).add(offset);camera.quaternion.setFromEuler(rotation.set(pitch,yaw,0));camera.updateMatrixWorld();return true;
 }};
}

/** Observation owns only the lens and one sprite's visibility, never the bird or
 * player's position, route, clock or saved camera preference. */
export function createSeagullCamera({camera,getBird,onChange=()=>{},doc=globalThis.document,win=globalThis.window,reducedMotion=()=>win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false}={}){
 const lens=createSeagullLens();let active=false,held=false,bird=null,card=null,cardVisible=true,saved=null,bar=null,lastActivity='',focus=null,heldPose=null;
 function ensureBar(){
  if(bar||!doc)return bar;
  if(!doc.getElementById('seagullCameraStyle')){const style=doc.createElement('style');style.id='seagullCameraStyle';style.textContent=`
html.seagull-camera #hud,html.seagull-camera #mobile,html.seagull-camera #subtitle,html.seagull-camera #prompt{visibility:hidden!important}
#seagullCameraBar{position:fixed;z-index:1200;left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));display:flex;align-items:center;gap:12px;width:max-content;max-width:calc(100% - 24px);margin:auto;padding:10px 14px;background:#fff4da;color:#193e48;border:2px solid #234c56;border-radius:17px 20px 16px 19px;box-shadow:0 3px 0 #234c5626;font:600 14px Figtree,sans-serif}
#seagullCameraBar[hidden]{display:none}#seagullCameraBar p{margin:0;max-width:34ch}#seagullCameraBar small{display:block;margin-top:3px;font-size:12px;font-weight:500}
#seagullCameraBar button{min-height:44px;padding:8px 12px;border:2px solid #234c56;border-radius:12px;background:#dfede2;color:inherit;font:inherit;cursor:pointer}#seagullCameraBar button:last-child{background:#f4d09a}#seagullCameraBar button:focus-visible{outline:3px solid #bf553f;outline-offset:3px}
@media(max-width:560px){#seagullCameraBar{flex-wrap:wrap;gap:8px;padding:9px 11px}#seagullCameraBar p{flex-basis:100%;max-width:none}#seagullCameraBar button{flex:1}}
`;doc.head.appendChild(style);}
  bar=doc.createElement('section');bar.id='seagullCameraBar';bar.setAttribute('aria-label','Seagull camera');bar.hidden=true;
  bar.innerHTML='<p><span data-name></span><small data-activity aria-live="polite"></small></p><button type="button" data-hold>Hold view</button><button type="button" data-exit>Back to town</button>';
  doc.body.appendChild(bar);bar.querySelector('[data-exit]').addEventListener('click',leave);bar.querySelector('[data-hold]').addEventListener('click',()=>hold(!held));return bar;
 }
 function hold(value=true){if(!active)return;held=!!value;if(held)heldPose={position:camera.position.clone(),quaternion:camera.quaternion.clone()};else{heldPose=null;lens.reset();}const button=bar?.querySelector('[data-hold]');if(button){button.textContent=held?'Follow gull':'Hold view';button.setAttribute('aria-pressed',String(held));}}
 function enter(){
  if(active)return false;bird=getBird?.();if(!bird?.eye||!bird.position||!bird.forward)return false;
  saved={position:camera.position.clone(),quaternion:camera.quaternion.clone(),near:camera.near};card=bird.card;cardVisible=card?.visible;
  if(card)card.visible=false;active=true;focus=doc?.activeElement;lens.reset();camera.near=.025;camera.updateProjectionMatrix();lens.apply(camera,bird);
  const element=ensureBar();if(element){element.hidden=false;element.querySelector('[data-name]').textContent=bird.name+' · Seagull camera';element.querySelector('[data-exit]').focus();}
  doc?.exitPointerLock?.();doc?.documentElement?.classList.add('seagull-camera');hold(reducedMotion());lastActivity='';onChange({active:true});return true;
 }
 function leave(){
  if(!active)return false;active=false;if(card)card.visible=cardVisible;card=null;
  camera.position.copy(saved.position);camera.quaternion.copy(saved.quaternion);camera.near=saved.near;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  bird=null;saved=null;lens.reset();if(bar)bar.hidden=true;doc?.documentElement?.classList.remove('seagull-camera');onChange({active:false});focus?.focus?.();return true;
 }
 const own=event=>bar?.contains(event.target);
 win?.addEventListener('keydown',event=>{
  if(!active)return;
  if(event.code==='Escape'){event.stopImmediatePropagation();event.preventDefault();if(!event.repeat)leave();return;}
  if(event.code==='Tab'&&bar){
   // Keep keyboard focus on the two observation controls. The hidden town HUD
   // still exists while the gull is moving and must not capture the next Tab.
   const buttons=[...bar.querySelectorAll('button')],at=buttons.indexOf(doc.activeElement),step=event.shiftKey?-1:1;
   event.stopImmediatePropagation();event.preventDefault();buttons[(at+step+buttons.length)%buttons.length]?.focus();return;
  }
  if(own(event)&&['Enter','Space'].includes(event.code))return;
  event.stopImmediatePropagation();event.preventDefault();
 },true);
 for(const type of ['keyup','pointerdown','pointermove','pointerup','wheel','contextmenu'])win?.addEventListener(type,event=>{
  if(!active||own(event))return;event.stopImmediatePropagation();if(event.cancelable)event.preventDefault();
 },{capture:true,passive:false});
 return {enter,leave,hold,get active(){return active;},get held(){return held;},get bird(){return bird;},get panel(){return bar;},
  update(dt){if(!active)return false;const current=getBird?.();if(!current||current!==bird){leave();return false;}
   if(!held)lens.apply(camera,bird,dt);else{camera.position.copy(heldPose.position);camera.quaternion.copy(heldPose.quaternion);camera.updateMatrixWorld();}
   const activity=(held?'Still view · ':'')+bird.activity;if(bar&&activity!==lastActivity){bar.querySelector('[data-activity]').textContent=activity;lastActivity=activity;}
   return true;
  }};
}
