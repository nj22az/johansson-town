import {mountCampusShell} from './shiosaki-campus.js';
import {schoolRoof} from './shiosaki-campus-mesh.js';
import {vySatchel} from '../avatars/vy-satchel.js';
import {townCalendarAt} from '../town-clock.js';
import * as THREE from '../../vendor/three.module.js';
import {mergeGeometries} from '../../vendor/BufferGeometryUtils.js';
import {MAINLAND_SCHOOL_DAY as day,mainlandSchoolNotice,schoolClock,schoolWeekday} from '../people/mainland-school-day.js';

const xyz=(x,z)=>Object.freeze([x,0,z]);
export const MAINLAND_SCHOOL=Object.freeze({
 id:'mainland-school',name:'Mainland Elementary School',
 bounds:Object.freeze({minX:22,maxX:43,minZ:18,maxZ:42}),
 gate:xyz(22.25,21),yardTurn:xyz(30.35,21),shoeShelves:xyz(30.35,27.7),
 classroomDoor:xyz(30.35,29.4),aisle:xyz(30.35,31.28),pupilStand:xyz(31.59,32.42),pupilSeat:xyz(31.59,33.23),pupilFacing:-Math.PI/2,
 outdoorRoute:Object.freeze([xyz(19,21),xyz(22.45,21),xyz(30.35,21),xyz(30.35,27.7)]),
 classroomRoute:Object.freeze([xyz(30.35,27.7),xyz(30.35,29.4),xyz(30.35,31.28),xyz(31.59,31.28),xyz(31.59,32.42)]),
});
const S=MAINLAND_SCHOOL;
const collidersLocal=[];
const rect=(id,x,z,w,d,height)=>collidersLocal.push(Object.freeze({id,x,z,w,d,height,minY:0}));
// Real openings: west gate and the front sliding doors. No solid bounding box for a walkable room.
rect('west yard wall south',22.25,18.64,.42,1.28,1.05);rect('west yard wall north',22.25,32.15,.42,19.5,1.05);
rect('gate pier south',22.25,19.58,.65,.58,1.65);rect('gate pier north',22.25,22.42,.65,.58,1.65);
rect('south yard wall',32.55,18.1,20.18,.40,1.05);rect('east yard wall',42.75,30,.4,23.84,1.05);rect('north yard wall',32.55,41.80,20.18,.42,1.05);
for(const [x,w] of [[28.74,1.32],[34.34,6.20],[39.96,1.70]])rect('classroom front wall',x,29.4,w,.2,3.2);
rect('classroom back windows',34.5,37.65,13.1,.22,3.2);
for(const x of [28,41])rect('classroom gable',x,33.52,.23,8.35,3.1);
for(const x of [28.15,33.05,40.86])rect('veranda support',x,26.83,.24,.24,2.95);
rect('shoe cubbies',34.56,28.76,1.7,.37,1.07);
rect('hand wash basin',40,25.15,2.45,.52,.93);
rect('gate notice',23.75,22.95,1.3,.28,1.8);
rect('flag mast',38.2,21.5,.44,.44,5.6);
for(const x of [32.4,34.38,36.36])for(const z of [33.23,35.6]){
 rect('school desk',x,z,.54,.72,.71);rect('school chair',x-.81,z,.39,.39,.74);
}
rect('teaching desk',38.73,34.98,.96,.58,.82);rect('class library',40.3,36.63,1.12,.34,1.1);
rect('fukugi shade trunk',25.83,37.75,.48,.48,5);
export const MAINLAND_SCHOOL_COLLIDERS=Object.freeze(collidersLocal);
export function mainlandSchoolColliders([ox=0,oy=0,oz=0]=[]){
 return MAINLAND_SCHOOL_COLLIDERS.map(c=>({...c,id:'Mainland school · '+c.id,x:c.x+ox,z:c.z+oz,minY:oy}));
}

const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function paperTexture(doc,width,height,name,draw){
 if(!doc?.createElement)return null;
 const canvas=doc.createElement('canvas');canvas.width=width;canvas.height=height;
 const c=canvas.getContext?.('2d');if(!c)return null;
 draw(c,width,height);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.name=name;tex.anisotropy=4;return tex;
}

export function buildMainlandSchool({parent,colliders=[],register=()=>{},origin=[0,0,0],doc=globalThis.document}={}){
 const group=new THREE.Group();group.name=S.name;group.position.set(...origin);parent?.add(group);
 const cs=mainlandSchoolColliders(origin);colliders.push(...cs);
 const materials=new Map(),layers=new Map(),mapTextures=new Set();
 const mat=(color)=>{if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.92}));return materials.get(color);};
 function finish(color,name,seed,repeat){
  const t=paperTexture(doc,128,128,name,(c,w,h)=>{
   const rand=rng(seed);c.fillStyle='#eee8db';c.fillRect(0,0,w,h);
   for(let i=0;i<1150;i++){
    const a=rand()*.16;c.fillStyle=i%4?'rgba(130,113,88,'+a+')':'rgba(255,255,255,'+a+')';
    c.fillRect(rand()*w,rand()*h,.55+rand()*2.2,.36+rand()*1.25);
   }
   for(let i=0;i<18;i++){
    c.strokeStyle='rgba(114,104,72,.032)';c.lineWidth=.25+rand()*.35;
    const x=rand()*w,y=rand()*h;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+2,y-2,x+7,y-1);c.stroke();
   }
  });
  if(!t)return mat(color);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...repeat);mapTextures.add(t);
  return new THREE.MeshStandardMaterial({color,map:t,roughness:.92});
 }
 const plaster=finish(0xfaf5e9,'School salt-worn lime plaster',742,[2,2]);
 const ground=finish(0xc5b494,'Packed shell and coral-sand',981,[16,20]);
 const roofFinish=finish(0xffffff,'Lime and tile grain',756,[1,1]);
 const layer=(name,g,m,{shadow=true,rot=0,pos=[0,0,0]}={})=>{
  if(rot)g.rotateX(rot);g.translate(...pos);
  const key=m.uuid+'|'+shadow;
  const layer=layers.get(key)||{names:new Set(),m,shadow,parts:[]};layer.names.add(name);layer.parts.push(g);layers.set(key,layer);
 };
 const box=(name,size,pos,color,sh=true,rot=0)=>layer(name,new THREE.BoxGeometry(...size),typeof color==='object'?color:mat(color),{shadow:sh,pos,rot});
 const cyl=(name,r,h,pos,color,rTop=r)=>layer(name,new THREE.CylinderGeometry(rTop,r,h,9),mat(color),{pos});
 const O=0xeee9d9,T=0xc0cdb6,B=0x406d60,AL=0x566458,F=0xd6c6a9,W=0xb88a59,WD=0x735640;
 function print([x,y,z],width,height,kind,yaw=0){
  const palette={entry:['#ebe0c2','#334e44','#a85238'],notice:['#e4d8ac','#334638','#9c5039'],chalk:['#284539','#e7e2bb','#e0b985']};
  const [bg,ink,accent]=palette[kind==='crest'?'entry':kind];
  const tex=paperTexture(doc,Math.round(192*width/height),192,'School '+kind,(c,w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h);const rand=rng(kind.length*281);
   for(let i=0;i<580;i++){c.fillStyle=i%3?'rgba(75,58,27,.05)':'rgba(255,255,255,.09)';c.fillRect(rand()*w,rand()*h,2+rand()*12,1+rand()*3);}
   c.lineWidth=3;c.strokeStyle=accent;c.strokeRect(9,9,w-18,h-18);
   c.textAlign='center';c.fillStyle=ink;
   // Paint for the actual panel aspect, not one stretched label shared by the pier and lintel.
   if(kind==='entry'){
    c.font='bold 75px "Noto Sans CJK JP","Hiragino Kaku Gothic ProN",sans-serif';c.fillText('潮崎小学校',w/2,93);
    c.font='bold 39px Georgia,serif';c.fillText('SHIOSAKI ELEMENTARY SCHOOL',w/2,152);
    return;
   }
   if(kind==='crest'){
    // An open book above two waves, matching the class waterline exercise.
    c.translate(w/2,h/2);c.strokeStyle=ink;c.lineWidth=7;
    for(const d of [-1,1]){
     c.beginPath();c.moveTo(0,-29);c.quadraticCurveTo(d*26,-46,d*53,-41);
     c.lineTo(d*53,4);c.quadraticCurveTo(d*26,-1,0,16);c.closePath();c.stroke();
    }
    c.strokeStyle=accent;
    for(const y of [32,48]){c.beginPath();c.moveTo(-57,y);c.bezierCurveTo(-15,y-20,15,y+20,57,y);c.stroke();}
    return;
   }
   c.translate(w/2,h/2);const scale=Math.min(w/512,h/256);c.scale(scale,scale);c.translate(-256,-128);
   if(kind==='notice'){
    c.font='bold 41px sans-serif';c.fillText('SCHOOL DAY',256,62);
    c.font='31px monospace';for(const [i,t] of ['08:15   ASSEMBLY','12:20   LUNCH','15:30   DISMISSAL'].entries())c.fillText(t,256,110+i*45);
   }else{
    c.font='bold 36px sans-serif';c.fillText('READING THE HARBOUR',256,62);
    c.lineWidth=4;c.strokeStyle=ink;c.beginPath();c.moveTo(105,194);c.bezierCurveTo(155,194,163,108,221,111);c.bezierCurveTo(282,111,276,184,333,179);c.lineTo(420,122);c.stroke();
    c.font='23px sans-serif';c.fillText('MARK THE WATERLINE',256,226);
    c.fillStyle=accent;c.fillRect(205,112,23,4);c.fillRect(321,181,24,4);
   }
  });
  const signMat=new THREE.MeshStandardMaterial({color:tex?0xffffff:kind==='chalk'?0x36554a:0xe0d5af,map:tex,roughness:.82});if(tex)mapTextures.add(tex);
  const board=new THREE.Mesh(new THREE.PlaneGeometry(width,height),signMat);board.position.set(x,y,z);board.rotation.y=yaw;board.name='School '+kind+' lettering';group.add(board);return board;
 }
 function anchor(id,label,title,text,x,z,y=1.13){
  const o=new THREE.Group();o.name=title;o.userData.reach=1.55;o.userData.sameLevel=true;o.userData.explicitReach=true;o.position.set(x,y,z);group.add(o);register(o,label,{id,title,text});return o;
 }

 // Coral aggregate patio, hipped-down kerb, and open permeable court.
 box('Packed coral-sand exercise yard',[19.88,.065,23.30],[32.52,-.030,29.98],ground,false);
 // A single elbow, meeting at x=29.235 rather than stacked paving.
 box('Arrival walkway',[6.97,.055,2.34],[25.75,-.019,21],0xd0c8b3,false);
 box('Covered approach',[2.33,.055,6.82],[30.40,-.019,23.24],0xd4cab4,false);
 const stone=[0xa99f8c,0xa69b82,0xb7aa95,0xb1a58d,0x9c9b82];
 function wall(x,z,len,zRun){
  const rand=rng(Math.abs(x*z*401)|0);
  const w=zRun?.42:len,d=zRun?len:.42;
  box('Coral limestone yard wall',[w,.76,d],[x,.38,z],0xa79c87);
  for(let row=0;row<3;row++){
   const n=Math.ceil(len/.72),step=len/n;
   for(let i=0;i<n;i++){
    const u=-len/2+step*(i+.5);
    box('Coral limestone yard wall',[zRun?.46:step-.035,.213,zRun?step-.035:.46],[x+(zRun?0:u),.155+row*.233,z+(zRun?u:0)],stone[Math.floor(rand()*stone.length)]);
   }
  }
  box('Yard wall cap',[w+.04,.14,d+.04],[x,.82,z],0xc4b79b);
 }
 wall(22.25,18.64,1.28,true);wall(22.25,32.15,19.5,true);wall(32.495,18.1,20.07,false);wall(42.75,30,23.84,true);wall(32.495,41.8,20.07,false);
 for(const z of [19.58,22.42]){
  box('School gate piers',[.63,1.47,.56],[22.25,.735,z],O);
  box('School gate pier plinths',[.71,.19,.63],[22.25,.095,z],0x999780);
  box('Stone pier cap',[.72,.13,.65],[22.25,1.525,z],0xbdb9a2);
 }
 box('School nameplate',[.06,.53,.53],[21.906,1.13,22.42],WD);
 print([21.852,1.13,22.42],.50,.48,'crest',-Math.PI/2);
 box('School entrance lintel',[.32,.22,3.57],[22.25,2.47,21],B);
 for(const z of [19.58,22.42])box('Ventilated gate uprights',[.16,.83,.16],[22.25,1.98,z],B);
 box('Gate directional plaque',[.06,.42,2.1],[22.068,2.45,21],B);
 print([22.020,2.45,21],1.96,.37,'entry',-Math.PI/2);

 // The village classroom is clearly a typhoon-ready concrete building, not a reskinned station.
 // Bake board seams into the slab finish so they survive minification without a second depth layer.
 const boards=paperTexture(doc,1024,652,'Classroom floorboards',(c,w,h)=>{
  c.fillStyle='#d6c6a9';c.fillRect(0,0,w,h);
  for(let i=0;i<23;i++){
   const y=(.22+i*.35)*h/8.3;
   c.fillStyle=i%4?'#bbab8d':'#c2b39a';c.fillRect(16,y,w-32,1);
   c.fillStyle='#baac94';c.fillRect((.26+(i*3.13)%12.3)*w/13.04,y,1.5,26);
  }
 });
 if(boards)mapTextures.add(boards);
 box('Classroom slab',[13.04,.055,8.3],[34.5,-.009,33.55],boards?new THREE.MeshStandardMaterial({map:boards,roughness:.92}):F,false);
 box('Veranda concrete walkway',[13.64,.064,2.76],[34.5,-.019,28.03],0xc5c2ac,false);
 for(const x of [28,41]){
  box('Classroom gable plaster',[.24,2.87,8.27],[x,1.435,33.54],plaster);
  box('Classroom teal rainsplash band',[.28,.43,8.23],[x,.215,33.55],T);
 }
 function solidFront(x,w){
  box('Classroom front plaster',[w,2.85,.22],[x,1.425,29.4],plaster);
  box('Classroom teal rainsplash band',[w-.04,.58,.26],[x,.29,29.4],T);
 }
 solidFront(28.74,1.32);solidFront(39.96,1.7);
 box('Classroom door lintels',[13, .59,.26],[34.5,2.555,29.4],O);
 // Door leaves are parked inside the jambs; neither rendered panel blocks the clear door opening.
 for(const x of [29.42,31.30,37.47,39.10])box('Open sliding door jambs',[.085,2.22,.15],[x,1.11,29.4],B);
 for(const x of [29.0,39.37]){
  box('Parked painted sliding door',[.63,2.07,.06],[x,1.045,29.516],B);
  box('Sliding door daylight pane',[.49,.79,.07],[x,1.48,29.517],0x8eaaa5);
  box('Sliding door inset pull',[.09,.18,.018],[x+.19,1.008,29.47],0x3e4940);
 }
 const glass=new THREE.MeshStandardMaterial({color:0xb1d1bc,transparent:true,opacity:.38,roughness:.21,depthWrite:false,side:THREE.DoubleSide});
 function winds(z,xa,xb){
  const w=xb-xa,x=(xa+xb)/2,panes=Math.round(w/1.26),step=w/panes;
  box('Window sill plaster',[w,.78,.22],[x,.39,z],T);
  box('Concrete sill splash edge',[w+.03,.07,.29],[x,.80,z],O);
  box('Window head plaster',[w+.04,.67,.22],[x,2.52,z],plaster);
  box('Window continuous sill',[w,.07,.13],[x,.84,z],AL);
  box('Window continuous head',[w,.08,.13],[x,2.18,z],AL);
  box('Window sash transom',[w,.034,.14],[x,1.63,z],AL);
  for(let i=0;i<=panes;i++)box('Window reinforced sash',[.057,1.36,.16],[xa+i*step,1.52,z],AL);
  for(let i=0;i<panes;i++){
   // Alternate panels drawn open; sea air still comes through the sash even when the windward panel is shut.
   const px=xa+(i+.29)*step;
   box('Sash open alternating glass',[step*.48,1.31,.012],[px,1.51,z-.008],glass,false);
   box('Aluminium sliding pane stile',[.034,1.34,.075],[px+step*.24,1.52,z],AL);
  }
 }
 winds(29.4,31.31,37.43);winds(37.65,28.12,40.88);
 // The eave returns to the front gutter at z=26.37; the classroom keeps
 // the level concrete diaphragm, now protected by the four-pitch over-roof.
 box('Typhoon concrete roof slab',[13.22,.24,8.35],[34.5,2.921,33.51],O);
 mountCampusShell(group,'School · tiled hip and veranda',schoolRoof,34.5,32.43,roofFinish.map,true);
 if(roofFinish.map)roofFinish.dispose();
 for(const x of [28.15,33.05,40.86]){
  box('Reinforced veranda columns',[.24,2.77,.24],[x,1.385,26.83],O);
  box('Veranda column foot',[.31,.24,.31],[x,.12,26.83],T);
 }
 // A folded gutter uses the fascia as its rear wall. Each leader is fixed to a column
 // and discharges into a splash shoe outside the classroom walking line.
 const zinc=0x657766;
 box('Veranda gutter invert',[13.88,.036,.196],[34.5,2.77,26.296],zinc);
 box('Veranda gutter rolled lip',[13.88,.105,.032],[34.5,2.830,26.21],B);
 for(const x of [27.56,41.44])box('Gutter stop end',[.038,.14,.204],[x,2.817,26.3],zinc);
 for(const x of [28.15,40.86]){
  cyl('Gutter outlet hopper',.055,.128,[x,2.697,26.294],zinc,.074);
  const run=.335,drop=.285;
  layer('Swan neck offset',new THREE.CylinderGeometry(.047,.047,Math.hypot(run,drop)+.05,10),mat(zinc),
   {pos:[x,2.636-drop/2,26.294+run/2],rot:-Math.atan2(run,drop)});
  cyl('Veranda rain downpipe',.043,2.25,[x,1.238,26.629],zinc);
  for(const y of [.52,2.13]){
   cyl('Leader strap',.056,.044,[x,y,26.629],AL);
   box('Leader fixing cleat',[.061,.031,.096],[x,y,26.693],AL);
  }
  box('Downpipe curb outlet',[.178,.135,.39],[x,.078,26.506],0x918a75);
  box('Splash shoe mouth',[.115,.067,.034],[x,.087,26.302],AL);
 }
 for(const x of [29.76,34.5,39.45]){
  box('Veranda ceiling light',[.79,.08,.17],[x,2.692,27.45],AL);
  box('Veranda ceiling light diffuser',[.69,.035,.12],[x,2.64,27.45],0xe8dec4);
 }
 // Passive working clock. Minute and hour hands show the same town time as the notices.
 const clock=new THREE.Group();clock.name='Working veranda clock';clock.position.set(34.64,2.43,29.23);clock.rotation.y=Math.PI;group.add(clock);
 const disk=new THREE.Mesh(new THREE.RingGeometry(.28,.33,32),mat(0x596a57));clock.add(disk);
 const face=new THREE.Mesh(new THREE.CircleGeometry(.281,32),mat(0xf1dfbd));face.position.z=.006;clock.add(face);
 const marks=new THREE.Group();clock.add(marks);const geom=[];
 for(let i=0;i<12;i++){
  const a=i/12*Math.PI*2,g=new THREE.BoxGeometry(.012,i%3?.026:.048,.007).translate(0,.239,.010);g.rotateZ(a);geom.push(g);
 }
 const marked=mergeGeometries(geom);for(const g of geom)g.dispose();marks.add(new THREE.Mesh(marked,mat(0x35463c)));
 function clockHand(len,w,raised,color){
  const p=new THREE.Group();p.position.z=raised;const m=new THREE.Mesh(new THREE.BoxGeometry(w,len,.019),mat(color));m.position.y=len/2-.022;p.add(m);clock.add(p);return p;
 }
 const short=clockHand(.17,.024,.021,0x3b4c43),long=clockHand(.252,.018,.034,0x8a4c39);

 // Shoe storage, wash taps and the actual reading/work furniture.
 for(const x of [33.71,35.41])box('Shoe locker ends',[.048,1.05,.35],[x,.525,28.76],W);
 for(const y of [.08,.32,.56,.81,1.065])box('Shoe locker shelves',[1.74,.043,.36],[34.56,y,28.76],W);
 box('Shoe locker back',[1.72,1.07,.045],[34.56,.535,28.936],WD);
 for(const x of [34.13,34.56,35.0])box('Shoe locker dividers',[.028,1.01,.31],[x,.55,28.76],W);
 for(let i=0;i<6;i++)for(const side of [-.045,.045])box('Indoor pupils’ shoes',[.062,.044,.15],[33.9+(i%4)*.43+side,.118+(i>>2)*.24,28.718],i%2?0xa9a485:0xeee4d0);
 box('Handwash trough body',[2.45,.62,.44],[40,.31,25.15],T);
 box('Handwash trough clean backsplash',[2.5,.34,.09],[40,.83,25.36],O);
 for(const dx of [-1.22,1.22])box('Handwash trough lips',[.07,.18,.54],[40+dx,.65,25.14],O);
 for(const dz of [-.25,.25])box('Handwash trough lips',[2.45,.18,.065],[40,.65,25.14+dz],O);
 box('Wet trough bottom',[2.3,.03,.43],[40,.61,25.14],0x76908b,false);
 for(const x of [39.25,40.02,40.79]){
  cyl('Stainless taps',.029,.13,[x,.865,25.305],AL);
  box('Stainless tap spouts',[.047,.048,.155],[x,.92,25.24],AL);
 }
 for(const x of [32.4,34.38,36.36])for(const z of [33.23,35.6]){
  box('Pupils’ desk tops',[.56,.062,.73],[x,.68,z],W);
  box('Pupils’ desk cubbies',[.49,.13,.64],[x,.59,z],0x895f43);
  for(const a of [-.19,.19])for(const b of [-.275,.275])box('Pupils’ desk steel tubing',[.045,.60,.045],[x+a,.305,z+b],AL);
  box('Pupils’ chair seat',[.36,.052,.37],[x-.81,.37,z],W);
  box('Pupils’ chair back',[.042,.18,.36],[x-1,.65,z],W);
  for(const b of [-.143,.143])box('Pupils’ chair back uprights',[.039,.323,.039],[x-.978,.52,z+b],AL);
  for(const a of [-.14,.14])for(const b of [-.14,.14])box('Pupils’ chair steel tubing',[.039,.35,.042],[x-.81+a,.18,z+b],AL);
 }
 box('Open workbook',[.282,.015,.19],[32.4,.719,33.16],0xece0b8);
 box('Open workbook fold',[.012,.011,.19],[32.4,.73,33.16],0x9f936e);
 box('School pencil',[.148,.015,.014],[32.53,.732,33.29],0xb4793b);
 box('Teaching desk',[.96,.065,.58],[38.73,.79,34.98],WD);
 for(const x of [38.32,39.14])box('Teaching desk legs',[.10,.75,.49],[x,.375,34.98],W);
 box('Class-library shelves',[1.036,.11,.34],[40.3,.51,36.63],WD);
 box('Class-library end cheeks',[.064,1.08,.34],[39.75,.54,36.63],W);
 box('Class-library end cheeks',[.064,1.08,.34],[40.85,.54,36.63],W);
 for(let i=0;i<14;i++){
  const col=[0x805047,0xbc8660,0x668178,0xc0b887,0x6a7992][i%5];
  box('Class-library books',[.052,.22+(i%3)*.035,.188],[39.84+i*.065,.56+(.22+(i%3)*.035)/2,36.61],col);
 }
 box('Chalkboard backing',[.08,1.29,3.26],[40.824,1.65,33.44],WD);
 print([40.766,1.65,33.44],3.12,1.18,'chalk',-Math.PI/2);
 box('Chalk tray',[.17,.055,3.12],[40.72,1.01,33.44],W);
 box('Chalk pieces',[.05,.019,.08],[40.70,1.053,34.15],0xe8e5cb);
 box('Chalk eraser',[.063,.044,.115],[40.70,1.06,34.34],0x8d6654);
 for(const z of [31.36,34.48,36.21])box('Classroom ceiling fluorescents',[3.4,.074,.14],[35.8,2.745,z],0xe9e9d8);

 box('Timetable notice board',[1.31,.79,.1],[23.75,1.246,22.95],WD);
 for(const x of [23.19,24.31])box('Timetable board post',[.075,1.58,.09],[x,.79,22.95],B);
 print([23.75,1.246,22.882],1.23,.72,'notice',Math.PI);
 // Windbreak provides genuine lee-side shade; no branches cross classroom or play paths.
 const limb=(from,to,r0,r1)=>{
  const dir=to.clone().sub(from);
  const bark=new THREE.CylinderGeometry(r1,r0,dir.length(),7);
  bark.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()));
  layer('School fukugi branches',bark,mat(0x73604b),{pos:from.clone().lerp(to,.5).toArray()});
 };
 const base=new THREE.Vector3(25.83,0,37.75),crown=base.clone().add(new THREE.Vector3(-.14,4.96,.14));
 limb(base,crown,.221,.042);
 // Wind-pruned foliage in tiers, with colour and planes varied within each spray.
 const leaves=[],tints=[],jitter=rng(317);
 function spray(p,tone){
  for(let n=0;n<16;n++){
   const yaw=n*2.39996+p.x*4.283+p.z*2.419,reach=.24+jitter()*.33;
   const tip=p.clone().add(new THREE.Vector3(Math.cos(yaw)*reach,jitter()*.57-.29,Math.sin(yaw)*reach));
   const span=new THREE.Vector3(-Math.sin(yaw)*.143,.047,Math.cos(yaw)*.143);
   const mid=p.clone().lerp(tip,.54);mid.y+=.076;
   const a=mid.clone().add(span),b=mid.clone().sub(span);
   const colour=new THREE.Color(tone).multiplyScalar(.73+jitter()*.5);
   for(const v of [p,a,mid,a,tip,mid,tip,b,mid,b,p,mid]){
    leaves.push(v.x,v.y,v.z);tints.push(colour.r,colour.g,colour.b);
   }
  }
 }
 for(let k=0;k<23;k++){
  const t=k/23,ang=k*2.39996,r=.96-.71*t*t;
  const start=base.clone().lerp(crown,.37+t*.57);
  const end=start.clone().add(new THREE.Vector3(Math.cos(ang)*r,.78,Math.sin(ang)*r));
  limb(start,end,.064-.032*t,.017);
  spray(end,0x557844);
  for(const d of [-1,1]){
   const fork=start.clone().lerp(end,.64);
   const tip=fork.clone().add(new THREE.Vector3(Math.cos(ang+d)*.47,.54,Math.sin(ang+d)*.47));
   limb(fork,tip,.027,.014);
   spray(tip,d>0?0x72954f:0x5d8344);
  }
 }
 const foliage=new THREE.BufferGeometry();
 foliage.setAttribute('position',new THREE.Float32BufferAttribute(leaves,3));
 foliage.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
 foliage.computeVertexNormals();
 const shadeTree=new THREE.Mesh(foliage,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.93}));
 shadeTree.castShadow=shadeTree.receiveShadow=true;shadeTree.name='School · fukugi beside the reading wall';group.add(shadeTree);
 // The small class has made this sheltered display from field notes, not a row of filler posters.
 box('Classroom student-work pinboard',[.06,.81,1.69],[40.82,1.93,31.0],W);
 for(let i=0;i<4;i++){
  const z=30.42+i*.38,y=1.89+(i%2)*.10;
  box('Pupils’ field sheets',[.016,.375,.235],[40.783,y,z],i%2?0xe8e5cb:0xece0b8);
  box('Pupil graphite waterline',[.02,.014,.141],[40.772,y+.038,z],0x668178);
  box('Pupil coloured tide annotation',[.02,.012,.095],[40.772,y-.050,z-.028],0xbc8660);
  box('Pinboard thumbtack',[.022,.025,.025],[40.771,y+.147,z],0x805047);
 }
 cyl('Assembly flag mast',.04,5.48,[38.2,2.74,21.5],0x969b81,.037);
 cyl('Assembly flag mast footing',.22,.105,[38.2,.0525,21.5],0xb0a689,.17);
 box('Flag halyard',[.012,4.6,.012],[38.153,2.65,21.52],0x807d62);
 box('Furled teaching flag and rain cover',[.11,.44,.11],[38.16,4.94,21.51],0x8e7358);
 // A real unoccupied exercise area, with painted running marks rather than ungrounded playground clutter.
 for(const x of [35.34,36.35,37.36]){
  box('Exercise yard running marks',[.043,.019,3.034],[x,.010,22.75],0xddd3b1,false);
 }
 for(const z of [21.21,24.29])box('Exercise yard running marks',[2.064,.019,.046],[36.35,.010,z],0xddd3b1,false);

 // The rear of Vy’s chair is x=31.379. Keep the strap on the peg, clear of the seat.
 box('Vy’s chair peg',[.042,.012,.014],[31.358,.706,33.23],AL);
 const bag=vySatchel(false);bag.rotation.y=-Math.PI/2;bag.position.set(31.436,.568,33.23);group.add(bag);
 // Conventional same-finish static batches keep the campus economical on phones.
 for(const v of layers.values()){
  const g=mergeGeometries(v.parts);for(const p of v.parts)p.dispose();
  const mesh=new THREE.Mesh(g,v.m);mesh.name='School · '+[...v.names].slice(0,2).join(' / ');mesh.userData.structureNames=[...v.names];mesh.castShadow=v.shadow;mesh.receiveShadow=true;group.add(mesh);
 }
 const noticeId='mainland-school-day',workId='mainland-school-work';
 const schoolText='The notice lists the bell, lunch service and dismissal. Ferry times are at the harbour.';
 anchor(noticeId,'Read the school notice','School day',schoolText,23.75,22.30);
 anchor(workId,'Read the class blackboard','Reading the harbour','Vy’s class charts the waterline on the quay and follows the painted height marks in the afternoon. The chalk line is the class’s sketch, not a navigation chart.',39.78,33.43);
 function update(_dt,{minutes=8*60+15}={}){
  const m=schoolClock(minutes);
  const atDesk=m>=day.lesson&&m<day.dismissal;
  bag.visible=atDesk&&schoolWeekday(townCalendarAt(minutes).weekday);
  if(Number.isFinite(m)){short.rotation.z=-m/720*Math.PI*2;long.rotation.z=-(m%60)/60*Math.PI*2;}
 }
 update();
 return {group,update,interact(id,{minutes=495,weekday=1}={}){
  if(id===noticeId)return {title:'School day',text:mainlandSchoolNotice(minutes,weekday)+'\nAsk at the harbour for ferry departures.',actions:[]};
  if(id===workId)return {title:'Reading the harbour',text:'Vy’s class charts the waterline on the quay and follows the painted height marks in the afternoon. The chalk line is the class’s sketch, not a navigation chart.',actions:[]};
  return null;
 },dispose(){
  const used=new Set();group.traverse(o=>{if(o===bag)return; // Shared with Vy’s bedroom.
   o.geometry?.dispose();if(o.material)used.add(o.material);});for(const mat of used)mat.dispose();for(const t of mapTextures)t.dispose();
  for(const c of cs){const at=colliders.indexOf(c);if(at>=0)colliders.splice(at,1);}
  group.removeFromParent();
 }};
}
