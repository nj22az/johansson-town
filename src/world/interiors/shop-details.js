import * as T from '../../../vendor/three.module.js';
import {mergeGeometries} from '../../../vendor/BufferGeometryUtils.js';

// Batch the small painted pieces and the printed matter separately. All
// positions are measured in room space, above the finished floor.
export function shopDetails(room,name){
 const solids=[],paper=[];
 const sheet=document.createElement('canvas');sheet.width=sheet.height=1024;
 const ctx=sheet.getContext('2d');
 function part(g,color,x,y,z,rx=0,ry=0,rz=0){
  g.rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z);
  if(g.index){const flat=g.toNonIndexed();g.dispose();g=flat;}
  const c=new T.Color(color),a=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<a.length;i+=3)c.toArray(a,i);
  g.setAttribute('color',new T.BufferAttribute(a,3));solids.push(g);
 }
 const block=(w,h,d,...args)=>part(new T.BoxGeometry(w,h,d),...args);
 const round=(r,b,h,...args)=>part(new T.CylinderGeometry(r,b,h,18),...args);
 const oval=(w,h,d,...args)=>part(new T.SphereGeometry(1,12,8).scale(w,h,d),...args);
 function card(w,h,x,y,z,yaw,title,sub,ink='#235653',flat=false,art=false){
  const n=paper.length,u=n%4*256,v=Math.floor(n/4)*256;
  if(n>=16)throw Error('Full print sheet in '+name);
  const c=ctx;c.save();c.translate(u,v);c.fillStyle=ink;c.fillRect(0,0,256,256);
  c.fillStyle='#fff0ce';c.fillRect(9,9,238,238);
  c.fillStyle=ink;c.fillRect(13,13,230,art?108:134);
  c.textAlign='center';c.fillStyle='#fff5d5';c.font='bold 54px serif';c.fillText(title,128,art?80:101,211);
  if(art){
   c.fillStyle='#ee8056';c.beginPath();c.arc(61+(n*51)%140,158,30,0,Math.PI*2);c.fill();
   c.fillStyle=ink;
   for(let i=0;i<5;i++){c.beginPath();c.arc(37+i*45,195+6*Math.sin(i+n),25,Math.PI,2*Math.PI);c.fill();}
  }
  c.fillStyle=ink;c.font='bold '+(art?24:42)+'px sans-serif';c.fillText(sub,128,art?228:211,211);c.restore();
  const g=new T.PlaneGeometry(w,h),a=g.attributes.uv;
  for(let i=0;i<a.count;i++)a.setXY(i,(u+3+250*a.getX(i))/1024,1-(v+253-250*a.getY(i))/1024);
  if(flat)g.rotateX(-Math.PI/2);
  paper.push(g.rotateY(yaw).translate(x,y,z));
 }
 function plant(x,y,z,k=1){
  round(.10*k,.07*k,.14*k,0xb35434,x,y+.07*k,z);
  round(.11*k,.11*k,.025*k,0xe68c54,x,y+.14*k,z);
  round(.092*k,.092*k,.007*k,0x56372e,x,y+.155*k,z);
  for(let i=0;i<11;i++){
   const a=i*2.4,r=i*.009*k;
   oval(.036*k,(.13+i*.004)*k,.018*k,[0x317354,0x5c9249,0x86aa55][i%3],x+r*Math.sin(a),y+(.27-i*.004)*k,z+r*Math.cos(a),.12*i,a);
  }
 }
 function finish(){
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  for(const [list,mat,label] of [[solids,new T.MeshStandardMaterial({vertexColors:true,roughness:.7}),'fittings'],[paper,new T.MeshBasicMaterial({map}),'print']]){
   const m=new T.Mesh(mergeGeometries(list),mat);m.name=name+' · '+label;room.add(m);
   list.forEach(g=>g.dispose());
  }
 }
 return {part,block,round,oval,card,plant,finish};
}
