import {assetURL} from '../assets.js';
import * as T from '../../vendor/three.module.js';
import {mergeGeometries} from '../../vendor/BufferGeometryUtils.js';
import {oceanMaterial, SEA_LEVEL} from './ocean.js';

// Local metres: +Z to stem, +X port. The after well is level with the
// surveyed gangway and the clock-driven commuter's feet (+0.35 world).
export const LAUNCH_ORIGIN_Y=-.455;
const deck=.35-LAUNCH_ORIGIN_Y, cream=0xffefcb, iron=0x28414a, alloy=0xb3c6be,
 teal=0x11666e, red=0xe3532d, black=0x18272e;
const v=a=>new T.Vector3(...a);
export function buildShiosakiLaunch(record){
 let component="Lofted hull";
 const group=new T.Group();
 group.name='Shiosaki Minato passenger launch';group.userData.dynamicProp=true;
 // Build separate parts in metres; batch painted surfaces by finish, not
 // by fitting. No per-frame geometry rebuilds or texture fetches.
 const paint=[],glass=[],lamps=[];
 function part(geometry,colour,finish=paint){
  const g=geometry.index?geometry.toNonIndexed():geometry;
  g.deleteAttribute('uv');
  const c=new T.Color(colour),rgb=new Float32Array(3*g.attributes.position.count);
  for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i);
  record?.(component,finish===paint?'paint':finish===glass?'glass':'lamps',c.toArray(),Array.from(g.attributes.position.array));
  g.setAttribute('color',new T.BufferAttribute(rgb,3));finish.push(g);
 }
 function quad(a,b,c,d,colour,finish){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));
  g.computeVertexNormals();part(g,colour,finish);
 }
 function box(w,h,d,x,y,z,c){part(new T.BoxGeometry(w,h,d).translate(x,y,z),c);}
 function tube(a,b,r,c,finish){
  const axis=v(b).sub(v(a)),centre=v(a).lerp(v(b),.5);
  const g=new T.CylinderGeometry(r,r,axis.length(),8);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));
  part(g.translate(...centre.toArray()),c,finish);
 }
 function cap(x,y,z,r,h,c,finish){tube([x,y,z],[x,y+h,z],r,c,finish);}
 // Loft the bilge, cove stripe and raised stem together; each strake
 // follows the same changing beam. Full-width transom, raked forefoot.
 const stations=[[-3.65,1.46],[-3.45,1.55],[-2.8,1.6],[-1.3,1.62],[0,1.61],[1.2,1.55],
  [2.05,1.44],[2.8,1.23],[3.4,.965],[3.9,.65],[4.32,.30],[4.6,.01]];
 const bands=[[-.48,.46],[-.17,.83,0x823c2b],[.07,.91,iron],[.16,.94,cream],
  [.52,.99,teal],[.59,.998,0xe7a955],[.695,1,cream],[.77,1.025,black],[deck,1,cream]];
 function point([z,w],[y,k],s){
  const rise=Math.max(0,z-2.05)/2.55;
  return [s*w*k,y+.23*rise*rise,z-Math.max(0,.41-y)*rise*.75];
 }
 for(let i=0;i<stations.length;i++){
  const a=stations[i],b=stations[i+1];
  for(let j=1;j<bands.length;j++){
   const lo=bands[j-1],hi=bands[j];
   if(i===0||!b)quad(point(a,lo,-1),point(a,lo,1),point(a,hi,1),point(a,hi,-1),hi[2]);
   if(b)for(const s of [-1,1])quad(point(a,lo,s),point(a,hi,s),point(b,hi,s),point(b,lo,s),hi[2]);
  }
  if(!b)continue;
  for(const band of [bands[0],bands.at(-1)])
   quad(point(a,band,-1),point(b,band,-1),point(b,band,1),point(a,band,1),band===bands[0]?iron:0x9b9f8c);
 }
 component='Cockpit sole';
 // Flush anti-slip teak insert; leave the last 30 cm clear at both gates.
 for(let i=-9;i<=9;i++)box(.129,.01,3.14,i*.135,deck+.005,-1.98,[0xbc8b5a,0xac794e,0xc49561][(i+9)%3]);
 component='Passenger benches';
 for(const z of [-2.84,-1.58]){
  for(const x of [-.87,.87]){
   box(.087,.27,.325,x,.959,z,iron);
   box(.15,.031,.40,x,.835,z,alloy);
  }
  for(let i=-1;i<=1;i++)box(2.22,.065,.132,0,deck+.346-.0325,z+i*.145,i?0x985230:0xaa6539);
 }
 component='Rails and mooring fittings';
 for(const s of [-1,1]){
  const x=s*1.48;
  for(const [a,b] of [[-3.46,-2.76],[-1.52,.1]]){
   for(const z of [a,b]){cap(x,deck,z,.025,.84,alloy);cap(x,deck,z,.056,.055,iron);}
   for(const y of [1.23,1.645])tube([x,y,a],[x,y,b],y>1.3?.031:.018,alloy);
  }
  // Mooring bitts and rubber fenders outside the passenger opening.
  for(const z of [-3.23,.04]){
   box(.185,.034,.32,s*1.29,.822,z,iron);
   for(const dz of [-.082,.082]){cap(s*1.29,.839,z+dz,.037,.103,alloy);cap(s*1.29,.942,z+dz,.051,.021,iron);}
   tube([s*1.49,.89,z],[s*1.65,.635,z],.016,cream);
   cap(s*1.65,.18,z,.088,.465,iron);
   for(const y of [.205,.57])cap(s*1.65,y,z,.092,.032,cream);
  }
  const bow=[[1.41,.2],[1.30,1.95],[.94,3.22],[.36,4.12],[0,4.30]];
  let last;
  for(const [u,z] of bow){
   const y=deck+.23*(Math.max(0,z-2.05)/2.55)**2,p=[s*u,y+.65,z];
   if(u||s>0)tube([s*u,y-.02,z],p,.022,alloy);
   if(last)tube(last,p,.027,alloy);
   else tube([x,1.645,.1],p,.027,alloy);
   last=p;
  }
 }
 for(const y of [1.23,1.645])tube([-1.48,y,-3.46],[1.48,y,-3.46],.025,alloy);
 cap(0,deck,-3.46,.025,.84,alloy);

 component='Wheelhouse';
 // Compact seated wheelhouse. Chamfered corners, inward cant, real
 // glazing between mullions and a rain visor over the windscreen.
 const sill=1.54,head=2.39;
 const ring=[[-1.13,-.30],[1.13,-.30],[1.13,1.88],[.86,2.29],[-.86,2.29],[-1.13,1.88]];
 function at([x,z],y){
  const f=Math.max(0,y-sill)/(head-sill);
  return [x*(1-.09*f),y,z-Math.max(0,z-1.6)*.3*f];
 }
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length];
  for(const [lo,hi,c] of [[deck,1.02,teal],[1.02,1.10,red],[1.10,sill,cream],[sill,head,0x468093]]){
   quad(at(a,lo),at(b,lo),at(b,hi),at(a,hi),c,lo===sill?glass:paint);
  }
  tube(at(a,sill),at(a,head),.055,cream);
  for(const h of [sill,head])tube(at(a,h),at(b,h),.033,iron);
  if(i===1||i===5||i===3){
   const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
   tube(at(mid,sill),at(mid,head),.036,cream);
  }
 }
 component='Roof';
 box(2.46,.105,2.84,0,2.4425,.965,cream);
 box(2.50,.036,2.88,0,2.495,.965,teal);
 for(const x of [-.86,.86]){
  for(const z of [.05,1.71])cap(x,2.51,z,.024,.115,alloy);
  tube([x,2.625,.05],[x,2.625,1.71],.025,alloy);
 }
 component='Sliding door';
 // Aft sliding door, grab handle and ring buoy opposite the door.
 for(const x of [-.92,-.13])box(.065,1.56,.075,x,1.59,-.34,teal);
 box(.75,.72,.044,-.525,1.17,-.329,teal);
 tube([-.24,1.30,-.383],[-.24,1.52,-.383],.023,alloy);
 for(const y of [1.30,1.52])tube([-.24,y,-.35],[-.24,y,-.383],.018,alloy);
 component='Life ring';
 box(.19,.125,.11,.52,1.59,-.36,iron);
 for(let i=0;i<8;i++){
  const angle=i%2?.30:Math.PI/2-.30;
  part(new T.TorusGeometry(.264,.064,8,12,angle).rotateZ(Math.floor(i/2)*Math.PI/2+(i%2?Math.PI/2-.30:0)).translate(.52,1.36,-.392),i%2?cream:red);
 }
 component='Helm';
 // Raised helm seat, pedestal dash, compass, throttle, three-spoke wheel.
 cap(-.42,deck,.71,.092,.47,alloy);box(.52,.118,.5,-.42,1.32,.71,iron);box(.52,.48,.105,-.42,1.57,.48,iron);
 box(1.59,.68,.44,0,1.15,1.94,teal);box(1.69,.105,.48,0,1.51,1.94,iron);
 cap(-.42,1.558,1.92,.109,.089,alloy);cap(-.42,1.647,1.92,.095,.044,black);
 tube([-.42,1.44,1.79],[-.42,1.55,1.35],.044,iron);
 part(new T.TorusGeometry(.19,.022,7,24).translate(-.42,1.55,1.35),black);
 for(let i=0;i<3;i++)tube([-.42,1.55,1.35],[-.42+.19*Math.sin(i*2.094),1.55-.19*Math.cos(i*2.094),1.35],.014,alloy);
 tube([.01,1.55,1.81],[.01,1.72,1.67],.018,alloy);
 part(new T.SphereGeometry(.041,8,6).translate(.01,1.72,1.67),red);

 component='Navigation lights';
 // Red to port (+X), green to starboard. The short bipod supports the
 // white riding lamp; no lone pole through the passenger deck.
 for(const s of [-1,1]){
  tube([s*.336,2.51,.64],[0,3.10,.64],.034,cream);
  const x=s*1.08;
  cap(x,2.51,1.24,.099,.063,iron);cap(x,2.573,1.24,.079,.102,s>0?0xff2918:0x04e683,lamps);cap(x,2.675,1.24,.093,.027,iron);
 }
 cap(0,3.055,.64,.046,.128,iron);cap(0,3.183,.64,.074,.127,cream,lamps);cap(0,3.31,.64,.083,.036,iron);
 for(const [name,list,mat] of [
  ['Launch · hull, open well and wheelhouse',paint,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72})],
  ['Launch · marine glass',glass,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.46,roughness:.19,depthWrite:false})],
  ['Launch · running lights',lamps,new T.MeshBasicMaterial({vertexColors:true})]
 ]){
  const mesh=new T.Mesh(mergeGeometries(list,false),mat);mesh.name=name;group.add(mesh);
 }
 group.add(buildWake());
 return group;
}

// At sea: twin diverging crests with a shorter, broken screw wash. The
// shader samples the same four swells, clock and evening colour as the bay.
function buildWake(){
 const pos=[],uv=[];
 for(const side of [-1,0,1])for(let i=0;i<32;i++){
  for(const [j,w] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   const t=(i+j)/32;
   const x=side?side*(1.12+3.1*t+w*(.47+.96*t)):(2*w-1)*(.44+1.5*t);
   pos.push(x,0,-t*(side?12:7));uv.push(t,w);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const {uWaveDir,uWaveLen,uWaveAmp,uWaveSpeed,uTime,uFoam}=oceanMaterial().uniforms;
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{uWaveDir,uWaveLen,uWaveAmp,uWaveSpeed,uTime,uFoam,power:{value:0}},
  vertexShader:`
   varying vec2 st;
   uniform vec2 uWaveDir[4];
   uniform float uTime,uWaveLen[4],uWaveAmp[4],uWaveSpeed[4];
   void main(){
    st=uv;
    vec4 p=modelMatrix*vec4(position,1.);
    float calm=1.-smoothstep(14.,42.,distance(p.xz,cameraPosition.xz));
    for(int i=0;i<4;i++){
     float phase=6.2831853*(dot(normalize(uWaveDir[i]),p.xz)-uWaveSpeed[i]*uTime)/uWaveLen[i];
     p.y+=uWaveAmp[i]*sin(phase)*calm;
    }
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 st;
   uniform vec3 uFoam;
   uniform float power,uTime;
   void main(){
    float phase=st.x*47.-uTime*4.5;
    float curl=sin(phase+st.y*6.)*.11+sin(phase*2.-st.y*11.)*.08;
    float edge=sin(st.y*3.141593);
    float foam=smoothstep(.15,.83,edge+curl)*(.73+.27*cos(phase+5.*st.y));
    gl_FragColor=vec4(uFoam,power*foam*smoothstep(0.,.04,st.x)*(1.-smoothstep(.15,1.,st.x)));
    #include <colorspace_fragment>
   }`
 });
 mat.userData.noInk=true;
 const wake=new T.Mesh(geo,mat);wake.name='Launch · stern wash';
 wake.position.set(0,SEA_LEVEL-LAUNCH_ORIGIN_Y+.085,-3.56);wake.visible=false;
 return wake;
}

// The ridden crossing uses the derivative of smoothstep normalised to
// peak speed. Timetabled traffic instead cruises at constant speed. Taper
// the wash on both final approaches so it cannot wash across a pier.
export function setLaunchSpeed(group,speed,progress){
 const wake=group.getObjectByName('Launch · stern wash');
 const power=T.MathUtils.clamp(speed,0,1)*T.MathUtils.smoothstep(Math.min(progress,1-progress),0,.035);
 wake.visible=power>.005;wake.scale.z=.18+.82*power;
 wake.material.uniforms.power.value=power;
}

export async function fitBlenderLaunch(group){
 try{
  const {GLTFLoader}=await import('../../vendor/GLTFLoader.js');
  const {scene}=await new GLTFLoader().loadAsync(assetURL('models/shiosaki/launch.glb?v=shiosaki-1'));
  const replacements=[];
  for(const [i,name] of ['paint','glass','lamps'].entries()){
   const mesh=scene.getObjectByName('Shiosaki_'+name);
   if(!mesh?.geometry?.attributes.color)throw Error('Missing launch finish '+name);
   replacements.push([group.children[i],mesh.geometry]);
  }
  for(const [target,geo] of replacements){
   target.geometry.dispose();target.geometry=geo;
  }
  group.userData.blenderLaunch=true;
 }catch(error){
  console.warn('Using the matching local launch loft.',error);
 }
}
