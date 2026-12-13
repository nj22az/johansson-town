import * as THREE from '../../vendor/three.module.js';
import {createKit} from './okinawa/kit.js';
import {remodelBrowser,fetchShiosakiRemodel,attachShiosakiRemodel} from './shiosaki-remodel-asset.js';
import {signLine} from '../render/sign-layout.js';

export const SHIOSAKI_COOP=Object.freeze({
 yard:Object.freeze([-37,-22.2,8.3,21]),door:Object.freeze([-25.65,0,13.7]),
 drive:Object.freeze([-24.071,-22.2,9.43,17.92]),reader:Object.freeze([-22.08,1.1,13.68]),
});

export function buildShiosakiCoop({parent,colliders=[],register=()=>{},shadows=false,
 doc=globalThis.document,load=remodelBrowser()?()=>fetchShiosakiRemodel('market-coop'):null}={}){
 const group=new THREE.Group();group.name='Shiosaki · fish co-operative dispatch court';parent.add(group);
 const kit=createKit({shadows}),base=new THREE.Group();base.name='Cold store · offline shell';group.add(base);
 // The service apron meets but does not overlay Market Street. Low grade
 // change at the dispatch court; the public pedestrian route never moves.
 const [l,r,s,n]=SHIOSAKI_COOP.drive;
 kit.box(r-l,.036,n-s,(l+r)/2,-.010,(s+n)/2,0xa5a39a,{finish:'matte'});
 kit.box(.16,1.25,.16,-22.68,.625,13.68,0x40504a);
 kit.box(.093,.49,.65,-22.615,1.18,13.68,0x40504a);
 kit.box(.036,.361,.53,-22.549,1.192,13.68,0x7f927a);
 for(const z of [12.62,14.78])kit.box(.27,.105,.094,-25.72,3.669,z,0x414c46);
 const details=kit.finish(group,'Co-operative lane and check point');
 const brown=0x6a715c,ice=0xd4cca9,door=0x537a70;
 const fb=createKit({shadows});
 fb.box(8.63,.18,8.98,-30,.083,13.7,0xa5a08c);
 fb.box(.36,3.54,8.92,-34.11,1.85,13.7,ice);
 for(const side of [-1,1]){
  const z=13.7+side*4.31;
  fb.box(8.38,3.58,.42,-30,1.88,z,ice);
  const b=13.7+side*2.24;
  fb.box(.29,2.96,3.59,-25.94,1.76,b,door);
  for(let i=0;i<5;i++)fb.box(.083,.043,3.47,-25.75,.65+i*.53,b,brown);
  fb.box(1.87,.11,.17,-24.99,3.61,z,brown);
  fb.rod([-25.94,2.78,z],[-24.16,3.51,z],.086,brown);
 }
 fb.box(.33,3.57,.44,-25.83,1.861,13.7,ice);
 fb.hipRoof(8.62,8.94,.61,-30,3.78,13.7,brown,{overhang:.4,ridgeFrac:.35});
 fb.box(1.98,.12,9.05,-24.74,3.61,13.7,brown);
 fb.finish(base,'Co-operative fallback · pitched roof and double loading bay');
 // Heavy walls and closed loading bays are solid, even if an asset fails.
 colliders.push({id:'fish-coop refrigerating shed',x:-30,z:13.7,w:8.75,d:9.02,height:3.72,minY:0});
 for(const z of [9.64,17.76])colliders.push({id:'fish-coop dock bollard',x:-24.52,z,w:.205,d:.205,height:.91,minY:0});
 colliders.push({id:'coop tally stanchion',x:-22.68,z:13.68,w:.19,d:.19,height:1.42,minY:0});
 const letter=doc?.createElement?.('canvas');let map=null;
 if(letter){
  letter.width=768;letter.height=176;const c=letter.getContext('2d');
  if(c){
   c.fillStyle='#214641';c.fillRect(0,0,768,176);
   c.strokeStyle='#e7d2a0';c.lineWidth=4;c.strokeRect(13,13,742,150);
   c.textAlign='center';c.textBaseline='middle';
   signLine(c,'漁協冷蔵庫',384,65,694,64,'sans-serif','#fff0d6');
   signLine(c,'FISH CO-OP · COLD STORE',384,130,690,36,'sans-serif','#f6dfb4');
   map=new THREE.CanvasTexture(letter);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  }
 }
 const signFace=new THREE.Mesh(new THREE.PlaneGeometry(2.77,.62),
  new THREE.MeshStandardMaterial({map,color:map?0xffffff:0x326259,roughness:.93}));
 signFace.name='Fish co-operative sign';signFace.position.set(-25.495,3.66,13.70);signFace.rotation.y=Math.PI/2;group.add(signFace);
 const faceBase=new THREE.Mesh(new THREE.BoxGeometry(.098,.665,2.825),
  new THREE.MeshStandardMaterial({color:0x38483d,roughness:.91}));
 faceBase.name='Sign carried by the loading portal rail';faceBase.position.set(-25.57,3.66,13.7);group.add(faceBase);
 const board=new THREE.Object3D();board.name='Cold store dispatch board';board.position.set(...SHIOSAKI_COOP.reader);
 board.userData.reach=1.55;board.userData.explicitReach=true;group.add(board);
 register(board,'Read the cold-store dispatch board',{
  id:'shiosaki-coop-dispatch',title:'Fish co-operative dispatch',
  text:'The morning catch comes off the pier, is sorted at the market and kept on ice here until collection. The shutter bays are for staff and deliveries.'
 });
 const loaded=attachShiosakiRemodel({load,parent:group,fallback:base,anchor:'Coop_Dispatch',
  box:[-36,-23.4,8.4,19],shadows});
 return {group,ready:loaded.ready,dispose(){loaded.dispose();}};
}
