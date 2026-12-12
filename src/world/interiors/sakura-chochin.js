import * as THREE from '../../../vendor/three.module.js';
import {paintSheet} from './sakura-illustrations.js';

// One sheet wrapped around five unlit festival lanterns. Each cell runs
// from the seam at the back, past the crest at the front, back to the seam.
const W=1024,H=512;
const styles=[
 {r:.178,h:.22,ribs:22,ink:'祭'},
 {r:.184,h:.168,ribs:17,ink:'花'},
 {r:.16,h:.208,ribs:20,ink:'港'},
 {r:.16,h:.208,ribs:20,ink:'町'}
];
function paint(ctx,art){
 styles.forEach(({r,h,ribs,ink},i)=>{
  ctx.save();ctx.translate(i%2*W,Math.floor(i/2)*H);
  const ivory=i===1;
  ctx.fillStyle=ivory?'#fff3cf':'#df3320';ctx.fillRect(0,0,W,H);
  // Size the roundel by arc length. Add width to compensate for the
  // curve of the paper as it turns away from the viewer.
  const radius=i===0 ? .139 : ivory ? .115 : .122;
  ctx.save();ctx.translate(W/2,H/2);
  ctx.scale(Math.asin(radius/r)*W/(Math.PI*2),radius*H/(2*h)*(i>=2 ? 1.1 : 1));
  ctx.beginPath();ctx.arc(0,0,1,0,2*Math.PI);ctx.clip();
  ctx.fillStyle='#ffedbd';ctx.fillRect(-1,-1,2,2);
  if(art)ctx.drawImage(art,(i%2)*627+10,Math.floor(i/2)*627+10,607,607,-1,-1,2,2);
  else{
   ctx.font='bold 144px serif';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.scale(.01,.01);ctx.fillStyle='#2c1e19';ctx.fillText(ink,0,0);
  }
  ctx.restore();
  // Ink and the paper below it share the same bamboo winding. Leave
  // dark ochre at the necks where the paper is doubled over the hoops.
  const shade=ctx.createLinearGradient(0,0,0,H);
  for(const [t,a] of [[0,.58],[.18,.06],[.5,0],[.82,.06],[1,.58]])
   shade.addColorStop(t,'rgba(79,24,7,'+a+')');
  ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  for(let n=0;n<ribs;n++){
   const y=n*H/ribs;
   ctx.fillStyle='rgba(77,20,6,.29)';ctx.fillRect(0,y,W,3);
   ctx.fillStyle='rgba(255,235,159,.29)';ctx.fillRect(0,y+4,W,2);
  }
  for(const y of [26,35,H-38,H-29]){
   ctx.fillStyle=ivory?'#b43624':'#ffd279';ctx.fillRect(0,y,W,4);
  }
  ctx.restore();
 });
}
function washi(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=2*W;canvas.height=2*H;
 paint(canvas.getContext('2d'));
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 return paintSheet(map,'chochin',paint);
}
function pleatedShade(index){
 const {r,h,ribs}=styles[index];
 const points=Array.from({length:2*ribs+1},(_,j)=>{
  const t=j/ribs-1;
  const radius=.093+(r-.093)*Math.pow(1-t*t,index===1 ? .68 : .46);
  return new THREE.Vector2(radius+(j%2 ? .003 : 0),h*t);
 });
 const g=new THREE.LatheGeometry(points,24).rotateY(-Math.PI/2);
 const uv=g.attributes.uv;
 for(let j=0;j<uv.count;j++){
  uv.setXY(j,(index%2+.004+.992*uv.getX(j))/2,(1-Math.floor(index/2)+.004+.992*uv.getY(j))/2);
 }
 return g;
}

export function hangChochin(room,mat,pos,collect=()=>{}){
 const map=washi();
 const paper=new THREE.MeshStandardMaterial({map,roughness:1});
 const lacquer=0x291e23,gilt=0xe6a24b;
 for(const [slot,index] of [3,1,0,1,2].entries()){
  const {h}=styles[index],u=(slot-2)*.46,y=[1.605,1.66,1.68,1.62,1.605][slot];
  const pieces=[];
  const turned=(name,geometry,colour,at=y)=>{
   const m=new THREE.Mesh(geometry,typeof colour==='number'?mat(colour):colour);
   m.name=name;m.position.set(...pos(1.58,at,u));room.add(m);
   pieces.push(m);return m;
  };
  const shade=turned('Festival lantern',pleatedShade(index),map?paper:(index===1?0xffefce:0xcd4432));
  // The door is 1.58 m from the rail. Turn the outer prints toward
  // its centre, keeping the open and closed shisa facing each other.
  shade.rotation.y=Math.atan2(u,1.58);
  shade.userData.emblem=['festival','hibiscus','open-shisa','closed-shisa'][index];
  // Rolled, hollow lacquer collars. Each course ends where the next
  // starts so the thin brass binding never lies over an existing face.
  for(const sign of [-1,1]){
   const course=(name,profile,colour)=>{
    const loop=profile.map(([x,v])=>new THREE.Vector2(x,sign*(v+h)));
    if(sign<0)loop.reverse();
    turned(name,new THREE.LatheGeometry(loop,24),colour).rotation.y=shade.rotation.y;
   };
   course('Lantern end',[[.093,0],[.103,.004],[.103,.01],[.097,.013],[.097,.018]],lacquer);
   course('Lantern binding',[[.097,.018],[.097,.024]],gilt);
   course('Lantern lip',[[.097,.024],[.097,.029],[.101,.031],[.101,.036],[.082,.036],[.082,0],[.093,0]],lacquer);
  }
  const base=y+h+.023;
  turned('Lantern handle',new THREE.TorusGeometry(.098,.004,5,16,Math.PI).rotateY(Math.PI/2),lacquer,base);
  if(slot===3){
   const uv=shade.geometry.attributes.uv;
   for(let j=0;j<uv.count;j++)uv.setX(j,1.5-uv.getX(j));
   shade.geometry.scale(.94,1,.94);
  }
  collect(['Quiet shisa','Hibiscus · west','Festival','Hibiscus · east','Roaring shisa'][slot]+' lantern','Pleated paper · lacquer and brass',pieces.slice());
  const length=2.206-base-.098;
  turned('Lantern cord',new THREE.CylinderGeometry(.005,.005,length,6),0x71412c,2.206-length/2);
 }
}
