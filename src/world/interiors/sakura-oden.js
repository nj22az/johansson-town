import * as THREE from '../../../vendor/three.module.js';
import {HOT_SNACKS} from '../../commerce/konbini.js';
import {heldModel} from './sakura-pickup.js';

const turn=points=>new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),36);

// Counter pot and the single helping the clerk ladles into a takeaway cup.
export function buildOden(room,position,action){
 const snack=HOT_SNACKS.find(s=>s.id==='oden');
 const pot=new THREE.Group(),serving=[],handles=[];
 pot.position.set(...position);room.add(pot);
 const metal=new THREE.MeshStandardMaterial({color:0xb0bec3,metalness:.4,roughness:.36});
 function add(name,g,color,x=0,y=0,z=0){
  const m=new THREE.Mesh(g,color.isMaterial?color:new THREE.MeshStandardMaterial({color}));
  m.position.set(x,y,z);m.name='Sakura oden '+name;pot.add(m);
  return m;
 }
 const vessel=add('pot',turn([[0,0],[.12,0],[.132,.008],[.148,.11],[.155,.115],[.155,.123],[.15,.127],[.142,.124],[.14,.11],[.12,.012],[0,.012]]),metal);
 for(const side of [-1,1]){
  const hoop=new THREE.TorusGeometry(.026,.005,6,16,Math.PI);
  hoop.rotateY(Math.PI/2);hoop.rotateZ(-side*Math.PI/2);
  handles.push(add('grip',hoop,0x522d22,side*.138,.09,0));
 }
 const broth=add('broth',new THREE.CircleGeometry(.139,36).rotateX(-Math.PI/2),0xb8631d,0,.104);
 broth.material.roughness=.24;
 function ingredient(x,z,kind,tilt){
  const items=[];
  const place=(g,c,h)=>{const m=add(kind,g,c,x,h,z);items.push(m);return m;};
  if(kind==='egg'){
   place(new THREE.SphereGeometry(.034,16,12).scale(1,1.24,1),0xffe6ae,.103).rotation.z=tilt;
  }else if(kind==='daikon'){
   place(new THREE.CylinderGeometry(.036,.035,.038,20),0xeec889,.102).rotation.z=tilt;
  }else{
   const ring=turn([[.012,-.015],[.031,-.015],[.033,.008],[.03,.014],[.014,.014],[.011,.011],[.012,-.015]]);
   place(ring,0xeb993d,.111).rotation.z=tilt;
  }
  return items;
 }
 serving.push(...ingredient(-.045,-.064,'egg',-.48),...ingredient(.045,-.062,'daikon',.18),...ingredient(-.073,.022,'chikuwa',-.15));
 ingredient(.025,.025,'egg',.24);ingredient(-.012,.094,'daikon',-.1);ingredient(.083,.067,'chikuwa',.14);
 // The ladle is tilted against the inner rim, its bowl partly under the broth.
 const ladle=add('ladle',new THREE.SphereGeometry(.035,16,8,0,Math.PI*2,Math.PI/2,Math.PI/2),metal,.092,.116,-.011);
 const shaft=add('handle',new THREE.CylinderGeometry(.005,.007,.176,10),metal,.13,.191,-.011);
 const grip=add('wood grip',new THREE.CylinderGeometry(.011,.009,.084,10),0x743c1f,.172,.314,-.011);
 const gripPoint=new THREE.Vector3();
 function stir(amount){
  if(!broth.visible)amount=0;
  const lift=.009*amount*amount;
  ladle.position.set(.092,lift+.116,-.011+.044*amount);
  shaft.position.set(.13,lift+.191,-.011+.044*amount);
  grip.position.set(.172,lift+.314,-.011+.044*amount);
  shaft.rotation.z=grip.rotation.z=-.33;
  return broth.visible?grip.getWorldPosition(gripPoint):null;
 }
 stir(0);
 function model(){
  const cup=new THREE.Mesh(turn([[0,0],[.067,0],[.07,.008],[.094,.10],[.097,.106],[.094,.11],[.09,.108],[.066,.007],[0,.007]]),new THREE.MeshStandardMaterial({color:0xffe6b6}));
  const soup=new THREE.Mesh(new THREE.CircleGeometry(.088,32).rotateX(-Math.PI/2),broth.material);
  soup.position.y=.092;
  const food=serving.map((m,i)=>{
   const copy=m.clone();copy.position.set(...[[-.038,.095,-.025],[.04,.092,-.018],[-.008,.096,.045]][i]);return copy;
  });
  const held=heldModel([cup,soup,...food]);cup.geometry.dispose();cup.material.dispose();soup.geometry.dispose();
  return held;
 }
 const selection=[{title:snack.name,snackId:snack.id,note:snack.line,price:snack.cost,model}];
 for(const m of pot.children)m.userData.pickStock=()=>action('inspect-stock','Oden',{selection,index:0});
 // Thin wisps taper at both ends and drift independently. No particle allocation per frame.
 const steam=[-.074,.018,.075].map((x,i)=>{
  const g=new THREE.PlaneGeometry(1,1,1,14),p=g.attributes.position;
  for(let j=0;j<p.count;j++){
   const t=p.getY(j)+.5;
   p.setXYZ(j,0,t*.165,Math.sin(t*7+i)*.013+p.getX(j)*.013*Math.sin(t*Math.PI));
  }
  const m=add('steam',g,new THREE.MeshBasicMaterial({color:0xfffae7,transparent:true,side:THREE.DoubleSide,depthWrite:false,opacity:0}),x,.14,(i-1)*.056);
  m.raycast=()=>{};return m;
 });
 return {snack,stir,pick:vessel.userData.pickStock,setHours(on){
  for(const m of pot.children)m.visible=on||m===vessel||handles.includes(m);
 },tick(time){
  if(!broth.visible)return;
  steam.forEach((m,i)=>{
   const t=(time*.47+i/3)%1;
   m.position.y=.14+t*.073;m.rotation.y=.35*Math.sin(time*1.6+i);
   m.material.opacity=.19*Math.sin(Math.PI*t);
  });
 }};
}
