// Run from the repository root with TOWN_CHROMIUM_PATH set if needed.
// Exercise real scene targets at both panel sizes. No handset FPS claims:
// injected frame times drive the same governor as the live game.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';

const out=resolve(process.argv[2]||'output/retina'),root=resolve('.');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.TOWN_CHROMIUM_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={physicalDevice:false,views:[]};
try{
 for(const [name,width,height,dpr] of [['iPhone17',874,402,3],['iPadMini7',1133,744,2]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/WebGL.*(error|lost)|shader error|VALIDATE_STATUS/i.test(m.text()))errors.push(m.text());});
  await page.route('**/*',async r=>{
   const url=new URL(r.request().url()),path=resolve(root,'.'+decodeURIComponent(url.pathname));
   if(url.origin!=='http://town.test')return r.abort();
   if(url.pathname==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"></body>'});
   if(!path.startsWith(root+sep))return r.abort();
   try{await r.fulfill({body:await readFile(path),contentType:path.endsWith('.js')?'text/javascript':'application/octet-stream'});}
   catch{await r.fulfill({status:404});}
  });
  await page.goto('http://town.test/');
  const result=await page.evaluate(async()=>{
   const T=await import('/vendor/three.module.js');
   const {buildSakuraInterior}=await import('/src/world/interiors/sakura-interior.js');
   const {createInkPipeline}=await import('/src/render/ink-pipeline.js');
   const {applyCelShading}=await import('/src/render/cel.js');
   const {sunShadowBias}=await import('/src/render/sun-shadow.js');
   const {graphicsProfile,drawingDpr}=await import('/src/render/startup-recovery.js');
   const {createResolutionGovernor}=await import('/src/render/resolution-governor.js');
   const profile=graphicsProfile({mobile:true,ios:true,tablet:innerHeight>=700});
   const governor=createResolutionGovernor(profile);
   const renderer=new T.WebGLRenderer({antialias:false}),scene=new T.Scene(),camera=new T.PerspectiveCamera(60,innerWidth/innerHeight,.04,45);
   document.body.append(renderer.domElement);
   const room=new T.Group();scene.add(room);
   const shop=buildSakuraInterior({room,reg(){},action(){},exit(){}});
   await shop.ready();shop.updateLighting(720);
   applyCelShading(room);
   camera.position.set(-.2,1.48,3.3);camera.lookAt(1,1,-1.7);
   const sun=new T.DirectionalLight(0xffeddb,1.35);
   sun.position.set(-8,14,8);sun.castShadow=true;
   const r=profile.shadowRadius;
   Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r});sun.shadow.camera.updateProjectionMatrix();
   const bias=sunShadowBias(profile);sun.shadow.bias=bias.bias;sun.shadow.normalBias=bias.normalBias;
   sun.shadow.mapSize.set(profile.shadowSize,profile.shadowSize);
   scene.add(sun,new T.HemisphereLight(0xffefd7,0x8997aa,1.2));
   renderer.shadowMap.enabled=profile.shadows;renderer.shadowMap.type=T.PCFShadowMap;
   const pipeline=createInkPipeline(renderer,{...profile,inkOptions:{thickness:1.05,strength:.68,concaveAmount:.25},
    gradeOptions:{shadowTint:0xe0dcf0,lift:.045,saturation:1.08,warmth:.02,vignette:.05}});
   pipeline.setCamera(camera);pipeline.state.kikkou=true;
   const frames=[];
   let png;
   for(const [stage,fps,seconds] of [['start',60,0],['busy',22,28],['native',60,64]]){
    for(let i=0;i<fps*seconds;i++)governor.sample(1/fps);
    const ratio=drawingDpr({width:innerWidth,height:innerHeight,deviceDpr:devicePixelRatio,profile,scale:governor.scale});
    renderer.setDrawingBufferSize(innerWidth,innerHeight,ratio);
    pipeline.render(()=>renderer.render(scene,camera));
    const gl=renderer.getContext();
    frames.push({stage,width:pipeline.width,height:pipeline.height,shadow:sun.shadow.map.width,error:gl.getError(),lost:gl.isContextLost()});
    if(stage==='native')png=renderer.domElement.toDataURL();
   }
   const {hdr,samples,ink,grade,fxaa}=pipeline.state;
   pipeline.dispose();shop.dispose();renderer.dispose();
   return {frames,hdr,samples,ink,grade,fxaa,png};
  });
  const {png,...stats}=result;
  await writeFile(resolve(out,name+'.png'),Buffer.from(png.split(',')[1],'base64'));
  console.log(name,stats);
  assert.deepEqual(errors,[]);
  const [start,busy,native]=stats.frames;
  assert.ok(busy.width<start.width&&start.width<native.width);
  assert.deepEqual([native.width,native.height],[width*dpr,height*dpr]);
  assert.ok(stats.frames.every(f=>!f.lost&&!f.error&&f.shadow===1536));
  assert.ok(stats.hdr&&stats.samples===4&&stats.ink&&stats.grade&&stats.fxaa);
  report.views.push({name,...stats});
  await page.close();
 }
 await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2));
}finally{await browser.close();}
