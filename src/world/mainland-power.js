import * as THREE from '../../vendor/three.module.js';

// A fictional game grid diagram. The normal feeder and generator are alternatives,
// never summed; emergency mode serves the hall, clinic and harbour lights.
export function minatoSupply({cable=true,standby=true}={}){
 return cable?'mainland-cable':standby?'emergency-generator':'outage';
}
export const SHIOSAKI_GRID_TEXT='Shiosaki station supplies Minato by a buried shore lead and an undersea cable. At Minato the cable comes ashore into a sealed landing cabinet before joining the island feeder. The local generator normally stands idle. If the cable fails, it serves the hall, clinic and essential harbour lights only. No public controls are accessible.';

export function buildShiosakiPlant({parent,colliders,register,doc=globalThis.document}){
 const g=new THREE.Group();g.name='Shiosaki coastal power station';parent.add(g);
 const mat=(color)=>new THREE.MeshStandardMaterial({color,roughness:.8});
 const wall=mat('#d1caba'),base=mat('#9a9886'),trim=mat('#55716c'),metal=mat('#617073'),dark=mat('#273535'),white=mat('#ded9c8'),clay=mat('#8d5342'),signTeal=mat('#315c60');
 function box(name,x,y,z,w,h,d,m){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.name=name;mesh.position.set(x,y,z);
  mesh.receiveShadow=true;mesh.castShadow=true;g.add(mesh);return mesh;
 }
 function cyl(name,x,y,z,rad,h,m){
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,h,12),m);mesh.name=name;mesh.position.set(x,y,z);g.add(mesh);return mesh;
 }
 function solid(id,x,z,w,d,height){colliders.push({id,x,z,w,d,height});}
 const centre=39.3;
 box('Concrete delivery court',38.6,.01,4.6,15.2,.035,17.8,base);
 box('Generator building · closed service wall',centre,2,-1.7,11,4,6.1,wall);
 solid('shiosaki-plant-building',centre,-1.7,11,6.1,4.4);
 box('Deep concrete coping',centre,4.07,-1.7,11.38,.22,6.45,white);
 box('Roller shutter and frame',39,1.58,1.37,3.8,3.16,.11,trim);
 for(let i=0;i<18;i++)box('Roller shutter rib',39,.12+i*.168,1.438,3.68,.041,.035,metal);
 for(const x of [35.55,43.32]){
  box('Recessed air intake',x,2.38,1.36,1.35,1.13,.14,dark);
  for(let i=0;i<8;i++)box('Air intake louvre',x,1.9+i*.133,1.47,1.22,.045,.086,metal);
 }
 for(const x of [36,42.4]){
  cyl('Lagged exhaust riser',x,5.08,-2.62,.24,2.03,metal);
  cyl('Exhaust cowl',x,6.105,-2.62,.34,.11,dark);
 }
 box('Shore lead cabinet plinth',43,.205,5.36,1.64,.41,.88,white);
 box('Outgoing cable landing cabinet',43,.92,5.36,1.38,1.28,.68,trim);
 box('Cable cabinet locked door',43,.91,5.73,1.24,1.17,.055,metal);
 box('Cable cabinet flash marking',43,1.135,5.768,.23,.22,.025,clay);
 solid('shiosaki-sealed-cabinet',43,5.36,1.64,.88,1.56);
 // A 4 m service opening on the axis of the 3.8 m delivery shutter. The locked
 // leaf rides inside the fence so it can slide east along the return, not through the kerb.
 const uprights=[];
 for(const [x,z,w,d] of [[31.1,3.5,.15,17.85],[46.9,3.5,.15,17.85],[39,-5.5,15.8,.15],[33.97,12.5,5.74,.15],[44.03,12.5,5.74,.15]]){
  box('Salt-safe concrete fence base',x,.115,z,w,.23,d,base);
  box('Continuous upper fence rail',x,1.67,z,w,.105,d,metal);
  const length=Math.max(w,d),span=Math.ceil(length/.30);
  for(let i=0;i<=span;i++){
   const t=(length-.085)*(i/span-.5);
   uprights.push([x+(w>d?t:0),.96,z+(d>w?t:0),.043,1.46,.043]);
  }
  solid('shiosaki-plant-boundary',x,z,w,d,1.73);
 }
 const gateZ=12.26;
 for(const x of [36.92,41.08]){
  box('Service gate guide post',x,.932,12.5,.16,1.84,.182,trim);
  box('Guide keeper',x,1.70,12.38,.092,.082,.130,dark);
 }
 box('Recessed sliding gate track',41.16,.038,gateZ,8.76,.04,.074,metal);
 for(const x of [37.26,40.74]){
  const wheel=cyl('Service gate roller',x,.138,gateZ,.08,.063,dark);
  wheel.rotation.x=Math.PI/2;
 }
 for(const x of [36.955,41.045])box('Gate end stile',x,.966,gateZ,.098,1.64,.108,trim);
 for(const y of [.23,1.702])box('Sliding gate cross rail',39,y,gateZ,3.992,.108,.086,trim);
 for(let i=1;i<21;i++)uprights.push([37+i*.2,.967,gateZ,.037,1.394,.037]);
 const pickets=new THREE.InstancedMesh(new THREE.BoxGeometry(),metal,uprights.length);
 const transform=new THREE.Matrix4();
 uprights.forEach(([x,y,z,w,h,d],i)=>pickets.setMatrixAt(i,transform.makeScale(w,h,d).setPosition(x,y,z)));
 pickets.name='Galvanised fence uprights';pickets.receiveShadow=pickets.castShadow=true;g.add(pickets);
 solid('shiosaki-plant-service-gate',39,gateZ,4.32,.19,1.76);
 for(const x of [38.2,39.8])box('Sign mounting strap',x,1.236,gateZ+.041,.056,.736,.064,metal);
 const sign=box('Shiosaki plant sign backing',39,1.24,gateZ+.105,2.35,.72,.07,signTeal);
 if(doc?.createElement){
  const cv=doc.createElement('canvas');cv.width=520;cv.height=160;const c=cv.getContext('2d');
  if(c){c.fillStyle='#315c60';c.fillRect(0,0,520,160);c.strokeStyle='#c7c7ae';c.strokeRect(8,8,504,144);
   c.textAlign='center';c.fillStyle='#fbecd7';c.font='bold 47px sans-serif';c.fillText('潮崎 発電所',260,66);c.font='bold 30px sans-serif';c.fillText('SHIOSAKI POWER STATION',260,117);
   const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
   const o=new THREE.Mesh(new THREE.PlaneGeometry(2.315,.696),new THREE.MeshStandardMaterial({map:tex,roughness:.95,side:THREE.DoubleSide}));
   o.name='Painted gate sign';o.position.copy(sign.position);o.position.z+=.053;g.add(o);
  }
 }
 const at=new THREE.Object3D();at.position.set(38.88,1.12,13.2);at.userData.reach=1.7;at.userData.explicitReach=true;g.add(at);
 register(at,'Read the power supply diagram',{id:'shiosaki-grid',title:'Shiosaki to Minato power supply',text:SHIOSAKI_GRID_TEXT});
 return g;
}
