import {hangingShirt,changePrint} from './hanging-shirt.js';
import * as T from '../../../vendor/three.module.js';
import {SHIRTS,dailyShirts} from '../../commerce/harbour-threads.js';

// Face the aisle. Two samples hang on pegs above the baseboard, between
// the copier and the chiller, with the prices printed on swing tags.
export const samples=SHIRTS.filter(s=>['lagoon','shell'].includes(s.id));
export function shirtDisplay(day){
 const stock=day===undefined?samples:dailyShirts(day).slice(0,2);
 const shirts=[];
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
 const hanger=new T.Shape();
 hanger.moveTo(-shoulder+.008,low-.01);
 hanger.lineTo(-neck,high-.005);
 hanger.bezierCurveTo(-.052,.267,-.024,.304,0,.304);
 hanger.bezierCurveTo(.024,.304,.052,.267,neck,high-.005);
 hanger.lineTo(shoulder-.008,low-.01);
 hanger.lineTo(shoulder-.012,low-.038);
 hanger.lineTo(neck-.011,high-.037);
 hanger.bezierCurveTo(.039,.25,.012,.267,0,.267);
 hanger.bezierCurveTo(-.012,.267,-.039,.25,-neck+.011,high-.037);
 hanger.lineTo(-shoulder+.012,low-.038);hanger.closePath();
 const wood=new T.MeshStandardMaterial({color:0xb76d34,roughness:.72});
 const pegY=1.69,pegRadius=.017,hookRadius=.005,bend=.041;
 const centreY=pegY+pegRadius+hookRadius-bend;
 for(const [i,s] of stock.entries()){
  const x=i?.314:-.314,y=1.245,z=.068;
  // The wall pin continues through the hook, with a round stop on its end.
  mesh(new T.CylinderGeometry(pegRadius,pegRadius,z+.019,20),brass,x,pegY,(z+.019)/2).rotation.x=Math.PI/2;
  mesh(new T.CylinderGeometry(.022,.022,.009,20),wood,x,pegY,z+.019).rotation.x=Math.PI/2;
  const hook=[[x,y+.289,z],[x,centreY-.064,z]];
  for(let j=0;j<=16;j++){
   const a=Math.PI*(1.5-1.6*j/16);
   hook.push([x+bend*Math.cos(a),centreY+bend*Math.sin(a),z]);
  }
  cord(hook,hookRadius,brass).name='Hook · '+s.id;
  mesh(new T.ExtrudeGeometry(hanger,{depth:.014,bevelSize:.003,bevelThickness:.003,bevelSegments:2}),wood,x,y,z-.007).name='Hanger · '+s.id;
  const shirt=hangingShirt(s,i);
  shirt.position.set(x,y,z);rail.add(shirt);shirts.push(shirt);
  cord([[x+.14,1.032,.098],[x+.14,1.018,.126],[x+.14,1.005,.134]],.002,brass);
  card('¥'+s.price,.156,.078,x+.14,.97,.134,'#803324','#fff1d2').rotation.z=-.1;
 }
 // All daily prints share the same price and cut.
 rail.refreshPrints=next=>{
  if(next===day)return;
  day=next;
  const items=dailyShirts(day);
  shirts.forEach((shirt,i)=>changePrint(shirt,items[i],i));
 };
 return rail;
}
