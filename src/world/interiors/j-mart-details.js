import * as T from '../../../vendor/three.module.js';
import {shopDetails} from './shop-details.js';
import {illustrate} from './sakura-illustrations.js';

export function dressMart(room){
 const {block,round,oval,plant,card,finish}=shopDetails(room,'J-Mart');
 const half=Math.PI/2,green=0x235444,cream=0xffefc6,red='#b73720';
 function poster(x,y,z,w,h,angle,sheet,source){
  block(w+.035,h+.035,.019,green,x,y,z,0,angle);
  const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);
  const ctx=c.getContext('2d');ctx.fillStyle='#ffedbe';ctx.fillRect(0,0,c.width,c.height);
  ctx.fillStyle='#206553';ctx.font='bold 92px serif';ctx.textAlign='center';ctx.fillText('J-Mart',256,c.height/2);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  illustrate(map,sheet,source);
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
  m.position.set(x+.011*Math.sin(angle),y,z+.011*Math.cos(angle));m.rotation.y=angle;room.add(m);
 }
 poster(3.887,1.56,4.87,.63,.74,-half,'minato',[5,3,611,678]);
 poster(3.3,1.59,6.037,.69,1.04,Math.PI,'window',[518,777,500,753]);
 poster(4.44,1.66,4.386,.76,.82,Math.PI,'minato',[634,4,611,665]);
 poster(2.35,.831,1.786,.64,.96,Math.PI,'window',[5,776,497,750]);
 poster(2.35,.831,4.414,.64,.96,0,'window',[519,5,497,750]);
 poster(.163,2.273,3.54,1.32,.56,half,'minato',[7,699,1240,544]);
 poster(1.37,1.69,.164,.72,1.07,0,'window',[5,5,497,750]);
 // A short valance across the side window and a cafe mug on the return.
 for(let i=0;i<8;i++){
  const z=1.054+i*.312;
  block(.021,.259,.303,green,5.813,2.166,z);
  block(.024,.017,.304,cream,5.813,2.074,z);
  oval(.013,.041,.046,cream,5.799,2.184,z);
 }
 plant(5.43,.95,1.529,.66);
 plant(4.58,.95,1.777,.78);
 round(.044,.037,.089,0x498c82,5.16,.9945,1.526);
 round(.037,.037,.002,0x683f26,5.16,1.04,1.526);
 // Change tray with coins. Leave room for Christina behind the register.
 oval(.101,.014,.134,green,4.442,.966,2.635);
 oval(.088,.009,.12,0x589581,4.442,.975,2.635);
 for(let i=0;i<3;i++)round(.014,.014,.003,i?0xd4a651:0xbfc6bf,4.442+.019*Math.cos(i*3),.985,2.58+.048*i);
 card(.18,.069,4.397,1.309,2.15,-half,'J-Mart','北浜店');
 card(.32,.102,4.266,.844,3.476,-half,'肉まん','ほかほか',red);
 card(.38,.115,4.097,.708,1.9,-half,'島野菜','朝採り');
 card(.61,.104,1.425,1.87,5.294,Math.PI,'冷たい飲み物','COLD DRINKS');
 card(.51,.196,3.25,.592,5.397,Math.PI,'氷 ・ アイス','ICE','#215795');
 card(.42,.134,5.41,1.57,4.394,Math.PI,'倉庫','STAFF');
 card(.52,.164,.688,1.52,.154,0,'コピー','1枚 10円');
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const tags=side>0?['パン','お菓子','カップ麺','あめ']:['洗剤','電池','缶詰','しょうゆ'];
  card(.176,.069,2.35+.46*side,.112+i*.3,2.16,side*half,tags[i],'J-Mart',i%2?red:'#225442');
 }
 // The hot cabinet's lid, corner posts and glow strip.
 block(.514,.025,.46,green,4.60,1.3825,3.475);
 for(const x of [4.354,4.846])for(const z of [3.255,3.695])block(.014,.42,.014,0xc0ad8e,x,1.16,z);
 block(.011,.028,.44,0xffcb59,4.34,1.351,3.475);
 finish();
}
