import * as THREE from '../../vendor/three.module.js';

/**
 * The street when it rains: darker all over, with puddles that hold the sky, broken by the grit.
 *
 * Rain used to change the ground's roughness and nothing else, which the cel look does not show, so a rainy night
 * looked like a dry one. The driving-towns skill asks for a wet road whose reflections are "broken by aggregate and
 * dry patches". This is one sheet over the paved ground's upward faces (ground-build.js), laid a hair over it and
 * drawn with polygon offset like the lamp pools: a darkening wash everywhere, and in the low spots a puddle that shows
 * the sky's colour, speckled where the stones break its surface. It is MeshBasic, so the cel pass leaves it alone, and
 * it is hidden in dry weather, so it costs nothing then.
 *
 * At night the puddles go dark blue and the lamp and doorway pools (light-pools.js) are brightened while it rains,
 * which is how a wet street reads at night: the light on it, not the water.
 */
export const WET=Object.freeze({lift:.012,daySky:0x9aa8b4,nightSky:0x47536e,puddleScale:.32,puddle:[.63,.7],wash:.2,pool:.6});

const shared={sky:{value:new THREE.Color(WET.daySky)},wet:{value:0}};
const day=new THREE.Color(WET.daySky),night=new THREE.Color(WET.nightSky);

/** The puddles' sky by the clock's night glow (dusk.js windowGlow): 0 day, 1 night. */
export function setWetSky(glow){const g=Math.max(0,Math.min(1,glow||0));shared.sky.value.copy(day).lerp(night,g);}
export const wetSky=()=>shared.sky.value.clone();

/** Upward faces of the given meshes, in the meshes' parent's space, lifted by WET.lift. */
export function upwardFaces(meshes,{minNormalY=.9,lift=WET.lift}={}){
 const out=[],a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3(),e1=new THREE.Vector3(),e2=new THREE.Vector3();
 for(const mesh of meshes){
  if(!mesh?.geometry?.attributes?.position)continue;
  mesh.updateMatrix();
  const pos=mesh.geometry.attributes.position,index=mesh.geometry.index,count=index?index.count:pos.count;
  for(let i=0;i<count;i+=3){
   const ia=index?index.getX(i):i,ib=index?index.getX(i+1):i+1,ic=index?index.getX(i+2):i+2;
   a.fromBufferAttribute(pos,ia).applyMatrix4(mesh.matrix);b.fromBufferAttribute(pos,ib).applyMatrix4(mesh.matrix);c.fromBufferAttribute(pos,ic).applyMatrix4(mesh.matrix);
   n.crossVectors(e1.subVectors(b,a),e2.subVectors(c,a));const len=n.length();if(len<1e-9)continue;
   if(n.y/len<minNormalY)continue;
   out.push(a.x,a.y+lift,a.z,b.x,b.y+lift,b.z,c.x,c.y+lift,c.z);
  }
 }
 return out;
}

/** The wet sheet's material: one for the town. */
let one=null;
export function wetGroundMaterial(){
 if(one)return one;
 const material=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,fog:true});
 material.name='wet ground';material.userData.wetGround=true;
 material.onBeforeCompile=shader=>{
  shader.uniforms.uWetSky=shared.sky;shader.uniforms.uWet=shared.wet;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vWetXZ;')
   .replace('#include <project_vertex>','#include <project_vertex>\nvWetXZ=(modelMatrix*vec4(transformed,1.0)).xz;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
uniform vec3 uWetSky;
uniform float uWet;
varying vec2 vWetXZ;
float wetHash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float wetNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(wetHash(i),wetHash(i+vec2(1,0)),f.x),mix(wetHash(i+vec2(0,1)),wetHash(i+vec2(1,1)),f.x),f.y);}
`).replace('vec4 diffuseColor = vec4( diffuse, opacity );',`
vec2 wp=vWetXZ*${WET.puddleScale.toFixed(3)};
float n=wetNoise(wp)*.65+wetNoise(wp*3.1+7.3)*.35;
float puddle=smoothstep(${WET.puddle[0].toFixed(3)},${WET.puddle[1].toFixed(3)},n);
// The grit: stones standing out of the water, and dry patches where the ground is high.
float grit=wetHash(floor(vWetXZ*42.));
puddle*=mix(.7,1.,smoothstep(.1,.3,grit));
float dry=smoothstep(.22,.12,n);
vec3 wash=vec3(.05,.06,.08);
vec3 wetRGB=mix(wash,uWetSky,puddle);
float wetA=mix(${WET.wash.toFixed(3)}*(1.-dry*.8),${WET.pool.toFixed(3)},puddle)*uWet;
vec4 diffuseColor = vec4( wetRGB, wetA );`);
 };
 material.customProgramCacheKey=()=>'wet-ground-1';
 return one=material;
}

/**
 * Lays the wet sheet over `meshes` (built lazily, on the first rain) and shows or hides it.
 * @param {THREE.Object3D} parent the meshes' parent
 * @param {THREE.Mesh[]} meshes paved ground (road, lane, pavers, concrete, quay)
 */
export function createWetGround(parent,meshes,{name='Wet ground'}={}){
 let mesh=null;
 function build(){
  const positions=upwardFaces(meshes);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.computeVertexNormals();g.computeBoundingSphere();
  mesh=new THREE.Mesh(g,wetGroundMaterial());mesh.name=name;mesh.renderOrder=2;
  mesh.raycast=()=>{};mesh.castShadow=mesh.receiveShadow=false;
  mesh.userData.dynamicProp=true;mesh.userData.walkSurface=false;mesh.userData.wetGround=true;mesh.visible=false;
  parent.add(mesh);
  return mesh;
 }
 return {
  get mesh(){return mesh;},
  setWet(wet){
   if(wet&&!mesh)build();
   shared.wet.value=wet?1:0;
   if(mesh)mesh.visible=!!wet;
  },
 };
}
