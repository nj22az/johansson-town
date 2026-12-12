import * as THREE from '../../vendor/three.module.js';

// Neutral-coloured hand-painted finishes: colour still comes from the model and
// the town's daylight. At dusk these darken with the same cel lighting as the cast.
const surfaces=new WeakMap();
const profiles=Object.freeze({
 plaster:{base:'#eee9e4',wash:['#d4d1cb','#fff9ec','#dad9dc'],seed:142,metres:4.2,slope:2.2},
 concrete:{base:'#dedbd1',wash:['#c0c6c1','#f5eadd','#c9cbc1'],seed:694,metres:4.8,slope:1},
 sand:{base:'#eee4d0',wash:['#f9efdb','#d4cbb9','#e7d8c4'],seed:603,metres:3.8,slope:.38},
});
function noise(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
function colourTexture(canvas,name,repeat=false){
 const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.name=name;
 if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.anisotropy=4;return t;
}
export function kitanoPaint(kind,doc=globalThis.document){
 const p=profiles[kind];if(!p||!doc?.createElement)return null;
 let maps=surfaces.get(doc);if(!maps)surfaces.set(doc,maps=new Map());
 if(maps.has(kind))return maps.get(kind);
 const S=256,canvas=doc.createElement('canvas');canvas.width=canvas.height=S;
 const c=canvas.getContext?.('2d');if(!c)return null;
 const n=noise(p.seed);
 c.fillStyle=p.base;c.fillRect(0,0,S,S);
 // Broad translucent washes, then the dry-brush flecks on top. Draw across
 // repeat edges as well so concrete and plaster never reveal square tiles.
 for(let i=0;i<105;i++){
  const x=n()*S,y=n()*S,rx=10+n()*46,ry=5+n()*24,turn=(n()-.5)*p.slope;
  c.fillStyle=p.wash[i%3];c.globalAlpha=.045+n()*.13;
  for(let dx=-S;dx<=S;dx+=S)for(let dy=-S;dy<=S;dy+=S){
   if(x+dx+60<0||x+dx-60>S||y+dy+60<0||y+dy-60>S)continue;
   c.beginPath();c.ellipse(x+dx,y+dy,rx,ry,turn,0,Math.PI*2);c.fill();
  }
 }
 for(let i=0;i<520;i++){
  const x=n()*S,y=n()*S;c.globalAlpha=.035+n()*.11;c.fillStyle=p.wash[i%3];
  c.fillRect(x,y,1+n()*4,.6+n()*1.25);
 }
 c.globalAlpha=1;
 const result={map:colourTexture(canvas,'Kitano • brushed '+kind,true),metres:p.metres};maps.set(kind,result);
 return result;
}

/** Baked local-metre UVs keep one wash scale across a slab without another shader or overlay. */
export function paintKitanoSlab(mesh,kind,doc=globalThis.document){
 const finish=kitanoPaint(kind,doc);if(!finish)return mesh;
 mesh.material.map=finish.map;
 const {position:p,normal:n,uv}=mesh.geometry.attributes;
 for(let i=0;i<p.count;i++){
  const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i));
  const [u,v]=y>=x&&y>=z?[p.getX(i)+mesh.position.x,p.getZ(i)+mesh.position.z]:
   x>z?[p.getZ(i)+mesh.position.z,p.getY(i)+mesh.position.y]:[p.getX(i)+mesh.position.x,p.getY(i)+mesh.position.y];
  uv.setXY(i,u/finish.metres,v/finish.metres);
 }
 uv.needsUpdate=true;
 return mesh;
}

/** Printed artwork traced from the playable terrain. No guessed map routes or timetable. */
export function kitanoLandingArt({outline,trails,places,landing,doc=globalThis.document}){
 const canvas=doc.createElement('canvas');canvas.width=1024;canvas.height=352;
 const c=canvas.getContext('2d'),n=noise(92);
 c.fillStyle='#eee3c5';c.fillRect(0,0,1024,352);
 for(let i=0;i<950;i++){
  c.globalAlpha=.025+n()*.055;c.fillStyle=i%2?'#4b5041':'#fff6dc';
  c.fillRect(n()*1024,n()*352,1+n()*9,.5+n()*2);
 }
 c.globalAlpha=1;c.lineWidth=7;c.strokeStyle='#31464b';c.strokeRect(10,10,1004,332);
 c.fillStyle='#31464b';c.fillRect(19,19,986,68);
 c.textBaseline='middle';
 c.fillStyle='#f8eed3';c.font='bold 39px sans-serif';c.fillText('北野島',39,53);
 c.font='bold 26px sans-serif';c.fillText('KITANO-JIMA  /  ISLAND WALKS',204,55);
 c.fillStyle='#c7774b';c.fillRect(199,36,3,33);
 c.fillStyle='#577974';c.fillRect(26,99,500,227);
 // Local +v is south. The diagram faces north, with a north arrow toward its top.
 const project=([u,v])=>[77+(u+63)*2.12,109+(v+23)*1.62];
 const shape=points=>{c.beginPath();for(const [i,p] of points.entries()){const xy=project(p);if(i)c.lineTo(...xy);else c.moveTo(...xy);}c.closePath();};
 shape(outline);c.lineJoin='round';c.lineWidth=9;c.strokeStyle='#a1b5a2';c.stroke();c.fillStyle='#aabc82';c.fill();
 c.lineWidth=2;c.strokeStyle='#394f4c';c.stroke();
 c.fillStyle='#f5ecd4';c.font='bold 22px sans-serif';c.fillText('↑ N',37,120);
 c.lineWidth=3.5;c.strokeStyle='#f8edc6';c.setLineDash([6,5]);
 for(const route of trails){c.beginPath();route.forEach((v,i)=>{const a=project(v);if(i)c.lineTo(...a);else c.moveTo(...a);});c.stroke();}
 c.setLineDash([]);
 for(const [p,label,ox,oy] of [[landing,'PIER',17,-12],[places.coralBay,'1',12,0],[places.lookout,'2',11,-5],[places.turtleCove,'3',11,-6]]){
  const [x,y]=project(p);c.fillStyle='#8c4735';c.beginPath();c.arc(x,y,5.5,0,Math.PI*2);c.fill();
  c.font='bold 15px sans-serif';c.fillStyle='#293d42';c.fillText(label,x+ox,y+oy);
 }
 for(const [i,text] of ['Coral Bay • The Last Lantern','Hinata lookout','Turtle Cove'].entries()){
  const at=131+i*46;
  c.fillStyle='#934d38';c.fillRect(557,at-13,30,27);
  c.fillStyle='#fff4d8';c.font='bold 19px sans-serif';c.fillText(String(i+1),566,at+1);
  c.fillStyle='#283e42';c.font='bold 26px sans-serif';c.fillText(text,606,at+1,375);
 }
 c.strokeStyle='#a38c68';c.lineWidth=1.5;c.beginPath();c.moveTo(553,253);c.lineTo(971,253);c.stroke();
 c.fillStyle='#4b4d40';c.font='bold 19px sans-serif';c.fillText('TRAIL GATE VIA TERMINAL PLAZA',557,273);
 c.font='18px sans-serif';c.fillText('Minato ferry boards here.',557,304);
 return colourTexture(canvas,'Kitano • ferry landing trail map');
}
