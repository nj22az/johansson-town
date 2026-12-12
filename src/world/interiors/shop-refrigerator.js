import * as THREE from '../../../vendor/three.module.js';
import {mergeGeometries} from '../../../vendor/BufferGeometryUtils.js';
import {FRIDGE_LEVELS,COLD_CASE} from './sakura-layout.js';
// Label faces sit 4 mm proud of the channel and behind both sliding panes.
export const COLD_LABEL_Z=-3.223;
function chilledGlass(){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=384;
 const ctx=canvas.getContext('2d');
 // Broad reflected strips of the shop's fluorescent light, mist around the seal.
 const streak=ctx.createLinearGradient(0,0,256,98);
 for(const [x,a] of [[0,.09],[.32,.04],[.33,.16],[.41,.16],[.42,.04],[.45,.04],[.46,.11],[.49,.11],[.50,.03],[1,.09]])
  streak.addColorStop(x,'rgba(221,252,255,'+a+')');
 ctx.fillStyle=streak;ctx.fillRect(0,0,256,384);
 const mist=ctx.createLinearGradient(0,348,0,384);
 mist.addColorStop(0,'rgba(221,250,255,0)');mist.addColorStop(1,'rgba(207,239,244,.32)');
 ctx.fillStyle=mist;ctx.fillRect(0,348,256,36);
 ctx.fillStyle='rgba(255,255,255,.44)';
 for(let i=1;i<=82;i++)ctx.fillRect((i*73)%256,381-(i*47%31)**2/23,1,1+i%3);
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 return new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:THREE.DoubleSide});
}
// Each sliding door serves two columns of the catalogue.
export function createShopRefrigerator(room,reg,foley=()=>{}){
 const group=new THREE.Group();group.name='Sakura refrigerated drinks and dairy';room.add(group);
 const {pitch,width,x:centre}=COLD_CASE,left=centre-pitch,leaf=pitch-.026;
 const parts=[],frame=new THREE.MeshStandardMaterial({color:0x798d89,metalness:.45,roughness:.36}),white=new THREE.MeshStandardMaterial({color:0xe4eee6,roughness:.65}),dark=new THREE.MeshStandardMaterial({color:0x263b36,roughness:.68}),light=new THREE.MeshBasicMaterial({color:0xf1fff1,toneMapped:false});
 const box=(w,h,d,x,y,z,material=white,parent=group)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);if(parent===group){parts.push({g,material});return;}const m=new THREE.Mesh(g,material);parent.add(m);};
 // The back panel, then the plinth, the head and the two sides in front of it, the sides between plinth and head: each
 // piece starts where the last ends, so no two faces lie in one plane (the Sakura surface audit, SK-ZF rev A).
 box(width,2.26,.065,centre,1.13,-3.895);box(width,.23,.6925,centre,.115,-3.51625,dark);box(width,.20,.6925,centre,2.19,-3.51625,frame);
 box(.05,1.86,.6925,centre-width/2+.025,1.16,-3.51625);box(.05,1.86,.6925,centre+width/2-.025,1.16,-3.51625);
 box(.035,1.91,.66,centre,1.17,-3.57,frame);
 // The channel inlay and ventilation slots are only visible from the front.
 const strip=(w,h,x,y,z,material)=>parts.push({g:new THREE.PlaneGeometry(w,h).translate(x,y,z),material});
 for(let column=0;column<2;column++){
  const x=left+(column+.5)*pitch;
  for(const y of FRIDGE_LEVELS){
   box(pitch-.065,.018,.60,x,y-.009,-3.535);
   strip(pitch-.09,.083,x,y-.025,-3.232,frame);
   strip(pitch-.10,.062,x,y-.025,-3.227,white);
  }
  box(.014,1.82,.022,x-pitch/2+.055,1.19,-3.25,light);box(pitch-.20,.014,.025,x,2.075,-3.40,light);
  for(let line=0;line<4;line++)strip(pitch-.23,.009,x,.053+line*.032,-3.161,frame);
 }
 for(const z of [-3.187,-3.145]){
  box(2*pitch,.02,.026,centre,.24,z,dark);
  // The rear track is recessed into the head.
  if(z> -3.17)box(2*pitch,.018,.034,centre,2.119,z,dark);
 }
 // One batch for each material keeps the cold cabinet inexpensive on mobile.
 for(const material of [white,frame,dark,light]){const gs=parts.filter(p=>p.material===material).map(p=>p.g);if(!gs.length)continue;const mesh=new THREE.Mesh(mergeGeometries(gs),material);gs.forEach(g=>g.dispose());group.add(mesh);}
 const c=document.createElement('canvas');c.width=2048;c.height=108;const ctx=c.getContext('2d');
 ctx.fillStyle='#175653';ctx.fillRect(0,0,2048,108);
 ctx.textAlign='center';
 for(const [i,title] of ['お茶・珈琲   TEA & COFFEE','水・果汁   WATER & JUICE','炭酸飲料   SODA','牛乳・ビール   MILK & BEER'].entries()){
  ctx.fillStyle='#fff9d8';ctx.font='bold 39px sans-serif';ctx.fillText(title,256+512*i,65,476);
  ctx.fillStyle=['#a5cb73','#ffb03d','#67cbd5','#f48366'][i];ctx.fillRect(i*512,92,510,16);
 }
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(new THREE.PlaneGeometry(2*pitch,.16),new THREE.MeshBasicMaterial({map:texture,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));sign.name='Cold drinks sign';sign.position.set(centre,2.206,-3.165);sign.renderOrder=4;group.add(sign);
 const glass=chilledGlass();
 const doors=[];
 const slide=(door,seconds)=>{
  if(!door)return;
  if(!door.timer)foley('slide',door.x+leaf/2,door.door.position.z);
  door.timer=seconds;
 };
 for(let i=0;i<2;i++){
  const door=new THREE.Group(),x=left+.013+i*pitch;door.position.set(x,0,-3.145-i%2*.042);door.name='Sliding refrigerator door '+(i+1);group.add(door);
  box(.024,1.86,.03,.012,1.18,0,frame,door);box(.024,1.86,.03,leaf-.012,1.18,0,frame,door);// (the rails butt between the stiles, not over them: their ends lay in the stiles' faces, a flicker in the Kikkou
  // line's IDs at every corner; tools/near-coplanar.mjs)
  box(leaf-.048,.024,.03,leaf/2,.262,0,frame,door);box(leaf-.048,.024,.03,leaf/2,2.098,0,frame,door);
  // The inset pull travels inside the stile, clear of the other sash.
  const pull=i%2 ? .012 : leaf-.012;
  box(.022,.32,.006,pull,1.12,.018,dark,door);
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(leaf-.05,1.812),glass);pane.position.set(leaf/2,1.18,.004);pane.userData.shelfGlass=true;pane.renderOrder=3;door.add(pane);
  const entry={door,x,amount:0,timer:0,direction:i%2?-1:1};doors.push(entry);
  const target=new THREE.Object3D();target.position.set(x+leaf/2,1.65,-3.10);group.add(target);reg(target,'Open refrigerated drinks and dairy',()=>slide(entry,6),true);
 }
 return {group,doors,open(column){slide(doors[Math.floor(column/2)],3);},
  /** Hold a door at an amount (0 shut, 1 open): a film's photographs of somebody restocking. */
  hold(column,amount){const d=doors[column];if(!d)return false;d.amount=Math.max(0,Math.min(1,amount));d.timer=d.amount>0?1e9:0;d.door.position.x=d.x+d.direction*d.amount*(pitch-.06);return true;},update(dt){
   for(const d of doors){
    const wasOpen=d.amount>.015;
    d.timer=Math.max(0,d.timer-dt);
    d.amount=THREE.MathUtils.damp(d.amount,d.timer>0?1:0,5,dt);
    if(wasOpen&&d.amount<=.015){d.amount=0;foley('seal',d.x+leaf/2,d.door.position.z);}
    d.door.position.x=d.x+d.direction*d.amount*(pitch-.06);
   }
  }};
}
