// Minato, after rain. Geometry in metres; all batches share the parent renderer.
export function buildProps({THREE:T,scene,center}) {
  let seed=421363;
  const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const {cos,sin,PI}=Math,V=T.Vector3,up=new V(0,1,0),root=new T.Group();
  root.name='Minato • street furniture & gardens'; scene.add(root);
  const geometry={box:new T.BoxGeometry(),post:new T.CylinderGeometry(.82,1,1,12),
    rod:new T.CylinderGeometry(1,1,1,10),bulb:new T.SphereGeometry(1,12,8),leaf:new T.OctahedronGeometry(1),
    ring:new T.TorusGeometry(1,.022,4,32)};
  const materials={
    matte:new T.MeshStandardMaterial({roughness:.78}),
    iron:new T.MeshStandardMaterial({roughness:.34,metalness:.42}),
    enamel:new T.MeshStandardMaterial({roughness:.21,metalness:.16}),
    glow:new T.MeshBasicMaterial({color:new T.Color(4,4,4)}),
    cable:new T.MeshLambertMaterial(),
    canopy:new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  };
  const batches=new Map(),obj=new T.Object3D();
  function put(id,c,x,y,z,w,h,d,rot=null,m='matte'){
    const k=id+':'+m;
    if(!batches.has(k)) batches.set(k,[]);
    obj.position.set(x,y,z); obj.scale.set(w,h,d); obj.quaternion.identity();
    if(rot?.isQuaternion) obj.quaternion.copy(rot);
    else if(rot) obj.rotation.set(...rot);
    obj.updateMatrix(); batches.get(k).push([obj.matrix.clone(),new T.Color(c)]);
  }
  const box=(...a)=>put('box',...a), cyl=(c,x,y,z,r,h,rot,m)=>put('rod',c,x,y,z,r,h,r,rot,m);
  const rod=(a,b,r,c,m='matte',shape='rod')=>{
    const v=new V(...b).sub(new V(...a)), p=new V(...a).addScaledVector(v,.5), l=v.length();
    if(l>1e-5) put(shape,c,p.x,p.y,p.z,r,l,r,new T.Quaternion().setFromUnitVectors(up,v.normalize()),m);
  };
  const wire=(a,b,sag,r=.014)=>{
    let prev=a;
    const n=Math.max(5,Math.ceil(Math.abs(a[2]-b[2])*.65));
    for(let j=1;j<=n;j++){
      const t=j/n,p=a.map((x,i)=>x+(b[i]-x)*t-(i===1?4*sag*t*(1-t):0));
      rod(prev,p,r,0x15161b,'cable'); prev=p;
    }
  };
  // Transformer brackets, insulated crossarms, catenaries, bundled low-voltage service drops.
  const poles=[0,-15,-31,-45,-60,-74].map((z,i)=>{
    const s=i%2?-1:1,x=center(z)+s*2.34,metal=0x4a5558;
    put('post',0x918c81,x,5.12,z,.153,10.24,.153);
    for(const y of [.22,1.26,4.56,5.12,6.12,7.45,8.05,9.34,10.1]) cyl(metal,x,y,z,.16-y*.0025,.066,null,'iron');
    for(let k=0;k<6;k++) cyl(k%2?0x252422:0xb29a54,x,.38+k*.14,z,.157,.14);
    box(0xb9b49e,x-s*.15,1.68,z,.035,.41,.152);
    for(let j=0;j<3;j++)box(0x252d32,x-s*.17,1.78-j*.084,z,.01,.03,.092);
    for(let j=0;j<9;j++)cyl(metal,x,3.25+.35*j,z+(j%2?1:-1)*.19,.015,.22,[PI/2,0,0]);
    for(const y of [9.34,7.45,6.12]){
      box(metal,x-.23*s,y,z,1.45,.085,.09,null,'iron');
      rod([x,y-.58,z],[x-.84*s,y,z],.024,metal);
      for(const d of [-.8,-.28,.33]){
        for(let j=0;j<3;j++)cyl(0xb3b2a1,x+s*d,y+.09+j*.06,z,.064,.043);
        cyl(metal,x+s*d,y+.139,z,.028,.26);
      }
    }
    if(i%2===0){
      box(metal,x-.35*s,8.08,z,.8,.095,.44);
      cyl(0x697369,x-.47*s,8.56,z,.245,.88);
      for(const y of [8.16,8.84,9.01])cyl(metal,x-.47*s,y,z,.26,.044);
      wire([x-.47*s,9,z],[x-.8*s,9.59,z],.18);
      wire([x-.47*s,8.15,z],[x-.28*s,7.7,z],.21);
    }
    const lx=center(z)+s*1.35;
    rod([x,4.63,z],[lx,4.98,z],.04,metal,'iron');
    rod([x,5.1,z],[lx+.18*s,4.92,z],.019,metal);
    cyl(metal,lx,4.885,z,.05,.21);
    put('post',0x304346,lx,4.795,z,.256,.135,.256,null,'iron');
    put('bulb',0xffbb69,lx,4.691,z,.192,.115,.192,null,'glow');
    return {x,z,s};
  });
  poles.forEach(({x,z,s},i)=>{
    const b=poles[i+1];
    if(b) for(const [y,d] of [[9.59,-.8],[9.59,-.28],[9.59,.33],[7.7,.33],[7.7,-.8],[6.37,-.28],[6.37,-.8]])
      wire([x+s*d,y,z],[b.x+b.s*(-.47-d),y,b.z],.32+R()*.42,y<7?.024:.014);
    for(const side of [-1,1])for(const dz of (i===5?[0]:[-4,3.4])){
      const end=Math.max(-74,Math.min(6,6+8*Math.round((z+dz-6-.01)/8)))+.65,tx=center(end)+side*5.68;
      wire([x-.28*s,6.37,z],[tx,4.98,end],.52,.013);
      wire([x-.28*s,6.23,z],[tx,4.91,end],.62,.009);
    }
  });
  // Angular sprays of leaves with twig-visible negative space. Shared instanced sprays.
  const vertices=[],colours=[];
  for(let i=0;i<104;i++){
    const a=R()*2*PI,b=2*R()-1,t=Math.sqrt(1-b*b),d=.83*Math.cbrt(R()),l=.11+R()*.19;
    const p=new V(cos(a)*t*d,b*d,sin(a)*t*d),q=p.clone().add(new V(l*cos(a),.12-R()*.25,l*sin(a)));
    const m=p.clone().lerp(q,.5),w=new V(-sin(a)*.052,R()*.08,cos(a)*.052);
    const value=(.55+R()*.5)*(1+p.y*.33);
    for(const pt of [p,m.clone().add(w),q,p,q,m.clone().sub(w)]) {
      vertices.push(...pt.toArray());colours.push(value*.92,value,value*.87);
    }
  }
  const spray=geometry.spray=new T.BufferGeometry();
  spray.setAttribute('position',new T.Float32BufferAttribute(vertices,3));spray.setAttribute('color',new T.Float32BufferAttribute(colours,3));spray.computeVertexNormals();
  function tree(x,z,s,pine){
    const h=5.4+R()*2.8, bark=0x54453a;
    let prior=[x,0,z];
    for(let j=1;j<=6;j++){
      const p=[x-s*(.18*j+.12*sin(j)),h*j/6,z+.13*sin(j*2)];
      rod(prior,p,.23-.026*j,bark,'matte','post'); prior=p;
      if(j<3)continue;
      for(let b=0;b<3;b++){
        const a=j*2.6+b*2.09+R()*.3,span=(7-j)*.43+.29;
        const tip=[p[0]+cos(a)*span,p[1]+(pine?.22:.82),p[2]+sin(a)*span];
        const knee=[p[0]+cos(a)*span*.57,p[1]+.07,p[2]+sin(a)*span*.57];
        rod(p,knee,.085,bark,'matte','post');rod(knee,tip,.054,bark,'matte','post');
        for(let k=0;k<4;k++){
          const f=a+1.57*k,cx=tip[0]+cos(f)*.54,cz=tip[2]+sin(f)*.54,cy=tip[1]+R()*.54;
          rod(tip,[cx,cy,cz],.027,bark,'matte','post');
          put('spray',pine?0x426047:[0x556f3b,0x3c6937,0x657c3f,0x70874d][k],cx,cy,cz,1.23,pine?.49:1.16,1.23,[0,f,0],'canopy');
        }
      }
    }
  }
  function pot(x,z,r){
    box(0x655f52,x,.022,z,.35,.041,.35);
    const shade=[0xa55e43,0x914c35,0x446570,0xc7b895][Math.floor(4*R())], h=r*1.65;
    put('post',shade,x,h/2,z,r,h,r,[PI,0,0]);cyl(shade,x,h,z,r*1.08,.043);cyl(0x362f24,x,h+.026,z,r*.93,.018);
    const top=h+.19+R()*.63;rod([x,h,z],[x,top,z],.012,0x4e562b);
    for(let j=0;j<12;j++){
      const a=j*2.39,y=top-j*(top-h)*.063;
      const xx=x+r*cos(a),zz=z+r*sin(a);
      rod([x,y,z],[xx,y+.064,zz],.039,j%2?0x467538:0x639442,'matte','leaf');
      if(j<2&&r>.117)put('spray',j?0x45752e:0x74933d,xx,y+.048,zz,.22,.23,.25,[0,a,0],'canopy');
    }
    if(R()>.45) for(let j=0;j<6;j++)put('leaf',0xff9998,x+.065*cos(j),top+.14,z+.065*sin(j),.037,.062,.044);
  }
  function ac(s,z){
    const x=center(z)+s*2.32, yaw=Math.atan2(center(z+.1)-center(z-.1),.2),tag=0xacb2aa;
    const local=(d,l)=>[x-s*d*cos(yaw)+l*sin(yaw),z+s*d*sin(yaw)+l*cos(yaw)];
    function plank(c,d,l,y,w,h,a){const [xx,zz]=local(d,l);box(c,xx,y,zz,w,h,a,[0,yaw,0],'iron');}
    for(const l of [-.29,.29])plank(0x91877a,0,l,.049,.33,.098,.078);
    plank(0xbebeb0,0,0,.398,.293,.6,.827);plank(0xe4e2cf,.006,0,.703,.309,.026,.85);
    const [fx,fz]=local(.156,.095);
    cyl(0x202c31,fx,.395,fz,.236,.022,[0,yaw,PI/2]);
    for(let j=0;j<6;j++){const [xx,zz]=local(.172,.095); put('ring',tag,xx,.395,zz,.047+j*.036,.047+j*.036,.18,[0,yaw+PI/2,0],'iron');}
    for(let j=-3;j<=3;j++)plank(tag,.18,.095+.052*j,.395,.01,.46-.013*j*j,.008);
    plank(0x6e8170,.151,-.269,.585,.01,.057,.165);
    for(let j=0;j<10;j++)plank(0x747c79,.152,-.264,.242+j*.022,.009,.009,.156);
  }
  for(let i=0;i<11;i++){
    const g=6-8*i,s=i%2?-1:1;
    if(i!==3) tree(center(g+3.6)+3.2*s,g+3.6,s,i%3===0);
    if(i!==0) ac(-s,g-(i===6?1.85:2.8));
    for(const side of [-1,1]){
      if(R()<.26)continue;
      for(let j=0;j<3;j++){
        const z=g+1.15+j*.46;
        if(!poles.some(p=>p.s===side&&Math.abs(z-p.z)<.42))pot(center(z)+side*2.31,z,.095+R()*.092);
      }
    }
  }
  // Older compact car, front facing the player's initial approach. Metalwork swept
  // through horizontal rings to keep the bumper, bonnet and greenhouse rounded.
  const x=center(-48)+.65,z=-48;
  function shell(name,c,rows){
    const xyz=[],idx=[],n=24;
    for(const [height,width,rear,front] of rows)for(let j=0;j<n;j++){
      const t=j*2*PI/n,u=cos(t),v=sin(t);
      xyz.push(Math.sign(u)*Math.pow(Math.abs(u),.34)*width,height,(rear+front)/2+Math.sign(v)*Math.pow(Math.abs(v),.34)*(front-rear)/2);
      const a=xyz.length/3-1,b=j+1===n?a+1-n:a+1;
      if(a>=n)idx.push(a-n,a,b,b,b-n,a-n);
    }
    const g=geometry[name]=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(idx);g.computeVertexNormals();put(name,c,x,0,z,1,1,1,null,'enamel');
  }
  const paint=0x79898a;
  shell('car',paint,[[.186,.635,-1.54,1.57],[.29,.731,-1.66,1.671],[.625,.744,-1.66,1.66],[.752,.713,-1.59,1.57],[.824,.707,-1.52,.9],[.83,.001,-.01,.01]]);
  shell('glass',0x23303b,[[.797,.695,-1.49,.95],[1.363,.601,-1.27,.45],[1.40,.594,-1.24,.41]]);
  shell('roof',paint,[[1.363,.622,-1.288,.467],[1.43,.583,-1.22,.407],[1.48,.372,-.85,.14],[1.487,.001,-.54,-.536]]);
  for(const s of [-1,1]){
    for(const [d,e] of [[.94,.44],[-.31,-.31],[-1.47,-1.25]])rod([x+s*.674,.813,z+d],[x+s*.59,1.398,z+e],.038,paint,'iron');
    for(const a of [-1.06,1.04]){
      cyl(0x171718,x+s*.683,.282,z+a,.282,.177,[0,0,PI/2]);
      cyl(0x878c8e,x+s*.774,.282,z+a,.169,.024,[0,0,PI/2],'iron');
      cyl(0x32383a,x+s*.789,.282,z+a,.065,.027,[0,0,PI/2]);
    }
    put('bulb',paint,x+s*.793,.914,z+.53,.13,.058,.075,null,'iron');
    box(0xffebbb,x+s*.52,.68,z+1.657,.337,.151,.106,null,'glow');
    box(0xf69031,x+s*.695,.68,z+1.589,.061,.125,.105,null,'glow');
    box(0xae230d,x+s*.585,.61,z-1.63,.24,.18,.076,null,'enamel');
    box(0x383634,x+s*.732,.544,z,.021,.047,2.42);
  }
  box(0x1c2124,x,.658,z+1.68,.663,.148,.037);
  for(const y of [.609,.653,.697])box(0xb3babc,x,y,z+1.705,.63,.012,.018,null,'iron');
  box(0x383839,x,.363,z+1.658,1.375,.154,.131);
  box(0xe5bf6b,x,.38,z+1.73,.339,.162,.02);
  // Beyond the walkable street: garden crescents backed by a layered ridge.
  for(const [end,sgn] of [[-78,-1],[12,1]]){
    for(let k=-3;k<=3;k++){
      const px=center(end)+k*3.9, pz=end+sgn*(2.5+Math.cos(k*.61)*1.38);
      tree(px,pz,-sgn,k%3===0);
      box(0x45413d,px,.57,pz-1.35*sgn,3.905,1.14,.205);
      for(let j=0;j<13;j++)put('leaf',0x254432,px+R()*4-2,1.35+R()*.32,pz-.9*sgn,.56,.62,.57);
    }
  }
  for(const [key,items] of batches){
    const [shape,type]=key.split(':'),mesh=new T.InstancedMesh(geometry[shape],materials[type],items.length);
    mesh.name='Minato • '+key;
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    mesh.receiveShadow=true; mesh.castShadow=!['glow','cable'].includes(type);
    root.add(mesh);
  }
  return root;
}
export default buildProps;
