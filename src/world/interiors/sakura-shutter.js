import * as THREE from '../../../vendor/three.module.js';
import {SAKURA_SHELL} from './sakura-shell.js';
import {sakuraOpenAt} from '../../commerce/sakura-rota.js';

// The unpainted reverse of the street shutter. Its steel folds roll up
// behind the transom one at a time, keeping their pitch as the rail rises.
export function buildInsideShutter(room,street){
 const group=new THREE.Group(),S=SAKURA_SHELL;
 group.name='Sakura shutter inside';group.userData.dynamicProp=true;
 group.position.z=S.floorFront+.16;room.add(group);
 const half=S.eastX+.02,top=2.60,travel=2.55,rows=29,pitch=travel/rows;
 const points=[],colours=[],indices=[];
 const profile=[[0,0,0x596668],[.07,-.006,0x829193],[.15,-.012,0xc0c7c3],
  [.76,-.009,0xaab5b4],[.94,0,0x8c999b],[1,0,0x626e71]];
 for(let row=0;row<rows;row++){
  for(const [i,[h,z,tint]] of profile.entries()){
   const n=points.length/3,colour=new THREE.Color(tint).multiplyScalar(1-.024*(row%3));
   for(const x of [-half,half]){points.push(x,(row+h)*pitch,z);colours.push(colour.r,colour.g,colour.b);}
   if(i)indices.push(n-2,n,n-1,n-1,n,n+1);
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
 geo.setIndex(indices);geo.computeVertexNormals();
 const curtain=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.65}));
 curtain.name='Sakura inner slats';curtain.receiveShadow=true;group.add(curtain);
 const metal=new THREE.MeshStandardMaterial({color:0x687777,metalness:.3,roughness:.52});
 function trim(parent,w,h,d,x,y,z,name){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),metal);
  m.position.set(x,y,z);m.name=name;parent.add(m);return m;
 }
 // Deep returns stop oblique sightlines round the jambs and above the lintel.
 for(const side of [-1,1])trim(group,.045,top,.16,side*half,top/2,-.06,'Sakura shutter channel');
 trim(group,half*2,.09,.16,0,top,-.06,'Sakura shutter hood');
 trim(group,1.9,.024,.20,0,-.012,-.06,'Sakura threshold');
 const rail=trim(group,half*2,.10,.055,0,0,0,'Sakura shutter foot');
 const pull=new THREE.Mesh(new THREE.TorusGeometry(.074,.009,6,16,Math.PI),metal);
 pull.name='Sakura recessed pull';pull.position.z=-.028;rail.add(pull);
 let amount;
 function set(open){
  if(amount===open)return;
  amount=open;
  const bottom=top-travel*(1-open);
  curtain.position.y=rail.position.y=bottom;
  geo.setDrawRange(0,Math.ceil(rows*(1-open))*(profile.length-1)*6);
  curtain.visible=rail.visible=bottom<top-.03;
 }
 // A mounted shop subscribes to the actual motor, including fixture snaps.
 // An isolated interior (catalogue and room previews) follows the same rota.
 const unsubscribe=street?.observe(set);
 if(!street)set(1);
 return {group,get open(){return amount;},sync(minutes){if(!street)set(sakuraOpenAt(minutes)?1:0);},
  dispose(){unsubscribe?.();}};
}
