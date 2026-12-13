import * as THREE from '../../vendor/three.module.js';
import {signLine,signRaster} from '../render/sign-layout.js';
import {mountCampusShell} from './shiosaki-campus.js';
import {hospital,police} from './shiosaki-civic-mesh.js';

function aggregate(){
 const n=96,data=new Uint8Array(n*n*4);
 for(let i=0;i<n*n;i++){
  const fleck=(Math.imul(i+3927,0x68e31da4)^(i*33791))>>>0;
  const c=Math.floor(234+(fleck%19)-((fleck%71)<2?27:0));
  data.set([c,c,c-2,255],i*4);
 }
 const t=new THREE.DataTexture(data,n,n);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;
 t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;
 return t;
}

// Only the open-air intake porches are public. The geometry, reach points and
// solids below all use the same local datum: shutter and front wall at z=0.
export function buildMainlandCivic({parent,colliders,register,shadows=false,doc=globalThis.document}){
 const group=new THREE.Group();group.name='Shiosaki · civic courts';parent.add(group);
 const map=aggregate();
 const white=new THREE.MeshStandardMaterial({color:'#fff4cf',emissive:'#ffe4a0'});
 const red=new THREE.MeshStandardMaterial({color:'#c7342b',emissive:'#ff3c24',emissiveIntensity:.65});
 for(const h of [true,false]){
  const dir=h?1:-1,z=h?24:10,x=h?-3:-2,k=h?-7.55:-6.73,back=h?8.08:6.73;
  const g=new THREE.Group();g.name=h?'Shiosaki General Hospital':'Shiosaki Police Station';
  g.position.set(60,0,z);if(!h)g.rotation.y=Math.PI;group.add(g);
  mountCampusShell(g,g.name+' · Blender shell',h?hospital:police,0,0,map,shadows);
  function solid(id,a,b,c,d,height=3.39){
   colliders.push({id:g.name+' · '+id,x:60+dir*(a+b)/2,z:z+dir*(c+d)/2,w:b-a,d:d-c,height,minY:0});
  }
  solid('West return',k,x-1.42,-.22,back);
  solid('East return',x+1.42,7.53,-.22,back);
  solid('Reception counter',x-1.42,x+1.42,1.58,back);
  for(const s of [-1,1]){
   const u=x+s*1.94,v=4.99+s*2.22;
   solid('Entrance pier '+s,u-.16,u+.16,-1.78,-1.46);
   solid('Bay kerb '+s,v-.11,v+.11,-3.39,-.35,.17);
   if(h)solid('Bay leg '+s,v-.094,v+.094,-3.304,-3.116);
   const light=new THREE.Mesh(new THREE.BoxGeometry(.83,.051,.172),white);
   light.name='Recessed intake light';light.position.set(x+s*1.04,2.871,-1.024);g.add(light);
  }
  if(!h){
   const beacon=new THREE.Mesh(new THREE.CylinderGeometry(.123,.123,.317,16),red);
   beacon.name='Duty beacon';beacon.position.set(x,3.7715,-2.08);g.add(beacon);
  }
  function board(a,b,c,w,height,jp,en,color){
   if(!doc?.createElement)return;
   const cv=Object.assign(doc.createElement('canvas'),signRaster(w,height,128)),p=cv.getContext('2d');
   if(!p)return;
   p.fillStyle=color;p.fillRect(0,0,cv.width,cv.height);p.textAlign='center';p.textBaseline='middle';
   signLine(p,jp,cv.width/2,43,cv.width-18,71,'sans-serif','#fffaec');
   signLine(p,en,cv.width/2,102,cv.width-18,32,'sans-serif','#fff0bc');
   const texture=new THREE.CanvasTexture(cv);texture.colorSpace=THREE.SRGBColorSpace;
   const m=new THREE.Mesh(new THREE.PlaneGeometry(w,height),new THREE.MeshBasicMaterial({map:texture}));
   m.name=en;m.position.set(a,b,c);m.rotation.y=Math.PI;g.add(m);
  }
  board(x,2.993,-2.459,3.58,.607,h?'潮崎総合病院':'潮崎警察署',h?'SHIOSAKI GENERAL HOSPITAL':'SHIOSAKI POLICE STATION',h?'#17665f':'#283a55');
  board(5,h?3.39:3.13,h?-3.782:-.502,2.57,h?.356:.264,h?'救急搬入口':'警察車両専用',h?'AMBULANCE ONLY':'PATROL VEHICLES ONLY',h?'#9d3629':'#283a55');
  board(x,2.54,1.918,2.61,.356,h?'受付案内':'総合案内',h?'PATIENT INTAKE':'PUBLIC ENQUIRIES',h?'#17665f':'#283a55');
  function read(a,b,id,action,title,text){
   const point=new THREE.Object3D();point.position.set(a,1.08,b);g.add(point);
   Object.assign(point.userData,{explicitReach:true,reach:1.55});
   register(point,action,{id:'shiosaki-'+id,title,text});
  }
  if(h){
   read(x+.825,1.68,'hospital','Read the hospital intake notice','Shiosaki General Hospital','The emergency transfer bay is next to this porch. For Minato emergency care use the island emergency room, not this outpatient counter.');
   read(5,-.22,'ambulance','Check the ambulance entrance','Emergency receiving','Leave this lane clear for transfers. On foot, use the covered intake porch beside the bay.');
  }else{
   read(x+.825,1.68,'police','Read the police desk notice','Shiosaki Police Station','This is the district station. The smaller police office on Minato handles local enquiries. For the passenger launch, follow Airport Road west to town and turn towards the sea.');
   read(5,-.22,'police-garage','Read the patrol entrance notice','Patrol garage','Vehicle access only. The public desk is under the red beacon. Leave the shutter clear for departing patrols.');
  }
 }
 function update(minutes){white.emissiveIntensity=(minutes%1440<390||minutes%1440>=1080)?.97:.08;}
 update(720);return {group,update};
}
