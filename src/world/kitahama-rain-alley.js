import * as THREE from '../../vendor/three.module.js';
import {buildArchitecture} from '../../rain-alley/architecture.js';
import {groundHeight} from './layout.js';

// Dress the actual Kitahama spine. The sea walk on its +Z side stays entirely open.
export const KITAHAMA_RAIN_ALLEY = Object.freeze({west:18,east:41.8,z:73.5,edge:72,entrance:[43.5,73.5],plots:[24,37]});
export function buildKitahamaRainAlley(world,{shadows=true}={}){
 const {west,east,z,edge,plots}=KITAHAMA_RAIN_ALLEY;
 const root=new THREE.Group();
 root.name='Kitahama residential lane';
 world.group.add(root);
 // A single coordinate transform for the lot fronts, their visuals, and their physical walls.
 const row=new THREE.Group();row.position.set(east,-.015,z);row.rotation.y=Math.PI/2;root.add(row);
 const fronts=buildArchitecture({THREE,scene:row,center:()=>0,plots:plots.map((x,i)=>({side:1,i,z:x-east})),frontOffset:1.76,depthScale:.93,background:false,shadows});
 for(const s of fronts.solids)world.colliders.push({id:'kitahama-rain-house',x:east+s.z,z:z-s.x,w:s.w,d:s.d,yaw:s.yaw+Math.PI/2,minY:row.position.y+s.y-s.h/2,height:row.position.y+s.y+s.h/2});
 const mat=(c,r=.86)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
 const pavement=mat(0x666562),wood=mat(0x655b49),iron=mat(0x3f3e39),leaf=mat(0x4a6944);
 const lampMaterial=new THREE.MeshBasicMaterial({color:0xffd3a5});
 function block(g,m,x,y,z){
  const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;root.add(o);return o;
 }
 const y=groundHeight((west+east)/2,z)+.012;
 // Wet patches are shading on one asphalt strip, not intersecting puddle planes.
 const wet={value:.18},night={value:.48};
 const asphalt=mat(0x888883,.94);
 asphalt.userData.keepPhysical=true;asphalt.userData.keepPhysicalStrict=true;
 asphalt.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{jwWet:wet,jwNight:night});
  s.vertexShader='varying vec3 jwPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njwPos=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 jwPos;uniform float jwWet,jwNight;\nfloat grit(vec2 p){return fract(sin(dot(p,vec2(42.234,51.742)))*43758.5);}\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
     vec2 p=jwPos.xz;
     float noise=.64+.36*grit(floor(p*350.));
     float edges=smoothstep(18.,21.5,p.x)*(1.-smoothstep(38.7,41.8,p.x))*smoothstep(72.14,72.35,p.y)*(1.-smoothstep(74.59,74.88,p.y));
     float wetting=edges*jwWet*smoothstep(-.48,.69,.45*sin(p.x*2.4+sin(p.y*4.))+.26*sin(p.y*8.5+p.x*1.4)+.08*grit(floor(p*15.)));
     diffuseColor.rgb *= noise * mix(1.,.60,wetting);
   `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.83,.19,wetting);')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     float trace=(exp(-abs(p.x-21.4)*2.1)+exp(-abs(p.x-39.2)*2.1))*exp(-abs(p.y-72.3)*1.15);
     totalEmissiveRadiance+=wetting*jwNight*trace*vec3(.26,.136,.055);
    `);
 };
 const surface=block(new THREE.PlaneGeometry(east-west,2.73),asphalt,(west+east)/2,y,z);
 surface.rotation.x=-Math.PI/2;
 // Forty-eight small roadside grates/kerb detail, batched as one mesh, outside the public drive.
 const drain=block(new THREE.BoxGeometry(east-west,.056,.14),pavement,(west+east)/2,groundHeight(28,edge-.18)+.011,edge-.14);
 drain.name='Kitahama open drain edge';
 const grate=new THREE.InstancedMesh(new THREE.BoxGeometry(.04,.014,.16),iron,48),m=new THREE.Matrix4();
 for(let i=0;i<48;i++){const x=west+.26+i*.49;grate.setMatrixAt(i,m.makeTranslation(x,groundHeight(x,edge-.14)+.052,edge-.14));}
 grate.receiveShadow=true;root.add(grate);
 // Poles and plants are inside the private frontage, not the car or foot path.
 const poles=[21.4,39.2],strand=new THREE.MeshBasicMaterial({color:0x262728});
 function wire(x1,z1,x2,z2,h,sag){
  const a=new THREE.Vector3(x1,h,z1),b=new THREE.Vector3((x1+x2)/2,h-sag,(z1+z2)/2),c=new THREE.Vector3(x2,h,z2);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,b,c),18,.023,5),strand));
 }
 const lanterns=[];
 for(const [i,x] of poles.entries()){
  const g=groundHeight(x,71.6);
  block(new THREE.CylinderGeometry(.09,.15,6.6,10),pavement,x,g+3.3,71.55);
  block(new THREE.BoxGeometry(1.48,.088,.085),iron,x+.48,g+5.02,72);
  block(new THREE.BoxGeometry(.29,.12,.21),lampMaterial,x+.48,g+4.94,72.35);
  const light=new THREE.PointLight(0xffbd81,0,7,2);light.position.set(x+.48,g+4.72,72.35);root.add(light);lanterns.push(light);
  world.colliders.push({id:'kitahama-rain-pole',x,z:71.55,w:.29,d:.29,minY:g,height:g+6.6});
  wire(x,71.55,plots[i],68.9,5.5,.27);
 }
 for(const d of [-.32,0,.32])wire(poles[0],71.55+d,poles[1],71.55+d,6.24,1.2);
 for(const x of plots)for(const [dx,dz] of [[-2.65,-.35],[2.59,-.55],[2.1,-.66]]){
  const px=x+dx,pz=71.5+dz,gy=groundHeight(px,pz);
  block(new THREE.CylinderGeometry(.24,.17,.38,10),wood,px,gy+.19,pz);
  block(new THREE.IcosahedronGeometry(.43,1),leaf,px,gy+.55,pz).scale.set(.95,1.11,.85);
  world.colliders.push({id:'kitahama-rain-pot',x:px,z:pz,w:.45,d:.45,minY:gy,height:gy+.41});
 }
 return {root,update(day,raining){
  // Weather and time follow the town; no second sky, camera, clock, or renderer.
  const darkness=1-THREE.MathUtils.clamp(day,0,1);
  wet.value=raining?.96:.27;
  night.value=darkness;
  fronts.setSun(1-darkness);
  lampMaterial.color.setRGB(.72+2.1*darkness,.61+1.22*darkness,.47+.58*darkness);
  for(const lamp of lanterns)lamp.intensity=darkness*25;
 }};
}
