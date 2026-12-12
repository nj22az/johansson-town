import * as THREE from '../../vendor/three.module.js';

// A fictional coastal terminal, not a reconstruction of a real 1990s Okinawan railway.
export const MAINLAND_STATION_NAME='Shiosaki Station';
export const STATION_PLAN=Object.freeze({
 entrance:[0,27], gate:[0,38.8], track:51.1, platformEdge:48.2,
 destinations:['Inlet Mouth','North Cape'], fare:180, first:440, last:1220, headway:60,
});
const clamp=(v)=>Math.max(0,Math.min(1,v));
const ease=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10);};
const tod=m=>((m%1440)+1440)%1440;
const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
export const STATION_DEPARTURES=Object.freeze(Array.from({length:14},(_,i)=>STATION_PLAN.first+i*STATION_PLAN.headway));
export function mainlandTrainAt(minutes){
 const t=tod(minutes);
 const departure=STATION_DEPARTURES.find(v=>t<=v+4&&t>=v-12)??null;
 const next=STATION_DEPARTURES.find(v=>v>=t)??null;
 const destination=d=>STATION_PLAN.destinations[(Math.round((d-STATION_PLAN.first)/60)+2)%2];
 if(departure===null)return {phase:'between trains',x:-39,doors:0,visible:false,departure:next,destination:next===null?null:destination(next)};
 const n=t-departure;
 return {phase:n<-7?'approaching':n<=0?'alongside':'departing',
  visible:true,x:n<-7?-43+43*ease((n+12)/5):n<=0?0:43*ease(n/4),
  doors:n<-7||n>0?0:ease(n+7)*ease(-n/2),
  departure,destination:destination(departure)};
}

/** Geometry, clearances and inspection points all share the same local datum. World colliders
 * receive the translation rather than inheriting the model transform. Interaction reach is
 * distinct from decoration and never climbs the roof, steps onto the track or grants progress. */
export function buildMainlandStation({parent,colliders=[],register=()=>{},origin=[0,0,0],state={}}={}){
 const group=new THREE.Group();group.name=MAINLAND_STATION_NAME;group.position.set(...origin);parent?.add(group);
 const batches=new Map(),paint=new Map(),solids=[],textures=[],moving=[];
 const [ox,oy,oz]=origin;
 const mk=(hex,glow=false)=>{const key=hex+(glow?'!':'');if(!paint.has(key))paint.set(key,new THREE.MeshStandardMaterial({color:hex,roughness:.94, ...(glow?{emissive:hex,emissiveIntensity:.42}:{})}));return paint.get(key);};
 const palette={lime:0xf1dfbc,shadow:0xd9c2a0,stone:0xc2b4a1,terra:0xa95742,terraLight:0xc67453,terraDark:0x8e493c,
  beam:0x563e31,joinery:0x294e50,paint:0x487574,rail:0x3c4748,cream:0xf9edd1,floor:0xd1c4ab,line:0xdba851,
  paper:0xffe6a5,blue:0x769c98,glass:0x577d81,plant:0x345f4b,leaf:0x56816a,soil:0x66544a};
 const cube=new THREE.BoxGeometry(), cyl=new THREE.CylinderGeometry(.5,.5,1,10);
 const rotate=new THREE.Quaternion(), euler=new THREE.Euler(), matrix=new THREE.Matrix4(), pos=new THREE.Vector3(), scale=new THREE.Vector3();
 function inst(mat,geometry,p,s,r=[0,0,0]){
  const key=mat.uuid+geometry.uuid;
  if(!batches.has(key))batches.set(key,{mat,geometry,matrices:[]});
  batches.get(key).matrices.push(new THREE.Matrix4().compose(pos.set(...p),rotate.setFromEuler(euler.set(...r)),scale.set(...s)));
 }
 function collider(id,x,z,w,d,y=0,h=1.2,yaw=0){
  const c={id:'Mainland station: '+id,x:ox+x,z:oz+z,w,d,minY:oy+y,height:h,yaw};solids.push(c);colliders.push(c);return c;
 }
 const box=(tone,p,s,r)=>inst(mk(palette[tone]??tone,tone==='paper'),cube,p,s,r);
 const pole=(tone,p,s,r)=>inst(mk(palette[tone]??tone,tone==='paper'),cyl,p,s,r);
 function rail(x,z,w){box('rail',[x,.62,z],[w,.08,.08]);box('rail',[x,1.14,z],[w,.07,.07]);for(let i=0;i<=Math.ceil(w/2);i++){const px=x-w/2+w*i/Math.ceil(w/2);pole('rail',[px,.6,z],[.09,1.2,.09]);}}
 function face(x,y,z,w,h,top,small,back=false){
  box('beam',[x,y,z],[w+.08,h+.08,.08]);
  box('joinery',[x,y,z+(back ? .052 : -.052)],[w,h,.035]);
  if(!globalThis.document?.createElement)return null;
  const c=globalThis.document.createElement('canvas');c.width=640;c.height=192;
  const ctx=c.getContext('2d');if(!ctx)return null;
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;textures.push(t);
  const surface=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));surface.name=top;
  surface.rotation.y=back?0:Math.PI;surface.position.set(x,y,z+(back ? .077 : -.077));group.add(surface);
  const draw=(a,b)=>{ctx.fillStyle='#244d4e';ctx.fillRect(0,0,640,192);ctx.strokeStyle='#e3c88a';ctx.lineWidth=3;ctx.strokeRect(9,9,622,174);
   ctx.textAlign='center';ctx.fillStyle='#ffedbe';ctx.font='bold 64px Georgia, serif';ctx.fillText(a,320,86,600);
   ctx.font='25px sans-serif';ctx.fillText(b,320,142,590);t.needsUpdate=true;};
  draw(top,small);return draw;
 }
 function anchor(id,label,where,text,kind='inspect'){
  const o=new THREE.Group();o.name=label;o.position.set(...where);o.userData.reach=1.75;o.userData.sameLevel=true;o.userData.explicitReach=true;
  group.add(o);register(o,label,{id,title:label,text,kind});return o;
 }
 function pitched(cx,cy,cz,w,d,pitch=.29,turned=false){
  const L=(d/2)/Math.cos(pitch);const eave=cy-(d/4)*Math.tan(pitch);
  for(const s of [-1,1]){
   const z=cz+s*d/4;
   const at=(x,y,z)=>turned?[cx+z-cz,y,cz-(x-cx)]:[x,y,z];
   const r=(x,z=0)=>turned?[x,Math.PI/2,z,'YXZ']:[x,0,z];
   box('beam',at(cx,eave-.15,z),[w,.15,L],r(s*pitch));
   box('terraDark',at(cx,eave,z),[w,.15,L],r(s*pitch));
   for(let j=0;j<Math.ceil(w/.33);j++){
    const x=cx-w/2+.18+j*.33;
    pole(j%7===0?'terraDark':j%5===0?'terraLight':'terra',at(x,eave+.09,z),[.145,L,.145],r(Math.PI/2+s*pitch));
   }
   box('shadow',at(cx,cy-(d/2)*Math.tan(pitch)-.04,cz+s*d/2),[w,.15,.13],r(0));
  }
  pole('terraLight',[cx,cy+.14,cz],[.25,w,.25],turned?[Math.PI/2,0,0]:[0,0,Math.PI/2]);
 }
 function col(x,z,h=3.45){
  box('stone',[x,.19,z],[.62,.38,.62]);box('beam',[x,h/2+.22,z],[.32,h,.32]);
  box('beam',[x,h+.07,z],[.58,.22,.52]);collider('porch post',x,z,.48,.48,0,h);
 }
 function bench(x,z,w=2.3){
  box('beam',[x,.46,z],[w,.09,.46]);box('beam',[x,.83,z+.19],[w,.2,.08]);box('joinery',[x,.68,z+.19],[w,.11,.08]);
  for(const dx of [-w*.37,w*.37]){box('stone',[x+dx,.225,z],[.24,.45,.36]);box('joinery',[x+dx,.68,z+.2],[.07,.6,.07]);}
  collider('bench',x,z,w,.52,0,.98);
 }
 function planter(x,z){
  box('stone',[x,.24,z],[1.35,.48,1.3]);box('soil',[x,.49,z],[1.2,.04,1.15]);collider('planter',x,z,1.35,1.3,0,.54);
  for(let i=0;i<14;i++){const a=i*2.39;const r=.23+(i%5)*.064;
   box(i%3?'leaf':'plant',[x+Math.cos(a)*r,.62+(i%4)*.08,z+Math.sin(a)*r],[.14,.42+(i%3)*.07,.075],[.5,a,.3]);
  }
 }
 // The broad paved walk is flush to its surrounding grade. The lit passage crosses the hall.
 box('floor',[0,-.061,36.4],[32,.12,18.75]);box('stone',[0,-.061,46.6],[36,.12,5.1]);
 for(let i=0;i<20;i++)for(let j=0;j<11;j++){
  const n=(i*17+j*31)%9,tone=[0xc4bba3,0xccc1aa,0xd3c6ad,0xd8cbaf][n%4];
  box(tone,[-15.2+i*1.6,-.005,27.56+j*1.63],[1.564,.009,1.594]);
 }
 for(const s of [-1,1]){
  const x=s*8.6;
  box('shadow',[x,-.087,33],[11.3,.15,9.7]);
  box('lime',[x,1.9,37.85],[11.3,3.8,.22]);collider('wing rear wall',x,37.85,11.3,.32,0,3.8);
  box('lime',[s*14.23,1.9,33],[.22,3.8,9.7]);collider('wing side wall',s*14.23,33,.32,9.7,0,3.8);
  if(s<0){
   for(const z of [30.07,36.03]){
    box('lime',[s*2.95,1.9,z],[.22,3.8,3.52]);collider('waiting room passage wall',s*2.95,z,.32,3.52,0,3.8);
   }
   box('beam',[s*2.95,2.4,33.05],[.3,.18,2.45]);
   for(const z of [31.9,34.2])box('beam',[s*2.95,1.21,z],[.3,2.42,.12]);
   box('lime',[s*2.95,3.17,33.05],[.22,1.27,2.48]);
   box('shadow',[x,.004,33],[10.95,.01,9.3]); // flush waiting room over the apron
  }else{
   box('lime',[s*2.95,1.9,33],[.22,3.8,9.7]);collider('service wing passage wall',s*2.95,33,.32,9.7,0,3.8);
  }
  box('lime',[x,3.25,28.17],[11.3,1.1,.25]);box('lime',[x,.49,28.17],[11.3,.98,.25]);
  collider('wing front',x,28.17,11.3,.32,0,3.8);
  for(let i=0;i<=6;i++){
   const x2=x-5.56+i*1.85;const trim=i===0||i===6?'lime':'joinery';
   box(trim,[x2,1.94,28.1],[(i===0||i===6) ? .18 : .10,1.96,.29]);
  }
  for(let i=0;i<6;i++){
   const x2=x-4.64+i*1.85;
   box('glass',[x2,2.1,28.18],[1.72,1.49,.07]);
   box('blue',[x2,2.63,28.136],[1.68,.22,.018]);
   box('cream',[x2,1.13,28.02],[1.77,.12,.43]);
  }
  pitched(x,4.52,33,12.15,10.45);
 }
 // The cross gable gives the central portal a silhouette and carries the clock.
 pitched(0,6.36,33,12.7,7.5,.44,true);
 const gable=new THREE.Shape();gable.moveTo(-3.62,4.35);gable.lineTo(3.62,4.35);gable.lineTo(0,6.24);gable.closePath();
 const gableGeo=new THREE.ExtrudeGeometry(gable,{depth:.15,bevelEnabled:false});
 const gableMesh=new THREE.Mesh(gableGeo,mk(palette.lime));gableMesh.position.z=26.92;
 gableMesh.name='Central gable front';group.add(gableMesh);
 for(const side of [-1,1]){
  box('beam',[side*1.83,5.35,26.875],[4.12,.123,.14],[0,0,-side*.46]);
 }
 box('beam',[0,4.39,26.88],[7.28,.116,.14]);
 for(const x of [-2.7,2.7]){box('stone',[x,.16,27.04],[.63,.32,.6]);box('beam',[x,2.3,27.04],[.39,4.27,.39]);collider('front doorway post',x,27.04,.49,.49,0,4.5);}

 for(const x of [-14.45,-9.6,-4.66,4.66,9.6,14.45])col(x,27.37,3.38);
 box('beam',[0,3.65,27.35],[30,.26,.23]);
 // Original local ceramic crest, sign and bilingual wayfinding, facing the quay.
 face(0,4.77,26.803,4.18,.68,'潮崎駅','SHIOSAKI · COASTAL LINE');
 face(-5.75,2.36,27.81,2.46,.65,'切符','TICKETS · ¥180');
 face(5.74,2.36,27.81,2.78,.65,'案内','COASTAL LINE TIMETABLE');
 face(0,2.65,38.65,3,.47,'改札口','PLATFORM 1 · TICKET GATE');
 face(0,2.9,42.68,3.05,.61,'潮崎駅','SHIOSAKI · PLATFORM 1',true);
 // Clock above the skylit breezeway. Its two hands are actual pivoted meshes.
 const clockFace=new THREE.Mesh(new THREE.CircleGeometry(.36,30),mk(palette.cream));clockFace.rotation.y=Math.PI;clockFace.position.set(0,5.61,26.75);group.add(clockFace);
 for(let i=0;i<12;i++){
  const a=i/12*Math.PI*2;
  box('beam',[.29*Math.sin(a),5.61+.29*Math.cos(a),26.731],[.021,.067,.013],[0,0,-a]);
 }
 function hand(length,width,z){const g=new THREE.Group(),h=new THREE.Mesh(cube,mk(palette.beam));
  g.position.set(0,5.61,z);h.position.y=length/2;h.scale.set(width,length,.014);g.add(h);group.add(g);return g;}
 const hour=hand(.178,.033,26.710),minute=hand(.258,.023,26.690);
 for(const x of [-12.8,-7.2,7.2,12.8]){
  box('beam',[x,3.22,27.06],[.24,.05,.36]);box('paper',[x,3.1,27.02],[.2,.18,.23]);
 }
 for(const x of [-16,16])planter(x,29.3);
 for(const x of [-11.4,11.4])bench(x,27.05,2.1);
 // The timetable and ticket machine are on the weather-sheltered front.
 box('joinery',[-5.74,.64,28.1],[1.17,1.28,.45]);box('cream',[-5.74,.92,27.86],[.77,.27,.055]);
 box('rail',[-5.73,.69,27.82],[.33,.037,.04]);box('paper',[-5.99,1.02,27.812],[.13,.09,.013]);
 collider('ticket machine',-5.74,28.1,1.17,.48,0,1.28);
 box('beam',[5.74,1.31,28.12],[1.99,1.27,.12]);box('cream',[5.74,1.31,28.047],[1.86,1.14,.028]);
 for(let i=0;i<7;i++)box(i%2?'shadow':'joinery',[5.74,.9+i*.132,28.025],[1.66,.018,.012]);
 anchor('station-ticket','Buy a coastal line ticket',[-5.74,.94,27.55],'Platform ticket · ¥180','ticket');
 anchor('station-board','Read the departures board',[5.74,1.12,27.7],'One platform. Two coastal destinations.','board');
 anchor('station-gate','Use the ticket gate',[0,1.03,38.25],'Present your ticket for Platform 1.','gate');
 // Fence across the embankment: elegant station rails continue to the lateral boundaries.
 for(const x of [-9.92,9.92]){rail(x,38.85,16.15);collider('platform boundary',x,38.85,16.16,.19,0,1.26);}
 for(const x of [-18,18]){
  box('rail',[x,1.04,43.53],[.08,.08,9.22]);box('rail',[x,.54,43.53],[.08,.08,9.22]);
  for(let i=0;i<=5;i++)pole('rail',[x,.6,38.97+i*1.81],[.08,1.2,.08]);
  collider('platform end guard',x,43.53,.21,9.26,0,1.26);
 }
 for(const x of [-1.57,1.57]){
  box('joinery',[x,.53,38.85],[.38,1.06,.53]);box('cream',[x,1.08,38.85],[.45,.09,.56]);
  collider('ticket reader cabinet',x,38.85,.45,.56,0,1.13);
 }
 const gateSolid=collider('swing gates',0,38.85,2.74,.18,0,1.23);
 const gates=[];
 for(const sign of [-1,1]){
  const pivot=new THREE.Group();pivot.position.set(sign*1.36,.8,38.85);
  const leaf=new THREE.Mesh(cube,mk(palette.paint));leaf.scale.set(1.34,.49,.07);leaf.position.x=-sign*.67;
  pivot.name='Ticket gate swing leaf';pivot.add(leaf);group.add(pivot);gates.push([pivot,sign]);
 }
 // The canopy provides real shade, a bench and level waiting room, not decorative obstacles.
 pitched(0,3.7,43.15,28.45,3.76);
 for(const x of [-13,-7,7,13])for(const z of [41.77,44.47])col(x,z,3.02);
 for(const x of [-10.2,-4.5,4.5,10.2])bench(x,42.05,2.45);
 anchor('station-seat','Read the passenger notices',[4.45,1.07,41.55],'Please wait behind the yellow line until the train has stopped.','waiting');
 // Reading room: trains are announced on paper, and rafters and warm pendants
 // make the shelter legible from the open doorway.
 for(const x of [-10.85,-6.9])bench(x,37.14,2.5);
 for(const z of [29.3,31.25,33.2,35.15,37.1])box('beam',[-8.6,3.54,z],[11.03,.15,.17]);
 for(const x of [-12.64,-8.6,-4.55])box('beam',[x,3.37,33],[.14,.16,9.25]);
 for(const x of [-10.7,-6.55]){
  pole('beam',[x,3.10,33],[.027,.7,.027]);pole('shadow',[x,2.76,33],[.46,.11,.46]);pole('paper',[x,2.685,33],[.35,.105,.35]);
 }
 box('beam',[-8.6,.68,37.733],[10.95,.099,.085]);
 for(let j=0;j<21;j++)box(j%5?'shadow':'floor',[-13.83+j*.516,.322,37.733],[.487,.60,.074]);
 for(const z of [29.63,31.96,34.06,36.39]){
  box('beam',[-14.095,1.92,z],[.085,1.19,1.5]);
  box('blue',[-14.046,1.92,z],[.038,1,1.32]);
  box('joinery',[-14.016,1.92,z],[.048,1,.04]);
  box('joinery',[-14.016,1.94,z],[.048,.043,1.32]);
 }
 face(-6.9,1.71,37.71,1.23,.59,'待合室','WAITING ROOM');
 face(-4.5,1.51,37.71,1.11,.61,'海風','COASTAL WEATHER');

 box('beam',[-12.6,.47,33.7],[1.84,.93,.58]);box('cream',[-12.6,.95,33.7],[1.94,.07,.63]);
 box('paper',[-12.88,1.001,33.73],[.42,.022,.28],[0,.12,0]);
 box('shadow',[-12.32,1.003,33.68],[.33,.025,.31],[0,-.17,0]);
 collider('waiting-room reading table',-12.6,33.7,1.95,.63,0,.99);
 face(-10.68,1.77,37.71,2.75,.7,'沿岸線','COASTAL LINE · TWO STOPS');
 anchor('station-line-map','Study the coastal line map',[-10.68,1.14,37.03],'A paper line diagram and local passenger notices.','route-map');
 for(const x of [-10,-4,4,10]){
  box('beam',[x,3.12,43.15],[.31,.1,.18]);
  box('paper',[x,3.025,43.15],[.21,.13,.115]);
 }
 const redrawTrain=face(-4.3,2.55,43.22,3.64,.72,'次の列車','NEXT TRAIN',true);
 for(let i=0;i<36;i++)box(i%3?'line':0xe1b971,[-17.5+i,.025,47.79],[.938,.046,.33]);
 rail(0,48.2,36);collider('track edge guard',0,48.2,36,.22,0,1.26);
 anchor('station-train','Look over the coastal train',[2.2,1.08,47.72],'Watch for the arrival, then inspect the car from the platform.','train');
 // Track bed is below the promenade. End fencing prevents shortcuts onto the railway.
 box('soil',[0,-.53,51.25],[36,.5,4.7]);
 for(const x of [-18,18])for(const z of [48.84,53.35]){
  box('rail',[x,.51,z],[.1,1,1.06]);collider('track approach guard',x,z,.24,1.06,-.3,1.55);
 }
 // The motor coach comes through open railway corridors, not through an end fence.
 for(const x of [-27,27]){
  box('soil',[x,-.53,51.25],[18,.5,4.7]);
  for(const z of [50.34,51.76]){box('rail',[x,-.077,z],[18,.13,.082]);box(0x929998,[x,.004,z],[18,.036,.091]);}
 }
 box('rail',[0,.51,53.79],[36,.25,.13]);collider('far track fence',0,53.79,36,.22,-.3,1.55);
 for(let i=0;i<56;i++){
  const x=-17.8+i*.642;box(i%4?'beam':'shadow',[x,-.219,51.05],[.22,.13,2.38]);
  for(const z of [50.34,51.76])box('rail',[x,-.13,z],[.25,.04,.22]);
 }
 for(const z of [50.34,51.76]){box('rail',[0,-.077,z],[36,.13,.082]);box(0x929998,[0,.004,z],[36,.036,.091]);}
 const run=new THREE.Group();run.name='Coastal Line motor coach';run.position.set(-43,0,51.1);group.add(run);
 const doors=[];
 function carPart(name,tone,p,s,dest=run){const m=new THREE.Mesh(cube,mk(palette[tone]??tone,tone==='paper'));m.name=name;m.position.set(...p);m.scale.set(...s);dest.add(m);return m;}
 carPart('Underframe','rail',[0,.46,0],[13.2,.36,2.35]);carPart('Passenger floor','shadow',[0,.85,0],[13.1,.13,2.28]);
 const roofShape=new THREE.Shape();roofShape.moveTo(-1.28,3);roofShape.lineTo(-1.2,3.12);
 roofShape.quadraticCurveTo(-.97,3.37,-.59,3.39);roofShape.lineTo(.59,3.39);
 roofShape.quadraticCurveTo(.97,3.37,1.20,3.12);roofShape.lineTo(1.28,3);roofShape.closePath();
 const roofGeo=new THREE.ExtrudeGeometry(roofShape,{depth:13.6,bevelEnabled:false,curveSegments:5});
 const roof=new THREE.Mesh(roofGeo,mk(palette.cream));roof.position.x=-6.8;roof.rotation.y=Math.PI/2;
 roof.name='Rolled metal coach roof';run.add(roof);
 carPart('Roof ventilator','cream',[-2,3.43,0],[1,.09,.5]);carPart('Roof ventilator','cream',[2,3.43,0],[1,.09,.5]);
 for(const x of [-3.9,3.9])carPart('Waist panels','paint',[x,1.28,0],[5.58,.76,2.46]);
 for(const x of [-6.65,6.65]){
  carPart('Cab end','cream',[x,2.37,0],[.12,1.47,2.44]);
  carPart('Cab end fascia','joinery',[x+Math.sign(x)*.07,1.54,0],[.09,.32,2.47]);
  for(const z of [-.42,.42]){
   carPart('Cab windscreen seal','rail',[x+Math.sign(x)*.075,2.48,z],[.028,.77,.71]);
   carPart('Cab windscreen','glass',[x+Math.sign(x)*.093,2.48,z],[.014,.68,.63]);
   const wiper=carPart('Cab windscreen wiper','rail',[x+Math.sign(x)*.106,2.37,z+.08],[.015,.285,.022]);wiper.rotation.x=.45;
  }
  carPart('Destination box','joinery',[x+Math.sign(x)*.079,2.99,0],[.027,.13,.85]);
  for(const z of [-.86,.86])carPart('Running lamp','paper',[x+Math.sign(x)*.075,1.31,z],[.035,.13,.15]);
 }
 for(const side of [-1,1]){
  for(const x of [-3.83,3.83])carPart('Belt line','cream',[x,1.7,side*1.242],[5.53,.19,.055]);
  carPart('Cant rail','cream',[0,2.89,side*1.244],[13.18,.3,.055]);
  for(const x of [-5.64,-4.13,-2.62,-1.11,1.11,2.62,4.13,5.64]){
   carPart('Window pillar','cream',[x,2.32,side*1.233],[.115,1.09,.055]);
   const seat=carPart('Coach seat','joinery',[x,1.51,side*.77],[.96,.56,.54]);seat.rotation.z=-side*.035;
  }
  // Separate leaves on the centre doorway. Clear of the car interior while open.
  for(const sign of [-1,1]){
   const pivot=new THREE.Group(),closed=sign*.552;pivot.position.set(closed,0,side*1.254);run.add(pivot);
   carPart('Coach door bottom','paint',[0,1.31,0],[1.095,.92,.07],pivot);
   carPart('Coach door glass','glass',[0,2.25,0],[.97,.91,.08],pivot);
   carPart('Coach door upper sash','cream',[0,2.84,0],[1.095,.24,.085],pivot);
   doors.push([pivot,closed,sign]);
  }
 }
 const wheelGeo=new THREE.CylinderGeometry(.32,.32,.13,12);moving.push(wheelGeo);
 for(const x of [-4.62,-3.3,3.3,4.62])for(const z of [-.78,.78]){
  const wheel=new THREE.Mesh(wheelGeo,mk(palette.rail));wheel.rotation.x=Math.PI/2;wheel.position.set(x,.31,z);run.add(wheel);
 }
 for(const {mat,geometry,matrices} of batches.values()){
  const m=new THREE.InstancedMesh(geometry,mat,matrices.length);m.name='Coastal station architecture';m.userData.staticProp=true;
  matrices.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;group.add(m);
 }
 let purchased=state.purchased===true,validated=purchased&&state.validated===true,openness=validated?1:0,train=mainlandTrainAt(0),lastSign='',lastMinute=0;
 function update(dt=0,{minutes=lastMinute}={}){
  lastMinute=Number.isFinite(minutes)?minutes:lastMinute;const time=((lastMinute%1440)+1440)%1440;
  hour.rotation.z=-(time%720)/720*Math.PI*2;minute.rotation.z=-(time%60)/60*Math.PI*2;
  const target=validated?1:0;openness=target===1?Math.min(1,openness+dt*1.35):Math.max(0,openness-dt*1.35);
  for(const [p,s] of gates)p.rotation.y=s*ease(openness)*Math.PI*.48;
  gateSolid.w=openness>.93 ? .005 : 2.74;gateSolid.x=ox+(openness>.93?1.57:0);
  train=mainlandTrainAt(lastMinute);run.visible=train.visible;run.position.x=train.x;
  for(const [p,closed,s] of doors)p.position.x=closed+s*.78*train.doors;
  const sign=train.departure===null?'Last train has left':clock(train.departure)+'  '+train.destination;
  if(sign!==lastSign){redrawTrain?.('Platform 1',sign);lastSign=sign;}
 }
 const view=(title,text,actions=[])=>({title,text,actions});
 function interact(id,{minutes=lastMinute,spend=()=>false,save=()=>{}}={}){
  const board=()=>{const t=tod(minutes),next=STATION_DEPARTURES.filter(x=>x>=t);
   const times=(next.length?next:STATION_DEPARTURES).slice(0,4).map(x=>clock(x)+'  ·  '+mainlandTrainAt(x).destination).join('\n');
   return view('Coastal Line departures',(next.length?'Today:':'Tomorrow:')+'\n'+times+'\n\nPlatform 1 · Platform ticket ¥'+STATION_PLAN.fare);};
  if(id==='station-board')return board();
  if(id==='station-ticket'){
   if(purchased)return view('Ticket in hand','Show it at the centre ticket gate. Keep the ticket if you come back through the station.');
   return view('Coastal Line ticket machine','One coastal line platform ticket at Shiosaki. Fare ¥'+STATION_PLAN.fare+'.',[
    ['Buy a ticket · ¥'+STATION_PLAN.fare,()=>{if(!spend(STATION_PLAN.fare))return view('Not enough yen','The machine has not issued a ticket.');
     state.purchased=purchased=true;save();return interact(id,{minutes,spend,save});}],['Read departures',board],
   ]);
  }
  if(id==='station-gate'){
   if(validated)return view('Platform 1','Ticket accepted. Follow the open gates to the covered platform.');
   if(!purchased)return view('Ticket gate','Buy a ticket at the machine beside the entrance first.');
   return view('Ticket gate','The reader is ready.',[['Present your ticket',()=>{state.validated=validated=true;save();return interact(id,{minutes,spend,save});}]]);
  }
  if(id==='station-line-map')return view('Coastal Line route','Shiosaki → Inlet Mouth → North Cape.\n\nInlet Mouth serves the fishing sheds; North Cape is the watch point above the inlet. Both are beyond the playable town boundary.',[['Read departures',board]]);
  if(id==='station-seat')return view('Passenger notices','Trains for two coastal stops share Platform 1. Keep behind the yellow edge while the motor coach approaches.');
  if(id==='station-train'){
   if(!validated)return view('Platform 1','Use the ticket gate to access Platform 1.');
   const t=mainlandTrainAt(minutes);
   if(t.phase!=='alongside')return view('At the platform edge',t.departure===null?'No more departures today.':('The '+clock(t.departure)+' to '+t.destination+' is '+t.phase+'.'),[['Read departures',board]]);
   return view('Coastal Line motor coach','Single-car stopping service to '+t.destination+'. This visit is on foot; watch the stop from behind the railing.',[
    ['Inspect the coach details',()=>view('Single-car coastal DMU','Teal waist panels, a rounded pale roof, two driving cabs, and a central sliding doorway. The passenger saloon has paired low seats to look out over the coast.')],
    ['Read departures',board],
   ]);
  }
  return null;
 }
 function dispose(){
  group.removeFromParent();for(const c of solids){const i=colliders.indexOf(c);if(i!==-1)colliders.splice(i,1);}
  for(const mat of paint.values())mat.dispose();for(const t of textures)t.dispose();
  const gs=new Set([cube,cyl,...moving]),ms=new Set(paint.values());
  group.traverse(o=>{if(o.geometry&&!gs.has(o.geometry)){o.geometry.dispose();gs.add(o.geometry);}
   if(o.material&&!ms.has(o.material)){o.material.dispose();ms.add(o.material);}});
  cube.dispose();cyl.dispose();for(const g of moving)g.dispose();
 }
 update();
 return {group,update,interact,dispose,snapshot:()=>({purchased,validated,gateOpen:openness>.93,train,lastMinute})};
}
