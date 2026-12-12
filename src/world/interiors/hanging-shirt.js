import * as T from '../../../vendor/three.module.js';
import {motifBrush,alohaDyes} from '../../avatars/garment.js';

// Paper pattern in metres. The shoulder sits on the slope of the wooden
// hanger. The two sides share a seam, but the front opens into a V.
const neck=.074,arm=.178,high=.26,pit=.066;
const shoulder=x=>high-(x-neck)*.32;
const mix=T.MathUtils.lerp;
function clothGeometry(phase){
 const xyz=[],uv=[],indices=[];
 function patch(cols,rows,face,point){
  const first=xyz.length/3;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const [x,y,z]=point(i/cols,j/rows);
   xyz.push(x,y,z);
   // Reserve the corner above the left sleeve in the atlas for the inside back.
   if(face>0)uv.push(.5+x/.64,.5+y/.64);
   else uv.push(.066+x*.195,.915+y*.29);
   if(i&&j){
    const d=first+j*(cols+1)+i,a=d-cols-2;
    indices.push(a,a+1,d,a,d,d-1);
   }
  }
 }
 for(const side of [-1,1])for(const face of [-1,1]){
  const body=(u,v)=>{
   const x=u*arm,atNeck=x<neck;
   const top=atNeck?mix(face>0 ? .132 : .25,high,x/neck):shoulder(x);
   const hem=-.262+.014*u*u+.003*Math.sin(10*u+phase)*u;
   const y=mix(hem,top,v)+u**8*(pit-mix(hem,top,2/3))*Math.min(v*1.5,(1-v)*3);
   const hang=Math.max(0,(pit-y)/.32);
   const fold=Math.sin(65*x+phase*side*u+hang)*.007+Math.sin(112*x+2*hang)*.003;
   const depth=.025+.013*(1-v)+fold*(1.15-v);
   const seam=Math.sqrt(Math.max(0,1-u**12));
   const rise=Math.min(1,Math.max(0,(y-pit)/.045));
   // Rounded sides below the arms, open into the sleeve above the pit.
   const z=depth*mix(seam,1,rise)*Math.min(1,Math.sqrt((1-v)*27)+(atNeck?1-x/neck:0));
   return [side*(x+.004*hang*u),y,face*z];
  };
  patch(24,18,face,body);
  // Cut sleeves on the bias. The lower edge runs back into the side seam.
  const pitRow=12;
  patch(7,18-pitRow,face,(u,v)=>{
   const [x,y,z]=body(1,(pitRow+(18-pitRow)*v)/18);
   const cuffX=mix(.207,.301,v),cuffY=mix(.032,.096,v);
   return [mix(x,side*cuffX,u),mix(y,cuffY,u)+.018*Math.sin(Math.PI*u)*v,
    mix(z,face*.024*Math.sin(Math.PI*v),u)+face*.008*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)];
  });
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(indices);geo.computeVertexNormals();
 return geo;
}

// Print, stitching and occlusion are on the cloth itself so they follow the
// folds and never fight with a second layer of geometry at a distance.
function paintCotton(canvas,fit,phase){
 canvas.width=canvas.height=768;
 const c=canvas.getContext('2d'),dyes=alohaDyes(fit);
 const {flower,foliage}=motifBrush(dyes,fit.printSeed);
 c.fillStyle=fit.topColour;c.fillRect(0,0,768,768);
 c.translate(384,384);c.scale(1.2,-1.2);
 for(let row=0;row<6;row++)for(let col=0;col<6;col++){
  const a=phase+(dyes.print?.angle||0)+row*4.8+col*1.95;
  const x=-300+col*112+(row%2)*52+14*Math.sin(a),y=-242+row*94+17*Math.cos(a);
  const r=29+9*Math.sin(a*2);
  c.save();c.translate(x,y);c.rotate(a);
  for(const angle of [1.2,2.1,4.6]){
   c.save();c.rotate(angle);c.translate(0,r*1.25);c.scale(r*.73,r*.96);foliage(c);c.restore();
  }
  c.scale(r,r);flower(c);c.restore();
 }
 function line(points,colour,width,fill=false){
  c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
  c.strokeStyle=c.fillStyle=colour;c.lineWidth=width;fill?c.fill():c.stroke();
 }
 const ink='rgba(20,21,32,.43)',light='rgba(255,248,213,.38)';
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1);
  line([[175,220],[173,90],[180,55],[199,125]],'rgba(12,21,32,.18)',0,true);
  line([[177,220],[174,100],[180,55]],ink,1.5);
  line([[196,45],[290,109]],ink,2);line([[194,48],[288,112]],light,1.5);
  line([[0,126],[55,100],[106,175],[76,252]],'rgba(14,18,29,.32)',0,true);
  line([[0,-251],[90,-248],[181,-235]],ink,2);
  for(const p of [74,135]){
   const f=p+10*Math.cos(phase+sign*p);
   line([[f-13,-270],[p,25],[f+6,-270]],'rgba(18,21,32,.16)',0,true);
   line([[f+6,-270],[p+1,-53],[f+16,-270]],'rgba(255,250,230,.11)',0,true);
  }
  c.restore();
 }
 // Pattern-matched breast pocket with a turned lip.
 const pocket=[[53,72],[53,-15],[99,-32],[145,-15],[145,72],[53,72]];
 line(pocket,'rgba(9,24,34,.1)',0,true);line(pocket,ink,2.2);
 line([[54,69],[144,69]],light,4);line([[54,61],[144,61]],ink,1.4);
 c.fillStyle=fit.topColour;c.fillRect(-12,-265,24,405);
 line([[-12,-265],[-12,140]],ink,2.5);line([[10,-265],[10,140]],light,1.6);
 for(let i=0;i<5;i++){
  const y=114-i*81;
  for(const [x,dy,r,color] of [[0,-2,8,'#50342a'],[0,0,6.6,i?'#ffebc1':'#c48450'],[-2,0,1.3,'#65432e'],[2,0,1.3,'#65432e']]){
   c.beginPath();c.arc(x,y+dy,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
 }
 c.fillStyle=fit.topColour;c.fillRect(-320,212,84,108);
 c.fillStyle='rgba(15,22,32,.34)';c.fillRect(-320,212,84,108);
 c.fillStyle='#ffefd2';c.fillRect(-282,301,8,5);
 c.fillStyle='#72442d';c.fillRect(-281,303,6,1);
}

function cotton(fit,phase){
 const canvas=document.createElement('canvas');
 paintCotton(canvas,fit,phase);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshStandardMaterial({map,side:T.DoubleSide});
}

export function hangingShirt({fit,id},index){
 const phase=index?2.45:.35;
 const shirt=new T.Mesh(clothGeometry(phase),cotton(fit,phase));
 shirt.name='Sample · '+id;
 const collar=new T.MeshStandardMaterial({color:new T.Color(fit.topColour).lerp(new T.Color(fit.accent),.13),side:T.DoubleSide});
 for(const side of [-1,1]){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([
   side*.072,.263,.004, side*.096,.206,.036, side*.074,.195,.041,
   side*.105,.184,.042,side*.062,.119,.048,0,.132,.034,side*.048,.177,.045
  ],3));
  g.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);g.computeVertexNormals();
  const flap=new T.Mesh(g,collar);flap.name='Camp collar';shirt.add(flap);
 }
 return shirt;
}

// Repaint the two existing canvases at midnight without rebuilding meshes,
// replacing converted cel materials, or retaining textures from past days.
export function changePrint(shirt,{id,fit},index){
 const map=shirt.material.map;
 paintCotton(map.image,fit,index?2.45:.35);map.needsUpdate=true;
 shirt.name='Sample · '+id;
 for(const flap of shirt.children)flap.material.color.set(fit.topColour).lerp(new T.Color(fit.accent),.13);
}
