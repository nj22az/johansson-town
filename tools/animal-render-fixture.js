// Source-module visibility fixture, not a boot of the game or evidence of its published site.
// The animals, sprite shader, cel conversion and ink pipeline are the production modules.
import * as THREE from '../vendor/three.module.js';
import {buildTama,TAMA_SPRITE} from '../src/world/tama.js';
import {buildGulls,GULLS} from '../src/world/gulls.js';
import {PIXEL_INK} from '../src/render/pixel-sprite.js';
import {applyCelShading} from '../src/render/cel.js';
import {createInkPipeline} from '../src/render/ink-pipeline.js';
import {CAMERA_DEFAULTS} from '../src/input/camera-controls.js';
import {groundHeight} from '../src/world/layout.js';

const SCOPE='SOURCE MODULE SCENE RENDER — not published-site or full-world verification';
const CASES=new Set(['tama-sit','tama-sleep','tama-walk','gull-flap','gull-glide']);
const VIEWS=new Set(['gameplay','front','three-quarter','side','near','offaxis']);
let renderer=null,pipeline=null,lightLooks=null;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));

function graphics(viewport){
 if(!renderer){
  renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;
  renderer.toneMappingExposure=1;renderer.setPixelRatio(1);renderer.info.autoReset=false;
  renderer.shadowMap.enabled=false;document.body.append(renderer.domElement);
 }
 renderer.setSize(viewport.width,viewport.height,false);
 const mobile=viewport.width<600;
 if(!pipeline||lightLooks!==mobile){
  pipeline?.dispose();lightLooks=mobile;
  pipeline=createInkPipeline(renderer,{superScale:1,samples:0,fxaa:true,lightLooks:mobile});
  pipeline.setLook('none');
 }
 pipeline.state.ink=true;pipeline.state.grade=true;
 return {renderer,pipeline};
}

function subjectFor(caseId,scene){
 const world={group:new THREE.Group()};scene.add(world.group);
 if(caseId.startsWith('tama-')){
  const tama=buildTama(world);
  if(caseId==='tama-walk'){
   tama.tick(0,0,569.5);
   for(let f=1;f<=60*33;f++)tama.tick(1/60,f/60,569.5+f/3600);
  }else tama.tick(0,1,caseId==='tama-sleep'?700:420);
  const shadow=world.group.children.find(o=>o.name==='Tama’s shadow');
  return {world,root:tama.cat.root,drawn:tama.sprite,targets:[tama.sprite.target],shadow,centre:TAMA_SPRITE.centre,
   kind:'Tama',state:{spot:tama.state.spot,mode:tama.state.mode,minutes:tama.state.minutes},
   native:{dots:TAMA_SPRITE.dots,span:TAMA_SPRITE.span,fps:TAMA_SPRITE.fps,layer:TAMA_SPRITE.layer},
   posing:'Actual buildTama tick/day/route. No animal placement or rig override.'};
 }
 const gulls=buildGulls(world),time=caseId==='gull-flap'?1:5;
 gulls.update(time);const bird=gulls.birds[0];
 for(const other of gulls.birds.slice(1)){other.root.visible=false;other.drawn.card.visible=false;}
 return {world,root:bird.root,drawn:bird.drawn,targets:gulls.birds.map(b=>b.drawn.target),shadow:null,centre:[0,0,0],kind:'Harbour gull (umineko)',
  state:{bird:0,time,flapCycle:time%GULLS.flap.cycle},native:{dots:56,span:1.4,fps:24,layer:GULLS.layers[0]},
  posing:'Actual buildGulls/update orbit. Other three birds are isolated out of this source-scene diagnostic, not moved.'};
}

function cameraFor(subject,view,viewport){
 subject.root.updateWorldMatrix(true,true);
 const anchor=new THREE.Vector3(...subject.centre).applyMatrix4(subject.root.matrixWorld);
 const floor=groundHeight(anchor.x,anchor.z),yaw=subject.root.getWorldQuaternion(new THREE.Quaternion());
 const facing=new THREE.Vector3(0,0,1).applyQuaternion(yaw),base=Math.atan2(facing.x,facing.z);
 const camera=new THREE.PerspectiveCamera(CAMERA_DEFAULTS.fov,viewport.width/viewport.height,.15,640);
 const cat=subject.kind==='Tama';
 // From a standing eye the flying bird needs a wider harbour view: its ground
 // reference then remains below the horizon, rather than the entire frame being sky.
 let turn=Math.PI/4,distance=cat?1.8:14;
 if(view==='front')turn=0;
 if(view==='side')turn=Math.PI/2;
 if(view==='near')distance=cat?.6:1.6;
 const diagnostic=view!=='gameplay'&&view!=='offaxis';
 const eye=diagnostic?anchor.y+(view==='near'?.2:.35):floor+1.7;
 camera.position.set(anchor.x+Math.sin(base+turn)*distance,eye,anchor.z+Math.cos(base+turn)*distance);
 const aim=anchor.clone();
 if(view==='offaxis'){
  // Move the aim, not the animal: it tests the existing card's off-axis placement.
  const right=new THREE.Vector3(Math.cos(base+turn),0,-Math.sin(base+turn));aim.addScaledVector(right,distance*.22);
 }
 camera.lookAt(aim);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 return {camera,anchor,floor,description:diagnostic?'Diagnostic close view using the actual game perspective settings.':'Standing-eye source-scene view using the actual game perspective settings.'};
}

function canvasPixels(canvas){
 const copy=document.createElement('canvas');copy.width=canvas.width;copy.height=canvas.height;
 const c=copy.getContext('2d',{willReadFrequently:true});c.drawImage(canvas,0,0);
 return c.getImageData(0,0,copy.width,copy.height).data;
}
function difference(a,b){
 let changed=0,total=0;
 for(let i=0;i<a.length;i+=4){const d=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);total+=d;if(d>18)changed++;}
 return {changedPixels:changed,meanRgbDifference:total/(a.length/4*3)};
}
function exactDifference(a,b){let n=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i])n++;return n;}
function readTarget(target){
 const pixels=new Uint8Array(target.width*target.height*4);
 renderer.readRenderTargetPixels(target,0,0,target.width,target.height,pixels);return pixels;
}
function nativeImage(target,pixels){
 const canvas=document.createElement('canvas');canvas.width=target.width;canvas.height=target.height;
 const context=canvas.getContext('2d'),image=context.createImageData(target.width,target.height);
 for(let y=0;y<target.height;y++)image.data.set(pixels.subarray(y*target.width*4,(y+1)*target.width*4),(target.height-1-y)*target.width*4);
 context.putImageData(image,0,0);return canvas.toDataURL('image/png');
}
function alphaStats(pixels,width,height){
 let opaque=0,ink=0,minX=width,minY=height,maxX=-1,maxY=-1;
 const rgb=[PIXEL_INK>>16&255,PIXEL_INK>>8&255,PIXEL_INK&255];
 for(let i=0;i<pixels.length;i+=4){
  if(pixels[i+3]<128)continue;opaque++;const x=(i/4)%width,y=Math.floor(i/4/width);
  minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
  if(rgb.every((v,k)=>Math.abs(v-pixels[i+k])<=3))ink++;
 }
 return {opaquePixels:opaque,inkColourPixels:ink,bounds:maxX<0?null:{minX,minY,maxX,maxY},width,height};
}
function disposeScene(scene,targets){
 const geometries=new Set(),materials=new Set();scene.traverse(o=>{
  if(o.geometry)geometries.add(o.geometry);
  for(const m of [].concat(o.material||[])){materials.add(m);if(m.userData?.celFrom)materials.add(m.userData.celFrom);}
 });
 for(const target of targets)target.dispose();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();scene.clear();
 renderer.renderLists.dispose();
}

/** Serial, static source poses. This does not claim to be unpaused motion or full-game evidence. */
export async function captureAnimalPair({caseId,view='gameplay',viewport,context='alone'}){
 if(!CASES.has(caseId)||!VIEWS.has(view)||!['alone','ground'].includes(context))throw Error('Unknown animal capture state');
 if(!Number.isInteger(viewport?.width)||!Number.isInteger(viewport?.height)||viewport.width<200||viewport.height<200)throw Error('Invalid viewport');
 graphics(viewport);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xb8dce9);
 scene.add(new THREE.HemisphereLight(0xffffff,0xb7b1c0,2.1));
 const sun=new THREE.DirectionalLight(0xfff7e8,2.2);sun.position.set(2,8,4);scene.add(sun);
 const subject=subjectFor(caseId,scene),{camera,anchor,floor,description}=cameraFor(subject,view,viewport);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(80,80).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0xb8b29b}));
 ground.name='Neutral diagnostic ground at layout groundHeight';ground.position.set(anchor.x,floor,anchor.z);ground.visible=context==='ground';scene.add(ground);
 if(subject.shadow)subject.shadow.visible=context==='ground';
 const cel=applyCelShading(scene);scene.updateMatrixWorld(true);pipeline.setCamera(camera);
 const draw=r=>r.render(scene,camera),capture=async mode=>{
  pipeline.state.kikkou=mode;renderer.info.reset();
  // Let pixelSprite's production 24 fps gate draw the static body afresh.
  await pause(50);pipeline.render(draw);return {png:renderer.domElement.toDataURL('image/png'),pixels:canvasPixels(renderer.domElement),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};
 };
 try{
  const off=await capture(false);subject.drawn.card.visible=false;const offAbsent=await capture(false);subject.drawn.card.visible=true;
  const on=await capture(true);subject.drawn.card.visible=false;const onAbsent=await capture(true);subject.drawn.card.visible=true;
  // Read the actual ID pass. With and without a noInk card its pixels must agree;
  // this detects an ID rectangle without merely trusting an object/material flag.
  await capture('ids');const idTarget=globalThis.__JOHANSSON_KIKKOU__?.target;
  if(!idTarget)throw Error('The real pipeline did not expose its ID target');
  const idsWith=readTarget(idTarget);subject.drawn.card.visible=false;await capture('ids');const idsWithout=readTarget(idTarget);subject.drawn.card.visible=true;
  // This raw image is the actual pixelSprite card shader, before post-processing.
  // Its transparent exterior and exact PIXEL_INK pixels reveal its own one-dot ink.
  ground.visible=false;if(subject.shadow)subject.shadow.visible=false;scene.background=null;
  renderer.setRenderTarget(null);renderer.setClearColor(0,0);renderer.autoClear=true;
  await pause(50);renderer.clear();renderer.render(scene,camera);
  const raw=renderer.domElement.toDataURL('image/png'),rawPixels=canvasPixels(renderer.domElement),nativePixels=readTarget(subject.drawn.target);
  const offVisible=difference(off.pixels,offAbsent.pixels),onVisible=difference(on.pixels,onAbsent.pixels),idBytesChanged=exactDifference(idsWith,idsWithout);
  const rawStats=alphaStats(rawPixels,viewport.width,viewport.height),nativeStats=alphaStats(nativePixels,subject.drawn.target.width,subject.drawn.target.height);
  const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info'),driver=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),glError=gl.getError();
  const checks=[
   {name:'actual colour sprite visible with Kikkou off',ok:offVisible.changedPixels>=16,...offVisible},
   {name:'actual colour sprite visible with Kikkou on',ok:onVisible.changedPixels>=16,...onVisible},
   {name:'native body render target is populated',ok:nativeStats.opaquePixels>=8,opaquePixels:nativeStats.opaquePixels},
   {name:'actual card shader retains PIXEL_INK pixels',ok:rawStats.inkColourPixels>=1,inkColourPixels:rawStats.inkColourPixels},
   {name:'card contributes no ID rectangle',ok:idBytesChanged===0,idBytesChanged},
   {name:'main view uses the game perspective defaults',ok:camera.isPerspectiveCamera&&camera.fov===CAMERA_DEFAULTS.fov},
   {name:'WebGL completed without an error or context loss',ok:glError===0&&!gl.isContextLost(),glError},
  ];
  return {scope:SCOPE,images:{off:off.png,on:on.png,raw,native:nativeImage(subject.drawn.target,nativePixels)},checks,
   metrics:{offVisible,onVisible,idBytesChanged,raw:rawStats,native:nativeStats,offCalls:off.calls,onCalls:on.calls,offTriangles:off.triangles,onTriangles:on.triangles,cel,
    renderer:{softwareExpected:true,driver,softwareObserved:/swiftshader|llvmpipe|software/i.test(driver),dpr:1,superScale:1,samples:0,fxaa:true,shadowMaps:false,outputColorSpace:renderer.outputColorSpace,toneMapping:renderer.toneMapping}},
   camera:{type:camera.type,fov:camera.fov,near:camera.near,far:camera.far,aspect:camera.aspect,position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),anchor:anchor.toArray(),description,
    spriteLens:{type:subject.drawn.lens.type,position:subject.drawn.lens.position.toArray(),projection:subject.drawn.lens.projectionMatrix.elements}},
   subject:{caseId,kind:subject.kind,state:subject.state,rootPosition:subject.root.getWorldPosition(new THREE.Vector3()).toArray(),native:subject.native,posing:subject.posing,
    isolation:'Actual source builder, no full town. Neutral ground is a diagnostic plane at actual layout height. Other gulls are hidden only in this isolated fixture.',
    nativeImage:'Native body render-target readback before the card adds its own pixel ink; raw linear target colours, not a final screenshot.',
    context,groundHeight:floor,shadowHasHullFlag:!!subject.shadow?.userData.outline,cardHasHullFlag:!!subject.drawn.card.userData.outline,cardNoInk:!!subject.drawn.card.material.userData.noInk},
  };
 }finally{disposeScene(scene,subject.targets);}
}

export function disposeAnimalRenderFixture(){pipeline?.dispose();pipeline=null;lightLooks=null;renderer?.dispose();renderer?.forceContextLoss();renderer?.domElement.remove();renderer=null;}
