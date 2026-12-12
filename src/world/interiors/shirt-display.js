import {blossom,leaf,alohaDyes} from '../../avatars/garment.js';
import * as T from '../../../vendor/three.module.js';
import {SHIRTS} from '../../commerce/harbour-threads.js';

// Face the aisle. Two samples hang on pegs above the baseboard, between
// the copier and the chiller, with the prices printed on swing tags.
export const samples=SHIRTS.filter(s=>['lagoon','shell'].includes(s.id));
function printSample(mesh,fit){
 const c=document.createElement('canvas');c.width=c.height=512;
 const ctx=c.getContext('2d'),dyes=alohaDyes(fit);
 ctx.fillStyle=fit.topColour;ctx.fillRect(0,0,512,512);
 for(const [x,y,r] of [[152,352,67],[334,264,44],[376,326,23],[67,163,32],[443,151,35],[300,452,38],[198,213,28],[340,92,24],[85,255,18]]){
  for(const angle of [1.1,2.1]){
   ctx.save();ctx.translate(x,y);ctx.rotate(angle+x);ctx.translate(0,r*1.22);ctx.scale(r*.73,r*.83);leaf(ctx,dyes);ctx.restore();
  }
  ctx.save();ctx.translate(x,y);ctx.scale(r,r);ctx.rotate(x);blossom(ctx,dyes);ctx.restore();
 }
 const uv=mesh.geometry.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/.6,.5+uv.getY(i)/.6);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 mesh.material=new T.MeshStandardMaterial({map});
}
export function shirtDisplay(){
 const rail=new T.Group();rail.name='Harbour Threads · wall display';
 const brass=new T.MeshStandardMaterial({color:0xb18950,metalness:.4,roughness:.5});
 function mesh(g,m,x,y,z){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);rail.add(o);return o;
 }
 function cord(points,r,mat){
  const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)));
  return mesh(new T.TubeGeometry(curve,24,r,8,false),mat,0,0,0);
 }
 function card(text,w,h,x,y,z,colour,paper){
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=Math.round(640*h/w);
  const c=canvas.getContext('2d');c.fillStyle=paper;c.fillRect(0,0,640,canvas.height);
  c.fillStyle=colour;c.font='bold '+Math.floor(canvas.height*.61)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText(text,320,canvas.height*.54,593);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  return mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z);
 }
 card('HARBOUR THREADS',1.14,.16,0,1.87,.018,'#fff2cd','#21524d');
 // The hanger and shirt use the same shoulder seam. All coordinates here
 // are relative to the centre of the shirt. The arms end inside the sleeves.
 const neck=.074,shoulder=.205,high=.26,low=.218;
 const outline=new T.Shape();
 outline.moveTo(-neck,high);outline.quadraticCurveTo(0,.15,neck,high);
 for(const [x,y] of [[shoulder,low],[.29,.1],[.20,.04],[.166,.089],[.183,-.25]])outline.lineTo(x,y);
 outline.quadraticCurveTo(0,-.272,-.183,-.25);
 for(const [x,y] of [[-.166,.089],[-.20,.04],[-.29,.1],[-shoulder,low]])outline.lineTo(x,y);
 outline.closePath();
 const hanger=new T.Shape();
 hanger.moveTo(-shoulder+.008,low-.01);
 hanger.lineTo(-neck,high-.005);
 hanger.bezierCurveTo(-.052,.276,-.024,.36,0,.36);
 hanger.bezierCurveTo(.024,.36,.052,.276,neck,high-.005);
 hanger.lineTo(shoulder-.008,low-.01);
 hanger.lineTo(shoulder-.012,low-.038);
 hanger.lineTo(neck-.011,high-.037);
 hanger.bezierCurveTo(.039,.25,.012,.318,0,.318);
 hanger.bezierCurveTo(-.012,.318,-.039,.25,-neck+.011,high-.037);
 hanger.lineTo(-shoulder+.012,low-.038);hanger.closePath();
 const wood=new T.MeshStandardMaterial({color:0xb76d34,roughness:.72});
 const pegY=1.69,pegRadius=.017,hookRadius=.005,bend=.041;
 const centreY=pegY+pegRadius+hookRadius-bend;
 for(const [i,s] of samples.entries()){
  const x=i?.314:-.314,y=1.245,z=.068;
  const cloth=new T.MeshStandardMaterial({color:s.fit.topColour}),trim=new T.MeshStandardMaterial({color:s.fit.accent});
  // The wall pin continues through the hook, with a round stop on its end.
  mesh(new T.CylinderGeometry(pegRadius,pegRadius,z+.019,20),brass,x,pegY,(z+.019)/2).rotation.x=Math.PI/2;
  mesh(new T.CylinderGeometry(.022,.022,.009,20),wood,x,pegY,z+.019).rotation.x=Math.PI/2;
  const hook=[[x,y+.35,z],[x,centreY-.064,z]];
  for(let j=0;j<=16;j++){
   const a=Math.PI*(1.5-1.6*j/16);
   hook.push([x+bend*Math.cos(a),centreY+bend*Math.sin(a),z]);
  }
  cord(hook,hookRadius,brass).name='Hook · '+s.id;
  mesh(new T.ExtrudeGeometry(hanger,{depth:.014,bevelSize:.003,bevelThickness:.003,bevelSegments:2}),wood,x,y,z-.007).name='Hanger · '+s.id;
  mesh(new T.ExtrudeGeometry(outline,{depth:.034,bevelSize:.005,bevelThickness:.004,bevelSegments:2}),cloth,x,y,z-.017).name='Sample · '+s.id;
  // A higher back collar sits behind the wooden hanger inside the neck.
  const back=new T.Shape();back.moveTo(-neck,high);back.quadraticCurveTo(0,.237,neck,high);
  back.lineTo(neck,.19);back.lineTo(-neck,.19);back.closePath();
  mesh(new T.ShapeGeometry(back),cloth,x,y,z-.015);
  cord([[x-neck,y+high,z+.022],[x,y+.205,z+.022],[x+neck,y+high,z+.022]],.01,trim);
  printSample(rail.getObjectByName('Sample · '+s.id),s.fit);
  {
   for(const side of [-1,1]){
    const lapel=new T.Shape();lapel.moveTo(0,.205);lapel.lineTo(side*.08,.26);lapel.lineTo(side*.11,.17);lapel.lineTo(side*.035,.125);lapel.closePath();
    mesh(new T.ShapeGeometry(lapel),trim,x,y,.095);
   }
   for(const v of [.15,.10])mesh(new T.SphereGeometry(.009,8,6),trim,x,y+v,.09);
  }
  cord([[x+.14,1.13,.085],[x+.14,1.06,.106],[x+.14,1.005,.115]],.002,brass);
  card('¥'+s.price,.156,.078,x+.14,.97,.115,'#803324','#fff1d2').rotation.z=-.1;
 }
 return rail;
}
