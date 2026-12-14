// Planar reflection sampled at a roughness-dependent mip; centimetre-scale pebble pits break the wet specular.
export function road(T,scene,center,mirror,projection){
 const roadGroup=new T.Group();scene.add(roadGroup);
 const ribbon=(a,b,y,y2,mat,parent=roadGroup)=>{
 const v=[],ix=[];for(let i=0;i<=250;i++){
 const z=20-i*.5,x=center(z),j=i*2;v.push(x+a,y,z,x+b,y2,z);
 if(i)ix.push(j-2,j-1,j,j,j-1,j+1);}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();parent.add(new T.Mesh(g,mat));};
 const asphalt=new T.ShaderMaterial({uniforms:{M:{value:projection},env:{value:mirror.texture}},
 vertexShader:`varying vec3 p;varying float lateral;uniform mat4 M;varying vec4 ref;
 void main(){p=position;ref=M*vec4(p,1.);lateral=position.x-2.3*sin(position.z*.068)-.032*position.z;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 p; varying vec4 ref;varying float lateral;uniform sampler2D env;
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+31.32);return fract((q.x+q.y)*q.z);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){vec2 q=p.xz;float grain=n(q*162.)-.5,fine=n(q*45.)-.5;
 float dst=distance(cameraPosition,p),f=1.-smoothstep(5.,22.,dst);
 float pat=n(q*1.45)*.25+n(q*.48)*.56+n(q*6.)*.12+n(q*23.)*.07;
 float rut=1.-smoothstep(.1,.62,abs(abs(lateral)-.84));
 float wet=smoothstep(.44,.506,pat+.084*rut);
 float seam=abs(n(q*.55+n(q*4.)*.054+n(q*20.)*.012)-.5);
 float fissure=(1.-smoothstep(.001,.005,seam))*smoothstep(.45,.66,n(q*.88));
 vec2 uv=ref.xy/ref.w*.5+.5;
 float r=mix(1.,.1,wet);
 vec2 rip=vec2(n(q*10.)-.5,fine+grain*f+.2*(n(q*3.)-.5));
 vec2 samp=uv+rip*vec2(.012,.095)*r*min(1.,8./dst);
 vec3 mirror=textureLod(env,clamp(samp,.005,.995),.43+3.5*r).rgb;
 float fres=.055+.7*pow(1.-cameraPosition.y/dst,4.);
 float g=.83+.16*pat+(.44*grain+.24*fine)*f;
 vec3 diffuse=vec3(.051,.058,.087)*g;
 float lampZ=mod(p.z+7.5,15.)-7.5;
 diffuse+=vec3(.087,.043,.02)*exp(-.18*lampZ*lampZ)*g;
 float car=abs(lateral-.65);
 diffuse+=vec3(.42,.31,.18)*exp(-.16*pow(abs(p.z+44.),2.)-1.2*car*car)*g;
 vec3 c=mix(diffuse,diffuse*.47,wet)+mirror*fres*mix(.24,.95,wet)*g;
 // Cast-iron covers integrated in the asphalt, never overlaid as coplanar discs.
 vec2 cover=vec2(lateral-.38,mod(p.z+5.,12.)-6.);
 float radius=length(cover),edge=fwidth(radius)+.0002;
 float plate=1.-smoothstep(.343-edge,.343+edge,radius);
 vec2 tread=fract(mat2(.8,-.6,.6,.8)*cover*28.);
 float raised=step(.22,min(tread.x,tread.y))*(1.-smoothstep(2.,9.,dst));
 float rim=smoothstep(.009+edge,.012+edge,abs(radius-.31));
 vec3 iron=(vec3(.135,.14,.148)*(1.-rim)+vec3(.037,.034,.031)*(1.+raised*.75))*g+mirror*fres*.43;
 c=mix(c,iron,plate);
 vec2 chassis=(q-vec2(.19,-48.))/vec2(.85,1.73);
 c*=.24+.76*smoothstep(.82,1.27,length(chassis));
 c*=1.-.66*fissure*f;c*=1.-.55*smoothstep(1.65,2.06,abs(lateral));
 gl_FragColor=vec4(mix(c,vec3(.23,.19,.27),smoothstep(17.,93.,dst)),1.);}`});
 ribbon(-2.05,2.05,0,0,asphalt);
 const grey=new T.MeshStandardMaterial({color:0x77736c,side:T.DoubleSide}),dark=new T.MeshStandardMaterial({color:0x252933,side:T.DoubleSide});
 const grates=new T.InstancedMesh(new T.BoxGeometry(.17,.022,.037),dark,1800);let k=0;
 for(const s of [-1,1]){
 const band=(a,b,y,h,m)=>ribbon(s*a,s*b,y,h,m);
 band(2.05,2.10,.004,.004,grey);band(2.1,2.1,.004,-.115,grey);band(2.1,2.27,-.115,-.115,dark);
 band(2.27,2.27,-.115,.01,grey);band(2.27,11,.01,.01,grey);
 for(let i=0;i<11;i++)for(let j=-12;j<=12;j++){
 const z=6-i*8+j*.075;grates.setMatrixAt(k++,new T.Matrix4().makeTranslation(center(z)+s*2.185,-.003,z));}}
 grates.count=k;roadGroup.add(grates);return roadGroup;
}
