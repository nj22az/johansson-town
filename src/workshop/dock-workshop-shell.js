import * as THREE from '../../vendor/three.module.js';
import {signPlate} from '../world/sign-plate.js';
import {DOCK_WORKSHOP_PLAN,dockWorkshopStreetWall} from './dock-workshop-plan.js';

/**
 * The dock workshop's shell, built from the DW-2 plan (dock-workshop-plan.js): 150 mm walls that meet at the corners,
 * the street wall in pieces round the door and the window, the window W1 set in its opening (timber reveals, a frame
 * and mullion, the glass, a deep sill inside), skirting that stops at the door, and the name board S1. Every shell mesh
 * casts shadows, so the island's sun stays outside (before DW-2 the walls let it through and striped the inside walls),
 * and carries userData.dockShell, which the clash check leaves out. Wall, floor and ceiling meshes keep the names
 * workshop-lived-in.js repaints with the Blender-baked surfaces.
 */
export function buildDockWorkshopShell({room,surfaces,plan=DOCK_WORKSHOP_PLAN}){
 const {w,d,h,wall:t,skirting}=plan.room,hw=w/2,hd=d/2,win=plan.window,door=plan.door;
 const shell=new THREE.Group();shell.name='Workshop shell DW-2';shell.userData.dockShell=true;room.add(shell);
 const plaster=surfaces.material('plaster',0xd8cbb1),floor=surfaces.material('concrete',0x92958c),timber=surfaces.material('timber',0x7a5c3e);
 const palette=new Map(),colour=c=>{if(!palette.has(c))palette.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.8}));return palette.get(c);};
 const box=(name,size,pos,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...size),typeof mat==='number'?colour(mat):mat);m.name=name;m.position.set(...pos);m.receiveShadow=true;m.userData.dockShell=true;shell.add(m);return m;};
 box('Workshop concrete floor',[w+2*t,.12,d+2*t],[0,-.06,0],floor);
 box('Timber ceiling',[w+2*t,.12,d+2*t],[0,h+.06,0],plaster);
 // Back and street walls run the full outside width; the side walls fit between them.
 box('Plaster rear wall',[w+2*t,h,t],[0,h/2,-hd-t/2],plaster);
 for(const x of [-hw-t/2,hw+t/2])box('Side wall',[t,h,d],[x,h/2,0],plaster);
 for(const [x0,x1,y0,y1] of dockWorkshopStreetWall(plan))box('Street wall',[x1-x0,y1-y0,t],[(x0+x1)/2,(y0+y1)/2,hd+t/2],plaster);
 // Skirting: round three walls and along the street wall either side of the door, never across it.
 const sk=.025,dark=0x4d4034;
 box('Wall skirting',[w,skirting,sk],[0,skirting/2,-hd+sk/2],dark);
 for(const x of [-hw+sk/2,hw-sk/2])box('Wall skirting',[sk,skirting,d],[x,skirting/2,0],dark);
 for(const [a,b] of [[-hw,door.x-door.w/2],[door.x+door.w/2,hw]])box('Wall skirting',[b-a,skirting,sk],[(a+b)/2,skirting/2,hd-sk/2],dark);
 // Window W1: lined reveals, a painted frame two-thirds out in the wall with a mullion, the glass, and the sill board.
 const ww=win.w,wh=win.head-win.sill,wy=(win.sill+win.head)/2,f=win.frame;
 box('Window reveal head',[ww,.02,t],[win.x,win.head-.01,hd+t/2],timber);
 for(const s of [-1,1])box('Window reveal',[.02,wh,t],[win.x+s*(ww/2-.01),wy,hd+t/2],timber);
 const frameZ=hd+t*.66,paint=0xe9e4d6;
 box('Window frame head',[ww,f,.06],[win.x,win.head-f/2,frameZ],paint);
 box('Window frame sill',[ww,f,.06],[win.x,win.sill+f/2,frameZ],paint);
 for(const s of [-1,1])box('Window frame jamb',[f,wh,.06],[win.x+s*(ww/2-f/2),wy,frameZ],paint);
 box('Window mullion',[.04,wh-2*f,.05],[win.x,wy,frameZ],paint);
 box('Window transom',[ww-2*f,.035,.05],[win.x,win.head-.28,frameZ],paint);
 const glass=new THREE.MeshStandardMaterial({color:0x8fb0b4,emissive:0xd9e6e0,emissiveIntensity:.42,roughness:.12,metalness:.1});
 const pane=box('Window glass',[ww-2*f,wh-2*f,.012],[win.x,wy,frameZ+.012],glass);pane.castShadow=false;
 box('Window sill board',[ww+.1,.03,win.sillDepth],[win.x,win.sill+.015,hd+.06-win.sillDepth/2],timber);
 box('Window apron',[ww+.04,.07,.02],[win.x,win.sill-.035,hd-.01],timber);
 // Architraves round the opening on the room side.
 box('Window architrave',[ww+2*f+.04,.05,.02],[win.x,win.head+.025,hd-.01],paint);
 for(const s of [-1,1])box('Window architrave',[.05,wh,.02],[win.x+s*(ww/2+.025),wy,hd-.01],paint);
 // The shadow-only casing: drawn into the shadow map, never into the picture.
 const casing=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});const o=t+.1,ow=w+2*o,od=d+2*o;
 for(const [size,pos] of [[[ow,.1,od],[0,h+.2,0]],[[ow,h+.2,.1],[0,h/2,-hd-o]],[[ow,h+.2,.1],[0,h/2,hd+o]],[[.1,h+.2,od],[-hw-o,h/2,0]],[[.1,h+.2,od],[hw+o,h/2,0]]]){
  const m=new THREE.Mesh(new THREE.BoxGeometry(...size),casing);m.name='Sun casing';m.position.set(...pos);m.castShadow=true;m.receiveShadow=false;m.userData.dockShell=true;m.userData.shadowOnly=true;m.userData.noInk=true;shell.add(m);
 }
 // The light switch beside the door, on the latch side.
 box('Light switch',[.08,.08,.016],[plan.switch.x,plan.switch.y,hd-.008],0xf4f1e8);
 box('Light switch rocker',[.03,.045,.01],[plan.switch.x,plan.switch.y,hd-.019],0xe2dfd6);
 return {group:shell,glass};
}

function boardTexture({w,h,px=1024,title,sub,jp}){
 // The canvas has the board's own proportions, so the letters are never stretched.
 const c=document.createElement('canvas');c.width=px*2;c.height=Math.round(px*2*h/w);const ctx=c.getContext('2d'),W=c.width,H=c.height;
 ctx.fillStyle='#22404f';ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#e8d9a8';ctx.lineWidth=H*.035;ctx.strokeRect(H*.07,H*.07,W-H*.14,H-H*.14);
 ctx.strokeStyle='#e8d9a8';ctx.lineWidth=H*.012;ctx.strokeRect(H*.13,H*.13,W-H*.26,H-H*.26);
 ctx.fillStyle='#f4ead0';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='bold '+Math.round(H*.34)+'px "Figtree", "Helvetica Neue", Arial, sans-serif';ctx.fillText(title,W/2,H*.40,W*.86);
 ctx.fillStyle='#d6b96a';ctx.font=Math.round(H*.16)+'px "Figtree", "Helvetica Neue", Arial, sans-serif';
 ctx.fillText(sub+(jp?'   ·   '+jp:''),W/2,H*.72,W*.86);
 // Two bolt heads either end, painted with the board.
 ctx.fillStyle='#9aa5a6';for(const x of [H*.3,W-H*.3])for(const y of [H*.3,H*.7]){ctx.beginPath();ctx.arc(x,y,H*.035,0,Math.PI*2);ctx.fill();}
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
}

/** The enamelled name board S1 on the back wall, on two standoff brackets: a plate with a back, lettered in proportion. */
export function buildWorkshopNameBoard({room,plan=DOCK_WORKSHOP_PLAN}){
 const s=plan.sign,hd=plan.room.d/2,g=new THREE.Group();g.name='Workshop name board';g.userData.dockShell=true;room.add(g);
 const face=new THREE.MeshBasicMaterial({map:boardTexture({w:s.w,h:s.h,title:'CHIN & TETSUO ELECTRICAL',sub:'SWEDISH STANDARD  ·  400/230 V  50 Hz',jp:'チン＆テツオ電気'})});
 const plate=signPlate(face,s.w,s.h,{name:'Sign: CHIN & TETSUO ELECTRICAL',depth:.025,back:0x22404f,edge:0x1a3340});
 plate.position.set(s.x,s.y,-hd+s.standoff+.0125);g.add(plate);
 const steel=new THREE.MeshStandardMaterial({color:0x707a7c,roughness:.45,metalness:.6});
 for(const dx of [-s.w*.38,s.w*.38])for(const dy of [-s.h*.22,s.h*.22]){const m=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,s.standoff,10),steel);m.rotation.x=Math.PI/2;m.position.set(s.x+dx,s.y+dy,-hd+s.standoff/2);m.name='Name board standoff';g.add(m);}
 return g;
}
