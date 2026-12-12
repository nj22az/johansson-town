import * as THREE from '../../../vendor/three.module.js';

// Behind the two glazed staff doors. Work in metres from the threshold,
// with positive depth into the store and the shelves facing the hall.
export function fitStaffStore(s,{box,cyl,mat,collider,sign}){
 const {at,from,to}=s.door,z=(from+to)/2,dir=Math.sign(at),width=to-from-.02;
 const pos=(d,y,u)=>[at+dir*d,y,z+u];
 const part=(d,y,u,w,h,l,c,n)=>box([w,h,l],pos(d,y,u),c,n);
 const round=(d,y,u,r,h,c,n)=>cyl(r,h,pos(d,y,u),c,n,12);
 const wood=0xb48154,cream=0xffefce,steel=0x486465;
 collider(at,z,.045,width,2.08);
 part(0,.43,0,.045,.86,width,wood,'Store door leaf');
 part(0,2.01,0,.045,.14,width,wood,'Store door head');
 for(const k of [-1,1])part(0,1.4,k*(width/2-.06),.045,1.08,.12,wood,'Store door stile');
 part(0,1.4,0,.008,1.08,width-.24,mat(0xbde9ed,{transparent:true,opacity:.105,depthWrite:false}),'Store door glass');
 part(-.042,1.04,width/2-.06,.04,.16,.045,steel,'Store door handle base');
 part(-.075,1.06,width/2-.108,.026,.032,.136,0xdec180,'Store door handle');
 sign(s.sign,pos(-.06,2.25,0),-dir*Math.PI/2);
 const archive=s.id==='archive';
 // Leave space behind each door for staff to swing it in and carry a case.
 const rack=(d,u)=>{
  for(const a of [-1,1])for(const b of [-1,1])
   part(d+a*.23,1.04,u+b*.92,.038,2.08,.038,steel,'Stock upright');
  for(const y of [.15,.59,1.03,1.47,1.91])
   part(d,y,u,.49,.038,1.79,0xc8bc99,'Stock shelf');
  part(d+.256,1.03,u,.022,1.84,1.764,0x8c998b,'Shelf backing');
 };
 const files=(d,u)=>{
  rack(d,u);
  for(let row=0;row<4;row++){
   const y=.609+row*.44;
   for(let i=0;i<8;i++){
    const v=u-.75+i*.21,h=.31+.025*((i+row)%3),x=d-.16-(i%3)*.016;
    part(x+.16,y+h/2,v,.32,h,.173,[0x485f71,0x5d7862,0xa35d49][(row+Math.floor(i/3))%3],'Bound ledger');
    part(x-.004,y+.215,v,.008,.127,.106,cream,'Ledger label');
    round(x-.011,y+.077,v,.024,.014,0x282e2e,'Binder eye').rotation.z=Math.PI/2;
   }
  }
  for(let i=0;i<3;i++){
   const v=u+(i-1)*.577;
   part(d,.334,v,.39,.33,.54,0xc0955f,'Paper case');
   part(d-.199,.334,v,.008,.33,.055,0xe4c481,'Paper tape');
  }
 };
 if(archive){
  files(2.95,0);
  files(2.95,-1.96);
  // Unpacked register rolls on a short sorting bench.
  part(1.59,.78,.85,.66,.05,.97,wood,'Packing bench');
  for(const a of [-1,1])for(const b of [-1,1])part(1.59+.27*a,.378,.85+.42*b,.055,.756,.055,steel,'Bench leg');
  for(let i=0;i<6;i++){
   const d=1.42+.135*(i%3),u=.57+.135*Math.floor(i/3);
   round(d,.869,u,.062,.128,cream,'Till roll');
   round(d,.937,u,.022,.008,0x785333,'Till roll core');
  }
 }else{
  rack(2.86,0);
  for(let row=0;row<4;row++)for(let i=0;i<6;i++){
   const u=(i-2.5)*.28,y=.169+row*.44;
   if(row<2){
    const c=[0xc3443b,0x447e76,0xe2a035][(row+i)%3];
    for(let n=0;n<3;n++){
     round(2.79,y+.05+n*.105,u,.109,.09,c,'Ribbon spool');
     round(2.79,y+.098+n*.105,u,.12,.006,cream,'Spool flange');
    }
   }else{
    round(2.81,y+.055,u,.095,.11,0x306769,'Vase foot');
    round(2.81,y+.169,u,.121,.19,0x437e80,'Vase body');
    round(2.81,y+.31,u,.076,.092,0x306769,'Vase neck');
    round(2.81,y+.364,u,.087,.016,cream,'Vase lip');
   }
  }
  part(1.58,2.23,0,.046,.048,2.6,wood,'Lantern rail');
  for(const u of [-1.22,1.22])round(1.58,2.527,u,.013,.546,steel,'Rail hanger');
  for(let i=-2;i<=2;i++){
   const u=i*.46,y=1.69+.12*(i%2);
   const length=2.206-y-.255;
   round(1.58,2.206-length/2,u,.006,length,steel,'Lantern cord');
   const shade=round(1.58,y,u,.18,.45,i%2?cream:0xcd4432,'Festival lantern');
   shade.geometry.dispose();
   shade.geometry=new THREE.LatheGeometry(Array.from({length:15},(_,j)=>{
    const a=(j-7)*.15;
    return new THREE.Vector2((.183-(j%2)*.009)*Math.cos(a),.258*Math.sin(a));
   }),14);
   for(const k of [-1,1])round(1.58,y+k*.239,u,.1,.036,0x332832,'Lantern end');
  }
 }
}
