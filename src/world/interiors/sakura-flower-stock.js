import * as THREE from '../../../vendor/three.module.js';

// Height, belly radius, widest point, neck, lip (cm except the proportion).
const vases=[
 ['Lagoon',29,11,.42,4,6,'#286970','#f3e7ae'],
 ['Persimmon',23,12,.54,6,7,'#bd582d','#ffe396'],
 ['Moon shell',35,9,.32,3,4,'#fff2cd','#22487c'],
 ['Sea grapes',26,11,.67,5,7,'#44826c','#fbecc0'],
 ['Rain',33,10,.5,4,5,'#233c66','#7ed1bc'],
 ['Coral sand',21,12,.45,7,9,'#f4cf97','#a34528'],
 ['Plum blossom',34,9,.57,4,6,'#ffe7c0','#b44439'],
 ['Deep water',24,12,.53,5,6,'#224465','#f8e6bf'],
 ['Sunrise',31,10,.36,3,5,'#df8a33','#703528'],
 ['Shell ginger',37,9,.38,3,4,'#327773','#ffdea0'],
 ['White tide',22,12,.55,6,8,'#faf1cd','#247f88'],
 ['Red clay',30,11,.48,5,6,'#934328','#ffd996']
];
const ribbons=['Camellia','Honey','Sea glass','Peach','Indigo','Wisteria','Pine','Mandarin','Sakura'];
const colours=['#bf3137','#f2af24','#28a799','#e68561','#33547a','#9575ac','#257259','#e36820','#e68b9c'];
const stackSizes=[4,2,3,4,3,2,2,4,3,2,3,4];

// One sheet for the whole rack. The top strip of each cell is reserved
// for the inside of a pot or the cardboard flange and bore of a reel.
function stockSheet(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const c=canvas.getContext('2d');if(!c)return null;
 const dot=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 for(let i=0;i<48;i++){
  const pot=i<12,n=i-12,w=pot?256:128,h=pot?256:48;
  const base=pot?vases[i][6]:colours[n%9],ink=pot?vases[i][7]:'#fff0c6';
  c.save();c.translate(pot?i%4*w:n%8*w,pot?Math.floor(i/4)*h:768+Math.floor(n/8)*h);
  c.fillStyle=base;c.fillRect(0,0,w,h);
  c.fillStyle=pot?'#59372a':'#dcb47d';c.fillRect(0,0,w,pot?32:6);
  c.fillStyle=pot?'#341e20':'#815337';c.fillRect(0,0,w,pot?20:3);
  c.fillStyle=c.strokeStyle=ink;
  if(pot){
   for(const y of [42,51,208,217])c.fillRect(0,y,w,y===51?7:3);
   for(let j=0;j<8;j++){
    const x=j*32+16,y=134+Math.sin(j*Math.PI/2)*15;
    if(i%4===0){
     for(let k=0;k<5;k++){const a=k*1.257;dot(x+10*Math.cos(a),y+17*Math.sin(a),5);}
     dot(x,y,3);
    }else if(i%4===1){
     for(let k=0;k<3;k++){c.beginPath();c.lineWidth=4;c.arc(x,153+k*18,15,Math.PI,2*Math.PI);c.stroke();}
     dot(x,105,6);
    }else if(i%4===2){
     c.beginPath();c.ellipse(x,y,7,40,j%2?.24:-.24,0,Math.PI*2);c.fill();
    }else for(let k=0;k<3;k++)dot(x,y+(k-1)*34,10-k*2);
   }
   c.globalAlpha=.22;
   for(let k=0;k<170;k++)dot((k*89)%251+2,61+(k*k*13)%143,.6+k%3*.45);
  }else{
   c.fillRect(0,10,w,2);c.fillRect(0,42,w,2);
   for(let j=0;j<8;j++){
    const x=j*16+8;
    if(n<9)dot(x,27,4);
    else if(n<18)c.fillRect(x-2,16,4,22);
    else if(n<27){dot(x,20,3);dot(x+5,33,2);}
    else {c.fillRect(x-8,25,16,4);dot(x,27,5);}
   }
  }
  c.restore();
 }
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 return map;
}

function turn(points,i){
 const g=new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),i<12?24:16);
 const uv=g.attributes.uv,n=i-12;
 for(let j=0;j<uv.count;j++){
  const u=uv.getX(j),v=points[j%points.length][2];
  uv.setXY(j,((i<12?i%4*256:n%8*128)+2+u*(i<12?252:124))/1024,
   1-((i<12?Math.floor(i/4)*256:768+Math.floor(n/8)*48)+v)/1024);
 }
 return g;
}

export function flowerStock(room,pos,collect){
 const material=new THREE.MeshStandardMaterial({map:stockSheet(),roughness:.48});
 function place(points,i,column,y,title,note){
  const mesh=new THREE.Mesh(turn(points,i),material);
  mesh.name=i<12?'Flower vase':'Ribbon spool';
  mesh.position.set(...pos(2.84+.033*Math.sin(column*5)+.007*Math.cos(i),y,(column%6-2.5)*.28+.009*Math.sin(i*3)));
  mesh.rotation.y=.27+i*2.4;room.add(mesh);
  collect(title,note,[mesh]);
 }
 vases.forEach(([name,H,R,b,N,L],i)=>{
  const h=H/100,r=R/100,n=N/100,l=L/100;
  const points=[[0,0,26],[r*.58,0,26],[r*.58,.014,240],[r*.51,.023,227],
   [r*.86,h*b*.56,190],[r,h*b,136],[r*.94,h*(b+.11),104],
   [n+.01,h*.81,78],[n,h-.035,59],[l,h-.014,47],[l,h-.004,41],[l-.005,h,37],
   [l-.013,h,34],[n-.011,h-.032,14],[r*.78,h*b,9],[0,.04,5]];
  place(points,i,i%6,.169+(2+Math.floor(i/6))*.44,name+' vase',H+' cm · Hand-painted flower vase');
 });
 let n=0;
 stackSizes.forEach((count,column)=>{
  let y=.169+Math.floor(column/6)*.44;
  for(let j=0;j<count;j++,n++){
   const h=.075+(n*7%11)*.002,r=.052+.051*((n*13)%37)/36,f=.111+.004*Math.cos(n);
   const points=[[.034,0,2],[f-.003,0,4],[f,.003,5],[f,.008,5],[r,.008,5],
    [r,.009,46],[r,h-.009,8],[r,h-.008,5],[f,h-.008,5],[f,h-.003,5],
    [f-.003,h,4],[.034,h,4],[.031,h-.003,2],[.031,.003,2],[.034,0,2]];
   place(points,12+n,column,y,ribbons[n%9]+' ribbon · '+['dots','stripes','confetti','pearls'][Math.floor(n/9)],
    'Gift wrapping · '+Math.round(100*(r*r-.04**2)/(.103**2-.04**2))+'% left on the roll');
   y+=h;
  }
 });
}
