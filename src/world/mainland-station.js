import {TUNNEL,coachPose,buildRailBores} from './shiosaki-tunnels.js';
import {stationEaves} from './shiosaki-eaves.js';
import * as THREE from '../../vendor/three.module.js';
import {applyWorldUV} from '../render/world-uv.js';
import {signRaster} from '../render/sign-layout.js';
import {SHIOSAKI_LUMINAIRES,SHIOSAKI_STATION_SERVICES} from './shiosaki-station-services.js';
import {realityPowered} from './reality-audit.js';

// A fictional coastal terminal, not a reconstruction of a real 1990s Okinawan railway.
export const MAINLAND_STATION_NAME='Shiosaki Station';
export const STATION_PLAN=Object.freeze({
 entrance:[0,27], gate:[0,38.8], track:TUNNEL.axis, platformEdge:48.2,
 destinations:['Inlet Mouth','North Cape'], fare:180, first:440, last:1220, headway:60,
});
const clamp=(v)=>Math.max(0,Math.min(1,v));
const ease=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10);};
const tod=m=>((m%1440)+1440)%1440;
const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
export const STATION_DEPARTURES=Object.freeze(Array.from({length:14},(_,i)=>STATION_PLAN.first+i*STATION_PLAN.headway));
const destination=d=>STATION_PLAN.destinations[(Math.round((d-STATION_PLAN.first)/60)+2)%2];
export function mainlandTrainAt(minutes){
 const t=tod(minutes);
 const departure=STATION_DEPARTURES.find(v=>t<=v+4&&t>=v-12)??null;
 const next=STATION_DEPARTURES.find(v=>v>=t)??null;
 if(departure===null)return {phase:'between trains',...coachPose(-TUNNEL.handoff),doors:0,visible:false,departure:next,destination:next===null?null:destination(next)};
 const n=t-departure;
 return {phase:n<-7?'approaching':n<=0?'alongside':'departing',
  visible:true,...coachPose(TUNNEL.handoff*(n<-7?ease((n+12)/5)-1:n<=0?0:ease(n/4))),
  doors:n<-7||n>0?0:ease(n+7)*ease(-n/2),
  departure,destination:destination(departure)};
}

/** Raster and panel share their physical aspect ratio; type is fitted uniformly. */
export const stationSignRaster=signRaster;

/** Geometry, clearances and inspection points all share the same local datum. World colliders
 * receive the translation rather than inheriting the model transform. Interaction reach is
 * distinct from decoration and never climbs the roof, steps onto the track or grants progress. */
export function buildMainlandStation({parent,colliders=[],register=()=>{},origin=[0,0,0],state={},shadows=false}={}){
 const group=new THREE.Group();group.name=MAINLAND_STATION_NAME;group.position.set(...origin);parent?.add(group);
 const batches=new Map(),paint=new Map(),solids=[],textures=[],moving=[];
 const wired=new Map(),circuitMaterials=new Map();let upstreamOpen=[];
 const [ox,oy,oz]=origin;
 const palette={lime:0xe6e1d3,shadow:0xc3bca7,stone:0xb8b8ac,terra:0xa95742,terraLight:0xc67453,terraDark:0x8e493c,
  beam:0x563e31,joinery:0x294e50,paint:0x487574,rail:0x3c4748,cream:0xf9edd1,floor:0xd1c4ab,line:0xdba851,
  paper:0xffe9ba,blue:0x92b5b4,glass:0x638d93,roof:0x547977,roofSeam:0x6a908a,soffit:0xece0ca,steel:0x577478,rib:0x365256,plinth:0xaaa799,
  cedar:0xbc916b,cedarLight:0xc39c77,cedarShade:0xb28865,bronze:0x8e6150,
  plant:0x345f4b,leaf:0x56816a,soil:0x66544a,hinoki:0xa27149, ink:0x21353a, rubber:0x333e3e, oldYellow:0xe5bd67};
 // Small, original painted swatches shared by all surfaces of each kind.
 // A fixed generator keeps each swatch stable across saves and screenshots.
 const swatches=new Map(),pavers=[0xb8b3a5,0xbeb9ac,0xc3bdb0,0xc7c0b3];
 function swatch(kind){
  if(swatches.has(kind))return swatches.get(kind);
  const c=globalThis.document?.createElement?.('canvas');if(!c)return null;
  c.width=c.height=128;const g=c.getContext('2d');if(!g)return null;
  let seed=3279;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  g.fillStyle=kind==='glass'?'#dce9e9':'#efebe4';g.fillRect(0,0,128,128);
  if(kind==='glass'){
   g.fillStyle='#f9ffff';g.beginPath();g.moveTo(-26,22);g.lineTo(128,70);g.lineTo(128,92);g.lineTo(-26,44);g.fill();
   g.fillStyle='rgba(73,116,124,.12)';g.fillRect(0,0,128,24);
   g.fillStyle='rgba(52,87,98,.19)';g.fillRect(0,102,128,26);
  }else if(kind==='timber'){
   for(let i=0;i<58;i++){
    const y=rand()*128;
    g.strokeStyle=i%3?'rgba(75,41,20,.14)':'rgba(255,244,218,.36)';
    g.lineWidth=i%8===0?2.5:.65;g.beginPath();g.moveTo(0,y);
    g.bezierCurveTo(31,y+4*rand(),85,y-4*rand(),128,y);g.stroke();
   }
  }else{
   const roof=kind==='roof', plaster=kind==='plaster';
   for(let i=0;i<275;i++){
    const x=rand()*128,y=rand()*128;
    g.fillStyle=i%3?'rgba(91,79,61,.19)':'rgba(255,255,255,.6)';
    g.fillRect(x,y,roof?5+rand()*12:1+rand()*2,roof?.52:1+rand()*1.7);
   }
   if(!roof){
    for(let i=0;i<15;i++){
     const x=rand()*128,y=plaster?74+rand()*50:rand()*128;
     const r=8+rand()*24,d=g.createRadialGradient(x,y,0,x,y,r);
     d.addColorStop(0,plaster?'rgba(111,102,78,.115)':'rgba(85,92,85,.11)');d.addColorStop(1,'rgba(100,91,71,0)');
     g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2);
    }
   }
  }
  const t=new THREE.CanvasTexture(c);t.name='Shiosaki '+kind+' paint';t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  if(kind!=='glass')t.wrapS=t.wrapT=THREE.RepeatWrapping;
  textures.push(t);swatches.set(kind,t);return t;
 }
 const swatchByTone=new Map([[palette.lime,'plaster'],[palette.plinth,'aggregate'],[palette.floor,'aggregate'],[palette.stone,'aggregate'],
  [palette.hinoki,'timber'],[palette.cedar,'timber'],[palette.beam,'timber'],[palette.cedarLight,'timber'],[palette.cedarShade,'timber'],[palette.glass,'glass'],[palette.roof,'roof'],...pavers.map(p=>[p,'aggregate'])]);
 const mk=(hex,circuit=null)=>{
  const key=hex+(circuit?'!'+circuit:'');
  if(!paint.has(key)){
   const kind=swatchByTone.get(hex),map=kind?swatch(kind):null;
   const mat=new THREE.MeshStandardMaterial({color:hex,map,roughness:kind==='glass'?.64:.91,
    ...(circuit?{emissive:hex,emissiveIntensity:.42}:{})});
   const metres={plaster:2.5,aggregate:1.55,roof:2.0,timber:1.6}[kind];
   if(map&&metres)applyWorldUV(mat,metres);
   if(circuit){mat.userData.powerCircuit=circuit;circuitMaterials.set(circuit,mat);}
   paint.set(key,mat);
  }
  return paint.get(key);
 };
 const cube=new THREE.BoxGeometry(), cyl=new THREE.CylinderGeometry(.5,.5,1,10);
 // Only architectural materials opt in; small bolts, sign faces and seat
 // slats neither cast nor multiply submissions in the sun shadow pass.
 const primaryCaster=new Set([palette.steel,palette.rib,palette.lime]);
 const receiver=new Set([palette.stone,palette.floor,palette.lime,palette.plinth,palette.soffit,...pavers]);
 const rotate=new THREE.Quaternion(), euler=new THREE.Euler(), matrix=new THREE.Matrix4(), pos=new THREE.Vector3(), scale=new THREE.Vector3();
 function inst(mat,geometry,p,s,r=[0,0,0]){
  const casts=shadows&&primaryCaster.has(mat.color.getHex())&&s[1]>=1.1;
  const receives=shadows&&receiver.has(mat.color.getHex());
  const key=mat.uuid+geometry.uuid+':'+Number(casts)+Number(receives);
  if(!batches.has(key))batches.set(key,{mat,geometry,casts,receives,matrices:[]});
  batches.get(key).matrices.push(new THREE.Matrix4().compose(pos.set(...p),rotate.setFromEuler(euler.set(...r)),scale.set(...s)));
 }
 function collider(id,x,z,w,d,y=0,h=1.2,yaw=0){
  const c={id:'Mainland station: '+id,x:ox+x,z:oz+z,w,d,minY:oy+y,height:h,yaw};solids.push(c);colliders.push(c);return c;
 }
 const box=(tone,p,s,r)=>inst(mk(palette[tone]??tone),cube,p,s,r);
 const pole=(tone,p,s,r)=>inst(mk(palette[tone]??tone),cyl,p,s,r);
 function lightPart(id,dimensions,geometry=cube,parent=null){
  const fit=SHIOSAKI_LUMINAIRES.get(id);
  if(!fit||wired.has(id))throw Error('Missing or duplicate wired fixture: '+id);
  const material=mk(palette.paper,fit.feed);wired.set(id,fit);
  if(parent){
   const mesh=new THREE.Mesh(geometry,material);mesh.name='Cab running lamp';mesh.userData.powerLoad=id;
   mesh.position.set(...fit.at);mesh.scale.set(...dimensions);parent.add(mesh);
  }else inst(material,geometry,fit.at,dimensions);
 }
 // A visible enclosure makes the concealed service entry inspectable without
 // asking players to handle switchgear or adding hidden gameplay progress.
 box('plinth',[14.04,1.36,36.75],[.18,.71,.55]);
 box('steel',[13.91,1.36,36.75],[.08,.64,.48]);
 box('rib',[13.858,1.36,36.75],[.025,.55,.41]);
 group.userData.utilities={get fixtures(){return [...wired.values()];},
  setOpen(ids=[]){
   upstreamOpen=Array.from(new Set(ids));
   for(const [id,mat] of circuitMaterials){
    mat.emissiveIntensity=realityPowered(SHIOSAKI_STATION_SERVICES,id,{open:upstreamOpen})?.42:0;
   }
  },
  isPowered:id=>realityPowered(SHIOSAKI_STATION_SERVICES,id,{open:upstreamOpen})};
 
 function rail(x,z,w){box('rail',[x,.62,z],[w,.08,.08]);box('rail',[x,1.14,z],[w,.07,.07]);for(let i=0;i<=Math.ceil(w/2);i++){const px=x-w/2+w*i/Math.ceil(w/2);pole('rail',[px,.6,z],[.09,1.2,.09]);}}
 function face(x,y,z,w,h,top,small,back=false){
  const front=back?1:-1;
  box('steel',[x,y,z],[w+.045,h+.045,.074]);
  for(const dx of [-w*.42,w*.42])box('rib',[x+dx,y,z-front*.06],[.055,.10,.065]);
  if(!globalThis.document?.createElement)return null;
  const c=globalThis.document.createElement('canvas'), {width:W,height:H}=stationSignRaster(w,h);
  c.width=W;c.height=H;
  const ctx=c.getContext('2d');if(!ctx)return null;
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;textures.push(t);
  const surface=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));surface.name=top;
  surface.rotation.y=back?0:Math.PI;surface.position.set(x,y,z+front*.055);group.add(surface);
  const draw=(a,b)=>{
   const split=top==='次の列車';
   ctx.fillStyle=split?'#242b32':'#19404b';ctx.fillRect(0,0,W,H);
   ctx.fillStyle=split?'#e7ac58':'#c78544';ctx.fillRect(0,H-8,W,8);
   ctx.textAlign='center';ctx.textBaseline='middle';
   const type=(label,y,size,weight,style,ink)=>{
    ctx.font=weight+' '+size+'px '+style;
    const k=Math.min(1,(W-46)/Math.max(1,ctx.measureText(label).width));
    ctx.font=weight+' '+Math.floor(size*k)+'px '+style;
    ctx.fillStyle=ink;ctx.fillText(label,W/2,y);
   };
   type(a,74,81,'600','"Noto Sans CJK JP","Hiragino Kaku Gothic ProN",sans-serif','#fffae9');
   type(b,137,32,'600',split?'monospace':'system-ui, sans-serif',split?'#ffd88c':'#dce8df');
   t.needsUpdate=true;
  };
  draw(top,small);return draw;
 }
 function anchor(id,label,where,text,kind='inspect'){
  const o=new THREE.Group();o.name=label;o.position.set(...where);o.userData.reach=1.75;o.userData.sameLevel=true;o.userData.explicitReach=true;
  group.add(o);register(o,label,{id,title:label,text,kind});return o;
 }
 // Extruded standing-seam roof: curved across the span, with a continuous
 // weather skin and a real edge beam rather than chunky overlapping tiles.
 function roofShell(cx,z,w,d,y,rise){
  const half=w/2;
  const arch=(x)=>y+rise*(1-(x/half)**2);
  const profile=(extra=0)=>{
   const path=new THREE.Shape();
   for(let i=0;i<=24;i++){const x=w*(i/24-.5);path[i?'lineTo':'moveTo'](x,arch(x)+extra);}
   for(let i=24;i>=0;i--){const x=w*(i/24-.5);path.lineTo(x,arch(x)+extra-.18);}
   path.closePath();return path;
  };
  const make=(shape,depth,tone,start,name)=>{
   const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
   const mesh=new THREE.Mesh(geo,mk(palette[tone]));mesh.position.set(cx,0,start);mesh.name=name;mesh.castShadow=shadows&&tone==='roof';group.add(mesh);
  };
  make(profile(),d,'roof',z-d/2,'Standing-seam aluminium shell');
  for(const e of [-1,1])make(profile(.036),.095,'rib',z+e*(d/2+.0475)-.0475,'Curved folded-metal fascia');
  for(let x=-half+.24;x<half-.21;x+=.59){
   box('roofSeam',[cx+x,arch(x)+.016,z],[.026,.026,d-.13],[0,0,Math.atan(-2*rise*x/half**2)]);
  }
  for(const x of [-half,half])box('rib',[cx+x,y-.104,z],[.14,.20,d+.12]);
 }
 function col(x,z,h=3.45){
  box('plinth',[x,.16,z],[.42,.32,.42]);pole('steel',[x,h/2+.12,z],[.245,h,.245]);
  box('rib',[x,h+.07,z],[.38,.18,.38]);collider('porch post',x,z,.48,.48,0,h);
 }
 function bench(x,z,w=2.3){
  for(let i=0;i<4;i++)box('hinoki',[x,.462,z-.18+i*.105],[w,.065,.09]);
  for(let i=0;i<3;i++)box('hinoki',[x,.65+i*.093,z+.196],[w,.075,.045],[.1,0,0]);
  for(const dx of [-w*.37,w*.37]){
   box('stone',[x+dx,.194,z],[.19,.388,.335]);
   box('rib',[x+dx,.657,z+.217],[.055,.46,.057]);
   for(const dy of [.655,.841])box('rail',[x+dx,dy,z+.168],[.032,.023,.013]);
  }
  collider('bench',x,z,w,.52,0,.98);
 }
 function planter(x,z){
  box('stone',[x,.24,z],[1.35,.48,1.3]);box('soil',[x,.49,z],[1.2,.04,1.15]);collider('planter',x,z,1.35,1.3,0,.54);
  for(let i=0;i<14;i++){const a=i*2.39;const r=.23+(i%5)*.064;
   box(i%3?'leaf':'plant',[x+Math.cos(a)*r,.62+(i%4)*.08,z+Math.sin(a)*r],[.14,.42+(i%3)*.07,.075],[.5,a,.3]);
  }
 }
 // The broad paved walk is flush to its surrounding grade. The lit passage crosses the hall.
 // Recess the grout bed below the paving, ending exactly at the platform.
 box('floor',[0,-.048,35.46],[32,.11,18.92]);box('stone',[0,-.036,46.805],[36,.11,3.77]);
 // The joints are geometry; this unwrap is one continuous atlas regardless
 // of the four tile colours or the repeating close-up aggregate.
 let contact=null;
 if(globalThis.document?.baseURI){
  contact=new THREE.TextureLoader().load(new URL('assets/textures/shiosaki/apron-contact.png',document.baseURI).href);
  contact.name='Shiosaki · Blender apron contact';contact.channel=1;contact.anisotropy=4;
  textures.push(contact);
 }
 for(const tone of pavers){
  const vertices=[],indices=[],uv=[],uv1=[];
  for(let i=0;i<20;i++)for(let j=0;j<11;j++){
   if(pavers[((i*17+j*31)%9)%4]!==tone)continue;
   const x=-15.2+i*1.6,z=26.86+j*1.72,k=vertices.length/3;
   for(const [a,b] of [[-.789,.849],[.789,.849],[.789,-.849],[-.789,-.849]]){
    vertices.push(x+a,.026,z+b);uv.push((a+.789)/1.578,(.849-b)/1.698);
    uv1.push((x+a+16)/32,(44.91-z-b)/18.91);
   }
   indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setAttribute('uv1',new THREE.Float32BufferAttribute(uv1,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mat=mk(tone);
  mat.aoMap=contact;mat.aoMapIntensity=.84;mat.userData.authoredContactAtlas=true;
  applyWorldUV(mat,1.55);
  const surface=new THREE.Mesh(geo,mat);
  surface.name='Shiosaki concourse · unwrapped paving';surface.receiveShadow=shadows;group.add(surface);
 }
 for(const s of [-1,1]){
  const x=s*8.6;
  box('shadow',[x,-.087,33],[11.3,.15,9.7]);
  box('lime',[s*8.59,1.9,37.85],[11.06,3.8,.22]);collider('wing rear wall',x,37.85,11.3,.32,0,3.8);
  box('lime',[s*14.23,1.9,33.0175],[.22,3.8,9.445]);collider('wing side wall',s*14.23,33,.32,9.7,0,3.8);
  if(s<0){
   for(const z of [30.07,36.03]){
    box('lime',[s*2.95,1.9,z],[.22,3.8,3.52]);collider('waiting room passage wall',s*2.95,z,.32,3.52,0,3.8);
   }
   box('beam',[s*2.95,2.4,33.05],[.34,.18,2.45]);
   for(const z of [31.9,34.2])box('beam',[s*2.95,1.21,z],[.3,2.42,.12]);
   box('lime',[s*2.95,3.17,33.05],[.22,1.27,2.44]);
   box('shadow',[x,.029,33],[10.95,.010,9.3]); // flush waiting room over the apron
  }else{
   box('lime',[s*2.95,1.9,33.0175],[.22,3.8,9.445]);collider('service wing passage wall',s*2.95,33,.32,9.7,0,3.8);
  }
  box('lime',[x,3.25,28.17],[11.3,1.1,.25]);box('lime',[x,.49,28.17],[11.3,.98,.25]);
  collider('wing front',x,28.17,11.3,.32,0,3.8);
  for(let i=0;i<=6;i++){
   const x2=x-5.56+i*1.85;const trim=i===0||i===6?'lime':'joinery';
   box(trim,[x2,1.94,28.1],[(i===0||i===6) ? .16 : .10,1.96,.29]);
  }
  for(let i=0;i<6;i++){
   const x2=x-4.64+i*1.85;
   box('rib',[x2,2.14,28.246],[1.72,1.63,.036]);
   box('glass',[x2,2.14,28.22],[1.64,1.55,.026]);
   box('steel',[x2,2.285,28.19],[1.68,.043,.039]);
   box('blue',[x2,2.755,28.202],[1.62,.26,.016]);
   box('cream',[x2,1.28,28.03],[1.76,.085,.38]);
  }
  box('soffit',[x,3.901,33.02],[11.408,.23,10.05]);
  // A pair of seamed hip roofs frame the elevated passenger hall. Share the
  // compiled Blender triangles and reflect the second wing about the concourse.
  for(const [tone,xyz] of Object.entries(stationEaves)){
   const geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
   geo.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(xyz.length/3*2),2));
   geo.computeVertexNormals();
   const panel=new THREE.Mesh(geo,mk(palette[tone]));panel.scale.x=s;
   panel.name='Tern wing · '+tone;panel.castShadow=shadows&&tone==='roof';
   panel.receiveShadow=shadows;group.add(panel);
  }
  // Timber rain-screen encloses the void behind the deep eave. Set each
  // run just clear of the render, with a continuous sill below the glazing.
  box('beam',[x,3.54,27.979],[11.03,.69,.083]);
  for(let i=0;i<53;i++)box(['cedar','cedarLight','cedar','cedarShade'][i%4],
   [x-5.327+i*.205,3.55,27.899],[.153,.647,.095]);
  box('joinery',[x,3.16,27.896],[11.11,.102,.164]);
  box('lime',[x,1.116,28.163],[11.27,.303,.205]);
  box('rib',[x,1.247,27.966],[11.12,.071,.148]);
  for(let i=0;i<6;i++){
   const k=x-4.64+i*1.85;
   box('joinery',[k,1.802,28.126],[.052,.911,.063]);
   for(let j=0;j<3;j++)box('cedar',[k,2.78+j*.103,27.918],[1.68,.041,.19],[.24,0,0]);
  }
  // Drained outer wall: the leader runs from the return gutter down
  // the existing side wall, clear of the pedestrian path.
  for(const edge of [28.58,37.42]){
   pole('rib',[s*14.385,1.63,edge],[.109,3.23,.109]);
   box('rib',[s*14.894,3.69,edge],[1.47,.113,.124],[0,0,s*.724]);
   for(const h of [.41,1.67,2.997])pole('bronze',[s*14.385,h,edge],[.133,.06,.133]);
  }
  box('beam',[s*14.352,.648,33],[.093,1.28,8.52]);
  for(let i=0;i<14;i++)box(i%2?'cedarShade':'cedar',[s*14.421,.666,29.095+.597*i],[.076,1.23,.568]);
  for(const zz of [30.07,33.02,35.97]){
   box('rib',[s*14.367,2.29,zz],[.099,1.545,2.548]);
   box('glass',[s*14.439,2.29,zz],[.048,1.402,2.408]);
   for(const dz of [-.61,0,.61])box('joinery',[s*14.488,2.29,zz+dz],[.062,1.46,.065]);
   box('joinery',[s*14.501,2.631,zz],[.067,.063,2.435]);
   box('stone',[s*14.499,1.503,zz],[.36,.096,2.591]);
   box('roof',[s*14.645,3.115,zz],[.727,.084,2.697],[0,0,-s*.2]);
  }
  // Raised limestone base and subtler panel joints give the walls scale.
  box('plinth',[x,.37,28.02],[11.18,.74,.12]);
  for(let i=0;i<8;i++)box('shadow',[x-4.9+i*1.4,.37,27.953],[.018,.71,.009]);
 }
 // A high central vault announces the through-route. Reinforced portal jambs
 // carry it, and open clerestory bays admit light under the canopy.
 roofShell(0,32.48,7.86,14.4,4.65,1.6);
 // Purpose-built vault lining: closely spaced cedar boards follow the metal
 // skin; curved ribs carry the lining back to the existing portal columns.
 // No change to the ticket route or the station’s navigable envelope.
 {
  const half=3.93, soffit=x=>4.65+1.6*(1-(x/half)**2)-.232;
  for(let i=0;i<38;i++){
   const x=(i-18.5)*.198;
   const angle=Math.atan(-3.2*x/(half*half));
   box(['cedar','cedarLight','cedar','cedarShade'][i%4],[x,soffit(x),32.48],[.191,.046,14.15],[0,0,angle]);
  }
  const arch=new THREE.Shape();
  for(let i=0;i<=36;i++){
   const x=-3.71+i*7.42/36,y=soffit(x)-.025;
   i?arch.lineTo(x,y):arch.moveTo(x,y);
  }
  for(let i=36;i>=0;i--){
   const x=-3.71+i*7.42/36;arch.lineTo(x,soffit(x)-.223);
  }
  arch.closePath();
  const ribs=new THREE.ExtrudeGeometry(arch,{depth:.125,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:1});
  for(const z of [25.58,26.98,30.46,33.94,37.42,39.32]){
   const rib=new THREE.Mesh(ribs,mk(palette.rib));rib.name='Exposed curved roof rib';rib.position.z=z;group.add(rib);
  }
  for(const s of [-1,1]){
   box('bronze',[s*3.71,4.507,32.48],[.145,.24,14.05]);
   for(const z of [28.85,32.22,35.65]){
    // Two short hangers bridge the sloped cedar ceiling to each level luminaire.
    for(const dz of [-.68,.68])box('rib',[s*1.53,5.735,z+dz],[.072,.162,.09]);
    box('beam',[s*1.53,5.58,z],[.32,.19,1.94]);
    lightPart('vault-'+s+'-'+[28.85,32.22,35.65].indexOf(z),[.231,.043,1.72]);
   }
  }
 }

 for(let i=0;i<4;i++){
  const z=26.98+i*3.48;
  for(const e of [-1,1]){
   const x=e*2.7;
   box('plinth',[x,.16,z],[.59,.32,.59]);
   box('steel',[x,2.35,z],[.31,4.6,.33]);collider('vault column',x,z,.49,.49,0,4.65);
   box('rib',[e*3.14,4.706,z],[1.36,.18,.157],[0,0,-e*.67]);
  }
  box('steel',[0,4.75,z],[5.48,.125,.18]);
 }
 box('rib',[0,4.12,26.86],[5.9,.13,.27]);
 for(const x of [-1.74,1.74])box('steel',[x,4.26,26.78],[.07,.26,.115]);
 box('steel',[0,4.53,26.85],[.12,.84,.16]);
 for(const x of [-14.45,-9.6,-4.66,4.66,9.6,14.45])col(x,27.37,3.93);
 for(const x of [-8.85,8.85])box('steel',[x,3.805,27.35],[11.5,.18,.23]);
 // Drainage strip and tactile route from the town to the existing ticket gate.
 for(let i=0;i<30;i++){
  const z=24.3+i*.46;
  box(i%5?'line':0xe1b971,[-.84,.029,z],[.28,.014,.45]);
  for(let ridge=0;ridge<4;ridge++)box('oldYellow',[-.929+.059*ridge,.037,z],[.017,.009,.4]);
 }
 box('rail',[0,.024,25.9],[28,.012,.085]);
 for(let i=0;i<64;i++)box('plinth',[-13.55+i*.43,.032,25.9],[.036,.008,.063]);
 // Original local ceramic crest, sign and bilingual wayfinding, facing the quay.
 face(0,4.49,26.72,4.54,.70,'潮崎駅','SHIOSAKI STATION');
 face(-5.75,2.36,27.81,2.46,.65,'切符','TICKETS · ¥180');
 face(5.74,2.36,27.81,2.78,.65,'案内','COASTAL LINE TIMETABLE');
 face(0,2.65,38.65,3,.47,'改札口','PLATFORM 1 · TICKET GATE');
 face(0,2.9,42.68,3.05,.61,'潮崎駅','SHIOSAKI · PLATFORM 1',true);
 for(const x of [-5.75,5.74])for(const dx of [-.88,.88])
  box('rib',[x+dx,2.795,27.875],[.045,.761,.053]);
 // Clock is seated on a spoke truss, not suspended in the open arch.
 for(const s of [-1,1]){
  box('beam',[s*1.625,4.874,26.975],[1.958,.091,.105],[0,0,s*.431]);
  box('bronze',[s*1.23,5.184,26.906],[2.20,.074,.084],[0,0,-s*.243]);
  for(const x of [.58,.91,1.24,1.57,1.9,2.23,2.56]){
   const h=1.002-.105*x*x;
   box('cedar',[s*x,4.838+h/2,27.058],[.082,h,.091]);
  }
 }
 pole('rib',[0,5.44,26.788],[.832,.21,.832],[Math.PI/2,0,0]);
 // Clock above the skylit breezeway. Its two hands are actual pivoted meshes.
 const bezel=new THREE.Mesh(new THREE.RingGeometry(.351,.392,32),mk(palette.steel));
 bezel.name='Painted steel clock bezel';bezel.rotation.y=Math.PI;bezel.position.set(0,5.44,26.653);group.add(bezel);
 const clockFace=new THREE.Mesh(new THREE.CircleGeometry(.36,30),mk(palette.cream));clockFace.rotation.y=Math.PI;clockFace.position.set(0,5.44,26.66);group.add(clockFace);
 for(let i=0;i<12;i++){
  const a=i/12*Math.PI*2;
  box('beam',[.29*Math.sin(a),5.44+.29*Math.cos(a),26.642],[.021,.067,.013],[0,0,-a]);
 }
 function hand(length,width,z){const g=new THREE.Group(),h=new THREE.Mesh(cube,mk(palette.beam));
  g.position.set(0,5.44,z);h.position.y=length/2;h.scale.set(width,length,.014);g.add(h);group.add(g);return g;}
 const hour=hand(.178,.033,26.623),minute=hand(.258,.023,26.604);
 for(const [i,x] of [-12.8,-7.2,7.2,12.8].entries()){
  box('rib',[x,3.805,27.205],[.081,.067,.38]);
  box('steel',[x,3.785,27.06],[.52,.083,.15]);lightPart('porch-'+i,[.42,.042,.105]);
 }
 for(const x of [-16,16])planter(x,29.3);
 for(const x of [-11.4,11.4])bench(x,27.05,2.1);
 // The timetable and ticket machine are on the weather-sheltered front.
 // The machine looks like a 1990s cash machine, with a price strip, physical
 // buttons, two coin/bill apertures and a return tray on the player-facing side.
 box('plinth',[-5.74,.07,28.1],[1.13,.14,.42]);
 box('steel',[-5.74,.68,28.1],[1.146,1.22,.44]);
 box('joinery',[-5.74,1.14,27.866],[1.083,.177,.045]);
 box('cream',[-5.74,.896,27.856],[1.013,.32,.052]);
 box('ink',[-5.99,.963,27.820],[.355,.092,.03]);
 box('oldYellow',[-5.99,.965,27.801],[.249,.027,.014]);
 for(let j=0;j<2;j++)for(let i=0;i<3;i++)
  box(i===0&&j===0?'oldYellow':'paint',[-6.087+i*.112,.832-j*.064,27.818],[.079,.039,.037]);
 box('rail',[-5.409,.995,27.818],[.12,.129,.054]);
 box('oldYellow',[-5.408,.999,27.778],[.019,.067,.012]);
 box('ink',[-5.412,.854,27.804],[.185,.033,.036]);
 box('rib',[-5.741,.606,27.852],[.465,.162,.062]);
 box('ink',[-5.741,.614,27.815],[.392,.103,.015]);
 box('paper',[-5.771,.576,27.799],[.131,.024,.021]);
 collider('ticket machine',-5.74,28.1,1.17,.48,0,1.28);
 // Printed timetable sits behind a teal frame and illustrates the same service
 // as the live interaction, with rows generated from the real departures.
 function printed(name,x,y,z,w,h,draw,yaw=Math.PI){
  if(!globalThis.document?.createElement)return;
  const canvas=document.createElement('canvas'), {width,height}=stationSignRaster(w,h);
  canvas.width=width;canvas.height=height;const g=canvas.getContext('2d');if(!g)return;
  g.fillStyle='#f9eed1';g.fillRect(0,0,width,height);draw(g,width,height);
  const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;textures.push(t);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));m.name=name;
  m.rotation.y=yaw;m.position.set(x,y,z);group.add(m);
 }
 printed('Single-line fare strip',-5.74,1.146,27.825,.93,.133,(g,w,h)=>{
  g.fillStyle='#29465a';g.fillRect(0,0,w,h);g.fillStyle='#fcf1d2';g.textAlign='center';g.textBaseline='middle';
  g.font='600 85px sans-serif';g.fillText('きっぷ  •  ¥180',w/2,h*.50);
 });
 box('joinery',[5.74,1.31,27.992],[1.99,1.27,.12]);
 printed('Coastal Line printed timetable',5.74,1.31,27.914,1.865,1.139,(g,w,h)=>{
  g.fillStyle='#234d55';g.fillRect(0,0,w,35);g.fillStyle='#fff5db';g.font='600 19px sans-serif';
  g.fillText('沿岸線   COASTAL LINE',14,25);
  for(let i=0;i<STATION_DEPARTURES.length;i++){
   const columns=2,x=14+(i%columns)*w/2,y=52+Math.floor(i/columns)*18;
   g.fillStyle=i%4<2?'#e1e4d7':'#f9eed1';g.fillRect(x-3,y-12,w/2-13,17);
   g.fillStyle='#254451';g.font='600 13px monospace';g.fillText(clock(STATION_DEPARTURES[i]),x,y);
   g.font='10px sans-serif';g.fillText(destination(STATION_DEPARTURES[i]),x+47,y);
  }
  g.fillStyle='#a76438';g.fillRect(14,h-19,w-28,2);
  g.font='11px sans-serif';g.fillText('PLATFORM 1   •   ONE COASTAL LINE',14,h-7);
 });
 anchor('station-ticket','Buy a coastal line ticket',[-5.74,.94,27.55],'Platform ticket · ¥180','ticket');
 anchor('station-board','Read the departures board',[5.74,1.12,27.7],'One platform. Two coastal destinations.','board');
 anchor('station-gate','Use the ticket gate',[0,1.03,38.25],'Present your ticket for Platform 1.','gate');
 // Fence across the embankment: elegant station rails continue to the lateral boundaries.
 for(const x of [-9.92,9.92]){rail(x,38.85,16.15);collider('platform boundary',x,38.85,16.16,.19,0,1.26);}
 for(const x of [-18,18]){
  box('rail',[x,1.04,43.53],[.08,.08,9.22]);box('rail',[x,.54,43.53],[.08,.08,9.22]);
  for(let i=0;i<=5;i++)pole('rail',[x,.6,38.97+i*1.81],[.104,1.2,.104]);
  collider('platform end guard',x,43.53,.21,9.26,0,1.26);
 }
 for(const x of [-1.57,1.57]){
  box('joinery',[x,.53,38.85],[.38,1.06,.53]);box('cream',[x,1.08,38.85],[.45,.09,.56]);
  box('rubber',[x,1.138,38.73],[.21,.029,.121]);
  box('oldYellow',[x,1.159,38.719],[.081,.018,.039]);
  box('rail',[x,.872,38.566],[.198,.161,.046]);
  box('ink',[x,.872,38.538],[.123,.042,.024]);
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
 for(const x of [-7.3,7.3]){
  roofShell(x,43.15,14.45,4.65,3.43,.37);
  box('soffit',[x,3.36,43.15],[14.12,.125,4.41]);
 }
 for(const x of [-13,-7,7,13])for(const z of [41.77,44.47])col(x,z,3.02);
 for(const x of [-10.2,-4.5,4.5,10.2])bench(x,42.05,2.45);
 anchor('station-seat','Read the passenger notices',[4.45,1.07,41.55],'Please wait behind the yellow line until the train has stopped.','waiting');
 // Reading room: trains are announced on paper, and rafters and warm pendants
 // make the shelter legible from the open doorway.
 for(const x of [-10.85,-6.9])bench(x,37.14,2.5);
 for(const z of [29.3,31.25,33.2,35.15,37.1])box('beam',[-8.6,3.54,z],[11.03,.15,.17]);
 for(const x of [-12.64,-8.6,-4.55])box('beam',[x,3.37,33],[.14,.16,9.25]);
 box('beam',[-8.6,3.444,33],[8.04,.11,.138]);
 for(const [i,x] of [-10.7,-6.55].entries()){
  pole('beam',[x,3.10,33],[.027,.7,.027]);pole('shadow',[x,2.76,33],[.46,.11,.46]);lightPart('waiting-'+i,[.35,.105,.35],cyl);
 }
 box('beam',[-8.6,.68,37.733],[10.95,.099,.085]);
 for(let j=0;j<21;j++)box(j%5?'shadow':'floor',[-13.83+j*.516,.322,37.733],[.487,.60,.074]);
 for(const z of [29.63,31.96,34.06,36.39]){
  box('beam',[-14.095,1.92,z],[.085,1.19,1.5]);
  box('blue',[-14.046,1.92,z],[.038,1,1.32]);
  box('joinery',[-14.016,1.92,z],[.048,1.04,.04]);
  box('joinery',[-14.016,1.94,z],[.06,.043,1.36]);
 }
 face(-6.9,1.71,37.71,1.23,.59,'待合室','WAITING ROOM');
 face(-4.5,1.51,37.71,1.11,.61,'海風','COASTAL WEATHER');
 // The long service wall leads to the gates; a tiled plinth and framed
 // platform direction panel prevent the sealed wall reading as a featureless box.
 box('plinth',[2.811,.34,33],[.058,.67,9.35]);
 box('steel',[2.802,.69,33],[.072,.043,9.36]);
 for(const z of [29.9,32.85,35.8]){
  box('shadow',[2.834,1.93,z],[.016,2.4,.022]);
 }
 box('rib',[2.805,1.44,31.25],[.075,.405,.98]);
 // Platform arrow belongs at the turn from the ticket counter into the hall.
 printed('Concourse platform direction',2.749,1.44,31.25,.913,.339,(g,w,h)=>{
  g.fillStyle='#19404b';g.fillRect(0,0,w,h);g.fillStyle='#fffae9';
  g.font='600 64px sans-serif';g.textAlign='center';g.fillText('1 · のりば  →',w/2,80);
  g.font='600 38px sans-serif';g.fillText('PLATFORM 1',w/2,145);
 },-Math.PI/2);
 for(let i=0;i<14;i++)box('shadow',[2.777,.34,28.65+i*.67],[.007,.635,.019]);


 box('beam',[-12.6,.47,33.7],[1.84,.93,.58]);box('cream',[-12.6,.95,33.7],[1.94,.07,.63]);
 box('paper',[-12.88,1.001,33.73],[.42,.022,.28],[0,.12,0]);
 box('shadow',[-12.32,1.003,33.68],[.33,.025,.31],[0,-.17,0]);
 collider('waiting-room reading table',-12.6,33.7,1.95,.63,0,.99);
 box('joinery',[-10.68,1.775,37.74],[2.12,1.03,.095]);
 printed('Physical coastal route map',-10.68,1.775,37.674,2.02,.92,(g,w,h)=>{
  g.fillStyle='#234d55';g.fillRect(0,0,w,40);g.fillStyle='#fff5db';g.font='600 22px sans-serif';
  g.fillText('沿岸線   COASTAL LINE',16,29);
  g.strokeStyle='#28786e';g.lineWidth=7;g.beginPath();g.moveTo(w*.18,106);g.lineTo(w*.82,106);g.stroke();
  const names=['Shiosaki','Inlet Mouth','North Cape'];
  g.textAlign='center';
  for(let i=0;i<3;i++){
   const x=w*(.18+i*.32);g.beginPath();g.arc(x,106,9,0,Math.PI*2);g.fillStyle=i===0?'#b46e45':'#324f56';g.fill();
   g.font='600 17px sans-serif';g.fillText(names[i],x,145);
  }
  g.fillStyle='#b46e45';g.font='600 12px sans-serif';g.fillText('YOU ARE HERE',w*.18,168);
 });
 anchor('station-line-map','Study the coastal line map',[-10.68,1.14,37.03],'A paper line diagram and local passenger notices.','route-map');
 for(const [i,x] of [-10,-4,4,10].entries()){
  box('rib',[x,3.24,43.15],[.075,.18,.075]);
  box('beam',[x,3.12,43.15],[.31,.1,.18]);
  lightPart('platform-'+i,[.21,.13,.115]);
 }
 const redrawTrain=face(-4.3,2.55,43.22,3.64,.72,'次の列車','NEXT TRAIN',true);
 for(let i=0;i<36;i++)box(i%3?'line':0xe1b971,[-17.5+i,.027,47.79],[.994,.014,.33]);
 rail(0,48.2,36);collider('track edge guard',0,48.2,36,.22,0,1.26);
 anchor('station-train','Look over the coastal train',[2.2,1.08,47.72],'Watch for the arrival, then inspect the car from the platform.','train');
 // A pair of transfer girders carry the cantilevered platform ends;
 // the signs hang from these, with separate brackets for the ticket gate.
 for(const z of [41.77,44.47])box('rib',[0,3.256,z],[27.49,.14,.204]);
 for(const x of [-13,-7,7,13]){
  box('steel',[x,3.141,43.134],[.161,.148,4.311]);
  for(const sign of [-1,1])box('rib',[x+sign*.746,2.789,41.77],[1.731,.099,.094],[0,0,sign*.55]);
 }
 for(const x of [-5.64,-2.98,-1.23,1.23]){
  box('rib',[x,3.204,43.08],[.087,.133,1.035]);
  box('steel',[x,3.005,43.16],[.056,.432,.062]);
 }
 for(const x of [-1.18,1.18])box('rib',[x,3.126,42.736],[.061,.355,.053]);
 for(const x of [-1.22,1.22])box('rib',[x,3.696,38.705],[.074,2.165,.087]);
 box('steel',[0,4.782,38.712],[5.324,.152,.147]);
 for(const x of [-2.57,2.57])box('rib',[x,4.677,38.39],[.118,.113,2.128]);
 // Track bed is below the promenade. End fencing prevents shortcuts onto the railway.
 box('soil',[0,-.53,51.25],[36,.5,4.7]);
 for(const x of [-18,18])for(const z of [48.84,53.35]){
  box('rail',[x,.51,z],[.1,1,1.06]);collider('track approach guard',x,z,.24,1.06,-.3,1.55);
 }
 buildRailBores({group,box,rail,collider,shadows});
 box('rail',[0,.51,53.79],[36,.25,.13]);collider('far track fence',0,53.79,36,.22,-.3,1.55);
 for(let i=0;i<56;i++){
  const x=-17.8+i*.642;box(i%4?'beam':'shadow',[x,-.219,51.1],[.22,.13,2.38]);
  for(const z of [50.39,51.81])box('rail',[x,-.13,z],[.25,.04,.22]);
 }
 for(const z of [50.39,51.81]){box('rail',[0,-.077,z],[36,.13,.082]);box(0x929998,[0,.004,z],[36,.036,.091]);}
 const run=new THREE.Group();run.name='Coastal Line motor coach';group.add(run);
 const doors=[];
 function carPart(name,tone,p,s,dest=run){const m=new THREE.Mesh(cube,mk(palette[tone]??tone));m.name=name;m.position.set(...p);m.scale.set(...s);dest.add(m);return m;}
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
  for(const [i,z] of [-.86,.86].entries()){
   carPart('Cab end lamp socket','rib',[x+Math.sign(x)*.05,1.35,z],[.091,.167,.195]);
   lightPart('coach-'+Math.sign(x)+'-'+i,[.068,.13,.15],cube,run);
  }
 }
 for(const side of [-1,1]){
  for(const x of [-3.83,3.83])carPart('Belt line','cream',[x,1.7,side*1.242],[5.53,.19,.055]);
  carPart('Cant rail','cream',[0,2.89,side*1.244],[13.18,.3,.055]);
  for(const x of [-5.64,-4.13,-2.62,-1.11,1.11,2.62,4.13,5.64]){
   carPart('Window pillar','cream',[x,2.32,side*1.233],[.115,1.09,.055]);
   const seat=carPart('Coach seat','joinery',[x,1.203,side*.77],[.919,.405,.494]);seat.rotation.z=-side*.035;
  }
  for(const x of [-5.64,-2.62,2.62,5.64]){
   carPart('Seat back','joinery',[x,1.586,side*.966],[.931,.446,.113]);
   carPart('Passenger grab pole','steel',[x,1.924,side*.423],[.045,2.038,.046]);
  }
  for(const sign of [-1,1]){
   carPart('Vestibule jamb','rib',[sign*1.065,1.917,side*1.231],[.057,2.086,.092]);
   carPart('Outer sill','bronze',[sign*3.897,.917,side*1.225],[5.562,.083,.086]);
   for(const z of [1.097,1.186,1.275])carPart('Pressed body line','paint',[sign*3.899,z,side*1.241],[5.557,.036,.034]);
  }
  // Gasketed panes, a contrasting waist stripe and flush door pockets.
  for(const j of [-1,1]){
   for(const k of [1.865,3.375,4.885]){
    carPart('Coach side glazing','glass',[j*k,2.303,side*1.221],[1.405,.928,.024]);
    carPart('Upper sash','joinery',[j*k,2.587,side*1.248],[1.412,.041,.035]);
   }
   carPart('Cab side glazing','glass',[j*6.166,2.302,side*1.217],[.927,.925,.022]);
   carPart('Ochre coach stripe','oldYellow',[j*3.905,1.503,side*1.248],[5.544,.073,.028]);
   carPart('Wheel truck','rail',[j*3.96,.417,side*1.056],[2.279,.394,.21]);
   carPart('Boarding tread','rail',[j*.516,.766,side*1.243],[1.021,.096,.264]);
  }
  // Separate leaves on the centre doorway. Clear of the car interior while open.
  for(const sign of [-1,1]){
   const pivot=new THREE.Group(),closed=sign*.552;pivot.position.set(closed,0,side*1.338);run.add(pivot);
   carPart('Coach door bottom','paint',[0,1.31,0],[1.095,.92,.07],pivot);
   carPart('Coach door glass','glass',[0,2.25,0],[.97,.91,.08],pivot);
   carPart('Coach door upper sash','cream',[0,2.84,0],[1.095,.24,.085],pivot);
   for(const j of [-1,1])carPart('Door stile','paint',[j*.517,2.253,0],[.056,.939,.054],pivot);
   doors.push([pivot,closed,sign]);
  }
 }
 // The rigid car shares one draw per finish. Door leaves and powered
 // lamps retain their own pivots and loads.
 const fixed=new Map();
 for(const child of [...run.children]){
  if(child.geometry!==cube||child.userData.powerLoad)continue;
  child.updateMatrix();run.remove(child);
  if(!fixed.has(child.material))fixed.set(child.material,[]);
  fixed.get(child.material).push(child);
 }
 for(const [mat,parts] of fixed){
  const skin=new THREE.InstancedMesh(cube,mat,parts.length);
  skin.name='Coastal coach · '+parts[0].name;
  parts.forEach((part,i)=>skin.setMatrixAt(i,part.matrix));
  run.add(skin);
 }
 const wheelGeo=new THREE.CylinderGeometry(.32,.32,.13,12);moving.push(wheelGeo);
 for(const x of [-4.62,-3.3,3.3,4.62])for(const z of [-.78,.78]){
  const wheel=new THREE.Mesh(wheelGeo,mk(palette.rail));wheel.rotation.x=Math.PI/2;wheel.position.set(x,.342,z);run.add(wheel);
 }
 for(const {mat,geometry,matrices,casts,receives} of batches.values()){
  const m=new THREE.InstancedMesh(geometry,mat,matrices.length);m.name='Coastal station architecture';m.userData.staticProp=true;m.castShadow=casts;m.receiveShadow=receives;
  matrices.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;group.add(m);
 }
 // During entry the coach loses skylight progressively. Do not recolour
 // the station's shared palette or attenuate the independent running lamps.
 const coachFinishes=new Map();
 run.traverse(o=>{
  if(!o.material||o.userData.powerLoad)return;
  const original=o.material;
  if(!coachFinishes.has(original))coachFinishes.set(original,original.clone());
  o.material=coachFinishes.get(original);
 });
 let purchased=state.purchased===true,validated=purchased&&state.validated===true,openness=validated?1:0,train=mainlandTrainAt(0),lastSign='',lastMinute=0;
 function update(dt=0,{minutes=lastMinute}={}){
  lastMinute=Number.isFinite(minutes)?minutes:lastMinute;const time=((lastMinute%1440)+1440)%1440;
  hour.rotation.z=-(time%720)/720*Math.PI*2;minute.rotation.z=-(time%60)/60*Math.PI*2;
  const target=validated?1:0;openness=target===1?Math.min(1,openness+dt*1.35):Math.max(0,openness-dt*1.35);
  for(const [p,s] of gates)p.rotation.y=s*ease(openness)*Math.PI*.48;
  gateSolid.w=openness>.93 ? .005 : 2.74;gateSolid.x=ox+(openness>.93?1.57:0);
  train=mainlandTrainAt(lastMinute);run.visible=train.visible;run.position.set(train.x,0,train.z);run.rotation.y=train.yaw;
  for(const [p,closed,s] of doors)p.position.x=closed+s*.78*train.doors;
  if(train.visible){
   const sky=1-.965*ease((Math.abs(train.x)-TUNNEL.mouth+2)/12);
   for(const [original,finish] of coachFinishes)finish.color.copy(original.color).multiplyScalar(sky);
  }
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
  group.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!gs.has(o.geometry)){o.geometry.dispose();gs.add(o.geometry);}
   if(o.material&&!ms.has(o.material)){o.material.dispose();ms.add(o.material);}});
  cube.dispose();cyl.dispose();for(const g of moving)g.dispose();
 }
 update();
 return {group,update,interact,dispose,snapshot:()=>({purchased,validated,gateOpen:openness>.93,train,lastMinute})};
}
