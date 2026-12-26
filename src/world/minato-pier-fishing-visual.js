import * as THREE from '../../vendor/three.module.js';
import {MINATO_BERTH} from './minato-berth.js';
import {OUTER_PIER} from './layout.js';
import {waveHeight} from './ocean.js';

// All targets lie between the end rail and the inside face of the breakwater.
// None is at the skiff berth on the east edge of the pier.
export const MINATO_FISHING_WATER_SPOTS = Object.freeze([
  Object.freeze([-2.9, MINATO_BERTH.end.z-5.6]),
  Object.freeze([.42, MINATO_BERTH.end.z-10.9]),
  Object.freeze([3.15, MINATO_BERTH.end.z-6.5]),
]);

const V=THREE.Vector3;
const UP=new V(0,1,0);
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const finite=(v,f=0)=>Number.isFinite(v)?v:f;

export function createMinatoFishingVisual(parent) {
  const root=new THREE.Group();
  root.name='Outer pier · fishing tackle';
  root.userData.dynamicProp=true;
  root.visible=false;
  parent.add(root);
  const solid=(color)=>new THREE.MeshLambertMaterial({color});
  const accent=(color)=>new THREE.MeshBasicMaterial({color});
  const teal=solid(0x144754), copper=solid(0xb78a52), cork=solid(0xcaa974);
  const cream=accent(0xffe6aa), coral=accent(0xf2663e), dark=solid(0x26373a);
  const mesh=(g,m,p=root)=>{
    const o=new THREE.Mesh(g,m);
    o.raycast=()=>{};o.userData.dynamicProp=true;p.add(o);return o;
  };
  const makeGroup=(name)=>{
    const g=new THREE.Group();g.name=name;g.userData.dynamicProp=true;root.add(g);return g;
  };
  const A=MINATO_BERTH.anglers.fishing;
  const base=new V(A[0]+.68,OUTER_PIER.height+.99,A[1]-.23);
  const fit=(o,a,b)=>{
    delta.subVectors(b,a);o.position.addVectors(a,b).multiplyScalar(.5);
    o.quaternion.setFromUnitVectors(UP,unit.copy(delta).normalize());
    o.scale.y=Math.max(.001,delta.length());
  };
  const delta=new V(),unit=new V();

  // A small wooden rod rest, with amber cork and a brushed brass side reel.
  const rest=mesh(new THREE.CylinderGeometry(.026,.037,1,7),copper);
  const foot=mesh(new THREE.CylinderGeometry(.105,.114,.037,9),dark);
  foot.position.set(base.x,OUTER_PIER.height+.021,base.z);
  const saddle=mesh(new THREE.TorusGeometry(.065,.017,6,12,Math.PI),copper);
  saddle.rotation.z=Math.PI;saddle.position.copy(base);saddle.position.y-=.03;
  const restBottom=new V(base.x,OUTER_PIER.height+.03,base.z);
  const restTop=base.clone();restTop.y-=.04;
  fit(rest,restBottom,restTop);
  const grip=makeGroup('Cork handle and drum');
  mesh(new THREE.CylinderGeometry(.041,.045,.36,9),cork,grip).position.y=.07;
  mesh(new THREE.CylinderGeometry(.048,.048,.045,10),teal,grip).position.y=.25;
  const drum=mesh(new THREE.CylinderGeometry(.092,.092,.047,12),dark,grip);
  drum.rotation.z=Math.PI/2;drum.position.set(.079,.067,0);
  const hub=mesh(new THREE.CylinderGeometry(.061,.061,.053,12),copper,grip);
  hub.rotation.z=Math.PI/2;hub.position.copy(drum.position);
  const crank=mesh(new THREE.SphereGeometry(.024,6,4),cork,grip);
  crank.position.set(.122,.12,0);

  const pole=Array.from({length:5},(_,i)=>
    mesh(new THREE.CylinderGeometry(.022-i*.0031,.026-i*.0031,1,7),i===4?cream:teal));
  const points=Array.from({length:pole.length+1},()=>new V());
  const direction=new V(), end=new V(), tip=new V(), splash=new V();
  const lineN=21;
  const buf=new THREE.BufferAttribute(new Float32Array(lineN*3),3).setUsage(THREE.DynamicDrawUsage);
  const lineGeo=new THREE.BufferGeometry().setAttribute('position',buf);
  const lineMat=new THREE.LineBasicMaterial({color:0xe9e5c4,transparent:true,opacity:.83,depthWrite:false});
  const line=new THREE.Line(lineGeo,lineMat);line.frustumCulled=false;line.raycast=()=>{};line.userData.dynamicProp=true;root.add(line);

  const float=makeGroup('Scarlet and cream float');
  const body=mesh(new THREE.SphereGeometry(1,12,7),cream,float);body.scale.set(.088,.115,.088);
  const cap=mesh(new THREE.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2),coral,float);
  cap.scale.copy(body.scale);cap.position.y=.006;
  const stem=mesh(new THREE.CylinderGeometry(.018,.021,.18,7),coral,float);stem.position.y=.157;
  mesh(new THREE.SphereGeometry(.034,7,5),cream,float).position.y=.25;

  const fish=makeGroup('Hooked fish silhouette');
  const fishBody=mesh(new THREE.SphereGeometry(1,13,8),solid(0x99b9a2),fish);fishBody.scale.set(.178,.065,.044);
  const fishBack=mesh(new THREE.SphereGeometry(1,13,6,0,Math.PI*2,0,Math.PI/2),teal,fish);
  fishBack.scale.set(.179,.067,.046);
  const fishTail=mesh(new THREE.ConeGeometry(.076,.124,3),teal,fish);
  fishTail.rotation.z=Math.PI/2;fishTail.position.x=-.198;fishTail.scale.z=.29;
  for(const z of [-.034,.034]){
    const eye=mesh(new THREE.SphereGeometry(.011,6,5),dark,fish);eye.position.set(.116,.018,z);
  }

  // Open contours deform at each vertex with the sea shader’s matching wave sample.
  const ringCount=2, ringN=36;
  const rings=Array.from({length:ringCount},(_,i)=>{
    const a=new THREE.BufferAttribute(new Float32Array(ringN*3),3).setUsage(THREE.DynamicDrawUsage);
    const g=new THREE.BufferGeometry().setAttribute('position',a);
    const m=new THREE.LineBasicMaterial({color:i?0xc1ecd8:0xe7fff1,transparent:true,opacity:.35,depthWrite:false});
    const o=new THREE.LineLoop(g,m);o.frustumCulled=false;o.raycast=()=>{};o.userData.dynamicProp=true;root.add(o);
    return {a,o,m};
  });
  const drops=Array.from({length:6},()=>mesh(new THREE.SphereGeometry(.028,6,4),accent(0xe4f9df)));

  function update(input={}) {
    const {phase='ready'}=input;
    const age=Math.max(0,finite(input.age)),time=finite(input.time),progress=clamp(finite(input.progress));
    const spot=Math.max(0,Math.min(2,Math.floor(finite(input.spot))));
    const [sx,sz]=MINATO_FISHING_WATER_SPOTS[spot];
    const casting=phase==='casting',waiting=phase==='waiting',bite=phase==='bite';
    const reeling=phase==='reeling',landed=phase==='landed',missed=phase==='missed';
    root.visible=true;
    const arc=casting?Math.sin(Math.PI*progress):0;
    const tension=reeling?Math.sin(age*12)*.06+progress*.27:bite ? .13+Math.sin(age*22)*.05:0;
    // Flex is measured at the outermost joint; the butt stays seated on the stand.
    const tipY=1.88+arc*1.22+tension+(landed ? .34:0);
    tip.set(.7+(sx-base.x)*.14,tipY,base.z-2.38+arc*.76+(landed ? .26:0));
    for(let i=0;i<points.length;i++){
      const k=i/(points.length-1);
      points[i].copy(base).lerp(tip,k);
      points[i].y+=Math.sin(Math.PI*k)*(.13-tension*.50);
      if(i)fit(pole[i-1],points[i-1],points[i]);
    }
    direction.subVectors(points[1],points[0]).normalize();
    grip.position.copy(base);grip.quaternion.setFromUnitVectors(UP,direction);
    const crankPhase=(reeling?age*23:0)+(casting?progress*4:0);
    crank.position.set(.122,.067+Math.cos(crankPhase)*.064,Math.sin(crankPhase)*.064);

    const water=waveHeight(sx,sz,time);
    end.set(sx,water+.045,sz);
    if(casting){
      end.lerp(tip,1-progress);
      end.y+=arc*1.65;
    } else if(reeling) {
      end.lerp(splash.set(base.x+.39,waveHeight(base.x+.39,base.z-1.6,time)+.06,base.z-1.6),ease(progress));
    } else if(landed){
      end.set(tip.x+.055*Math.sin(age*5),tip.y-.76-ease(age)*.19,tip.z+.043*Math.sin(age*4));
    } else if(bite){
      end.y+=Math.sin(age*20)*.093-.052;
    } else if(missed){
      end.y-=ease(age*.75)*.26;
    }
    const showLine=casting||waiting||bite||reeling||landed||missed&&age<1.38;
    line.visible=showLine;float.visible=showLine&&!landed;
    if(showLine){
      const slack=casting ? .08:landed ? .018:reeling ? .06:.23;
      for(let i=0;i<lineN;i++){
        const s=i/(lineN-1);
        buf.setXYZ(i,mix(tip.x,end.x,s)+Math.sin(Math.PI*s)*slack*.14,
          mix(tip.y,end.y,s)-Math.sin(Math.PI*s)*slack,mix(tip.z,end.z,s));
      }
      buf.needsUpdate=true;
    }
    float.position.copy(end);
    float.rotation.set((bite ? .21:.07)*Math.sin(time*5.6),0,(bite ? .28:.08)*Math.sin(time*4.5));
    fish.visible=landed||reeling&&progress>.67;
    if(fish.visible){
      fish.position.set(end.x,end.y-.139+(landed?0:Math.sin(age*14)*.049),end.z-.023);
      fish.rotation.set(Math.sin(age*17)*.41,Math.sin(age*9)*.58,-.58+Math.sin(age*13)*.38);
    }

    const onWater=waiting||bite||reeling||missed&&age<1.15;
    for(let n=0;n<rings.length;n++){
      const {o,a,m}=rings[n];o.visible=onWater;
      if(!onWater)continue;
      const p=((age*(bite?2.45:reeling?2.1:1.04)+n*.5)%1+1)%1;
      const radius=.15+p*(bite ? .62:reeling ? .40:.33);
      m.opacity=(1-p)*(bite ? .83:reeling ? .64:.42);
      for(let i=0;i<ringN;i++){
        const theta=i/ringN*Math.PI*2,x=end.x+Math.cos(theta)*radius,z=end.z+Math.sin(theta)*radius;
        a.setXYZ(i,x,waveHeight(x,z,time)+.033,z);
      }
      a.needsUpdate=true;
    }
    drops.forEach((d,i)=>{
      const p=(age*2.0+i*.082)%1;
      d.visible=(bite||reeling&&progress>.4)&&p<.78;
      if(d.visible){
        const az=i*Math.PI*2/drops.length+age*1.2;
        const radius=.11+p*.34;
        d.position.set(end.x+Math.cos(az)*radius,waveHeight(end.x,end.z,time)+.047+Math.sin(Math.PI*p)*.28,end.z+Math.sin(az)*radius);
        d.scale.setScalar(.78+(1-p)*.33);
      }
    });
  }
  return {update,hide(){root.visible=false;}};
}
