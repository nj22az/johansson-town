// Version 1 prints are saved by seed. Keep the sequence and palettes stable
// so a shirt bought months ago is still the same shirt at the mirror.
const dyes=[
 ['Lagoon','#046469','#ffe68e','#6bb899','#ffe2d0'],
 ['Plum','#532b56','#ffadd0','#ac7da6','#ffdb93'],
 ['Sunset','#c4492e','#fff2c0','#f19d63','#ffcb58'],
 ['Indigo','#193561','#fdf1d9','#458898','#ff946e'],
 ['Papaya','#ffbe65','#9a382a','#73944e','#fff4ce'],
 ['Reef','#09537f','#ffa49d','#43a4ae','#fff2ac'],
 ['Guava','#f2a59a','#97234c','#ad5461','#fff2ce'],
 ['Bamboo','#214d39','#f9dda5','#79995c','#ff955f'],
 ['Sea glass','#a9e3d4','#135262','#528887','#bd4047'],
 ['Moonlight','#242438','#e4c9ff','#675b9a','#f7a9b5'],
 ['Vanilla','#f6e5be','#b13237','#609584','#1a6574'],
 ['Orchid','#793954','#ffc996','#c76678','#ffe7cd']
];
const flowers=['Hibiscus','Plumeria','Star lily','Daisy','Gardenia'];
export function printRandom(seed){
 let x=seed;
 return ()=>{
  x=(x+0x9e3779b9)>>>0;
  let v=Math.imul(x^(x>>>16),0x21f0aaad);
  v=Math.imul(v^(v>>>15),0x735a2d97);
  return ((v^(v>>>15))>>>0)/4294967296;
 };
}
export function islandPrint(seed){
 const random=printRandom(seed);
 const [name,base,petal,leaf,second]=dyes[Math.floor(random()*dyes.length)];
 const style=Math.floor(random()*flowers.length);
 return {name:name+' '+flowers[style],base,petal,leaf,second,style,
  scale:.78+random()*.32,angle:random()*Math.PI*2,fern:random()<.45,
  mix:.14+random()*.42,offset:1+Math.floor(random()*100000)};
}

export function printFlower(c,d,variant){
 const {style,second,angle}=d.print;
 const colour=variant?second:d.petal;
 const count=[5,5,6,11,8][style],width=[.66,.47,.35,.19,.4][style];
 c.save();c.rotate(angle);
 for(let i=0;i<count;i++){
  c.rotate(2*Math.PI/count);
  c.fillStyle=colour;c.beginPath();c.moveTo(0,0);
  if(style===2){
   c.quadraticCurveTo(-width,.48,0,1.08);c.quadraticCurveTo(width,.48,0,0);
  }else{
   const twist=style===1 ? .26 : 0;
   c.bezierCurveTo(-width,.38,-width+twist,1,twist,1);
   c.bezierCurveTo(width+twist,1,width,.38,0,0);
  }
  c.fill();c.strokeStyle='rgba(47,20,32,.14)';c.lineWidth=.024;c.stroke();
  c.fillStyle='rgba(248,156,42,.49)';c.beginPath();c.ellipse(0,.22,.07,.22,0,0,Math.PI*2);c.fill();
 }
 const dot=(x,y,r,ink)=>{c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 dot(0,0,.235,d.print.base);dot(0,0,.156,'#ffb438');
 if(style===0){
  c.strokeStyle='#ffb438';c.lineWidth=.05;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.26,.12,.32,.54);c.stroke();
  for(let i=0;i<4;i++)dot(.29+.085*Math.cos(i*1.6),.54+.085*Math.sin(i*1.6),.052,'#ffda63');
 }
 c.restore();
}
export function frond(c,d){
 c.save();c.strokeStyle=d.leaf;c.fillStyle=d.leaf;c.lineWidth=.053;
 c.beginPath();c.moveTo(0,-1);c.lineTo(0,.9);c.stroke();
 for(let i=0;i<7;i++)for(const side of [-1,1]){
  const y=-.92+i*.24,x=side*(.35-.028*i);
  c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(x,y+.12,x,y+.55);
  c.quadraticCurveTo(.04*side,y+.24,0,y+.12);c.fill();
 }
 c.restore();
}
