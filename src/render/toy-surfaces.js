import * as THREE from '../../vendor/three.module.js';

/**
 * Painted ground, in place of photographs.
 *
 * The town's crazy paving and lawn were photographed surfaces: dark, contrasty and
 * busy, which read as a real street rather than a toy town. These are drawn instead —
 * soft stones with pale grout, and an even lawn with a faint mown weave — so the
 * ground is a bright, calm floor for the residents, the way a life-sim island is.
 * Both tile seamlessly and are generated once, then shared.
 */
const cache=new Map();
const hash=(x,y,s=0)=>{const n=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return n-Math.floor(n);};

function finish(key,data,size){
 const map=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
 map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;map.generateMipmaps=true;
 map.anisotropy=8;map.userData.sharedAsset=true;map.needsUpdate=true;
 cache.set(key,map);return map;
}

/**
 * Footway pavers, the way a 1990s Japanese town relaid its pavements: small
 * interlocking concrete blocks in a running bond, mostly pale grey with the odd
 * warmer block, each with a soft bevel and a fine joint. This replaces the crazy
 * paving, whose stones read about a metre across at street level and made the ground
 * the loudest thing in every shot (docs/AMPLIFY-AUDIT.md, §1). Near-neutral, so the
 * material colour sets the tone. At the usual 3 m repeat a block is 30 x 15 cm.
 */
export function paintedPaving(size=256){
 if(cache.has('paving'))return cache.get('paving');
 const cols=10,rows=20,data=new Uint8Array(size*size*4);
 const tints=[[232,231,226],[226,225,221],[238,236,231],[229,226,220],[236,226,218]];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const v=y/size*rows,row=Math.floor(v),u=x/size*cols+(row%2?.5:0),col=Math.floor(u)%cols;
  const fu=u-Math.floor(u),fv=v-row;
  const edge=Math.min(fu,1-fu,(fv)*.5,(1-fv)*.5);
  const joint=1-THREE.MathUtils.smoothstep(edge,.02,.045);
  const tone=hash(col,row,3),c=tints[tone>.92?4:Math.floor(tone*4)];
  const bevel=.95+.05*THREE.MathUtils.smoothstep(edge,.03,.12);
  const speck=(hash(x,y,9)-.5)*5;
  const i=(y*size+x)*4;
  for(let k=0;k<3;k++)data[i+k]=Math.round(THREE.MathUtils.clamp(THREE.MathUtils.lerp(c[k]*bevel+speck,150,joint*.55),0,255));
  data[i+3]=255;
 }
 return finish('paving',data,size);
}

/**
 * Lawn: near white, so the material's tint sets the green, with broad soft patches,
 * mowing stripes and a faint diagonal weave rather than photographed blades and bare
 * earth. The patch contrast is what stops a park lawn reading as one flat saturated
 * plane at gameplay distance (island audit, 11 December 2026): sun-dried warm patches
 * and deeper green hollows, still anime-clean.
 */
export function paintedTurf(size=256){
 if(cache.has('turf'))return cache.get('turf');
 const data=new Uint8Array(size*size*4);
 const smooth=(x,y,f,s)=>{
  const X=x*f,Y=y*f,ix=Math.floor(X),iy=Math.floor(Y);let a=X-ix,b=Y-iy;a=a*a*(3-2*a);b=b*b*(3-2*b);
  const h=(i,j)=>hash(((i%f)+f)%f,((j%f)+f)%f,s);
  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(h(ix,iy),h(ix+1,iy),a),THREE.MathUtils.lerp(h(ix,iy+1),h(ix+1,iy+1),a),b);
 };
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size;
  const patch=smooth(u,v,4,1)*.6+smooth(u,v,8,2)*.4;
  const weave=Math.sin((u+v)*Math.PI*8)*.5+.5;
  // Mowing stripes: a mower's pass and back, soft-edged so they read as care, not a chequerboard.
  const stripe=Math.sin(u*Math.PI*4)*.5+.5;
  const blade=hash(x,y,5);
  const light=178+patch*38+weave*6+stripe*9+(blade>.93?12:0)-(blade<.05?11:0);
  // Where the patch runs dry the green warms (more red, less blue); in the hollows it cools.
  const dry=Math.max(0,patch-.62)*90,cool=Math.max(0,.38-patch)*40;
  const i=(y*size+x)*4;
  data[i]=Math.round(Math.min(255,light*.96+dry));data[i+1]=Math.round(Math.min(255,light));data[i+2]=Math.round(Math.max(0,light*.88-dry*.7+cool));data[i+3]=255;
 }
 return finish('turf',data,size);
}

/**
 * Asphalt, painted: a calm blue-grey with fine aggregate speckle and a few soft
 * darker patches where the road has been dug up and made good, which every Japanese
 * street of the 1990s had. Mid-light rather than near-black, so the ramp still has
 * room to put a shadow on it and the cel line reads against it. Near-neutral, so the
 * material colour sets the final grey.
 */
export function paintedAsphalt(size=256){
 if(cache.has('asphalt'))return cache.get('asphalt');
 const data=new Uint8Array(size*size*4);
 const smooth=(x,y,f,s)=>{
  const X=x*f,Y=y*f,ix=Math.floor(X),iy=Math.floor(Y);let a=X-ix,b=Y-iy;a=a*a*(3-2*a);b=b*b*(3-2*b);
  const h=(i,j)=>hash(((i%f)+f)%f,((j%f)+f)%f,s);
  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(h(ix,iy),h(ix+1,iy),a),THREE.MathUtils.lerp(h(ix,iy+1),h(ix+1,iy+1),a),b);
 };
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size;
  const patch=smooth(u,v,3,4);
  // A made-good patch: a hard-edged darker rectangle-ish blob, as painted.
  const repair=patch>.78?-14:0;
  const grain=hash(x,y,7),speck=grain>.9?16:grain<.06?-12:0;
  const light=204+smooth(u,v,6,5)*10+repair+speck;
  const i=(y*size+x)*4;
  data[i]=Math.round(light*.97);data[i+1]=Math.round(light*.98);data[i+2]=Math.round(Math.min(255,light*1.02));data[i+3]=255;
 }
 return finish('asphalt',data,size);
}

/**
 * Poured concrete, painted: pale and even, with the saw-cut joints of 2 m bays, a few
 * hairline cracks and the faint mottling of salt spray. It replaces a photographed
 * concrete that read as a real quay under a drawn town. Near-white, so the material
 * colour sets the grey. At a 2 m repeat one tile is one bay.
 */
export function paintedConcrete(size=256){
 if(cache.has('concrete'))return cache.get('concrete');
 const data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size;
  const edge=Math.min(u,1-u,v,1-v),joint=1-THREE.MathUtils.smoothstep(edge,.004,.012);
  const mottle=(Math.sin(u*9.1+Math.sin(v*5.3)*1.7)+Math.sin(v*7.7+u*3.1))*2.2;
  const crack=Math.abs(v-.62-Math.sin(u*14)*.03)<.0035&&u>.18&&u<.55?-28:0;
  const speck=(hash(x,y,11)-.5)*7;
  const light=236+mottle+speck+crack-joint*48;
  const i=(y*size+x)*4;
  data[i]=data[i+1]=Math.round(THREE.MathUtils.clamp(light,0,255));data[i+2]=Math.round(THREE.MathUtils.clamp(light-2,0,255));data[i+3]=255;
 }
 return finish('concrete',data,size);
}

/**
 * Quay concrete, painted: the working harbour's own finish, heavier than a footway's.
 * One tile is 8 m — sixteen 2 m bays, each poured its own day and so its own tone,
 * saw-cut joints between them, salt mottling, a few soft oil and rust stains where
 * boats and trucks work, and tyre scuffs arcing through. At a 2 m repeat the old
 * concrete read as huge pale slabs with nothing on them (island audit, 11 December
 * 2026); the bay-to-bay tone change is the break an anime background painter would
 * put in, kept clean rather than grungy. Near-neutral, so the rulebook's quay
 * colour sets the grey. Tiles seamlessly: stains and scuffs wrap.
 */
export function paintedQuay(size=512){
 if(cache.has('quay'))return cache.get('quay');
 const data=new Uint8Array(size*size*4);
 // Soft stains in tile space [u, v, radius, strength, warm]: oil by a berth, rust
 // weeping from a fitting, a pale salt bloom. Drawn with wrap so the tile seams.
 const stains=[[.18,.3,.09,26,0],[.66,.78,.07,20,.5],[.84,.22,.055,30,.8],[.42,.58,.11,-12,0],[.05,.86,.06,18,.3],[.55,.08,.05,22,0]];
 const wrapDist=(a,b)=>{const d=Math.abs(a-b);return Math.min(d,1-d);};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size;
  // The bay this pixel was poured in, and its tone.
  const bayX=Math.floor(u*4),bayY=Math.floor(v*4),bayTone=(hash(bayX,bayY,23)-.5)*17;
  const fu=u*4-bayX,fv=v*4-bayY,edge=Math.min(fu,1-fu,fv,1-fv);
  const joint=1-THREE.MathUtils.smoothstep(edge,.006,.02);
  // A wider, darker expansion joint down the tile's middle lines (every 4 m).
  const exp=Math.min(wrapDist(u,.5),wrapDist(v,.5)),expansion=1-THREE.MathUtils.smoothstep(exp,.002,.008);
  const mottle=(Math.sin(u*23.1+Math.sin(v*13.7)*1.9)+Math.sin(v*19.3+u*7.9))*2.6;
  const crack=(Math.abs(v-.31-Math.sin(u*31)*.012)<.0016&&u>.55&&u<.83)||(Math.abs(u-.72-Math.sin(v*27)*.01)<.0016&&v>.08&&v<.34)?-30:0;
  let stain=0,warm=0;
  for(const [su,sv,r,strength,w] of stains){
   const d=Math.hypot(wrapDist(u,su),wrapDist(v,sv)),fall=Math.max(0,1-d/r);
   stain-=strength*fall*fall;warm+=w*strength*fall*fall;
  }
  // Two tyre scuffs arcing through the tile, as a truck turning on the quay leaves.
  const scuff=(cx,cy,rad)=>{const d=Math.abs(Math.hypot(wrapDist(u,cx),wrapDist(v,cy))-rad);return Math.max(0,1-d/.012)*-13;};
  const speck=(hash(x,y,29)-.5)*9+(hash(x>>2,y>>2,31)-.5)*7;
  const light=224+bayTone+mottle+speck+crack+stain+scuff(.12,.95,.34)+scuff(.92,.1,.28)-joint*52-expansion*34;
  const i=(y*size+x)*4;
  data[i]=Math.round(THREE.MathUtils.clamp(light+warm*.55,0,255));
  data[i+1]=Math.round(THREE.MathUtils.clamp(light+warm*.18,0,255));
  data[i+2]=Math.round(THREE.MathUtils.clamp(light-3-warm*.3,0,255));data[i+3]=255;
 }
 return finish('quay',data,size);
}

/**
 * Crushed stone and coral, raked, painted: near-white grit with darker and paler grains and the soft streaks a rake
 * leaves, for the ground generator's loose classes (world/ground-build.js: Nishi-machi's coral yards, Kitahama's coral
 * pads, the school's rolled paths, the grove's gravel). Near-neutral, so the rulebook's colour sets the tone
 * (world/ground-standard.js). Tiles seamlessly; at a 2 m repeat a grain is a centimetre or two.
 */
export function paintedGrit(size=256){
 if(cache.has('grit'))return cache.get('grit');
 const data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size;
  const rake=Math.sin((v+Math.sin(u*Math.PI*2)*.015)*Math.PI*36)*3.4;
  const g=hash(x,y,13),grain=g>.94?-38:g>.88?-18:g<.05?14:0;
  const mottle=(Math.sin(u*Math.PI*4+Math.cos(v*Math.PI*2)*1.3)+Math.sin(v*Math.PI*6))*4.2;
  // A few larger pale and dark stones among the grit, so a rolled park path is not one flat sand plane.
  const stone=hash(x>>2,y>>2,19),stones=stone>.93?-24:stone<.06?18:0;
  const light=220+rake+grain+mottle+stones+(hash(x>>1,y>>1,17)-.5)*11;
  const i=(y*size+x)*4;
  data[i]=Math.round(THREE.MathUtils.clamp(light,0,255));data[i+1]=Math.round(THREE.MathUtils.clamp(light-1,0,255));data[i+2]=Math.round(THREE.MathUtils.clamp(light-4,0,255));data[i+3]=255;
 }
 return finish('grit',data,size);
}
