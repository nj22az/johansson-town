import {mountCampusShell} from './shiosaki-campus.js';
import {berth} from './shiosaki-linkspan-mesh.js';
import * as THREE from '../../vendor/three.module.js';
import {LINKSPAN as P,linkspanLevel} from './shiosaki-linkspan-plan.js';
import {createKit} from './okinawa/kit.js';
import {fascia} from './okinawa/signs.js';

export function buildShiosakiLinkspan({parent,colliders,register,shadows}){
 const group=new THREE.Group();group.name='Shiosaki western vehicle linkspan';parent.add(group);
 const kit=createKit({shadows}),steel=0x5c6e6b;
 const solid=(id,x,z,w,d,height,minY=0)=>colliders.push({id,x,z,w,d,height,minY});
 // One synchronous Blender batch. The cast aggregate continues across the
 // surface in world metres, with dyed lane edges in the mesh, not decals.
 const n=128,rgba=new Uint8Array(4*n*n);
 let seed=873503;
 for(let i=0;i<n*n;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const tone=229+(seed>>>28)+((seed&63)===0?-41:0);
  rgba.set([tone+4,tone+3,tone,255],4*i);
 }
 const grain=new THREE.DataTexture(rgba,n,n);
 grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.colorSpace=THREE.SRGBColorSpace;
 grain.generateMipmaps=true;grain.minFilter=THREE.LinearMipmapLinearFilter;grain.needsUpdate=true;
 mountCampusShell(group,'Linkspan · apron, twin bitts and bow hooks',berth,P.x,0,grain,shadows);
 for(const side of [-1,1]){
  const x=P.x+side*(P.width/2-.23);
  solid('linkspan outer kerb',x,(P.lip+P.crown)/2,.36,P.crown-P.lip-.09,1.16,P.level);
  const x2=P.x+side*2.7;
  // Step the barrier foot along the graded pavement, avoiding gaps between posts.
  for(let i=0;i<12;i++){
   const step=(P.toe-P.crown-.33)/12,z=P.crown+.12+(i+.5)*step;
   solid('linkspan ramp guard',x2,z,.22,step,1.11,linkspanLevel(z+step/2));
  }
  solid('linkspan mooring dolphin',P.x+side*3.59,P.lip-1.10,1,1.45,1.58,0);
 }
 if(globalThis.document?.createElement){
  const at=[P.x+3.45,P.level+1.41,P.crown-.28];
  kit.box(.13,1.85,.13,at[0],P.level+.925,at[2]+.06,steel);
  kit.sign(fascia({jp:'車両乗船口',en:'VEHICLE FERRY',bg:'#e6e2cb',accent:'#3d655e'}),1.25,.42,...at,{ry:Math.PI,name:'Shiosaki vehicle berth direction'});
  solid('ro-ro wayfinding post',at[0],at[2]+.06,.14,.14,1.85,P.level);
 }
 kit.finish(group,'Vehicle berth sign and post');
 const a=new THREE.Object3D();a.name='Shiosaki vehicle ferry notice';a.position.set(P.x+2.01,P.level+1.12,P.crown-.4);
 Object.assign(a.userData,{explicitReach:true,reach:1.6});group.add(a);
 register(a,'Read the vehicle berth notice',{id:'shiosaki-ro-ro-notice',title:'Shiosaki vehicle ferry berth',
  text:'The marked vehicle deck on the west side keeps the passenger launch pier clear. Cars use the road to Market Street. Do not enter the bow-ramp zone when the ship is not alongside.'});
 return {group};
}
