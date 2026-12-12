import * as THREE from '../../vendor/three.module.js';
import {paintKitanoSlab} from './kitano-painted-look.js';
import {SEA_LEVEL} from './ocean.js';
import {TROPIC_OUTLINE,buildTropicalIsland,shoreSigned} from './tropical-island.js';

/** Kitano-jima, the ferry-only tropical island across the strait. */
export const AIRPORT_ISLAND=Object.freeze({
 id:'kitano-jima',title:'Kitano-jima',jp:'北野島',
 // Far across the strait: from the quay it is a low green island on the horizon, palms and a
 // control tower just made out, 360 m off. The car ferry takes half an hour of game time over it.
 x:270,z:-290,yaw:-.22,
 /** Passenger pier's shoreward landing, in world metres. */
 dock:Object.freeze([270+Math.cos(-.22)*-51+Math.sin(-.22)*33,-290-Math.sin(-.22)*-51+Math.cos(-.22)*33]),
});

/** Island frame → world. */
function toWorld([u,v]){const A=AIRPORT_ISLAND,c=Math.cos(A.yaw),s=Math.sin(A.yaw);return [A.x+c*u+s*v,A.z-s*u+c*v];}
/** The island's waterline in world metres, for the sea's shallows and the map. */
export const AIRPORT_OUTLINE_WORLD=Object.freeze(TROPIC_OUTLINE.map(p=>Object.freeze(toWorld(p))));
/** Metres from a world point out to the island's waterline (0 on land); Infinity past 36 m. */
export function airportShoreDistance(x,z){const A=AIRPORT_ISLAND,dx=x-A.x,dz=z-A.z,c=Math.cos(A.yaw),s=Math.sin(A.yaw),d=Math.max(0,-shoreSigned(c*dx-s*dz,s*dx+c*dz));return d>=36?Infinity:d;}
/** How far the island's shore reaches from its centre. */
export const AIRPORT_REACH=Math.max(...TROPIC_OUTLINE.map(([u,v])=>Math.hypot(u,v)));

/** Local-frame pier bounds; the same rectangle is drawn and used for walking. */
export const AIRPORT_JETTY=Object.freeze({minX:-55.2,maxX:-48,minZ:28,maxZ:34,top:1.15,thickness:.5,landing:Object.freeze([-51,33])});

/** Default mainland service times, retained here for older imports. Kitano does not use them. */
export const AIRPORT_DEPARTURES=Object.freeze([555,760,975,1140]);

/** Standalone aircraft model for the mainland crossing; it is not part of Kitano. */
export function buildPlane(){
 const plane=new THREE.Group();plane.name='Commuter plane';
 const white=new THREE.MeshStandardMaterial({color:0xf2f0ea,roughness:.5});
 const blue=new THREE.MeshStandardMaterial({color:0x2d5d8a,roughness:.5});
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.9,.7,12,10),white);body.rotation.z=Math.PI/2;plane.add(body);
 const nose=new THREE.Mesh(new THREE.ConeGeometry(.9,1.8,10),white);nose.rotation.z=-Math.PI/2;nose.position.x=6.9;plane.add(nose);
 const wing=new THREE.Mesh(new THREE.BoxGeometry(2.2,.18,16),white);wing.position.set(.8,.7,0);plane.add(wing);
 const tail=new THREE.Mesh(new THREE.BoxGeometry(1.6,2.4,.16),blue);tail.position.set(-5.4,1.6,0);plane.add(tail);
 const stab=new THREE.Mesh(new THREE.BoxGeometry(1.3,.14,5),white);stab.position.set(-5.5,.5,0);plane.add(stab);
 const stripe=new THREE.Mesh(new THREE.CylinderGeometry(.92,.8,9,10,1,true),blue);stripe.rotation.z=Math.PI/2;stripe.scale.set(1,1,.35);stripe.position.y=-.1;plane.add(stripe);
 for(const side of [-1,1]){const prop=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,1.8,8),blue);prop.rotation.z=Math.PI/2;prop.position.set(1.6,.5,side*3.2);plane.add(prop);}
 return plane;
}

/** Draw the ferry landing and island: north woods, southern trail, long beaches and working quay. */
export function buildAirportIsland({parent,plants=true}={}){
 const A=AIRPORT_ISLAND;
 const group=new THREE.Group();group.name='Kitano-jima island';
 group.position.set(A.x,SEA_LEVEL,A.z);group.rotation.y=A.yaw;group.userData.horizon=true;parent.add(group);
 const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.95});
 const add=(geometry,material,x,y,z)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.userData.staticProp=true;group.add(m);return m;};
 const tropic=buildTropicalIsland(group,{plants});
 const J=AIRPORT_JETTY;
 const jetty=add(new THREE.BoxGeometry(J.maxX-J.minX,J.thickness,J.maxZ-J.minZ),mat(0x9a958a),(J.minX+J.maxX)/2,J.top-J.thickness/2,(J.minZ+J.maxZ)/2);
 jetty.name='Kitano-jima ferry pier';paintKitanoSlab(jetty,'concrete');
 const rail=mat(0x536e75);
 for(const z of [J.minZ+.12,J.maxZ-.12]){
  add(new THREE.BoxGeometry(6.8,.06,.06),rail,-51.6,J.top+.85,z);
  for(const x of [-54.7,-52,-49])add(new THREE.BoxGeometry(.08,.9,.08),rail,x,J.top+.45,z);
 }
 return {group,jetty,tropic,update(_dt,_minutes,_day,player){tropic.lod(player);}};
}
