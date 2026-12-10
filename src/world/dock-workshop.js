import * as THREE from '../../vendor/three.module.js';
import {DOCK_WORKSHOP_PLOT as P} from './dock-workshop-layout.js';
import {DOCK_WORKSHOP_PLAN as PLAN} from '../workshop/dock-workshop-plan.js';
/** Salt-worn industrial shed with a passenger entrance clear of the loading bay. */
export function buildDockWorkshop({parent,site,colliders,register,enter,label}){
 const group=new THREE.Group();group.name='Dock electrical workshop';parent.add(group);
 const materials=new Map(),mat=c=>{if(!materials.has(c))materials.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.85}));return materials.get(c);};
 const box=(name,size,position,colour)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...size),mat(colour));m.name=name;m.position.set(...position);m.receiveShadow=true;group.add(m);return m;};
 // The plinth stands 3 cm proud of the shed all round: flush, its faces flashed through the shed's walls on a phone.
 box('Industrial concrete plinth',[P.width+.06,.14,P.depth+.06],[P.x,.02,P.z],0x8b9192);
 box('Corrugated workshop shed',[P.width,3.3,P.depth],[P.x,1.65,P.z],0x8d9a9b);
 const front=P.z+P.depth/2;
 box('Low industrial roof',[P.width+.35,.18,P.depth+.4],[P.x,3.38,P.z],0x456570);
 // The street front matches the room inside (DW-2, src/workshop/dock-workshop-plan.js): the door D1 and the window W1
 // over the sink are at the same places in the corrugated wall. The roller shutter the shed used to show had no
 // opening behind it inside (the sink and the printer rack stand there), so it is gone.
 const W1=PLAN.window,D1=PLAN.door,winX=P.x+W1.x,winL=W1.x-W1.w/2-.08,winR=W1.x+W1.w/2+.08,doorL=D1.x-.62,doorR=D1.x+.62;
 for(let i=0;i<24;i++){
  const lx=-P.width/2+.15+i*(P.width-.3)/23,x=P.x+lx;
  if(lx>doorL&&lx<doorR)continue;
  if(lx>winL&&lx<winR){box('Corrugated wall seam',[.035,W1.sill-.2,.04],[x,(W1.sill+.05)/2+.05,front+.03],0x667f84);box('Corrugated wall seam',[.035,3.15-W1.head-.1,.04],[x,(W1.head+.1+3.15)/2,front+.03],0x667f84);continue;}
  box('Corrugated wall seam',[.035,3.1,.04],[x,1.6,front+.03],0x667f84);
 }
 box('Staff entrance',[1.15,2.3,.09],[P.x+D1.x,1.15,front+.07],0x283f49);
 box('Entrance window',[.75,.65,.035],[P.x+D1.x,1.65,front+.13],0xb2ced1);
 box('Door frame',[1.29,.08,.1],[P.x+D1.x,2.34,front+.06],0x1f3038);
 box('Rain canopy',[2.0,.13,1.1],[P.x+D1.x,2.48,front+.45],0x456570);
 // Window W1 from outside: a painted frame and mullion proud of the sheeting, the glass, a pressed-steel sill.
 const wh=W1.head-W1.sill,wy=(W1.sill+W1.head)/2;
 box('Window frame head',[W1.w+.1,.07,.08],[winX,W1.head+.01,front+.06],0xe9e4d6);
 for(const s of [-1,1])box('Window frame jamb',[.07,wh+.06,.08],[winX+s*(W1.w/2+.015),wy,front+.06],0xe9e4d6);
 box('Window mullion',[.045,wh,.07],[winX,wy,front+.06],0xe9e4d6);
 box('Window transom',[W1.w,.04,.07],[winX,W1.head-.28,front+.06],0xe9e4d6);
 const glass=new THREE.MeshStandardMaterial({color:0x5f7f86,roughness:.15,metalness:.3,emissive:0x2c3c3e,emissiveIntensity:.3});
 const pane=new THREE.Mesh(new THREE.BoxGeometry(W1.w-.02,wh-.02,.02),glass);pane.name='Window glass';pane.position.set(winX,wy,front+.035);group.add(pane);
 box('Window sill flashing',[W1.w+.2,.035,.14],[winX,W1.sill-.02,front+.07],0x8f9a9b);
 box('Electrical meter cabinet',[.8,.95,.2],[P.x-2.7,1.15,front+.12],0xd3d5c9);
 // The fascia board, lettered in its own proportions (no stretched canvas), in a raised steel frame under the eaves.
 const SW=6.2,SH=.56,canvas=document.createElement('canvas');canvas.width=2048;canvas.height=Math.round(2048*SH/SW);const ctx=canvas.getContext('2d'),H=canvas.height,W=canvas.width;
 ctx.fillStyle='#22404f';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#e8d9a8';ctx.lineWidth=H*.03;ctx.strokeRect(H*.08,H*.08,W-H*.16,H-H*.16);
 ctx.fillStyle='#f4ead0';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+Math.round(H*.38)+'px "Figtree", "Helvetica Neue", Arial, sans-serif';ctx.fillText('DOCK ELECTRICAL & REPAIRS',W/2,H*.40,W*.88);
 ctx.fillStyle='#d6b96a';ctx.font=Math.round(H*.15)+'px "Figtree", "Helvetica Neue", Arial, sans-serif';ctx.fillText('CHIN & TETSUO   ·   チン＆テツオ電気   ·   SWEDISH STANDARD 50 Hz',W/2,H*.74,W*.88);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
 box('Fascia frame',[SW+.12,SH+.12,.06],[P.x,2.92,front+.08],0x1a3340);
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(SW,SH),new THREE.MeshBasicMaterial({map:texture}));sign.name='Sign: DOCK ELECTRICAL & REPAIRS';sign.position.set(P.x,2.92,front+.112);group.add(sign);
 colliders.push({id:'dock-workshop',x:P.x,z:P.z,w:P.width,d:P.depth,height:3.5});
 Object.assign(site,{x:P.x,z:P.z,door:[...P.door],exitPosition:[...P.door],entryFacing:0});
 const entrance=new THREE.Object3D();entrance.name='Dock workshop entrance';entrance.position.set(P.door[0],1.1,P.door[2]);parent.add(entrance);register?.(entrance,'Enter '+site.title,()=>enter(site));
 return {id:site.id,group,entrance,update(){}};
}
