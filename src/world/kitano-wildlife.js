import * as THREE from '../../vendor/three.module.js';
import {mergeGeometries} from '../../vendor/BufferGeometryUtils.js';

// Everyday register. Pauses, curiosity, retreat and recovery, with no encounters to collect.
export const KITANO_WILDLIFE = Object.freeze({
  hermits: Object.freeze([
    Object.freeze({place:'Coral Bay', u:-18.5, v:84.6, du:.78, dv:.51, scale:1, phase:.12, shell:0}),
    Object.freeze({place:'Turtle Cove', u:93.7, v:61.5, du:-.65, dv:-.53, scale:.84, phase:.61, shell:1}),
  ]),
  butterflies: Object.freeze([
    Object.freeze({place:'Hinata trail', u:65.44, v:74.80, radius:1.75, phase:.4, scale:1}),
    Object.freeze({place:'Turtle Cove', u:86.38, v:59.42, radius:1.5, phase:2.9, scale:.88}),
  ]),
});
const TAU=Math.PI*2;
function contactWash(){
  // Vertex alpha on a normal material: the shell has contact even with global shadows off.
  const g=new THREE.CircleGeometry(1,16);g.rotateX(-Math.PI/2);
  const a=new Float32Array(g.attributes.position.count*4);
  for(let i=0;i<g.attributes.position.count;i++)a.set([.24,.15,.105,i===0?.34:0],i*4);
  g.setAttribute('color',new THREE.BufferAttribute(a,4));
  const m=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  m.userData.noInk=true;
  const wash=new THREE.Mesh(g,m);wash.name='Hermit ground contact';return wash;
}
const mix=(from,to,t)=>from+(to-from)*t;
const ease=n=>{const t=Math.max(0,Math.min(1,n));return t*t*t*(10+t*(-15+6*t));};
const between=(lo,hi,x)=>ease((x-lo)/(hi-lo));

function pose(geometry,colour){
  const rgb=new THREE.Color(colour),n=geometry.attributes.position.count,colors=new Float32Array(n*3);
  for(let i=0;i<n;i++)rgb.toArray(colors,i*3);
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));return geometry;
}
const sphere=(x,y,z,rx,ry,rz,colour)=>pose(new THREE.SphereGeometry(1,9,6).scale(rx,ry,rz).translate(x,y,z),colour);
function limb(x1,y1,z1,x2,y2,z2,r1,r2,colour){
  const from=new THREE.Vector3(x1,y1,z1), delta=new THREE.Vector3(x2-x1,y2-y1,z2-z1);
  const orient=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.clone().normalize());
  return pose(new THREE.CylinderGeometry(r2,r1,delta.length(),5,1).applyQuaternion(orient).translate(...from.addScaledVector(delta,.5).toArray()),colour);
}
function mesh(parts,material,name){
  const geo=mergeGeometries(parts);
  for(const p of parts)p.dispose();
  const o=new THREE.Mesh(geo,material);o.name=name;return o;
}
function shellMesh(variant){
  // A continuous whorled shell, with a large lip pointing down toward the front legs.
  const rings=27,steps=9,position=[],color=[],index=[];
  const palette=(variant?[0xd4a26b,0x965736,0xf1c490]:[0xbc9d84,0x755049,0xede2c6]).map(c=>new THREE.Color(c));
  for(let i=0;i<=rings;i++){
    const t=i/rings,turn=t*TAU*1.72-.33,dist=.046*Math.pow(t,.8),r=.007+.047*Math.pow(t,1.9);
    const x=Math.sin(turn)*dist,y=.073+Math.cos(turn)*dist,z=-.065+.075*t;
    for(let j=0;j<=steps;j++){
      const a=j/steps*TAU,radial=r*Math.cos(a);
      position.push(x+Math.sin(turn)*radial,y+Math.cos(turn)*radial,z+r*Math.sin(a)*.9);
      const c=t>.953?palette[2]:(.5+.5*Math.cos(a*2.7+turn*.87)+.13*Math.sin(t*56)>.74?palette[1]:palette[0]);
      color.push(c.r,c.g,c.b);
      if(i<rings&&j<steps){const k=i*(steps+1)+j;index.push(k,k+1,k+steps+1,k+1,k+steps+2,k+steps+1);}
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  geo.setIndex(index);geo.computeVertexNormals();return geo;
}
function hermitModel(variant,material){
  const root=new THREE.Group(),shell=new THREE.Mesh(shellMesh(variant),material),body=new THREE.Group(),feet=[];
  root.name='Kitano land hermit crab';root.userData.dynamicProp=true;
  const red=variant?0xaf5e47:0xbc6749, joint=0x663a37, black=0x302525;
  shell.name='Whorled shell';
  const wash=contactWash();root.add(wash,shell,body);
  const face=[sphere(0,.039,.038,.051,.035,.057,red)];
  for(const side of [-1,1]){
    const x=side*.028;
    face.push(limb(x,.052,.059,x,.085,.085,.007,.0045,joint),sphere(x,.087,.085,.008,.009,.008,black),
      sphere(x-.002,.09,.091,.0025,.0025,.0018,0xf3ddbc),
      limb(x*.45,.062,.07,side*.046,.084,.103,.0028,.001,joint));
    const big=side<0?1.22:.94;
    face.push(limb(side*.028,.034,.054,side*.065,.028,.077,.01,.009,joint),
      sphere(side*.066,.027,.085,.018*big,.013*big,.025*big,red),
      sphere(side*.064,.032,.103,.008*big,.0075*big,.015*big,0xd78b61));
    for(let k=0;k<2;k++){
      const leg=mesh([
        limb(0,0,0,side*(.04+k*.008),.004,-.009,.008,.006,red),
        limb(side*(.04+k*.008),.004,-.009,side*(.052+k*.008),-.027,-.023,.006,.0037,joint),
      ],material,'Walking leg');
      leg.position.set(side*.038,.03,.021-k*.031);body.add(leg);feet.push({leg,side,k});
    }
  }
  body.add(mesh(face,material,'Face and paired claws'));
  return {root,shell,body,feet,wash};
}

function wingGeometry(side){
  // Pale paper-kite wing: two overlapping lobes, shaded ink scallops and distinct speckles.
  const rim=[[.012,.024],[.038,.052],[.058,.044],[.069,.021],[.068,.006],[.057,-.009],[.064,-.027],[.049,-.044],[.026,-.047],[.011,-.032]];
  const position=[],color=[],index=[],paint=(x,z,c,y=0)=>{const a=new THREE.Color(c);position.push(x*side,y,z);color.push(a.r,a.g,a.b);return position.length/3-1;};
  const ink=0x433d40,cream=0xf5ebd2;
  const center=paint(.029,.002,cream,.003);
  const lining=rim.map(([x,z])=>paint(mix(.029,x,.86),z*.87,cream,.002));
  const edge=rim.map(([x,z])=>paint(x,z,ink));
  for(let i=0;i<rim.length;i++){const j=(i+1)%rim.length;index.push(center,lining[i],lining[j],lining[i],edge[i],edge[j],lining[i],edge[j],lining[j]);}
  for(const [x,z,r,stretch] of [[.023,.025,.004,1.6],[.037,.034,.004,1.15],[.049,.021,.005,1.3],[.039,.013,.0028,1.1],[.055,.004,.0033,1.4],[.031,-.017,.004,1.3],[.045,-.028,.0046,1],[.026,-.034,.003,1.2],[.042,-.009,.0025,.95]]){
    const c=paint(x,z,ink,.0041),ring=[];
    for(let i=0;i<6;i++)ring.push(paint(x+Math.cos(i*TAU/6)*r,z+Math.sin(i*TAU/6)*r*stretch,ink,.0041));
    for(let i=0;i<6;i++)index.push(c,ring[i],ring[(i+1)%6]);
  }
  // Speckles are symmetric on both surfaces with front/back geometric clearance.
  const markStart=1+rim.length*2,bottomStart=position.length/3,topIndices=index.slice(9*rim.length);
  for(let i=markStart;i<bottomStart;i++){
    position.push(position[i*3],-.0017,position[i*3+2]);color.push(...color.slice(i*3,i*3+3));
  }
  for(const i of topIndices)index.push(i+bottomStart-markStart);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));geo.setIndex(index);geo.computeVertexNormals();return geo;
}
function butterflyModel(material){
  const root=new THREE.Group();
  root.name='Kitano paper-kite butterfly';root.userData.dynamicProp=true;
  root.add(mesh([sphere(0,0,0,.006,.006,.029,0x3e3538),sphere(0,.002,.023,.007,.007,.008,0x342f32),
    ...[-1,1].map(s=>limb(s*.002,.002,.027,s*.013,.011,.043,.0011,.001,0x342f32))],material,'Butterfly body and antennae'));
  const wings=[-1,1].map(side=>{const w=new THREE.Mesh(wingGeometry(side),material);w.name='Paper-kite wing';w.position.x=side*.004;root.add(w);return {w,side};});
  return {root,wings};
}

/** One calm scuttle between holds, with a low arc off the diagonal rather than rails on the sand. */
export function hermitPoint(spec,seconds,minutes){
  const dark=minutes>=17*60+30||minutes<7*60;
  const phase=(seconds/(dark?9.8:15.5)+spec.phase)%1;
  const t=phase<.47?between(.13,.41,phase):1-between(.66,.93,phase);
  const arc=Math.sin(t*Math.PI)*.17;
  return {u:spec.u+spec.du*t+arc,v:spec.v+spec.dv*t-.5*arc,t,forward:phase<.51};
}

/** Sheltering uses hysteresis and a pause to prevent the crab twitching at a footstep boundary. */
export function hermitShelter(state,dt,distance){
  if(distance<1.17){state.hold=1.35;state.withdrawn=true;}
  else if(distance>1.82){state.hold=Math.max(0,state.hold-dt);if(state.hold===0)state.withdrawn=false;}
  state.cover=THREE.MathUtils.clamp(state.cover+(state.withdrawn?dt/.46:-dt/.83),0,1);
  return state;
}
export function paperKitePoint(spec,seconds,lift){
  const a=seconds*.7+spec.phase,flutter=Math.sin(a*2.1)*.19;
  // A sunlit butterfly feeds in arcs around the flowers, then takes a soft upward bank if approached.
  return {u:spec.u+Math.cos(a)*spec.radius+Math.sin(a*2)*.14,
    v:spec.v+Math.sin(a)*spec.radius*.78,
    height:1.05+(.5+.5*Math.sin(a*1.37))*.64+flutter+lift*.75,
    yaw:Math.atan2(-Math.sin(a)*spec.radius+.28*Math.cos(a*2),Math.cos(a)*spec.radius*.78),
    bank:.16*Math.cos(a)+lift*.12};
}

export function buildKitanoWildlife(parent,{heightAt}){
  const root=new THREE.Group();root.name='Kitano-jima ambient wildlife';root.userData.dynamicProp=true;parent.add(root);
  const hideMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,side:THREE.DoubleSide});
  const wingMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,side:THREE.DoubleSide});
  const crabs=KITANO_WILDLIFE.hermits.map(spec=>{
    const model=hermitModel(spec.shell,hideMaterial);
    model.root.scale.setScalar(spec.scale);root.add(model.root);
    model.root.position.set(spec.u,heightAt(spec.u,spec.v),spec.v);model.root.visible=false;
    return {spec,...model,hold:0,withdrawn:false,cover:0,seconds:0,step:0,yaw:Math.atan2(spec.du,spec.dv),t:hermitPoint(spec,0,720).t,nightMix:0};
  });
  const butterflies=KITANO_WILDLIFE.butterflies.map(spec=>{
    const model=butterflyModel(wingMaterial);model.root.scale.setScalar(spec.scale);root.add(model.root);
    model.root.position.set(spec.u,heightAt(spec.u,spec.v)+1.4,spec.v);model.root.visible=false;
    return {spec,...model,seconds:0,lift:0};
  });
  const c=Math.cos(parent.rotation.y),s=Math.sin(parent.rotation.y);
  function tick(dt,minutes,player,raining=false){
    root.visible=!!player;
    if(!player)return;
    const dx=player.x-parent.position.x,dz=player.z-parent.position.z,u=c*dx-s*dz,v=s*dx+c*dz;
    const dusk=Number(minutes)>=17*60+30||Number(minutes)<7*60;
    const close=(at,r)=>Math.hypot(u-at.u,v-at.v)<r;
    for(const crab of crabs){
      const o=crab.root;
      o.visible=close(crab.spec,o.visible?15:13);
      if(!o.visible)continue;
      const distance=Math.hypot(u-o.position.x,v-o.position.z);
      hermitShelter(crab,dt,distance);
      const cover=ease(crab.cover),previous=crab.t;
      // Advance a continuous phase: stopping under a footstep and changing time/weather cannot teleport the shell.
      crab.nightMix=mix(crab.nightMix,dusk?1:0,Math.min(1,dt*2));
      crab.seconds=(crab.seconds+dt*(1-cover)/mix(15.5,9.8,crab.nightMix))%1;
      const point=hermitPoint(crab.spec,crab.seconds*15.5,720), pace=Math.min(1,Math.abs(point.t-previous)*10/Math.max(.001,dt));
      crab.t=point.t;
      const heading=Math.atan2(crab.spec.du,crab.spec.dv)+(point.forward?0:Math.PI);
      crab.yaw+=Math.atan2(Math.sin(heading-crab.yaw),Math.cos(heading-crab.yaw))*Math.min(1,dt*3)*(1-cover);
      crab.step=(crab.step+dt*TAU*4.3*pace)%TAU;
      o.position.set(point.u,heightAt(point.u,point.v)+.004,point.v);o.rotation.y=crab.yaw;
      crab.body.position.set(0,-cover*.009,-cover*.044);
      crab.body.scale.setScalar(1-cover*.87);
      crab.shell.position.y=.019+cover*.006+Math.sin(crab.step*2)*pace*.003;
      crab.wash.position.set(0,-.001,mix(.014,-.018,cover));
      crab.wash.scale.set(mix(.155,.11,cover),1,mix(.128,.096,cover));
      crab.shell.rotation.z=Math.sin(crab.step-.38)*pace*.08*(1-cover);
      crab.shell.rotation.x=.21*cover;
      for(const {leg,side,k} of crab.feet){
        const beat=crab.step+k*Math.PI+(side===1?Math.PI:0),amount=pace*(1-cover);
        leg.rotation.set(.19*Math.sin(beat)*amount,.44*Math.sin(beat-.4)*amount,side*.21*Math.max(0,Math.sin(beat))*amount);
      }
    }
    for(const butterfly of butterflies){
      const {root:o,spec}=butterfly;
      const day=minutes>=6*60+40&&minutes<18*60+10&&!raining;
      o.visible=day&&close(spec,o.visible?20:18);
      if(!o.visible)continue;
      butterfly.seconds+=dt;
      butterfly.lift=THREE.MathUtils.clamp(butterfly.lift+(Math.hypot(u-o.position.x,v-o.position.z)<1.12?dt*1.6:-dt*.55),0,1);
      const p=paperKitePoint(spec,butterfly.seconds,ease(butterfly.lift));
      o.position.set(p.u,heightAt(p.u,p.v)+p.height,p.v);o.rotation.set(.09,p.yaw,p.bank,'YXZ');
      const breath=.45+.55*(.5+.5*Math.sin(butterfly.seconds*2.2+spec.phase)),beat=butterfly.seconds*TAU*5.2;
      for(const {w,side} of butterfly.wings)w.rotation.z=side*(.64+breath*.59*Math.sin(beat+(side<0?.12:0)));
    }
  }
  return {root,crabs,butterflies,tick};
}
