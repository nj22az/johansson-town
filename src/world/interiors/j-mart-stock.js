import * as T from '../../../vendor/three.module.js';
import {sakuraProductTemplate} from './sakura-food-products.js';
import {shopProductMaterials} from '../../commerce/shop-product.js';
import {shelfArtMaterial,flavouredArt,setFlavour,flavourTint} from './shelf-flavours.js';
import {FLAVOURS,flavourCount} from '../../commerce/flavours.js';
import {stockSpec} from '../../commerce/shop-stock.js';

// The two shops carry the island's brands. Only the artwork and moulds are
// shared. Lifting a pack here must never touch Sakura's stock or basket.
export function martStock(room,anchor,inspect,trading,action){
 const bins=new Map(),groups=new Map();
 function place(section,id,x,y,z,yaw,i,limit=.27){
  const t=sakuraProductTemplate(id),size=t.bounds.getSize(new T.Vector3());
  const scale=Math.min(1,limit/size.y)*(.96+.035*Math.sin(i*17+y));
  const pose=new T.Object3D();
  pose.scale.setScalar(scale);pose.rotation.y=yaw+.075*Math.sin(i*3.4+y*21);
  pose.position.set(x,y+.0008-t.bounds.min.y*scale,z);pose.updateMatrix();
  const flavour=i%flavourCount(id),spec=stockSpec(id);
  const title=[spec?.name||({'magazine-night':'Island nights','magazine-rod':'Fishing weekly','magazine-sea':'Sea stories',newspaper:'Minato Shimbun'})[id],FLAVOURS[id]?.[flavour-1]?.[0]].filter(Boolean).join(' · ');
  const choice={title,productId:id,note:section+' · J-Mart, Kitahama',flavour,tint:flavourTint(id,flavour),matrix:pose.matrix};
  if(!bins.has(id))bins.set(id,[]);
  if(!groups.has(section))groups.set(section,[]);
  bins.get(id).push(choice);groups.get(section).push(choice);
 }
 const half=Math.PI/2;
 const east=['bread chips candy','crackers biscuit chips','noodles soup curry','candy chocolate crackers'];
 const west=['detergent tissues soap','battery toothpaste soap','tuna peaches curry','soy noodles soup'];
 for(const [side,lines] of [[1,east],[-1,west]])lines.forEach((line,row)=>{
  const ids=line.split(' ');
  for(let i=0;i<10;i++){
   if((row*7+i+side)%13===0)continue;
   const z=1.99+i*.245;
   place(side>0?'Snacks':'Groceries',ids[Math.floor(i*.3)],2.35+side*(.29-.035*Math.cos(i*13+row)),.135+row*.3,z,half*side,i);
  }
 });
 for(const [door,rows] of [['water','tea','soda','orange','milk'],['tea','cola','orange','water','coffee'],['beer','beer','coffee','soda','tea']].entries()){
  rows.forEach((id,row)=>{
   for(let i=0;i<5;i++){
    if((i+row*3+door*7)%11===0)continue;
    place(['Cold drinks','Juice and coffee','Beer and soda'][door],id,.42+.75*door+.123*i,.215+.3*row,5.48+.034*Math.sin(i*11+row),Math.PI,i);
   }
  });
 }
 for(const [r,ids] of ['bento bento','rice sandwich','pudding yogurt','milk milk'].entries()){
  for(let i=0;i<10;i++){
   if(i===2*r+1)continue;
   place('Chiller',ids.split(' ')[i<5?0:1],.71-.1*r,.515+.3*r,2.38+.223*i,half,i);
  }
 }
 for(let r=0;r<3;r++)for(let i=0;i<6;i++){
  const id=['magazine-sea','magazine-rod','magazine-night','newspaper'][(i+r*3)%4];
  place('Periodicals',id,2.43+i*.19,.45+r*.22,.428-r*.1,0,i,.195);
 }
 for(let r=0;r<2;r++)for(let i=0;i<2;i++)place('Hot case','bun',4.49,1.06+r*.15,3.376+i*.18,half,i,.105);
 const [body]=shopProductMaterials(),glass=new T.MeshStandardMaterial({color:0xe9ffff,transparent:true,opacity:.16,depthWrite:false});
 const owned=[];
 for(const [id,items] of bins){
  const t=sakuraProductTemplate(id),art=flavouredArt(t.art,items.length);
  const batch=(geo,mat)=>{
   const m=new T.InstancedMesh(geo,mat,items.length);m.name='J-Mart · '+id;m.userData.sharedAsset=true;room.add(m);
   owned.push(m);return m;
  };
  const packs=batch(t.body,body),meshes=[packs,batch(art,shelfArtMaterial())];
  if(t.glass)meshes.push(batch(t.glass,glass));
  items.forEach((item,i)=>{
   setFlavour(art,i,id,item.flavour);packs.setColorAt(i,item.tint);
   item.lift=raised=>{
    for(const mesh of meshes){
     mesh.setMatrixAt(i,raised?new T.Matrix4().makeScale(0,0,0):item.matrix);
     mesh.instanceMatrix.needsUpdate=true;
    }
   };
   item.lift(false);
  });
  owned.push(art);
 }
 for(const [section,x,y,z] of [['Snacks',2.93,1,3],['Groceries',1.78,1,3],['Chiller',1.1,1.14,3.4],
  ['Cold drinks',.675,1.2,5.12],['Juice and coffee',1.425,1.2,5.12],['Beer and soda',2.175,1.2,5.12],
  ['Periodicals',2.9,.95,.61],['Hot case',4.17,1.19,3.47]]){
  anchor(x,y,z,'Browse '+section.toLowerCase(),()=>{
   const selection=groups.get(section).filter(item=>!item.sold);
   if(!selection.length)return action('read',section,'The shelf is empty.');
   inspect({section,selection,canTalk:()=>false,canBuy:()=>section!=='Periodicals'&&trading(),
    buyLabel:'Take to Christina',
    onBuy(entry){
     const spec=stockSpec(entry.productId);
     if(!spec||entry.sold||!trading())return;
     action('buy',entry.title,{cost:spec.cost,item:spec.name,text:'Christina · J-Mart',
      canBuy:()=>trading()&&!entry.sold,
      purchased(){entry.sold=true;entry.lift(true);},
     });
    },
   });
  });
 }
 return ()=>{glass.dispose();for(const o of owned)o.dispose();};
}
