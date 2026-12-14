// A high dynamic range painted-light sky. Sample the storm volume once, not once per frame.
export function sky(T,renderer,scene,type){
 const skyScene=new T.Scene(), mat=new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 ray;
 float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise(vec3 p){
 vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 vec3 x=vec3(1,0,0),y=x.zxy,z=x.yzx;
 return mix(mix(mix(hash(i),hash(i+x),f.x),mix(hash(i+y),hash(i+x+y),f.x),f.y),
 mix(mix(hash(i+z),hash(i+x+z),f.x),mix(hash(i+y+z),hash(i+1.),f.x),f.y),f.z);}
 float cloud(vec3 p){
 float a=noise(p*1.45)*.58+noise(p*3.1)*.24+noise(p*7.)*.115+noise(p*16.)*.055+noise(p*37.)*.027;
 float shape=length((p-vec3(-1.8,2.3,-7.))*vec3(.33,.44,.33));
 return smoothstep(.50,.66,a+.35*max(0.,1.-shape)-max(0.,p.y-3.)*.095)*smoothstep(.32,1.,p.y);}
 void main(){
 vec3 d=normalize(ray),sun=normalize(vec3(-.16,.115,-1.));
 float h=max(0.,d.y),s=max(0.,dot(d,sun));
 vec3 base=mix(vec3(.9,.4,.32),vec3(.185,.186,.48),smoothstep(0.,.32,h));
 base=mix(base,vec3(.047,.115,.33),smoothstep(.22,.79,h));
 base+=vec3(1.51,.53,.15)*pow(s,27.)+vec3(6.,3.,.85)*pow(s,350.);
 float vis=1.; vec3 col=vec3(0.);
 for(int i=0;i<44;i++){
 vec3 p=d*(2.+float(i)*.245);
 float a=cloud(p);
 if(a>0.01){
 float sunlit=clamp((a-cloud(p+sun*.26))*.82+.29,0.,1.);
 vec3 c=mix(vec3(.11,.115,.245),vec3(.45,.245,.36),s);
 c+=vec3(1.93,.66,.29)*sunlit*pow(s,4.);
 float op=a*.41; col+=vis*op*c;vis*=1.-op;if(vis<.025)break;}}
 vec3 result=mix(base,col+base*vis,smoothstep(.04,.26,h));
 gl_FragColor=vec4(mix(vec3(.05,.046,.055),result,smoothstep(-.15,.008,d.y)),1.);}`});
 skyScene.add(new T.Mesh(new T.BoxGeometry(10,10,10),mat));
 const rt=new T.WebGLCubeRenderTarget(innerWidth<700?256:512,{type,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 new T.CubeCamera(.1,20,rt).update(renderer,skyScene);
 scene.background=rt.texture;const gen=new T.PMREMGenerator(renderer);
 scene.environment=gen.fromCubemap(rt.texture).texture;scene.environmentIntensity=.42;gen.dispose();mat.dispose();
}
