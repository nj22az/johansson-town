import {illustrate} from './sakura-illustrations.js';
import * as THREE from '../../../vendor/three.module.js';
import {mergeGeometries} from '../../../vendor/BufferGeometryUtils.js';
import {SAKURA_COUNTER} from './sakura-shell.js';
import {SAKURA_FONT} from './sakura-print.js';

// Screen-printed cards clipped to the veneer bays below the till, hot case
// and oden pot. One strip of artwork shared by all three.
const cards=[
 [0,'船のきっぷ','FERRY TICKETS','#117390','#a1e5d9'],
 [2,'肉まん','STEAMED BUNS','#ce3442','#ffc83c'],
 [4,'おでん','HOT ODEN','#305578','#f9a84c']
];
function paint(ctx){
 const ink='#402639',cream='#fff4d8';
 const oval=(x,y,w,h,fill,angle=0)=>{
  ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
 };
 const rect=(x,y,w,h,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);};
 const text=(s,y,size,col)=>{
  ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='800 '+size+'px '+SAKURA_FONT;ctx.fillText(s,192,y,330);
 };
 cards.forEach(([,jp,en,colour,sun],i)=>{
  ctx.save();ctx.translate(i*384,0);
  rect(0,0,384,448,cream);rect(9,9,366,430,colour);
  oval(192,244,139,125,sun);
  for(let n=0;n<12;n++)oval(38+308*(n%2),133+43*Math.floor(n/2),5,5,cream);
  if(!i){
   rect(177,149,42,50,ink);rect(177,149,42,18,'#d73c35');
   rect(119,193,142,40,cream);rect(87,227,208,37,cream);
   for(let n=0;n<6;n++)rect(104+30*n,235,20,16,colour);
   rect(136,204,107,14,colour);
   ctx.beginPath();ctx.moveTo(53,263);ctx.lineTo(329,263);ctx.lineTo(289,306);ctx.lineTo(87,306);ctx.fillStyle=ink;ctx.fill();
   for(let n=0;n<5;n++)oval(88+52*n,313,32,12,cream);
  }else if(i===1){
   oval(192,298,124,39,'#b9602e');
   oval(192,267,122,75,ink);oval(192,264,116,71,cream);
   for(let n=-2;n<=2;n++)oval(192+n*29,226+Math.abs(n)*5,19,45,'#f3c083',n*.41);
   for(let n=-2;n<=2;n++)oval(192+n*29,219+Math.abs(n)*5,18,42,cream,n*.41);
   oval(157,274,6,11,ink);oval(227,274,6,11,ink);oval(192,294,12,7,'#e66f5a');
  }else{
   ctx.save();ctx.translate(192,245);ctx.rotate(.31);
   rect(-6,-143,12,283,cream);
   ctx.beginPath();ctx.moveTo(0,-119);ctx.lineTo(-80,-47);ctx.lineTo(80,-47);ctx.fillStyle=ink;ctx.fill();
   oval(0,0,55,43,'#bb5d36');oval(-3,-5,50,39,cream);
   rect(-63,48,126,56,'#b04431');rect(-63,48,126,38,'#f5d399');
   for(let n=-1;n<=1;n++)oval(35*n,65,11,7,'#d58648');
   ctx.restore();
  }
  text(jp,68,i?82:59,cream);text(en,401,32,cream);
  rect(25,18,58,14,'#eac898');rect(301,18,58,14,'#eac898');
  ctx.restore();
 });
}
export function buildCounterCards(room){
 const c=document.createElement('canvas');c.width=1152;c.height=768;const ctx=c.getContext('2d');ctx.save();ctx.scale(1,c.height/448);paint(ctx);ctx.restore();
 const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 illustrate(map,'counter',[0,0,1536,1024]);
 const {x0,z0,z1,bay,top}=SAKURA_COUNTER,width=(z1-z0)/Math.round((z1-z0)/bay);
 const panels=cards.map(([slot],i)=>{
  const g=new THREE.PlaneGeometry(.25,.50),uv=g.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setX(j,(i+.006+.988*uv.getX(j))/3);
  return g.rotateY(-Math.PI/2).translate(x0-.018,(top+.06)/2,z0+width*(slot+.5));
 });
 const m=new THREE.Mesh(mergeGeometries(panels),new THREE.MeshBasicMaterial({map,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3}));
 m.name='Sakura counter prints';room.add(m);panels.forEach(p=>p.dispose());
}
