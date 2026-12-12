import {illustrate} from './sakura-illustrations.js';
import {SAKURA_ISLANDS} from './sakura-shell.js';
import {FRONT_ENDCAPS} from './sakura-layout.js';
import {refreshSakuraPrint} from './sakura-print.js';
import {mergeGeometries} from '../../../vendor/BufferGeometryUtils.js';
import {FURNITURE_HEIGHTS} from '../furniture-standards.js';
import {addOwnedCharacter} from '../../people/owned-characters.js';
import {addSakuraFlyer} from '../sakura-flyers.js';
import * as THREE from '../../../vendor/three.module.js';
import {SLIDING_DOOR,buildSlidingLeaves,doorState,stepDoor} from '../sliding-door.js';
import {createShopProduct} from '../../commerce/shop-product.js';
import {buildSakuraBackroom} from './sakura-backroom.js';
import {buildSakuraRestroom} from './sakura-restroom.js';

/**
 * The things that make Sakura somebody's shop rather than a set.
 *
 * - Jaga-bō, KOGANE crisps' mascot: a lumpy potato with one big googly eye, one small
 *   one, a crooked grin and a single tooth, on a plinth by the door with a bag of crisps.
 *   He bobs, his pupils rattle, and you can pat him.
 * - On the shop floor: the "assistant manager" (Thuan's plant by the door, with its name
 *   tag), an umbrella stand, a beckoning cat and a charity box on the counter.
 * - The office's own things (the desk, the fridge and TV, the cork board) are sakura-small-office.js's.
 * - In the storage room: cardboard stand-ups from old campaigns leaning on the back wall
 *   either side of the delivery door (x 2.86..4.4, kept clear),
 *   a hand truck, a mop and bucket, stacked crates and a step ladder. The stocked rack,
 *   noticeboard, exit sign and delivery pieces are in sakura-backroom.js.
 *
 * All plain geometry and small canvas prints. Positions are in the shop's own frame
 * (sakura-layout.js): shop floor z -3.99..3.88, back room behind it, office to the east.
 */
const MARU='"Hiragino Maru Gothic ProN","M PLUS Rounded 1c","Yu Gothic","Noto Sans CJK JP",sans-serif';
// Older Safari has no roundRect; a plain rectangle is a fine stand-in there.
const ensureRoundRect=ctx=>{if(ctx&&!ctx.roundRect)ctx.roundRect=(x,y,w,h)=>ctx.rect(x,y,w,h);return ctx;};
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(ensureRoundRect(c.getContext('2d')),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
const text=(ctx,s,x,y,size,colour,align='center')=>{ctx.fillStyle=colour;ctx.font=`bold ${size}px ${MARU}`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y);};
const std=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.7,...extra});

function kit(parent,name){
 const group=new THREE.Group();group.name=name;parent.add(group);
 const mesh=(geometry,material,x,y,z,label=name)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.name=label;group.add(m);return m;};
 const box=(w,h,d,x,y,z,color,label)=>mesh(new THREE.BoxGeometry(w,h,d),typeof color==='number'?std(color):color,x,y,z,label);
 const print=(tex,w,h,x,y,z,yaw=0,label=name+' print')=>{const m=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,roughness:.9,side:THREE.DoubleSide,transparent:true,alphaTest:.05,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),x,y,z,label);m.rotation.y=yaw;return m;};
 return {group,mesh,box,print};
}

/** Jaga-bō, drawn flat: for the stand-ups, the office board and his speech card. */
export function drawJagabo(ctx,cx,cy,s){
 ctx.save();ctx.translate(cx,cy);ctx.scale(s,s);
 ctx.fillStyle='#e8b95c';ctx.strokeStyle='#6b4a1c';ctx.lineWidth=6;
 ctx.beginPath();for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,r=1+.07*Math.sin(a*5)+.04*Math.cos(a*3);ctx.lineTo(Math.cos(a)*90*r,Math.sin(a)*110*r);}ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#c8913f';for(const [x,y,r] of [[-50,40,8],[40,70,6],[55,-60,7],[-30,-80,5]]){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
 ctx.fillStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(-30,-25,30,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(35,-15,18,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.fillStyle='#222';ctx.beginPath();ctx.arc(-18,-15,12,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(30,-22,8,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#6b2a1c';ctx.lineWidth=6;ctx.beginPath();ctx.arc(5,25,40,.15*Math.PI,.85*Math.PI);ctx.stroke();
 ctx.fillStyle='#fff';ctx.fillRect(0,58,14,14);ctx.strokeRect(0,58,14,14);
 ctx.fillStyle='#f07a8a';ctx.beginPath();ctx.ellipse(-12,66,10,7,0,0,Math.PI);ctx.fill();
 ctx.restore();
}

// ============================================================ Jaga-bō, in the round
// By the west window between the magazine rack and the assistant manager: he stood at
// (2.25, 3.05), square in the walk from the door to the till.
export const MASCOT=Object.freeze({x:-2.45,z:3.16,r:.36});
function buildMascot(parent,anchor,action){
 const {group,mesh,box}=kit(parent,'Jaga-bo mascot');
 group.position.set(MASCOT.x,0,MASCOT.z);group.rotation.y=Math.PI*.92;
 // Plinth: a pink drum with the brand on it.
 mesh(new THREE.CylinderGeometry(.34,.38,.22,24),std(0xf06b9a),0,.11,0,'Jaga-bo plinth');
 mesh(new THREE.CylinderGeometry(.36,.36,.03,24),std(0xffffff),0,.235,0,'Jaga-bo plinth rim');
 const body=new THREE.Group();body.position.y=.25;group.add(body);
 // The potato: a lumpy egg, knobbly in a fixed, friendly way.
 const g=new THREE.SphereGeometry(.3,32,24),p=g.attributes.position,v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const lump=1+.06*Math.sin(v.x*7+1)*Math.cos(v.y*5)+.04*Math.sin(v.z*9+v.y*3);v.multiplyScalar(.3*lump);p.setXYZ(i,v.x*1.0,v.y*1.25,v.z*.9);}
 g.computeVertexNormals();
 const potato=new THREE.Mesh(g,std(0xe8b95c,{roughness:.85}));potato.position.y=.4;potato.name='Jaga-bo body';body.add(potato);
 for(const [x,y,z,r] of [[.17,.55,.19,.03],[-.2,.28,.17,.025],[.1,.18,.24,.02],[-.12,.62,.2,.018]]){const s=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),std(0xb9853a));s.position.set(x,y,z);s.scale.z=.35;s.lookAt(x*3,y,z*3);body.add(s);}
 // Googly eyes, mismatched, each pupil loose inside its eye.
 const eyes=[];
 for(const [x,y,r] of [[-.1,.55,.085],[.1,.6,.055]]){
  const white=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),std(0xffffff,{roughness:.3}));white.position.set(x,y,.24);white.scale.z=.55;body.add(white);
  const pupil=new THREE.Mesh(new THREE.SphereGeometry(r*.45,12,8),std(0x111111,{roughness:.2}));pupil.position.set(x,y,.24+r*.5);pupil.scale.z=.4;body.add(pupil);
  eyes.push({pupil,x,y,r,phase:x*10});
 }
 // A crooked grin, one tooth, a bit of tongue.
 const grin=new THREE.Mesh(new THREE.TorusGeometry(.09,.012,6,20,Math.PI*.75),std(0x6b2a1c));grin.position.set(.01,.42,.265);grin.rotation.set(0,0,Math.PI*1.12);body.add(grin);
 const tooth=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,.012),std(0xffffff));tooth.position.set(.02,.345,.275);tooth.rotation.z=.15;body.add(tooth);
 const tongue=new THREE.Mesh(new THREE.SphereGeometry(.028,10,6),std(0xf07a8a));tongue.position.set(-.035,.35,.265);tongue.scale.set(1.2,.7,.5);body.add(tongue);
 // A single crisp for a hat, jauntily.
 const crisp=new THREE.Mesh(new THREE.SphereGeometry(.09,16,8,0,Math.PI*2,0,Math.PI*.35),std(0xf2cf6b,{side:THREE.DoubleSide}));crisp.position.set(.05,.8,0);crisp.rotation.set(.3,0,-.4);body.add(crisp);
 // Stubby arms; the right one holds up a bag of KOGANE.
 const arm=std(0xd9a24e);
 const left=new THREE.Mesh(new THREE.CapsuleGeometry(.03,.16,4,8),arm);left.position.set(-.3,.4,.05);left.rotation.z=-1.1;body.add(left);
 const right=new THREE.Mesh(new THREE.CapsuleGeometry(.03,.16,4,8),arm);right.position.set(.29,.5,.08);right.rotation.z=.5;body.add(right);
 const bag=createShopProduct('chips');bag.scale.setScalar(1.3);bag.position.set(.36,.52,.12);bag.rotation.set(0,-.4,-.25);body.add(bag);
 // Red trainers.
 for(const s of [-1,1]){const shoe=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),std(0xd7263d));shoe.position.set(s*.1,.03,.05);shoe.scale.set(1,.55,1.5);body.add(shoe);}
 // His speech card, on a stick in the plinth.
 const card=canvasTex(512,320,(ctx,w,h)=>{ctx.fillStyle='#ffffff';ctx.beginPath();ctx.roundRect(8,8,w-16,h-60,40);ctx.fill();ctx.beginPath();ctx.moveTo(90,h-54);ctx.lineTo(70,h-8);ctx.lineTo(150,h-54);ctx.fill();ctx.strokeStyle='#f06b9a';ctx.lineWidth=10;ctx.beginPath();ctx.roundRect(8,8,w-16,h-60,40);ctx.stroke();
  text(ctx,"Quickly Happiness!",w/2,70,48,'#d7263d');text(ctx,"KOGANE Potato",w/2,140,56,'#6b4a1c');text(ctx,"Usushio ¥100",w/2,210,40,'#f06b9a');});
 const stick=mesh(new THREE.CylinderGeometry(.008,.008,1.1,6),std(0x888888),-.3,.75,-.05,'Jaga-bo card stick');
 const sign=mesh(new THREE.PlaneGeometry(.5,.31),new THREE.MeshBasicMaterial({map:card,transparent:true,side:THREE.DoubleSide,toneMapped:false}),-.3,1.4,-.04,'Jaga-bo speech card');
 void stick;void sign;void box;
 anchor([MASCOT.x,1.0,MASCOT.z],'Pat Jaga-bō, the KOGANE mascot',()=>action('inspect',"Jagabo · Jaga-bō",
  'KOGANE crisps’ mascot, on loan from the rep who delivers the crisps. One eye is bigger than the other; the rep swears it was designed that way.\n\nYou pat his head. His pupils rattle round and settle looking in two different directions. Thuan, from the till: "Be gentle. He is the only one here who works harder than the assistant manager."'));
 let wobble=0;
 return {
  pat(){wobble=1;},
  tick(time,dt=.016){
   wobble=Math.max(0,wobble-dt*.8);
   body.position.y=.25+Math.abs(Math.sin(time*2.2))*.025;
   body.rotation.z=Math.sin(time*1.7)*.05+Math.sin(time*18)*.08*wobble;
   for(const e of eyes){e.pupil.position.x=e.x+Math.sin(time*3.1+e.phase)*e.r*.3;e.pupil.position.y=e.y+Math.cos(time*2.3+e.phase*2)*e.r*.25;}
  },
 };
}

// ================================================================ the shop floor
// Kept inside the glass (local z 3.61 is the window): it used to push its leaves out
// through the pane onto the street.
export const PLANT=Object.freeze({x:-1.35,z:3.18});
function buildShopFloor(parent,anchor,action){
 const {group,mesh,box,print}=kit(parent,'Sakura lived-in');
 // A little screen-printed ferry scene on the long wall beside the till.
 // Reuse the shop's existing mascot for the hand-lettered aisle cards.
 const ink='#213f4d',paper='#fff1cd',red='#bc4438';
 const sea=canvasTex(960,480,(c,w,h)=>{
  const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b);};
  const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
  rect(0,0,w,h,paper);rect(14,14,932,452,'#ffc079');disc(730,187,115,'#ffe9ac');
  for(let i=0;i<60;i++)rect(14+i*15.54,190+25*Math.sin(i*.18)+8*Math.cos(i*.52),16,112,'#608783');
  rect(14,232,932,234,'#29888d');
  for(let i=0;i<48;i++)rect(24+(i*137)%834,243+(i*53)%213,24+(i*11)%59,4,i%2?paper:'#75c3ad');
  rect(362,166,52,84,red);rect(362,163,52,17,ink);rect(469,132,6,95,ink);rect(447,148,49,6,ink);
  rect(305,233,324,49,paper);rect(428,194,133,40,paper);rect(417,188,154,9,ink);
  for(let i=0;i<9;i++)rect(329+32*i,244,20,19,ink);
  for(let i=0;i<4;i++)rect(444+28*i,204,17,18,ink);
  c.fillStyle=ink;c.beginPath();c.moveTo(246,279);c.lineTo(710,266);c.lineTo(660,320);c.lineTo(285,320);c.closePath();c.fill();
  rect(274,323,405,7,paper);
  text(c,'おかえりなさい',257,75,54,ink);
  rect(101,371,758,70,paper);text(c,'港町  •  SAKURA SHŌTEN  •  さくら商店',480,407,36,red);
 });
 illustrate(sea,'minato',[2,692,1250,560]);
 // The stockroom door rests open up to z -2.97. Leave room to see
 // the whole print from the cooler as well as standing in front of it.
 const centre=-2.08;
 box(.04,.735,1.43,4.54,1.56,centre,0x855536,'Ferry print frame');
 print(sea,1.38,.69,4.511,1.56,centre,-Math.PI/2,'Welcome home to Minato');
 anchor([4.1,1.42,centre],'Look at the ferry print',()=>action('inspect','Welcome home','Thuan knows which boat it is by the sound of the engine. When the late one comes in, she can put the kettle on and have a cup ready by the time the crew reach the shop.'));
 for(const [id,title,sub,colour] of [
  ['east','毎日のくらし','DAILY ESSENTIALS','#267d8d'],
  ['middle','おやつの時間','SNACK TIME',red],
  ['west','いただきます','PANTRY','#a4472a']]){
  const R=SAKURA_ISLANDS[id],z=R.z+R.d/2;
  if([SAKURA_ISLANDS.endcap,...FRONT_ENDCAPS].some(E=>Math.abs(R.x-E.x)<E.w/2+.1&&Math.abs(z-E.z)<E.d/2+.25))continue;
  const art=canvasTex(400,464,(c,w,h)=>{
   c.fillStyle=paper;c.fillRect(0,0,w,h);c.fillStyle=colour;c.fillRect(10,10,w-20,h-20);
   for(let i=0;i<20;i++){c.fillStyle='#ffda89';c.beginPath();c.arc(38+((i*71)%323),110+((i*97)%245),6,0,2*Math.PI);c.fill();}
   text(c,title,200,58,43,paper);drawJagabo(c,200,224,1.21);
   text(c,sub,200,403,30,paper);
  });
  if(id==='east')illustrate(art,'minato',[2,2,620,681]);
  const w=Math.min(.64,R.w-.15);
  print(art,w,w*1.16,R.x,.632,z+.012,0,'Jaga-bo aisle print');
  for(const s of [-1,1])box(.095,.031,.006,R.x+s*(w/2-.055),.63+w*.58,z+.018,0xf5dfaa,'Paper tape').rotation.z=s*.28;
 }
 // The assistant manager: a rubber plant (Ficus elastica) in a glazed pot on a saucer.
 // Three stems of different heights, each with broad glossy leaves set alternately up
 // it, held out and up the way a healthy one holds them, older leaves lower and wider.
 const pot=std(0x2a6fb0,{roughness:.22,metalness:.05});
 mesh(new THREE.CylinderGeometry(.24,.2,.04,24),std(0x1f5a92,{roughness:.3}),PLANT.x,.02,PLANT.z,'Assistant manager saucer');
 mesh(new THREE.CylinderGeometry(.2,.15,.36,24),pot,PLANT.x,.22,PLANT.z,'Assistant manager pot');
 mesh(new THREE.TorusGeometry(.2,.02,8,24),pot,PLANT.x,.4,PLANT.z,'Assistant manager pot rim').rotation.x=Math.PI/2;
 mesh(new THREE.CylinderGeometry(.19,.19,.02,20),std(0x4a3220,{roughness:1}),PLANT.x,.38,PLANT.z,'Assistant manager soil');
 {
  const outline=new THREE.Shape();outline.moveTo(0,0);outline.bezierCurveTo(.07,.04,.075,.2,0,.27);outline.bezierCurveTo(-.075,.2,-.07,.04,0,0);
  const leafGeometry=new THREE.ShapeGeometry(outline,10);leafGeometry.rotateX(-Math.PI/2);
  const leafMat=std(0x2c6a36,{roughness:.28,side:THREE.DoubleSide}),young=std(0x4f9a4a,{roughness:.3,side:THREE.DoubleSide});
  const rib=std(0x9fc77a,{roughness:.5}),sheath=std(0xb8434a,{roughness:.5}),stemMat=std(0x5b6b3a);
  for(const [sx,sz,height,turn] of [[.03,.02,1.12,0],[-.07,.05,.86,1.3],[.06,-.06,.68,2.6]]){
   const x0=PLANT.x+sx,z0=PLANT.z+sz;
   mesh(new THREE.CylinderGeometry(.012,.018,height-.38,6),stemMat,x0,.38+(height-.38)/2,z0,'Assistant manager stem');
   const count=Math.round((height-.5)/.09);
   for(let i=0;i<count;i++){
    const t=i/(count-1||1),y=.5+(height-.5)*t,a=turn+i*2.4,size=1.25-t*.45;
    const pivot=new THREE.Group();pivot.position.set(x0,y,z0);pivot.rotation.y=a;group.add(pivot);
    const leaf=new THREE.Mesh(leafGeometry,i===count-1?young:leafMat);leaf.name='Assistant manager leaf';leaf.scale.setScalar(size);leaf.rotation.x=.25+t*.55;pivot.add(leaf);
    // The midrib stands through the blade, proud of it on both faces (resting 1 mm on it, it flickered with the blade).
    const vein=new THREE.Mesh(new THREE.BoxGeometry(.006,.006,.25*size),rib);vein.position.set(0,.0005,-.125*size);leaf.add(vein);
   }
   // The new leaf comes wrapped in a red sheath at the top of the stem.
   const bud=mesh(new THREE.ConeGeometry(.014,.08,6),sheath,x0,height+.04,z0,'Assistant manager sheath');bud.rotation.z=.15;
  }
 }
 const tag=canvasTex(256,128,(ctx,w,h)=>{ctx.fillStyle='#fff7df';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#d7263d';ctx.lineWidth=8;ctx.strokeRect(4,4,w-8,h-8);text(ctx,"Assistant Manager",w/2,h*.42,50,'#3b3f55');text(ctx,'ASST. MANAGER',w/2,h*.8,20,'#d7263d');});
 print(tag,.16,.08,PLANT.x,.28,PLANT.z+.155,0,'Assistant manager name tag');
 anchor([PLANT.x,.9,PLANT.z],'Say hello to the assistant manager',()=>action('inspect',"Assistant Manager · The assistant manager",
  'Thuan’s rubber plant, promoted for loyalty. Its name tag was laminated at the post office. It has never once counted the change correctly, but it has also never been late.'));
 // Umbrella stand by the door: a stainless rack with a ring for each umbrella and a drip
 // tray, the kind every shop put out in the rainy season. Three umbrellas were left in
 // it: a red one, a navy one, and the clear vinyl ¥500 one everybody owns.
 const U={x:1.2,z:3.22};
 {
  const steel=std(0xc9ced2,{metalness:.6,roughness:.3}),tray=std(0x8a9396,{metalness:.5,roughness:.4});
  mesh(new THREE.BoxGeometry(.52,.04,.24),tray,U.x,.02,U.z,'Umbrella stand tray');
  for(const sx of [-1,1])for(const sz of [-1,1])mesh(new THREE.CylinderGeometry(.01,.01,.52,6),steel,U.x+sx*.24,.28,U.z+sz*.1,'Umbrella stand post');
  for(const y of [.3,.52])for(const sz of [-1,1])mesh(new THREE.BoxGeometry(.5,.015,.015),steel,U.x,y,U.z+sz*.1,'Umbrella stand rail');
  for(let i=0;i<4;i++){const ring=mesh(new THREE.TorusGeometry(.045,.007,5,12),steel,U.x-.18+i*.12,.52,U.z,'Umbrella stand ring');ring.rotation.x=Math.PI/2;}
  const umbrella=(colour,i,lean,clear=false)=>{
   const g=new THREE.Group();g.position.set(U.x-.18+i*.12,.06,U.z);g.rotation.set(lean,0,lean*.6);g.name='Umbrella';group.add(g);
   const cloth=clear?std(0xeef4f6,{transparent:true,opacity:.55,roughness:.15}):std(colour,{roughness:.55});
   // The furled canopy: eight folds round the shaft, widest under the runner.
   const canopy=new THREE.Mesh(new THREE.CylinderGeometry(.035,.012,.6,8,1),cloth);canopy.position.y=.36;g.add(canopy);
   const strap=new THREE.Mesh(new THREE.CylinderGeometry(.037,.037,.03,8),clear?std(0xd8e2e6):std(new THREE.Color(colour).multiplyScalar(.7).getHex()));strap.position.y=.48;g.add(strap);
   const tip=new THREE.Mesh(new THREE.CylinderGeometry(.006,.004,.06,6),std(0x9aa1a4,{metalness:.5}));tip.position.y=.03;g.add(tip);
   const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.24,6),std(0x9aa1a4,{metalness:.5}));shaft.position.y=.78;g.add(shaft);
   const handle=new THREE.Mesh(new THREE.TorusGeometry(.04,.011,6,12,Math.PI),std(clear?0xe8e2d6:0x3a2a1e,{roughness:.4}));handle.position.set(.04,.9,0);handle.rotation.z=Math.PI;g.add(handle);
   const grip=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.09,8),handle.material);grip.position.y=.86;g.add(grip);
  };
  umbrella(0xd7263d,0,.05);umbrella(0x27304d,1,-.04);umbrella(0xffffff,3,.06,true);
 }
 // On the counter, Thuan's side: a beckoning cat and a charity box.
 // At the south end beyond the oden pot, clear of the clerk and customer sightline.
 const cat=addOwnedCharacter({parent:group,kind:'Maneki_neko_Colorful',height:.23,position:[4.84,FURNITURE_HEIGHTS.serviceCounter,3.66],yaw:-Math.PI/2});
 anchor([4.4,FURNITURE_HEIGHTS.serviceCounter+.2,3.66],'Look at Thuan’s lucky cat',()=>action('inspect','Maneki-neko · Lucky cat','Thuan keeps her colourful lucky cat beside the till. It welcomes every customer, from the first newspaper buyer to the last harbour worker of the evening.'));
 box(.1,.14,.08,4.9,FURNITURE_HEIGHTS.serviceCounter+.07,.2,0xffffff,'Charity box');
 const charity=canvasTex(256,256,(ctx,w,h)=>{ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);ctx.fillStyle='#7ccc4a';ctx.fillRect(0,0,w,70);text(ctx,"Donation box",w/2,36,44,'#ffffff');text(ctx,"Thank you",w/2,130,30,'#3b3f55');ctx.fillStyle='#3b3f55';ctx.fillRect(80,190,96,10);});
 print(charity,.075,.075,4.849,FURNITURE_HEIGHTS.serviceCounter+.08,.2,-Math.PI/2,'Charity box label');
 return {ready:cat.ready,tick(){},dispose:()=>cat.dispose()};
}


// ================================================================ the office door
/**
 * A panelled door in the office doorway (x 5.16..6.26, z -1.17). It is hinged on the
 * west jamb and swings into the office, flat against nothing, when Thuan or anyone
 * else comes within reach, and closes behind them. It has no collider: it is always
 * open by the time you get to it, so nobody is ever shut in or out.
 */
export const OFFICE_DOOR=Object.freeze({hingeX:5.16,z:-1.17,width:1.1,height:2.14,reach:1.35,openAngle:1.45});
function buildOfficeDoor(parent){
 const D=OFFICE_DOOR,pivot=new THREE.Group();pivot.name='Sakura office door';pivot.position.set(D.hingeX,0,D.z);parent.add(pivot);
 const leafMat=std(0xd8c7a2,{roughness:.62}),panelMat=std(0xcbb88f,{roughness:.66}),metal=std(0xb8b2a4,{metalness:.6,roughness:.3});
 const part=(w,h,d,x,y,z,m,label)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.name=label;pivot.add(o);return o;};
 const W=D.width,H=D.height;
 part(W,H,.04,W/2,H/2,0,leafMat,'Sakura office door leaf');
 // Two raised panels and a kick plate on each face, a lever handle on both sides.
 for(const s of [-1,1]){
  for(const [y,h] of [[1.52,.9],[.62,.72]])part(W-.26,h,.012,W/2,y,s*.024,panelMat,'Sakura office door panel');
  part(W-.08,.16,.006,W/2,.1,s*.023,metal,'Sakura office door kick plate');
  part(.04,.04,.05,W-.1,1.0,s*.04,metal,'Sakura office door handle');part(.14,.025,.025,W-.16,1.0,s*.065,metal,'Sakura office door handle');
 }
 let angle=0;
 return {pivot,get angle(){return angle;},
  /** points: [x,z] pairs in the shop's frame; dt in seconds. */
  update(dt,points=[]){
   const cx=D.hingeX+W/2,near=points.some(p=>p&&Math.hypot(p[0]-cx,p[1]-D.z)<D.reach);
   const target=near?D.openAngle:0,step=Math.min(1,dt*(near?6:3.5));
   angle+=(target-angle)*step;if(Math.abs(target-angle)<.002)angle=target;
   pivot.rotation.y=angle;
  }};
}

/**
 * The front door, seen from inside. The street storefront has the automatic sliding door
 * (storefront.js), but the street is drawn through the shop front with everything up to
 * the glass clipped away, so from inside there was an open hole where the door should be:
 * nobody could be seen to go out through it. These are its two glass leaves on the shop's
 * side, in the doorway between the jambs (x ±0.95 at the front): the town's standard sliding
 * door (world/sliding-door.js), the same leaves and the same motion as the street side's.
 */
export const FRONT_DOOR=Object.freeze({x:0,z:3.91,width:1.78,height:2.25,mat:[0,3.3]});
function buildFrontDoor(parent){
 const D=FRONT_DOOR,group=new THREE.Group();group.name='Sakura front door';group.position.set(D.x,0,D.z-.09);parent.add(group);
 const glass=new THREE.MeshStandardMaterial({color:0xcfe6e2,transparent:true,opacity:.14,roughness:.1,metalness:.05,depthWrite:false,side:THREE.DoubleSide});
 const rail=new THREE.Mesh(new THREE.BoxGeometry(D.width+.3,.1,.12),std(SLIDING_DOOR.frame,{roughness:.5}));rail.position.set(0,D.height+.06,0);rail.name='Sakura front door rail';group.add(rail);
 // The town's standard sliding door (world/sliding-door.js), the same as the street side's.
 const {place}=buildSlidingLeaves({parent:group,width:D.width,height:D.height,glazing:glass,travel:D.width/2-.1,offset:.025,name:'Sakura front door leaf'});
 const state=doorState();let held=false;
 return {group,get amount(){return state.amount;},
  /** Hold it at an amount (0 shut, 1 open) for a film's photographs; null lets people open it again. */
  set(value){held=value!==null&&value!==undefined;if(held){state.amount=Math.max(0,Math.min(1,+value||0));state.speed=0;place(state.amount);}},
  /** points: [x,z] pairs in the shop's frame; dt in seconds. */
  update(dt,points=[]){
   if(!(dt>0)||held)return;
   const near=points.some(p=>p&&Math.hypot(p[0]-D.mat[0],p[1]-D.mat[1])<SLIDING_DOOR.reach);
   stepDoor(state,dt,near);place(state.amount);
  }};
}

// The office's furnishings are sakura-small-office.js's (built by sakura-small-office-build.js).

// =============================================================== the storage room
/** Cardboard stand-ups, drawn on canvas and cut out by transparency. */
function standee(width,height,draw){
 return canvasTex(width,height,(ctx,w,h)=>{draw(ctx,w,h);});
}
function buildStorage(parent,anchor){
 const {group,mesh,box,print}=kit(parent,'Sakura storage life');
 const cardboard=0xc8a473;
 const cutouts=[
  // Jaga-bō, life-size-ish, holding a sign.
  [.8,1.3,2.35,-6.55,.1,standee(400,650,(ctx,w,h)=>{ctx.fillStyle='#d9b07a';ctx.beginPath();ctx.ellipse(w/2,h*.45,190,260,0,0,Math.PI*2);ctx.fill();drawJagabo(ctx,w/2,h*.42,1.55);ctx.fillStyle='#ffffff';ctx.fillRect(40,h-150,w-80,110);ctx.strokeStyle='#d7263d';ctx.lineWidth=8;ctx.strokeRect(40,h-150,w-80,110);text(ctx,"New release!",w/2,h-115,50,'#d7263d');text(ctx,"KOGANE Usushio",w/2,h-65,34,'#6b4a1c');})],
  // The cola campaign girl (an original drawing): big hair, a wink, a bottle.
  [.7,1.55,1.6,-6.6,-.08,standee(360,800,(ctx,w,h)=>{ctx.fillStyle='#d9b07a';ctx.beginPath();ctx.ellipse(w/2,h*.5,170,390,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#2a8fcc';ctx.beginPath();ctx.moveTo(90,380);ctx.lineTo(270,380);ctx.lineTo(300,700);ctx.lineTo(60,700);ctx.fill();
   ctx.fillStyle='#f6d2b0';ctx.beginPath();ctx.arc(w/2,240,95,0,Math.PI*2);ctx.fill();ctx.fillStyle='#1c1714';ctx.beginPath();ctx.arc(w/2,200,112,Math.PI*1.02,Math.PI*1.98);ctx.fill();ctx.fillRect(75,190,40,170);ctx.fillRect(245,190,40,170);
   ctx.strokeStyle='#1c1714';ctx.lineWidth=6;ctx.beginPath();ctx.arc(145,250,14,Math.PI,0);ctx.stroke();ctx.beginPath();ctx.moveTo(200,250);ctx.lineTo(228,245);ctx.stroke();ctx.fillStyle='#f07a8a';ctx.beginPath();ctx.arc(w/2,290,16,0,Math.PI);ctx.fill();
   ctx.fillStyle='#b63231';ctx.fillRect(250,420,40,110);ctx.fillStyle='#ffffff';ctx.fillRect(250,460,40,26);
   ctx.fillStyle='#ffffff';ctx.fillRect(40,720,w-80,60);text(ctx,"Sea Breeze Cola",w/2,750,40,'#b63231');})],
  // Tanabata star and a summer palm from past campaigns. (The star leans west of the beer crates, x 0.22 to 1.08, not in
  // them: at x 0.9 its strut stood through the bottles, a face of one in its plane; tests/sakura-surfaces.test.mjs.)
  [.75,.75,-.2,-6.62,.15,standee(400,400,(ctx,w,h)=>{ctx.fillStyle='#ffc93c';ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?80:190;ctx.lineTo(w/2+Math.cos(a)*r,h/2+Math.sin(a)*r);}ctx.fill();text(ctx,"Tanabata",w/2,h/2,64,'#d7263d');})],
  [.8,1.4,4.95,-6.45,-.2,standee(400,700,(ctx,w,h)=>{ctx.fillStyle='#8a5a30';ctx.fillRect(180,260,40,420);ctx.fillStyle='#57a52f';for(let i=0;i<7;i++){ctx.save();ctx.translate(200,260);ctx.rotate(-Math.PI/2+(i-3)*.45);ctx.beginPath();ctx.ellipse(0,-120,40,130,0,0,Math.PI*2);ctx.fill();ctx.restore();}ctx.fillStyle='#ffffff';ctx.fillRect(30,590,340,90);ctx.fillStyle='#2a8fcc';ctx.font=`bold 40px ${MARU}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText("夏だ！冷たいものどうぞ",w/2,635,320);})],
 ];
 for(const [w,h,x,z,tilt,tex] of cutouts){
  const front=print(tex,w,h,x,h/2+.02,z,0,'Cardboard stand-up');front.rotation.x=-.08;front.rotation.y=tilt;
  // The strut behind it, so it reads as cardboard from the side.
  const strut=box(.02,h*.6,.3,x,h*.3,z-.14,cardboard,'Cardboard stand-up strut');strut.rotation.y=tilt;
 }
 // A hand-written sorting guide over the hand truck and bundled board.
 const drawGuide=(c,w=768,h=392)=>{
  c.fillStyle='#275750';c.fillRect(0,0,w,h);
  text(c,'資源回収',384,61,64,'#ffde84');
  c.fillStyle='#e7e4c2';c.fillRect(36,105,696,4);
  for(const [i,label] of ['空きびん','段ボール','空き箱'].entries()){
   const x=136+248*i;
   c.strokeStyle='#ffefc9';c.lineWidth=5;
   if(i===0){
    for(const dx of [-28,28]){
     c.beginPath();c.moveTo(x+dx-10,143);c.lineTo(x+dx-10,174);c.lineTo(x+dx-21,192);c.lineTo(x+dx-21,252);c.lineTo(x+dx+21,252);c.lineTo(x+dx+21,192);c.lineTo(x+dx+10,174);c.lineTo(x+dx+10,143);c.closePath();c.stroke();
    }
    c.beginPath();c.arc(x+28,216,11,0,Math.PI);c.stroke();
    for(const dx of [21,33])c.fillRect(x+dx-2,206,4,5);
   }else if(i===1){
    for(let n=0;n<4;n++)c.strokeRect(x-70,178+n*18,140,17);
    for(const dx of [-44,44])c.fillRect(x+dx,166,7,96);
   }else{
    c.strokeRect(x-72,166,144,82);c.strokeRect(x-79,149,158,17);
    for(let n=-2;n<=2;n++)c.strokeRect(x+n*26-7,186,14,44);
   }
   text(c,label,x,300,35,'#fff5da');
   text(c,['BOTTLES','CARDBOARD','CRATES'][i],x,348,24,'#ffe899');
  }
 };
 const guide=canvasTex(768,392,drawGuide);
 refreshSakuraPrint(guide,drawGuide,'資源回収 空きびん 段ボール 空き箱');
 box(.038,.79,1.52,5.701,1.78,-5.24,0x855536,'Returns board frame');
 print(guide,1.46,.738,5.675,1.78,-5.24,-Math.PI/2,'Sorting guide');
 box(.102,.035,1.49,5.625,1.403,-5.24,0xa4724b,'Chalk ledge');
 box(.064,.046,.128,5.62,1.444,-4.76,0xbb8941,'Chalk eraser');
 anchor([4.55,1.33,-5.22],'Read the returns board',()=>action('inspect','Before the van comes','Bottles back in the yellow cases. Flatten the cartons and tie them twice. Stack the empty crates by colour. Someone has drawn a tiny smile on the last bottle.'));
 // Keep the entire delivery door clear. Park cleaning gear between the
 // hand truck and the returns, with the ladder folded along the partition.
 const stock=[];
 function piece(g,x,y,z,colour,angle=0){
  g.rotateX(angle);g.translate(x,y,z);g.deleteAttribute('uv');
  const c=new THREE.Color(colour),a=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<a.length;i+=3)c.toArray(a,i);
  g.setAttribute('color',new THREE.BufferAttribute(a,3));stock.push(g);
 }
 const slat=(w,h,d,x,y,z,c,a)=>piece(new THREE.BoxGeometry(w,h,d),x,y,z,c,a);
 const steel=0x9ca8a9;
 for(const side of [-1,1]){
  const z=-5+side*.19;
  slat(.038,1,.038,5.46,.57,z,0x354854);
  piece(new THREE.CylinderGeometry(.085,.085,.045,12),5.51,.086,z+side*.05,0x2a292c,Math.PI/2);
  piece(new THREE.CylinderGeometry(.035,.035,.057,10),5.51,.086,z+side*.05,steel,Math.PI/2);
 }
 for(const y of [.29,.66,1.05])slat(.035,.04,.342,5.46,y,-5,steel);
 slat(.315,.025,.44,5.31,.026,-5,steel);
 const bx=4.96,bz=-5.66;
 mesh(new THREE.CylinderGeometry(.157,.125,.29,16,1,true),std(0xe3aa38,{side:THREE.DoubleSide}),bx,.146,bz,'Mop bucket');
 piece(new THREE.TorusGeometry(.157,.012,6,16),bx,.29,bz,0xbc7529,Math.PI/2);
 piece(new THREE.CylinderGeometry(.143,.143,.01,16),bx,.2,bz,0x7d978c);
 const mop=mesh(new THREE.CylinderGeometry(.014,.014,1.3,8),std(0x9b7650),bx+.065,.74,bz,'Mop');mop.rotation.z=-.16;
 for(let i=0;i<3;i++){
  const c=[0xb4473b,0x386585,0x498069][i],x=1.64+i*.012,z=-6.325,y=.002+i*.276;
  slat(.444,.022,.34,x,y+.011,z,c);
  for(const a of [-1,1]){
   for(const b of [-1,1])slat(.03,.254,.03,x+a*.206,y+.149,z+b*.154,c);
   for(const h of [.052,.117,.247]){
    slat(.38,.044,.022,x,y+h,z+a*.155,c);
    slat(.022,.044,.278,x+a*.207,y+h,z,c);
   }
   for(const b of [-1,1])slat(.023,.2,.018,x+b*.112,y+.122,z+a*.15,c);
  }
 }
 for(const side of [-1,1]){
  const x=2.57+side*.182;
  slat(.043,1.27,.055,x,.637,-4.23,steel,-.095);
  slat(.05,.07,.07,x,.038,-4.173,0x414547);
  piece(new THREE.CylinderGeometry(.038,.038,.063,10),x,1.22,-4.29,0xae4934,Math.PI/2);
 }
 for(let i=0;i<4;i++)slat(.321,.03,.105,2.57,.267+i*.286,-4.195-i*.027,steel);
 // The six incoming cases sit on a slatted duckboard, off the damp concrete.
 for(const x of [.03,.65,1.27])slat(.068,.102,.568,x,.052,-6.10,0x755038);
 for(let i=0;i<5;i++)slat(1.38,.026,.097,.65,.116,-6.34+.12*i,0xb38b5c);
 mesh(mergeGeometries(stock),std(0xffffff,{vertexColors:true}),0,0,0,'Delivery equipment and ventilated crates');
 stock.forEach(g=>g.dispose());
}

export function buildSakuraLife(room,{anchor,action}){
 // In the gap between the bun steamer and the oden pot, long side across the counter.
 addSakuraFlyer(room,{position:[4.76,FURNITURE_HEIGHTS.serviceCounter+.015,2.875],width:.25,rotation:[-Math.PI/2,0,-Math.PI/2+.06],stack:true});
 anchor([4.4,FURNITURE_HEIGHTS.serviceCounter+.2,2.875],'Pick up Thuan’s shop flyer',()=>action('sakura-flyer','Sakura counter'));
 const mascot=buildMascot(room,anchor,action);
 const floor=buildShopFloor(room,anchor,action);
 buildStorage(room,anchor);
 const backroom=buildSakuraBackroom(room,{anchor,action});
 const restroom=buildSakuraRestroom(room,{anchor,action});
 const officeDoor=buildOfficeDoor(room);
 const frontDoor=buildFrontDoor(room);
 let last=0;
 return {officeDoor,frontDoor,restroomDoor:restroom.door,ready:Promise.all([floor.ready,restroom.ready]).then(([ok])=>ok),loadBackRooms:backroom.load,tick(time){const dt=Math.min(.1,Math.max(0,time-last));last=time;mascot.tick(time,dt);floor.tick(time);backroom.tick(time);restroom.tick(time);},mascot,dispose(){floor.dispose();backroom.dispose();restroom.dispose();}};
}
