import {paint} from './kit.js';

// Draw the book and its pencil marks directly on the card so they survive a
// context restore. Use the same brown ink as the old cork fishing floats.
function exerciseBook(c,w,h){
 c.fillStyle='#fffae7';c.fillRect(0,0,w,h);
 c.fillStyle='#b9dade';for(let y=24;y<h;y+=24)c.fillRect(0,y,w,2);
 c.fillStyle='#ee9582';c.fillRect(35,0,2,h);
 c.fillStyle='#40516a';c.font='bold 26px sans-serif';c.fillText('6.   3 × 4 =',48,70);
 c.fillText('Vy',175,219);
 c.strokeStyle='#916344';c.lineWidth=7;
 c.beginPath();c.arc(130,131,49,0,Math.PI*2);c.stroke();
 c.fillStyle='#916344';
 for(let i=0;i<16;i++){
  const t=i*2.4,r=52+(i%5)*4;
  c.fillRect(130+r*Math.cos(t),131+r*Math.sin(t),3+i%5,4);
 }
}

export function gateStory(kit,id,hd,anchor,onAction){
 if(!id.startsWith('kitahama-'))return;
 const x=-2.65,z=hd+.34,at=kit.point(x,1,z+.3);
 const inspect=(label,text)=>anchor(at.x,at.y,at.z,label,()=>onAction?.('read',label,text));
 if(id==='kitahama-1'){
  kit.sign(paint(256,240,exerciseBook),.58,.54,x,.94,z,{edge:0xad7442,name:'Vy’s exercise book'});
  for(const s of [-1,1])kit.box(.045,.12,.064,x+s*.18,1.21,z+.04,s<0?0xc0443c:0x59aba6,{rz:s*.11});
  anchor(at.x,at.y,at.z,'Look at Vy’s homework',()=>onAction?.('homework'));
 }else if(id==='kitahama-2'){
  // A row of soup spoons inverted to dry, one child-sized.
  kit.box(.84,.09,.08,x,1.24,z,0x96643a);
  for(const i of [-1,0,1]){
   const u=x+i*.27,y=i===1?.96:.81;
   kit.rod([u,1.25,z+.05],[u,y,z+.08],.023,0xb7c5c6);
   kit.sphere(i===1?.075:.11,u,y,z+.08,0xe4edeb,{sy:1.15,sz:.55});
  }
  inspect('Count the soup spoons','Two big ones and a tiny one. Mrs Sato has scratched “Chief Taster” into the little handle. There’s a fresh tooth mark on it.');
 }else if(id==='kitahama-3'){
  for(let i=-2;i<=2;i++){
   const u=x+i*.22,y=.84+i*i*.085;
   if(i<2)kit.rod([u,y,z],[u+.22,.84+(i+1)**2*.085,z],.018,0x815b38);
   kit.sphere(.102,u,y,z,i%2?0xf9df9c:0xe75d39,{sy:1.28});
  }
  inspect('Inspect Kōji’s fishing floats','Riku has written a score on each float in pencil. Kōji 0, Riku 4. The last one says “window 1”.');
 }else if(id==='kitahama-8'){
  kit.rod([x,1.31,hd],[x,1.31,z],.027,0x6a4834);
  kit.rod([x,1.31,z],[x,.79,z],.009,0x583f37);
  kit.sphere(.13,x,1.11,z,0x52aec0,{sy:1.08});
  kit.box(.094,.29,.012,x,.67,z,0xffd770,{rz:.14});
  inspect('Read the wind chime','“Water my flowers while I’m at sea. Just one cup.” Four different neighbours have signed underneath.');
 }
}
