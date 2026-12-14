// Minato back lane. Local +Z faces the street; measurements are metres.
// Each repeated piece goes into one instance buffer per finish/geometry.
export function buildArchitecture({THREE:T,scene,center,rand,plots=null,frontOffset=2.55,depthScale=1,background=true,shadows=true}) {
  let seed=791013;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const lights=[], solids=[], group=new T.Group(), sets=new Map(), cube=new T.BoxGeometry(), pipe=new T.CylinderGeometry(.5,.5,1,8);
  group.name='Minato • residential row'; scene.add(group);
  function canvas(w,h) {
    const c=document.createElement('canvas'); c.width=w;c.height=h;
    const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c);
    tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=4;
    return [ctx,tex];
  }
  function finish(wood) {
    const [c,map]=canvas(512,512);
    c.fillStyle=wood?'#dfd3c8':'#f5f3ef';c.fillRect(0,0,512,512);
    for(let i=0;i<12000;i++) {
      c.fillStyle='rgba(40,35,25,'+(r()*.14)+')';
      c.fillRect(512*r(),512*r(),wood?.7+r():1+2*r(),wood?3+r()*37:1+r()*4);
    }
    for(let i=0;i<170;i++){
      const x=r()*512,y=i%2?0:512,dy=(y?-1:1)*r()*200,w=2+r()*12;
      const g=c.createLinearGradient(0,y,0,y+dy);
      g.addColorStop(0,y?'#36452b44':'#483e381f');g.addColorStop(1,'#443d3400');
      c.fillStyle=g;c.fillRect(x,y,w,dy);
    }
    if(!wood)for(let j=0;j<54;j++){
      const x=r()*512,y=512-r()*24,g=c.createRadialGradient(x,y,0,x,y,30*r()+2);
      g.addColorStop(0,'#55614377');g.addColorStop(1,'#56644800');c.fillStyle=g;c.fillRect(x-35,y-35,70,70);
    }
    return new T.MeshStandardMaterial({map,roughness:wood?.77:.94});
  }
  const [curtains,lightMap]=canvas(256,128);
  const veil=curtains.createLinearGradient(0,0,0,128);
  veil.addColorStop(0,'#ffe9ac');veil.addColorStop(.54,'#e3b881');veil.addColorStop(1,'#a9806d');
  curtains.fillStyle=veil;curtains.fillRect(0,0,256,128);
  for(let u=0;u<256;u++){
   curtains.fillStyle='rgba(58,29,43,'+(.11+.1*Math.cos(u*.39))+')';
   curtains.fillRect(u,0,1,128);
  }
  const plaster=finish(false), timber=finish(true), metal=new T.MeshStandardMaterial({roughness:.47,metalness:.28}),
    slate=new T.MeshStandardMaterial({roughness:.38,metalness:.09}),
    pane=new T.MeshStandardMaterial({metalness:.48,roughness:.19}),
    glow=new T.MeshBasicMaterial({color:new T.Color().setRGB(2.4,1.75,1.1),map:lightMap}),
    bulb=new T.MeshBasicMaterial({color:new T.Color().setRGB(5.9,3.4,1.46)});
  const [ac,addresses]=canvas(512,1024);
  ac.fillStyle='#1a484f';ac.fillRect(0,0,512,1024);
  for(let i=0;i<22;i++){
    const x=i%2*256,y=(i>>1)*90;
    ac.strokeStyle='#c3d7d1';ac.lineWidth=4;ac.strokeRect(x+6,y+6,244,78);
    ac.font='bold 44px sans-serif';ac.textAlign='center';ac.fillStyle='#fcf8e7';ac.fillText('港町  '+(i%2+1)+'-'+(11+(i>>1)),x+128,y+61);
  }
  const platePositions=[],plateUVs=[];
  const plate=new T.MeshStandardMaterial({map:addresses,roughness:.39});
  const tri=new T.BufferGeometry();
  tri.setAttribute('position',new T.Float32BufferAttribute([0,0,-.5,0,1,0,0,0,.5,0,0,.5,0,1,0,0,0,-.5],3));
  tri.setAttribute('uv',new T.Float32BufferAttribute([0,0,.5,1,1,0,1,0,.5,1,0,0],2));tri.computeVertexNormals();
  const local=new T.Object3D(),base=new T.Object3D(),mat=new T.Matrix4();
  function draw(geo,m,col,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    const key=geo.id+':'+m.id;
    if(!sets.has(key)) sets.set(key,{m,geo,instances:[]});
    local.position.set(x,y,z);local.scale.set(w,h,d);local.rotation.set(rx,ry,rz);local.updateMatrix();
    mat.multiplyMatrices(base.matrix,local.matrix);
    sets.get(key).instances.push([mat.clone(),new T.Color(col)]);
  }
  const b=(...a)=>draw(cube,...a), tube=(m,col,x,y,z,r,h,rx=0,rz=0)=>draw(pipe,m,col,x,y,z,r,h,r,rx,0,rz);
  const dark=0x322e2d, iron=0x656769, brass=0xc89653,white=0xffffff,pi=Math.PI;
  function light(x,y,z,kind){
    const p=new T.Vector3(x,y,z).applyMatrix4(base.matrix);lights.push({x:p.x,y:p.y,z:p.z,kind});
  }
  function windowAt(x,y,z,w,h,lit,balcony,wood) {
    b(timber,dark,x,y,z+.039,w+.16,h+.14,.11);
    const col=lit?[0xffdca3,0xffefda,0xffdfbe][Math.floor(r()*3)]:0x465a71;
    b(lit?glow:pane,col,x,y,z+.101,w,h,.024);
    const n=w>1.8?4:2;
    for(let j=0;j<=n;j++)b(metal,iron,x+(j/n-.5)*w,y,z+.13,j===n/2?.049:.03,h,.052);
    b(timber,wood,x,y-.16*h,z+.126,w,.038,.05);
    b(metal,iron,x,y-h/2-.055,z+.135,w+.25,.054,.25);
    b(metal,iron,x,y+h/2+.13,z+.195,w+.26,.062,.44,.13);
    if(lit) {
      light(x,y,z+.16,'window');
      for(let j=0;j<7;j++) b(glow,0xb29981,x-w*.48+j*.038,y,z+.119,.027,h-.03,.005);
    }
    if(balcony){
      const y0=y-h*.5-.135;
      b(metal,iron,x,y0,z+.42,w+.4,.11,.86);
      for(const dh of [.13,.93])b(metal,dark,x,y0+dh,z+.81,w+.35,.058,.063);
      const bars=Math.ceil(w/.16);
      for(let j=0;j<=bars;j++)b(metal,iron,x+(j/bars-.5)*(w+.3),y0+.53,z+.81,.028,.82,.04);
      for(const s of [-1,1]) b(metal,dark,x+s*(w+.3)/2,y0+.93,z+.425,.048,.052,.8);
    }
  }
  for(const {side,i,z} of plots??[-1,1].flatMap(side=>Array.from({length:11},(_,i)=>({side,i,z:6-8*i})))){
    const xc=center(z), slope=(center(z+4)-center(z-4))/8;
    base.position.set(xc+side*frontOffset,0,z);base.rotation.y=-side*pi/2+Math.atan(slope);base.scale.z=depthScale;base.updateMatrix();
    const k=i*2+(side===1?1:0), concrete=[0xaaa99e,0x8d9085,0xb6b4a7][k%3],
      wall=[0xe7dbc5,0xaba798,0xd7d1bd,0x949d92,0xc2ada0,0xdad4c5,0xbcb29c][k%7],
      wood=[0x76533c,0x553f36,0x966e4c,0x423833][Math.floor(r()*4)],
      roof=[0x464954,0x524a46,0x374651,0x3d4046,0x744d40][k%5];
    const f=-1.44-r()*1.49, W=5.62+r()*.58,D=5.6+r()*.95,H=5.36+r()*.72, eave=H+.12;
    const solid=(x,y,z,w,h,d)=>{const p=new T.Vector3(x,y,z).applyMatrix4(base.matrix);solids.push({x:p.x,y:p.y,z:p.z,w,h,d:d*depthScale,yaw:base.rotation.y});};
    solid(0,H/2,f-D*.5,W,H,D);
    b(plaster,concrete,0,.19,f-D*.5,W+.13,.38,D+.13);
    b(plaster,wall,0,(H+.36)/2,f-D*.5,W,H-.36,D);
    if(k%3!==1) {
      const top=k%3===0;
      for(let j=0;j<32;j++)b(timber,wood,(j-15.5)*W/32,top?(H+2.92)/2:1.57,f+.012,W/32-.008,top?H-2.92:2.42,.052);
    }
    b(timber,wood,0,2.85,f+.053,W+.14,.125,.145);
    for(const s of [-1,1]){
      b(timber,wood,s*(W/2-.035),H/2+.14,f+.045,.13,H-.22,.146);
      draw(tri,plaster,wall,s*W/2,H-.01,f-D/2,1,1.18,D);
      // Side-wall windows on the façades visible down the gaps.
      b(metal,dark,s*(W/2+.022),4.24,f-1.43,.073,1.2,1.63);
      b(pane,0x576474,s*(W/2+.066),4.24,f-1.43,.024,1.1,1.54);
      b(metal,iron,s*(W/2+.09),4.24,f-1.43,.043,1.18,.04);
    }
    const rise=1.2,pitch=Math.atan(rise/(D*.5+.5)),run=Math.hypot(rise,D*.5+.5);
    for(const s of [-1,1]){
      const rz=f-D/2+s*(D/4+.25);
      b(slate,roof,0,eave+rise/2-.14,rz,W+.92,.17,run,s*pitch);
      b(timber,dark,0,eave-.17,f-D/2+s*(D/2+.46),W+.94,.23,.13);
      for(let j=0;j<29;j++)tube(slate,roof,(j-14)*(W+.85)/28,eave+rise/2-.038,rz,.095,run,pi/2+s*pitch);
      for(let j=0;j<11;j++)b(slate,roof,0,eave+rise*(j+.5)/11-.045,f-D/2+s*(D/2+.5)*(1-(j+.5)/11),W+.88,.042,.065,s*pitch);
    }
    tube(slate,roof,0,eave+rise,f-D/2,.23,W+1.13,0,pi/2);
    tube(metal,iron,0,eave-.29,f+.59,.12,W+.94,0,pi/2);
    const gx=(k%2?1:-1)*(W/2-.15);
    tube(metal,iron,gx,(eave-.55)/2,f+.163,.091,eave-.55);
    tube(metal,iron,gx,eave-.42,f+.38,.096,.51,1.02);
    for(const yy of [.55,2.31,4.85]) b(metal,dark,gx,yy,f+.13,.13,.036,.21);
    const wx=i%2?1.64:-1.64, upper=k%4===2;
    windowAt(wx,1.53,f,1.86,1.32,k%4!==2,false,wood);
    windowAt(-wx*.84,4.19,f,2.28,1.55,k%3===1,!upper,wood);
    windowAt(wx*.91,4.21,f,1.77,1.25,k%5===3,upper,wood);
    b(timber,dark,0,1.21,f+.087,1.24,2.21,.16);
    b(k%3===2?glow:pane,k%3===2?0xc2ac80:0x675043,0,1.27,f+.176,1.02,1.96,.032);
    for(let j=-5;j<=5;j++)b(timber,wood,j*.099,1.27,f+.21,.036,1.98,.047);
    b(metal,brass,.38,1.06,f+.244,.03,.32,.05);
    b(slate,roof,0,2.53,f+.42,1.88,.119,.94,.14);
    b(plaster,concrete,0,.082,f+.49,1.64,.164,.96);
    b(plaster,0x8c8c82,0,.023,(f+.18)/2,1.62,.046,-f+.19);
    const service=-Math.sign(wx)*1.99;
    b(metal,iron,service,1.74,f+.105,.38,.53,.19);
    b(pane,0x444c4a,service,1.8,f+.22,.25,.16,.059);
    tube(metal,0xadb1a8,service,2.72,f+.089,.054,1.52);
    tube(metal,0xadb1a8,service,.77,f+.097,.061,1.45);
    // A masonry or timber screen with coping and a ventilated course.
    for(const s of [-1,1]){
      const L=4*Math.hypot(1,slope)-1.035, x=s*(1.02+L/2), n=3+(k+(s>0?1:0))%4;
      for(let row=0;row<n;row++){
        const count=7+(row%2);
        for(let j=0;j<count;j++){
          const bx=x+L*((j+.5)/count-.5);
          b(plaster,new T.Color(concrete).multiplyScalar(.83+.17*r()),bx,.098+row*.195,-.018,L/count-.008,.19,.16+r()*.016);
        }
      }
      b(plaster,concrete,x,n*.195+.036,-.018,L+.011,.072,.216);
      if(k%3!==2){
        const ht=.53+r()*.45;
        for(let j=0;j<22;j++)b(timber,new T.Color(wood).multiplyScalar(.73+r()*.3),x+L*((j+.5)/22-.5),n*.195+.07+ht/2,-.045,.126,ht+r()*.02,.071);
        for(const t of [.18,.83])b(timber,dark,x,n*.195+.07+ht*t,-.108,L,.068,.077);
      }else {
        for(let j=0;j<15;j++) b(plaster,concrete,x+L*((j+.5)/15-.5),n*.195+.167,-.022,.085,.19,.146);
        b(plaster,concrete,x,n*.195+.299,-.018,L,.076,.196);
      }
      b(plaster,concrete,s*.901,.72,-.06,.258,1.44,.274);
      b(plaster,0xd2cac0,s*.901,1.46,-.06,.324,.085,.34);
    }
    for(const s of [-1,1])solid(s*2,0.65,-.07,2.45,1.3,.22);
    b(metal,dark,.9,1.54,-.06,.19,.082,.18);
    b(bulb,white,.9,1.685,-.06,.143,.218,.14);
    b(metal,dark,.9,1.813,-.06,.224,.05,.207);
    light(.9,1.685,.095,'lantern');
    b(metal,k%3?0x7b3734:iron,-.901,.894,.136,.32,.24,.156);
    b(metal,dark,-.901,.955,.218,.244,.041,.025);
    const face=new T.PlaneGeometry(.29,.11),uv=face.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setXY(j,(uv.getX(j)+k%2)/2,1-((k>>1)*90+(1-uv.getY(j))*90)/1024);
    face.translate(-.901,1.236,.094).applyMatrix4(base.matrix);
    for(const j of face.index.array){
      const v=face.attributes.position;
      platePositions.push(v.getX(j),v.getY(j),v.getZ(j));plateUVs.push(uv.getX(j),uv.getY(j));
    }
    face.dispose();
    // The next street rises behind the front row.
    const h2=5.6+r()*3.6,z2=f-D-5;
    if(background){b(plaster,wall,1,h2/2,z2,6.81,h2,6);
    b(slate,roof,1,h2+.4,z2,7.47,.15,7.3,.13);}
  }
  const labels=new T.BufferGeometry();
  labels.setAttribute('position',new T.Float32BufferAttribute(platePositions,3));
  labels.setAttribute('uv',new T.Float32BufferAttribute(plateUVs,2));
  labels.computeVertexNormals();group.add(new T.Mesh(labels,plate));
  for(const {m,geo,instances} of sets.values()){
    const mesh=new T.InstancedMesh(geo,m,instances.length);
    instances.forEach(([transform,col],j)=>{mesh.setMatrixAt(j,transform);mesh.setColorAt(j,col);});
    mesh.castShadow=shadows&&m!==glow&&m!==bulb;mesh.receiveShadow=m!==glow&&m!==bulb; group.add(mesh);
  }
  return {group,lights,solids,setSun(day){glow.color.setRGB(.60+1.25*(1-day),.58+.76*(1-day),.56+.31*(1-day));bulb.color.setRGB(.71+2.25*(1-day),.69+1.39*(1-day),.62+.60*(1-day));}};
}
