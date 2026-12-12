import {shopDetails} from './shop-details.js';
import {FURNITURE_HEIGHTS as H} from '../furniture-standards.js';

export function furnishBooks(room){
 const {part,block,round,oval,card,plant,finish}=shopDetails(room,'J-Books');
 const brass=0xc49650,ink=0x284943,pages=0xffebbd,y=H.table,c=H.serviceCounter;
 // Trim around a faded runner. Keep the centre clear for walking.
 block(1.76,.006,5.25,0x75392e,0,.003,0);
 for(const side of [-1,1]){
  for(const x of [.74,.82])block(.018,.001,5.23,0xe0aa67,side*x,.0066,0);
  for(let i=-6;i<=6;i++)block(.073,.001,.073,0xc58249,side*.67,.0067,i*.4,0,Math.PI/4);
  round(.008,.008,.115,brass,side*1.04,2.695,-1.4);
 }
 // A lidded tea tin with a coin slot, the little bronze service bell and a stack of papers.
 round(.104,.094,.155,ink,-2.61,c+.0775,2.12);
 round(.109,.109,.013,brass,-2.61,c+.161,2.12);
 block(.07,.002,.009,0x221b1d,-2.61,c+.168,2.12);
 card(.13,.072,-2.61,c+.085,2.015,Math.PI,'代金','J-Books');
 round(.07,.074,.016,ink,-2.84,c+.008,2.01);
 oval(.058,.046,.058,brass,-2.84,c+.026,2.01);round(.014,.007,.025,ink,-2.84,c+.078,2.01);
 for(let i=0;i<5;i++)block(.24,.009,.32,i%2?0xdacfaf:pages,-1.93,c+.0045+i*.009,2.13,0,.018*i);
 card(.23,.31,-1.93,c+.046,2.13,Math.PI+.072,'港新聞','¥80','#424748',true,true);
 card(.24,.14,-2.33,c+.002,2.06,Math.PI,'古本 ¥300','代金は缶へ','#953829',true);
 // Long out of service, the mechanical till still has its keys and brass drawer.
 block(.288,.054,.244,ink,-3.05,c+.027,2.12);
 block(.25,.135,.124,0x456459,-3.05,c+.1215,2.17);
 block(.09,.012,.014,brass,-3.05,c+.032,1.993);
 for(let j=0;j<3;j++)for(let i=0;i<6;i++)round(.011,.009,.016,i===5?0xc45538:pages,-3.15+i*.04,c+.062,2.022+.032*j);
 plant(-3.28,c,2.18,.66);
 const books=[['潮風','Harbour songs','#27685d'],['島の灯','Island lamps','#853d39'],['港町','Minato','#354966'],['夕凪','Still waters','#ad652e'],['雲の道','Cloud road','#485f39'],['海図','Sea charts','#654269']];
 function stack(x,z,n,i,a){
  let base=y;
  for(let j=0;j<n;j++){
   const t=.023+.008*((i+j)%3),r=a+.065*(j-n+1),col=books[(i+j-n+7)%6][2];
   block(.247,t,.328,col,x,base+t/2,z,0,r);
   block(.242,t-.009,.33,pages,x,base+t/2,z,0,r);
   base+=t;
  }
  card(.242,.323,x,base+.001,z,a,...books[i],true,true);
 }
 for(let i=0;i<6;i++)stack(.1+i*.54,-2.84,[2,4,1,3,2,3][i],i,.14*Math.sin(i*8));
 plant(3.35,y,-2.82,1.15);
 // Brass reading lamp, an atlas opened to the harbour, a ribbon and a pencil.
 stack(2.61,.56,3,2,-.12);
 round(.12,.133,.032,ink,2.59,y+.016,.19);round(.013,.019,.37,brass,2.59,y+.217,.19);
 round(.079,.186,.158,0x287459,2.59,y+.405,.19);
 round(.189,.189,.013,brass,2.59,y+.326,.19);oval(.05,.06,.05,0xffe6aa,2.59,y+.31,.19);
 block(.586,.013,.4,0x843d32,1.993,y+.0065,.45);
 for(const s of [-1,1]){
  const x=1.993+s*.141;
  block(.276,.034,.38,pages,x,y+.03,.45);
  for(let i=0;i<10;i++)block(.196-i%3*.011,.001,.004,0x786852,x,y+.048,.412+i*.021);
 }
 card(.214,.121,1.852,y+.048,.335,0,'港町','昭和の記録','#355461',true);
 block(.012,.002,.395,0xb64238,2.053,y+.05,.475);
 round(.005,.005,.185,0xf2a524,1.605,y+.006,.53,Math.PI/2,.27);
 // Editor's table: paper on a spindle, pencilled corrections, a cup of pens.
 round(.065,.065,.63,0xcda877,-2.86,y+.065,-2.85,0,0,Math.PI/2);
 round(.033,.033,.635,0x684a32,-2.86,y+.065,-2.85,0,0,Math.PI/2);
 round(.06,.046,.119,ink,-3.43,y+.0595,-2.8);
 for(let i=-2;i<=2;i++)round(.006,.006,.2,i%2?0xc23c29:brass,-3.43+i*.017,y+.123,-2.8,0,0,-.074*i);
 card(.34,.32,-2.13,y+.026,-2.84,0,'港新聞','校正中','#484848',true,true);
 round(.006,.006,.19,0xc3362a,-1.81,y+.031,-2.8,Math.PI/2,-.2);
 plant(3.35,0,2.81,2.5);
 finish();
}
