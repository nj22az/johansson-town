import * as THREE from '../../vendor/three.module.js';
import {ridgeX,ridgeZ,shoreZ} from './mainland-plan.js';

// Interpolate the actual two triangles, including weathering. The meadow's
// z rows fan out around the harbour, so a rectangular lookup floats on slopes.
function surface(p,cols,rows){
 const stride=cols+1;
 return (x,z)=>{
  const u=(x-p[0])/(p[cols*3]-p[0])*cols;
  const i=Math.floor(u),a=u-i;
  const front=p[3*i+2]*(1-a)+p[3*i+5]*a;
  const v=rows*(z-front)/(p[3*rows*stride+2]-front);
  const j=Math.floor(v),k=3*(j*stride+i),n=k+3*stride;
  const at=(l,r)=>p[l+2]*(1-a)+p[r+2]*a;
  const diagonal=at(n,k+3);
  if(z<=diagonal){
   const b=(z-at(k,k+3))/(p[n+2]-p[k+2]);
   return (1-a-b)*p[k+1]+a*p[k+4]+b*p[n+1];
  }
  const b=(at(n,n+3)-z)/(p[n+5]-p[k+5]);
  return (1-a)*p[n+1]+(a-b)*p[n+4]+b*p[k+4];
 };
}

function geometry(pos,rgb){
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
 g.computeVertexNormals();
 return g;
}

// Fractured beds cut by the road and rain gullies. Each profile returns
// underground at both lips and its ends. One solid draw, no painted decals.
function outcrops(parent,ground,material,rand){
 const p=[],c=[],rim=new THREE.Color('#afa88d'),rock=new THREE.Color('#9c9886'),
  salt=new THREE.Color('#b4ac93'),shade=new THREE.Color('#666c57'),lichen=new THREE.Color('#818467');
 for(const side of [-1,0,1]){
  const rear=!side;
  for(let bed=0;bed<(rear?3:2);bed++){
   for(let left=rear?-47:-4;left<(rear?45:51);){
    const len=Math.min(4.5+rand()*11,(rear?47:53)-left);
    const depth=1.1+bed*1.35+rand()*.45;
    const colour=rock.clone().lerp(lichen,rand()*.5);
    const count=Math.ceil(len/.76);
    const start=left;left+=len+.74+rand()*3.0;
    if(side===1&&start<25&&start+len>8)continue;
    let prev;
    for(let i=0;i<=count;i++){
     const along=start+len*i/count;
     const offset=depth+.10*Math.sin(along*.62)+.047*rand();
     const emerge=Math.min(1,i*.8,(count-i)*.8);
     const make=(d,h,tint)=>{
      const x=rear?along:side*(ridgeX(along)+offset+d);
      const z=rear?ridgeZ(along)+offset+d:along;
      return [x,ground(x,z)+h*emerge-.24,z,tint];
     };
     const lip=.55+rand()*.13+.068*Math.cos(along*.97);
     const section=[make(-.28,0,shade),make(-.16,.26,colour),make(-.21,lip-.11,rock),
      make(-.13,lip,rim),make(.02,lip-.05,salt),make(.62,0,lichen)];
     if(prev)for(let k=1;k<section.length;k++){
      const tint=.84+rand()*.16;
      const pair=[prev[k-1],prev[k],section[k],section[k],section[k-1],prev[k-1]];
      if(side===1)pair.reverse();
      for(const [x,y,z,col] of pair){
       p.push(x,y,z);c.push(col.r*tint,col.g*tint,col.b*tint);
      }
     }
     prev=section;
    }
   }
  }
 }
 const wall=new THREE.Mesh(geometry(p,c),material);
 wall.name='Shiosaki · exposed coral limestone beds';wall.receiveShadow=true;parent.add(wall);
}

// Successive whorls lean inland. Unequal notched edges catch the sky;
// the underside stays cool even with shadows off on mobile.
function foliage(){
 const pos=[],rgb=[];
 const rings=[[.04,-.83,.42],[0,-.52,.98],[.09,.03,1.16],[.23,.19,1.11],[.23,.59,.83],[.34,.79,.51]];
 const point=(k,i)=>{
  const [offset,h,r]=rings[k],a=2*Math.PI*(i%9)/9;
  const l=r*(1+.14*Math.cos(4*a+k*.34)+.09*Math.sin(3*a));
  return [offset+l*Math.cos(a),h+.12*Math.sin(a*3+k*.8),l*Math.sin(a)];
 };
 function tri(a,b,c){
  for(const [x,y,z] of [a,b,c]){
   const f=.68+.30*y+.06*Math.sin(x*5+z*2);
   pos.push(x,y,z);rgb.push(f*.97,f,.22+.64*f);
  }
 }
 for(let i=0;i<9;i++){
  tri([0,-.95,0],point(0,i),point(0,i+1));
  for(let k=1;k<rings.length;k++){
   const a=point(k-1,i),b=point(k,i),c=point(k,i+1),d=point(k-1,i+1);
   tri(a,b,c);tri(c,d,a);
  }
  tri(point(5,i),[.32,1,0],point(5,i+1));
 }
 return geometry(pos,rgb);
}

export function buildHeadland(parent,p,cols,rows,material){
 let seed=4141;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const ground=surface(p,cols,rows);
 outcrops(parent,ground,material,rand);
 const roots=[];
 // Clusters on the rear slopes, lower salt-pruned copses on the shoulders.
 for(const side of [0,-1,1]){
  for(let j=0;j<(side?11:25);j++){
   const cx=side?side*(53+rand()*3):-53+j*4.4;
   const cz=side?1+j*5:62+rand()*14;
   for(let k=0;k<4;k++){
    const x=cx+Math.cos(k*2+j)*1.8,z=cz+Math.sin(k*2+j)*2.1;
    if(x>41&&Math.abs(z-16.5)<9||z<shoreZ(x)+2)continue;
    const y=ground(x,z);
    if(y<.65)continue;
    const h=(.6+rand()*.68)*(side ? .88:1.55)*(k===3 ? .61:1);
    roots.push({x,y,z,h});
   }
  }
 }
 const trees=new THREE.InstancedMesh(foliage(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}),roots.length);
 trees.name='Continuous wind-shaped fukugi canopy above the ridge';
 const stems=new THREE.InstancedMesh(new THREE.CylinderGeometry(.047,.094,1,6,1,true),new THREE.MeshStandardMaterial({color:'#695f46',roughness:1}),roots.length);
 stems.name='Fukugi trunks rooted into the ridge soil';
 const m=new THREE.Object3D(),sun=new THREE.Color('#859a50'),deep=new THREE.Color('#315958');
 roots.forEach(({x,y,z,h},i)=>{
  m.position.set(x,y+1.17*h,z);m.rotation.set(0,-1.42+.86*(rand()-.5),0);
  m.scale.set(h*(.84+rand()*.47),h,h*(.78+rand()*.4));
  m.updateMatrix();trees.setMatrixAt(i,m.matrix);
  trees.setColorAt(i,deep.clone().lerp(sun,.14+rand()*.76));
  m.position.set(x,y+.48*h-.11,z);m.scale.set(h,.96*h+.22,h);
  m.updateMatrix();stems.setMatrixAt(i,m.matrix);
 });
 for(const obj of [trees,stems]){obj.computeBoundingSphere();obj.receiveShadow=true;parent.add(obj);}
}
