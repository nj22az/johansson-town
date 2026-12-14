import * as T from '../vendor/three.module.js';
import {sky} from './sky.js';
import {road} from './road.js';
import {buildProps} from './props.js';
import {buildArchitecture} from './architecture.js';
const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,innerWidth/innerHeight,.055,190);
const renderer=new T.WebGLRenderer({powerPreference:'high-performance'}),canvas=renderer.domElement;
document.body.prepend(canvas);
const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType;
const center=z=>2.3*Math.sin(z*.068)+.032*z;
let seed=1997;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
sky(T,renderer,scene,type);
scene.fog=new T.FogExp2(0x878cac,.016);
const ambient=new T.HemisphereLight(0x8bb3ff,0x9f8f89,.59);scene.add(ambient);
const sun=new T.DirectionalLight(0xffb574,.67);sun.position.set(-9,8,-19);scene.add(sun,sun.target);
const lamps=[0,-15,-31,-45,-60,-74].map((z,i)=>new T.Vector3(center(z)+(i%2?-1:1)*1.35,4.65,z));
function point(c,i,r){const p=new T.PointLight(c,i,r);scene.add(p);return p;}
const near=[point(0xffb26a,26,10),point(0xffb26a,26,10)];
const porches=[point(0xffa45b,2.3,5),point(0xffa45b,2.3,5)];
for(const s of [-1,1]){
 const h=new T.SpotLight(0xffe8c4,28,17,.45,.73);
 h.position.set(center(-48)+.65+s*.52,.68,-46.15);
 h.target.position.set(h.position.x,.03,-40);scene.add(h,h.target);
}
const houses=buildArchitecture({THREE:T,scene,center,rand});
buildProps({THREE:T,scene,center,rand});
// Offline-style diffuse radiosity approximation: convert authored emissive openings
// into a low-frequency irradiance field on nearby opaque surfaces in world space.
// Visible from both cameras, with no extra pass or per-window dynamic light budget.
scene.traverse(o=>{
 if(!o.isInstancedMesh||!o.material.isMeshStandardMaterial||o.material.userData.bounced)return;
 const m=o.material;m.userData.bounced=true;
 m.onBeforeCompile=s=>{
  s.vertexShader="varying vec3 lanePt;\n"+s.vertexShader.replace('#include <project_vertex>',
  '#include <project_vertex>\nlanePt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader="varying vec3 lanePt;\n"+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  float laneDX=lanePt.x-2.3*sin(lanePt.z*.068)-.032*lanePt.z;
  float passage=mod(lanePt.z-6.-sign(laneDX)*.9+4.,8.)-4.;
  vec3 v=vec3(abs(laneDX)-2.68,lanePt.y-1.65,passage);
  float a=1.-.48*exp(-max(0.,lanePt.y)*2.4);
  reflectedLight.indirectDiffuse*=a;
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*(vec3(.34,.135,.05)/(1.+dot(v,v))
   + vec3(.035,.033,.07)*exp(-abs(lanePt.y-.8)*.72));`);
 };
});
const entries=(houses?.lights||[]).map(({x,y,z})=>new T.Vector3(x,y,z));
if(!entries.length)for(let z=6;z>=-74;z-=8)for(const s of [-1,1])entries.push(new T.Vector3(center(z)+s*2.53,1.6,z+s*.9));
const pool=(list,lights)=>{list.sort((a,b)=>a.distanceToSquared(camera.position)-b.distanceToSquared(camera.position));lights.forEach((l,i)=>l.position.copy(list[i]||list[0]));};
const reflection=new T.WebGLRenderTarget(1,1,{type,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
const frame=new T.WebGLRenderTarget(1,1,{type,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
const planeCam=camera.clone(),M=new T.Matrix4(),ground=road(T,scene,center,reflection,M);
const quadScene=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
const post=new T.ShaderMaterial({uniforms:{frame:{value:frame.texture},tick:{value:0},exposure:{value:1.}},
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D frame;varying vec2 st;uniform float tick;uniform float exposure;
 vec3 filmlight(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){
 vec2 p=st-.5; float d=dot(p,p);
 vec2 uv=p*(.982+.068*d)+.5;
 vec3 c=texture2D(frame,uv).rgb;
 vec3 bloom=max(textureLod(frame,uv,4.).rgb-.69,0.)*.14+max(textureLod(frame,uv,6.).rgb-.44,0.)*.08;
 float y=dot(textureLod(frame,vec2(.5),12.).rgb,vec3(.2126,.7152,.0722));
 c=(c+bloom)*clamp(.31/(.16+y),.68,1.48)*exposure;
 c=filmlight(c*(1.-.81*d));
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy+tick,vec2(.06711056,.00583715))))-.5;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=grain*.027;}`});
quadScene.add(new T.Mesh(new T.PlaneGeometry(2,2),post));
function resize(){
 const scale=Math.min(devicePixelRatio,1460/Math.max(innerWidth,innerHeight),1.5);
 renderer.setPixelRatio(scale);renderer.setSize(innerWidth,innerHeight);
 frame.setSize(canvas.width,canvas.height);reflection.setSize(Math.round(canvas.width*.60),Math.round(canvas.height*.60));
 camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?81:64;camera.updateProjectionMatrix();
}
resize();addEventListener('resize',resize);
let z=4,x=center(z),yaw=.125,pitch=.048,step=0,drive=0,side=0,t=0;
const keys=new Set(),touch=new Map(),stick=document.querySelector('#stick');
const clamp=T.MathUtils.clamp;
function hide(){document.body.classList.add('away');}
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
addEventListener('keydown',e=>{keys.add(e.code);hide();if(e.code==='Escape')document.querySelector('#exit').click()});
addEventListener('keyup',e=>keys.delete(e.code));
let sx=0,sy=0;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);hide();const isStick=e.pointerType!=='mouse'&&e.clientX<innerWidth*.44;
 touch.set(e.pointerId,{x:e.clientX,y:e.clientY,isStick});if(isStick)Object.assign(stick.style,{display:'block',left:e.clientX-52+'px',top:e.clientY-52+'px'});};
canvas.onpointermove=e=>{const a=touch.get(e.pointerId);if(!a)return;
 const dx=e.clientX-a.x,dy=e.clientY-a.y;
 if(a.isStick){sx=clamp(dx/42,-1,1);sy=clamp(-dy/42,-1,1);stick.firstChild.style.transform='translate('+sx*37+'px,'+-sy*37+'px)';}
 else{yaw-=dx*.0032;pitch=clamp(pitch-dy*.0032,-1.42,1.4);a.x=e.clientX;a.y=e.clientY;}};
canvas.onlostpointercapture=e=>{if(touch.get(e.pointerId)?.isStick){sx=sy=0;stick.style.display='none';}touch.delete(e.pointerId);};
addEventListener('blur',()=>{keys.clear();sx=sy=0;touch.clear();stick.style.display='none'});
const down=(...list)=>+list.some(k=>keys.has(k));
function update(dt){
 t+=dt;
 yaw+=dt*1.48*(down('ArrowLeft')-down('ArrowRight'));
 let u=sy+down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),v=sx+down('KeyD')-down('KeyA');
 const k=(down('ShiftLeft')?3.6:1.74)/Math.max(1,Math.hypot(u,v));
 drive=T.MathUtils.damp(drive,k*u,10,dt);side=T.MathUtils.damp(side,k*v,10,dt);
 const Z=clamp(z-(Math.cos(yaw)*drive+Math.sin(yaw)*side)*dt,-68,7.5);
 const X=clamp(x+(Math.cos(yaw)*side-Math.sin(yaw)*drive)*dt,center(Z)-1.82,center(Z)+1.82);
 const inCar=(xx,zz)=>Math.abs(xx-center(-48)-.65)<1.23&&Math.abs(zz+48)<2.3;
 if(!inCar(x,Z))z=Z;if(!inCar(X,z))x=X;
 const speed=Math.hypot(side,drive),amp=reduce.matches?0:Math.min(speed/1.65,1);step+=dt*speed*4.45;
 camera.position.set(x+.018*Math.sin(step)*amp,1.604+.018*Math.sin(2*step)*amp,z);
 camera.rotation.set(pitch+.0025*Math.cos(2*step)*amp,yaw,.003*Math.sin(step)*amp,'YXZ');
}
function render(){
 pool(lamps,near);pool(entries,porches);
 planeCam.copy(camera);planeCam.position.y*=-1;planeCam.rotation.x*=-1;planeCam.rotation.z*=-1;planeCam.updateMatrixWorld();
 M.multiplyMatrices(planeCam.projectionMatrix,planeCam.matrixWorldInverse);
 ground.visible=false;renderer.setRenderTarget(reflection);renderer.render(scene,planeCam);
 ground.visible=true;renderer.setRenderTarget(frame);renderer.render(scene,camera);
 post.uniforms.tick.value=Math.floor(t*24)%113;
 renderer.setRenderTarget(null);renderer.render(quadScene,ortho);
}
let last=performance.now();
function loop(now){let dt=clamp((now-last)/1000,0,.092);last=now;update(dt);render();requestAnimationFrame(loop);}
window.render_game_to_text=()=>JSON.stringify({x,z,yaw,pitch,eye:camera.position.y,axis:'Y up; looking -Z at zero yaw',hdr:type===T.HalfFloatType,meshes:scene.children.length});
window.advanceTime=ms=>{for(let i=0;i<ms;i+=16.66)update(Math.min(16.66,ms-i)/1000);render();};
document.querySelector('footer').textContent=matchMedia('(pointer:coarse)').matches?'Left thumb to walk · Drag right to look':'WASD to walk  ·  Drag to look  ·  Esc to return';
update(0);render();requestAnimationFrame(loop);
