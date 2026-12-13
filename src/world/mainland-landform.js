import * as THREE from '../../vendor/three.module.js';

// Raised shelterbelts protect the fish yard and separate domestic plots
// from the railway. Openings between banks are real ground, not fence gates.
// [name, west, east, south, north, courses, number of wind-pruned adan]
export const SHIOSAKI_BANKS=Object.freeze([
 ['Outer salt bank',-44.5,-33.75,-3,4.1,4,4],
 ['Vehicle lane shelter west',-27,-24.56,-2.7,2.1,2,1],
 ['Vehicle lane shelter east',-17.44,-15,-2.7,2.1,2,1],
 ['Co-op back slope',-45,-40,7,23.4,5,4],
 ['Fukugi kitchen strip',-36,-25,23.5,26.35,2,2],
 ['East salt bank',24,29,-4,3.8,4,2],
 ['Service road screen',24,29,6.3,11.8,3,1],
 ['School railway windbreak',23,33,44,46.6,3,3],
 ['School orchard return',35,43,44,46.6,2,2],
].map(Object.freeze));

// Occupied ground is graded right up to a building, not a green strip
// surrounding a disconnected foundation. This only varies the existing soil.
const plots=[
 [-23,23,-12,7],[-37,-22,8,21],[-19,19,7,16],[-16,16,24,48],
 [-43,-20,29,46],[22,43,18,42],[31,46,-5,13],[-47,47,48,54],
];
function distance(x,z,a,b,c,d){return Math.hypot(Math.max(a-x,0,x-b),Math.max(c-z,0,z-d));}
export function gradeGround(color,x,z,streets,dust,shade){
 let pad=0;
 for(const p of plots)pad=Math.max(pad,1-distance(x,z,...p)/2.8);
 for(const r of streets)pad=Math.max(pad,1-distance(x,z,...r.route)/1.72);
 color.lerp(dust,pad*.76);
 for(const [,a,b,c,d] of SHIOSAKI_BANKS){
  const edge=Math.max(0,1-distance(x,z,a,b,c,d)/1.4);
  color.lerp(shade,edge*.67);
 }
}

export function buildLandform(parent,material,colliders=[]){
 let seed=139;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const scratch=new THREE.Color();
 const field={p:[],rgb:[]},leaves={p:[],rgb:[]};
 function triangle(dst,a,b,c,col,tone=1){
  scratch.set(col).multiplyScalar(tone);
  for(const [x,y,z] of [a,b,c]){
   dst.p.push(x,y,z);dst.rgb.push(scratch.r,scratch.g,scratch.b);
  }
 }
 function strip(dst,a,b,c,d,col,tone=1){
  triangle(dst,a,b,c,col,tone);triangle(dst,c,d,a,col,tone);
 }
 function finish(dst,name,mat){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(dst.p,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(dst.rgb,3));
  g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,mat);mesh.name=name;mesh.receiveShadow=true;parent.add(mesh);
 }
 function branch(a,b,r,s){
  const axis=new THREE.Vector3().subVectors(b,a).normalize();
  const x=new THREE.Vector3(0,0,1).cross(axis).normalize(),z=axis.clone().cross(x);
  const point=(p,i,r)=>p.clone().addScaledVector(x,r*Math.cos(i*Math.PI/3)).addScaledVector(z,r*Math.sin(i*Math.PI/3)).toArray();
  for(let i=0;i<6;i++)strip(field,point(a,i,r),point(a,i+1,r),point(b,i+1,s),point(b,i,s),0x766048,.8+.2*random());
 }
 // Screw pine: buttress roots, leaning fork, rosettes of tapering blades.
 // Each leaf curves down under its own weight; older skirts dry at the base.
 function rosette([x,y,z],size){
  for(let j=0;j<20;j++){
   const angle=j*2.4+x,zs=Math.sin(angle),xs=Math.cos(angle);
   const length=(1.03+.41*random())*size;
   const lift=j/19,spread=length*(1-.46*lift*lift);
   const point=(t,w)=>[x+t*xs*spread-zs*w,y+length*(t*(.1+lift*1.25)-.9*t*t+.36*Math.sin(t*Math.PI)),z+t*zs*spread+xs*w];
   const half=.089*size;
   const hue=j<3?0xa38b52:j<9?0x345943:j<16?0x5c8043:0x8eaa56;
   const a=point(0,0),b=point(.36,half),c=point(.36,-half),d=point(.69,half*.74),e=point(.69,-half*.74);
   triangle(leaves,a,b,c,hue,.69);strip(leaves,b,d,e,c,hue,.95);
   triangle(leaves,d,point(1,0),e,hue,1.14);
  }
 }
 function pandanus(x,y,z,h){
  const point=(dx,dy,dz)=>new THREE.Vector3(x+dx*h,y+dy*h,z+dz*h);
  const heel=point(.015,.31,-.02),fork=point(-.04,.71,.04);
  for(let i=0;i<5;i++){
   const angle=i*1.257;
   branch(point(.23*Math.cos(angle),-.061,.23*Math.sin(angle)),heel,.034,.057);
  }
  branch(point(0,-.045,0),heel,.104,.09);branch(heel,fork,.093,.074);
  for(const side of [-1,1]){
   const tip=point(side*.245,side===1?1:.86,.11+side*.09);
   branch(fork,tip,.074,.047);
   rosette(tip.toArray(),h*.49);
  }
 }

 for(const [name,l,r,s,n,rows,trees] of SHIOSAKI_BANKS){
  const h=rows*.235,wide=r-l>n-s;
  colliders.push({id:'Shiosaki bank · '+name,x:(l+r)/2,z:(s+n)/2,w:r-l,d:n-s,height:h,minY:-.04});
  // Battered, clipped corners. The stair-stepped joints shift every course.
  const ring=(inset,y)=>{
   const a=l+inset,b=r-inset,c=s+inset,d=n-inset,k=.45-inset*.44;
   return [[a+k,y,c],[b-k,y,c],[b,y,c+k],[b,y,d-k],[b-k,y,d],[a+k,y,d],[a,y,d-k],[a,y,c+k]];
  };
  const top=ring(.38,h);
  for(let i=0;i<8;i++){
   const j=(i+1)%8;
   triangle(field,top[j],top[i],[(l+r)/2,h,(s+n)/2],0x75814d,.85+.14*random());
   for(let row=0;row<rows;row++){
    const lower=ring(.38*row/rows,row*.235-(row===0?.04:0));
    const upper=ring(.38*(row+1)/rows,(row+1)*.235);
    const length=Math.hypot(lower[j][0]-lower[i][0],lower[j][2]-lower[i][2]);
    const count=Math.ceil(length/(.58+.19*random()));
    const sample=(line,t,push)=>{
     const [a,y,b]=line[i],dx=line[j][0]-a,dz=line[j][2]-b;
     return [a+dx*t+dz*push/length,y,b+dz*t-dx*push/length];
    };
    for(let k=0;k<count;k++){
     const a=k/count,b=(k+1)/count,mid=(a+b)*.5;
     const shade=.68+.28*random(),stone=row===rows-1?0xc0ad8e:0x918772;
     const A=sample(lower,a,0),B=sample(lower,b,0),C=sample(upper,b,0),D=sample(upper,a,0);
     const u=sample(lower,mid,.044),v=sample(upper,mid,.033);
     const centre=[u[0]*.39+v[0]*.61,u[1]*.39+v[1]*.61,u[2]*.39+v[2]*.61];
     triangle(field,A,D,centre,stone,shade*.82);triangle(field,D,C,centre,stone,shade*1.22);
     triangle(field,C,B,centre,stone,shade);triangle(field,B,A,centre,stone,shade*.73);
    }
   }
  }
  const along=(t,w)=>wide?[l+.64+t*(r-l-1.28),(n+s)/2+w]:[(r+l)/2+w,s+.64+t*(n-s-1.28)];
  for(let i=0;i<trees;i++){
   const [x,z]=along((i+.38+.22*random())/trees,(random()-.5)*.34);
   pandanus(x,h,z,1.53+random()*.91);
  }
  // Bank-binding fringe kept below trunk forks.
  const count=Math.floor(Math.max(r-l,n-s)*1.3);
  for(let i=0;i<count;i++){
   const [x,z]=along((i+random())/count,(random()-.5)*(Math.min(r-l,n-s)-1.04));
   rosette([x,h-.016,z],.21+.26*random());
  }
 }
 // Gravel footways connect the dispatch side of the street with waterfront
 // access and link the school windbreaks to the perimeter lane. Shallow crown,
 // twin worn strips and exposed edging in one surface; no layered quads.
 function way(points,width){
  let prev;
  const bands=[-.5,-.4,-.23,-.09,.12,.28,.41,.5];
  for(let i=0;i<points.length;i++){
   const [x,z]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
   const section=bands.map(t=>[x-width*t*Math.sin(angle),.004-.008*Math.abs(t),z+width*t*Math.cos(angle)]);
   if(prev)for(let k=1;k<bands.length;k++){
    const col=[0,0x897755,0xb4a587,0xceb997,0xaf9e7a,0xcab693,0xbdaa8a,0x857550][k];
    strip(field,prev[k-1],prev[k],section[k],section[k-1],col,.88+.1*random());
   }
   prev=section;
  }
 }
 way([[-24.15,1.46],[-27.88,1.30],[-29.37,.10],[-28.85,-3.3],[-27.8,-5.7],[-24.30,-6.8]],1.33);
 way([[-17.85,-6.86],[-14,-6.5],[-11.55,-6.50]],1.61);
 way([[-23.45,28.15],[-23.45,27.39],[-24.58,27.21],[-29,27.18],[-38,27.06],[-38.61,25.15],[-38.7,18],[-38.6,9.3],[-37.14,8.48],[-35.68,8.31]],1.12);
 way([[19,5.15],[19,2],[19.35,.17],[21.4,-1.23],[22.3,-4.1],[22.4,-6.48]],1.54);
 way([[20.2,6.35],[22,6.35],[22.5,5],[25.5,5],[28.7,5.1],[29.96,6.22],[29.98,10.2],[29.78,12.85],[29.77,15.25]],1.18);
 way([[19.93,26.925],[19.93,29.8],[20.7,36],[20.71,42.57],[23,43],[33,43],[43.86,43],[44.59,39],[44.33,30],[44.21,21.03],[44.21,19.565]],1.18);
 finish(field,'Shiosaki · battered windbreak terraces and prop roots',material);
 finish(leaves,'Shiosaki · salt-pruned pandanus',new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.93}));
}
