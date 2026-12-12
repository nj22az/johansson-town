import * as THREE from '../../vendor/three.module.js';
import {mergeGeometries} from '../../vendor/BufferGeometryUtils.js';

// Three jobs, three silhouettes. All dimensions are local metres; +z is the rear.
export const KITANO_BENCHES=Object.freeze({
 beach:Object.freeze({length:2.18,front:.254,back:.43,height:.45,top:.97,support:.73,backrest:true}),
 lookout:Object.freeze({length:2.16,front:.252,back:.255,height:.46,top:.46,support:.73,backrest:false}),
 cove:Object.freeze({length:1.93,front:.225,back:.245,height:.435,top:.435,support:.62,backrest:false}),
});
function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
const finishCache=new WeakMap();
function finishes(doc){
 if(!doc?.createElement)return {};
 if(finishCache.has(doc))return finishCache.get(doc);
 const draw=(name,w,h,paint)=>{
  const canvas=doc.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext?.('2d');if(!c)return null;
  paint(c,w,h);const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.name=name;t.anisotropy=4;return t;
 };
 const wood=draw('Kitano • salt and timber grain',512,128,(c,w,h)=>{
  const r=random(461);c.fillStyle='#eee6d4';c.fillRect(0,0,w,h);
  for(let i=0;i<34;i++){
   const y=r()*h;c.strokeStyle=i%3?'#ae9b7f':'#fff8e6';c.globalAlpha=.13+r()*.26;c.lineWidth=1+r()*4;
   c.beginPath();c.moveTo(-2,y);c.bezierCurveTo(147,y+10*r()-5,300,y+12*r()-6,w+2,y);c.stroke();
  }
  for(const [x,y,a] of [[101,34,1],[359,90,.7]]){
   for(let j=0;j<4;j++){c.beginPath();c.ellipse(x,y,(7+j*6)*a,(1.6+j*2)*a,-.06,0,Math.PI*2);c.globalAlpha=.48-j*.09;c.lineWidth=1.2;c.strokeStyle='#756345';c.stroke();}
  }
  c.globalAlpha=1;
 });
 const stone=draw('Kitano • porous coastal limestone',256,128,(c,w,h)=>{
  const r=random(812);c.fillStyle='#ded9c8';c.fillRect(0,0,w,h);
  for(let i=0;i<68;i++){
   const x=r()*w,y=r()*h,s=5+r()*20;c.fillStyle=i%2?'#9ea395':'#fff5d8';c.globalAlpha=.08+r()*.19;
   c.beginPath();c.ellipse(x,y,s,2+r()*8,-.25,0,Math.PI*2);c.fill();
  }
  for(let i=0;i<210;i++){
   c.fillStyle=i%2?'#77766d':'#fff9e2';c.globalAlpha=.12+r()*.2;c.fillRect(r()*w,r()*h,1+r()*2,1+r()*1.8);
  }
  c.globalAlpha=1;
 });
 const contact=draw('Kitano • soft ground contact',32,32,(c,w,h)=>{
  const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,h/2);
  g.addColorStop(0,'rgba(49,39,26,0.42)');g.addColorStop(.55,'rgba(49,39,26,0.24)');g.addColorStop(1,'rgba(49,39,26,0)');
  c.fillStyle=g;c.fillRect(0,0,w,h);
 });
 const result={wood,stone,contact};finishCache.set(doc,result);return result;
}
const point=(x,y,z)=>[x,y,z];
// Hand-cut bevels catch just enough light to read at the walk camera. Broad
// boards and faceted feet, not mesh noise or separate decorative splinters.
function sections(rings,uvFor){
 const p=[],uv=[];
 function tri(a,b,c,axis){
  p.push(...a,...b,...c);for(const q of [a,b,c])uv.push(...uvFor(q,axis));
 }
 const n=rings[0].length;
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
  const k=(i+1)%n,a=rings[j][i],b=rings[j][k],c=rings[j+1][k],d=rings[j+1][i];
  const axis=Math.abs(b[0]-a[0])>Math.abs(b[2]-a[2])?'long':'end';
  tri(a,b,c,axis);tri(a,c,d,axis);
 }
 const top=rings.at(-1),bottom=rings[0];
 for(let i=1;i<n-1;i++){tri(top[0],top[i],top[i+1],'top');tri(bottom[0],bottom[i+1],bottom[i],'top');}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
function hewnPlank(w,h,d,{bevel=.014,notch=.044,warp=0,shift=0}={}){
 const x=w/2,z=d/2;
 const ring=(y,inset)=>{
  const X=x-inset,Z=z-inset,c=Math.min(notch,Z*.7),e=c*.75;
  // Clockwise from above yields upward top normals in Three's x/z plane.
  return [[-X+c,-Z],[-X,-Z+c],[-X,Z-e],[-X+e,Z],[X-c,Z],[X,Z-c],[X,-Z+e],[X-e,-Z]].map(([u,v])=>point(u,y,v+(u/x)*warp));
 };
 const b=Math.min(bevel,h*.25,d*.14);
 return sections([ring(-h/2,b),ring(-h/2+b,0),ring(h/2-b,0),ring(h/2,b)],
  ([u,y,v],axis)=>[axis==='end'?.20+.48*(v/d+.5):.04+.84*(u/w+.5)+shift,axis==='top'?v/d+.5:.31+.55*(y/h+.5)]);
}
function limestone(w,h,d,seed){
 const r=random(seed),outline=Array.from({length:7},(_,i)=>{
  const a=-i*Math.PI*2/7,k=.89+r()*.12;return [Math.cos(a)*w*k/2,Math.sin(a)*d*k/2];
 });
 const rings=[[0,.67,.0],[.12,.96,-.02],[.66,1,.012],[.93,.77,-.018],[1,.65,0]].map(([height,scale,dx],j)=>
  outline.map(([x,z])=>point(x*scale+dx,h*height+(j===0||j===4?0:(r()-.5)*.045),z*scale)));
 return sections(rings,([x,y,z],axis)=>[.5+(axis==='end'?z/d:x/w)*.9,axis==='top'?.5+z/d*.9:y/h*.88]);
}
export function buildKitanoBench(kind,{groundAt=()=>0,variant=0,doc=globalThis.document}={}){
 const spec=KITANO_BENCHES[kind],{length,front,height,support}=spec,group=new THREE.Group(),paint=finishes(doc);
 const colors=kind==='beach'?(variant?[0xc3ac84,0xb59a73,0x927c5d]:[0xc4b698,0xb2a386,0x88765e]):kind==='lookout'?[0xbb8b59,0xad7951,0x7d5539]:[0xa49a7b,0x998e70,0x71664d];
 const materials=new Map(),finishesByMesh=new Map();
 function add(name,g,[x,y,z],colour,finish,tilt=0){
  const key=finish+' '+colour;
  if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color:colour,map:paint[finish]??null,roughness:.93}));
  const m=new THREE.Mesh(g,materials.get(key));m.name=name;m.position.set(x,y,z);m.rotation.x=tilt;
  finishesByMesh.set(m,finish);group.add(m);return m;
 }
 const seatThickness=kind==='cove'?.133:.092,depth=kind==='cove'?.49:kind==='lookout'?.51:.515;
 if(kind==='cove'){
  add('Hewn split-log seat',hewnPlank(length,seatThickness,depth,{bevel:.025,notch:.09}),[0,height-seatThickness/2,0],colors[0],'wood');
 }else{
  // The slot marks sit on the broad forward plank, not over the drainage seam.
  const seam=.072,frontEdge=-depth/2,rearEdge=depth/2;
  for(const [i,[low,high]] of [[frontEdge,seam-.01],[seam+.01,rearEdge]].entries())
   add(i?'Rear seat board':'Front seat board',hewnPlank(length,seatThickness,high-low,{bevel:.005,notch:.064,shift:i*.07}),
    [0,height-seatThickness/2,(low+high)/2],colors[i],'wood');
 }
 const underside=height-seatThickness;
 for(const [i,x] of [-support,support].entries()){
  const toe=Math.min(...[-.16,0,.16].flatMap(d=>[-.18,.18].map(z=>groundAt(x+d,z))))-(kind==='lookout'?0:.045);
  const h=underside-toe+.013;
  if(kind==='lookout'){
   for(const z of [-.135,.135])add('Deck-bolted trestle leg',hewnPlank(.116,h,.105,{bevel:.008}),[x,toe+h/2,z],colors[2],'wood',z<0?-.078:.078);
   add('Trestle crosspiece',hewnPlank(.184,.088,.43,{bevel:.011}),[x,underside-.044,0],colors[1],'wood');
  }else{
   add('Set-in limestone footing',limestone(kind==='cove'?.47:.42,h,.45,31+i*25+variant*17),[x,toe,0],i===0?0xc2b8a2:0xb6b29c,'stone');
  }
  if(spec.backrest){
   // Uprights are let into the rear seat board; the lean is away from sitters.
   add('Through-bolted back upright',hewnPlank(.094,.55,.09,{bevel:.01}),[x,.635,.279],colors[2],'wood',.179);
  }
  for(const z of kind==='cove'?[-.123,.123]:[-.171,.148]){
   add('Flush weathered bolt head',new THREE.CylinderGeometry(.016,.017,.007,7),[x,height+.001,z],0x655a45,'metal');
  }
 }
 if(spec.backrest){
  for(const [i,y] of [.66,.835].entries()){
   const z=.267+(y-.565)*Math.tan(.179)-.045;
   add(i?'Wide upper back board':'Lower back board',hewnPlank(length-(i?0:.065),i?.16:.119,.055,{notch:.029,warp:i?.006:-.004}),
    [0,y,z],colors[i],'wood',.179);
   for(const x of [-support,support])add('Recessed back bolt',new THREE.CylinderGeometry(.014,.014,.009,7),[x,y,z-.029],0x655a45,'metal',Math.PI/2+.179);
  }
 }
 // At most one opaque draw per finish, even for an isolated coastal bench.
 // Keep each piece's tint while joining its geometry; no extra map downloads.
 for(const finish of ['wood','stone','metal']){
  const parts=[...finishesByMesh].filter(([,f])=>f===finish).map(([m])=>m);
  if(!parts.length)continue;
  const geometry=parts.map(m=>{
   m.updateMatrix();
   const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);
   const count=g.attributes.position.count,colour=new Float32Array(count*3);
   for(let i=0;i<count;i++)m.material.color.toArray(colour,i*3);
   g.setAttribute('color',new THREE.BufferAttribute(colour,3));return g;
  });
  const mat=new THREE.MeshStandardMaterial({map:paint[finish]??null,vertexColors:true,roughness:.93});
  const combined=new THREE.Mesh(mergeGeometries(geometry),mat);combined.name='Bench '+finish+' work';
  for(const p of parts){p.removeFromParent();p.geometry.dispose();}
  geometry.forEach(g=>g.dispose());group.add(combined);
 }
 for(const m of materials.values())m.dispose();
 // Local ambient contact stays visible at the low-cost setting without
 // introducing a moving shadow or another island lighting pass.
 if(paint.contact){
  const g=new THREE.PlaneGeometry(length*1.14,.84,8,4);g.rotateX(-Math.PI/2);
  const a=g.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,groundAt(a.getX(i),a.getZ(i))+.018);
  g.computeBoundingSphere();
  const material=new THREE.MeshBasicMaterial({map:paint.contact,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  material.userData.noInk=true;
  const shade=new THREE.Mesh(g,material);shade.name='Bench ground contact wash';shade.renderOrder=2;
  group.add(shade);
 }
 group.name='Kitano '+kind+' bench';group.userData.kitanoBench=kind;return group;
}
