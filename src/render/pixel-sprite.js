import * as THREE from '../../vendor/three.module.js';
/**
 * The Blåhaj look (the owner, 27 November 2026, of kuraneko1.github.io/blahaj-kikkou-3d: "I want the same style as the
 * shark"), for a creature of the town: its 3D body is drawn small, into a picture of its own (`dots` square over `span`
 * metres), in the town's flat tones and by the town's lights, `fps` times a second as the shark is; the picture stands in
 * the town facing the camera, its dots shown square and an ink line one dot wide drawn round the outline. The body is on a
 * layer of its own (`layer`) that only the picture's camera sees. That camera crops the real view projection so paws,
 * bills and same-world food keep their perspective through the picture. Used by Tama (world/tama.js) and the gulls
 * (world/gulls.js).
 */
export const PIXEL_INK=0x231d2b;
export function pixelSprite(root,{name='Drawn creature',dots=72,span=.84,fps=24,layer=30,centre=[0,0,0],forward=.45,far=90,ink=PIXEL_INK}={}){
 const target=new THREE.WebGLRenderTarget(dots,dots,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false,depthBuffer:true});
 const lenses={perspective:new THREE.PerspectiveCamera(),orthographic:new THREE.OrthographicCamera()};let lens=lenses.perspective;
 for(const view of Object.values(lenses)){view.layers.set(layer);view.matrixAutoUpdate=false;}
 root.traverse(o=>o.layers.set(layer));
 const material=new THREE.ShaderMaterial({transparent:true,depthWrite:true,
  uniforms:{map:{value:target.texture},texel:{value:1/dots},ink:{value:new THREE.Color(ink)}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D map;uniform float texel;uniform vec3 ink;varying vec2 vUv;
   void main(){vec2 at=(floor(vUv/texel)+.5)*texel;vec4 c=texture2D(map,at);
    if(c.a<.5){float n=max(max(texture2D(map,at+vec2(texel,0.)).a,texture2D(map,at-vec2(texel,0.)).a),max(texture2D(map,at+vec2(0.,texel)).a,texture2D(map,at-vec2(0.,texel)).a));
     if(n<.5)discard;gl_FragColor=vec4(ink,1.);}else gl_FragColor=vec4(c.rgb,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
 const card=new THREE.Mesh(new THREE.PlaneGeometry(span,span),material);card.name=name;card.frustumCulled=false;
 // Its shader draws its own one-dot ink. This is the creature's picture, not an extruded hull: tagging it `outline`
 // makes the whole-World Kikkou beauty pass hide the animal. Skip only the ID material, preserving the visible card.
 material.userData.noInk=true;card.userData.pixelSprite=true;card.userData.dynamicProp=true;
 const at=new THREE.Vector3(),look=new THREE.Vector3(),offset=new THREE.Vector3(...centre),viewAt=new THREE.Vector3(),worldCardAt=new THREE.Vector3(),parentScale=new THREE.Vector3(),viewQ=new THREE.Quaternion(),parentQ=new THREE.Quaternion(),right=new THREE.Vector3(),up=new THREE.Vector3(),middle=new THREE.Vector3(),edge=new THREE.Vector3(),crop=new THREE.Matrix4();let drawn=-1,lit=null;
 card.onBeforeRender=(renderer,scene,camera)=>{
  root.updateWorldMatrix(true,true);at.copy(offset).applyMatrix4(root.matrixWorld);camera.getWorldDirection(look);camera.getWorldPosition(viewAt);camera.getWorldQuaternion(viewQ);
  const d=viewAt.distanceTo(at);
  // Keep the picture in front of the ground while preserving its projected
  // centre and size. Off-axis perspective views must move along the actual
  // view ray; a shift along look alone drifts away from real held food.
  const depth=at.clone().sub(viewAt).dot(look),perspective=camera.isPerspectiveCamera===true,toward=Math.max(0,Math.min(forward,depth*.5));
  const size=perspective&&depth>0?(depth-toward)/depth:1;
  if(perspective)worldCardAt.copy(at).sub(viewAt).multiplyScalar(size).add(viewAt);
  else worldCardAt.copy(at).addScaledVector(look,-toward);
  if(card.parent){
   // The same bird can enter the rotated, shared shop frame. World billboard
   // coordinates are not local coordinates in that frame.
   card.parent.updateWorldMatrix(true,false);card.position.copy(worldCardAt);card.parent.worldToLocal(card.position);
   card.parent.getWorldQuaternion(parentQ);card.quaternion.copy(parentQ.invert()).multiply(viewQ);
   card.parent.getWorldScale(parentScale);card.scale.set(size/parentScale.x,size/parentScale.y,size/parentScale.z);
  }else{card.position.copy(worldCardAt);card.quaternion.copy(viewQ);card.scale.setScalar(size);}
  card.updateMatrixWorld(true);
  if(scene.overrideMaterial||d>far||depth<=0)return;
  const now=performance.now()/1000;if(now-drawn<1/fps)return;drawn=now;
  // The town's lights light it: they are let onto its layer once.
  if(lit!==scene){scene.traverse(o=>{if(o.isLight)o.layers.enable(layer);});lit=scene;}
  // Crop the actual main projection to the span-square at this creature.
  // A separate orthographic portrait loses perspective and moves the visible
  // bill away from the same-world fish/package at close or off-axis angles.
  // This also retains view offsets/zoom rather than approximating a new FOV.
  middle.copy(at).project(camera);right.set(1,0,0).applyQuaternion(viewQ);up.set(0,1,0).applyQuaternion(viewQ);
  const halfX=edge.copy(at).addScaledVector(right,span/2).project(camera).x-middle.x;
  const halfY=edge.copy(at).addScaledVector(up,span/2).project(camera).y-middle.y;
  crop.set(1/halfX,0,0,-middle.x/halfX,0,1/halfY,0,-middle.y/halfY,0,0,1,0,0,0,0,1);
  lens=perspective?lenses.perspective:lenses.orthographic;
  lens.position.copy(viewAt);lens.quaternion.copy(viewQ);lens.matrix.copy(camera.matrixWorld);lens.updateMatrixWorld(true);
  lens.near=camera.near;lens.far=camera.far;lens.projectionMatrix.multiplyMatrices(crop,camera.projectionMatrix);lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();
  const previous=renderer.getRenderTarget(),clear=renderer.getClearColor(new THREE.Color()),alpha=renderer.getClearAlpha(),bg=scene.background,fog=scene.fog,
   shadows=renderer.shadowMap.autoUpdate,auto=renderer.autoClear;
  try{scene.background=null;scene.fog=null;renderer.shadowMap.autoUpdate=false;renderer.autoClear=true;
   renderer.setRenderTarget(target);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(scene,lens);}
  finally{renderer.setRenderTarget(previous);renderer.setClearColor(clear,alpha);scene.background=bg;scene.fog=fog;renderer.shadowMap.autoUpdate=shadows;renderer.autoClear=auto;}
 };
 return {card,target,get lens(){return lens;}};
}
