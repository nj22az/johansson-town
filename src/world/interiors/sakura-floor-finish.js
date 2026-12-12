import * as THREE from '../../../vendor/three.module.js';

// Paint in room coordinates so joints continue across the cutouts, and shadows
// follow fixed fittings. No shadow planes, extra lights or per-frame updates.
export function floorFinish(kind,x0,x1,z0,z1,fixtures){
 const c=document.createElement('canvas'),w=c.width=kind==='shop'?1536:1024;
 const W=x1-x0,D=z1-z0,h=c.height=Math.round(w*D/W),ctx=c.getContext('2d');
 let seed=31;
 const rand=()=>(seed=seed*16807%2147483647)/2147483647;
 const fill=(colour,x,z,a,b)=>{
  ctx.fillStyle=colour;ctx.fillRect((x-x0)*w/W,(z-z0)*h/D,a*w/W,b*h/D);
 };
 if(kind==='timber'){
  fill('#674631',x0,z0,W,D);
  for(let z=z0;z<z1;z+=.15)for(let x=x0-rand()*1.8;x<x1;x+=1.8){
   fill(['#bb926b','#c79d74','#c0976d','#ba8e64'][Math.floor(rand()*4)],x,z,1.793,.144);
   for(let i=0;i<10;i++)fill(i%2?'#71411621':'#ffdfaa35',x+rand()*1.1,z+.13*rand(),.1+rand()*.58,.008);
  }
 }else{
  const shop=kind==='shop',step=shop ? .6 : 1.8;
  fill(shop?'#aba596':'#837e74',x0,z0,W,D);
  for(let z=z0;z<z1;z+=step)for(let x=x0;x<x1;x+=step){
   fill((shop?['#e9e5db','#e4e0d6','#efede3','#e6e3da']:['#bcb8ae','#bbb7ad','#b4b1a7','#b8b5aa'])[Math.floor(rand()*4)],x,z,step-.009,step-.009);
  }
  for(let i=0;i<w*h/48;i++){
   const s=.006+rand()*.014;
   fill(i%2?'#fffaff60':'#64523c35',x0+rand()*W,z0+rand()*D,s,s);
  }
  // Twin caster scuffs from the receiving door, fading before the shop.
  if(!shop)for(const x of [3.44,3.86])for(let i=0;i<180;i++){
   fill('#473a2b0b',x+rand()*.028,z0+rand()*1.95,.016,.03+rand()*.12);
  }
 }
 for(const {x,z,w:a,d:b} of fixtures){
  if(x+a/2<x0||x-a/2>x1||z+b/2<z0||z-b/2>z1)continue;
  for(let i=1;i<=16;i++){
   const r=.26*(i/16)**2;
   fill('#3723350a',x-a/2-r,z-b/2-r,a+2*r,b+2*r);
  }
 }
 const map=new THREE.CanvasTexture(c);map.name='Sakura '+kind+' finish';
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return map;
}
