/** DXF contour drawing of the playable scene's extended mainland. Coordinates
 * X east, Y inland, Z elevation, all metres relative to Shiosaki origin. */
import {writeFileSync} from 'node:fs';
import {Group} from '../../vendor/three.module.js';
import {buildHinterland} from '../../src/world/mainland-hinterland.js';
import {MAINLAND_RIM} from '../../src/world/mainland-hinterland-plan.js';
if(!process.argv[2])throw Error('Provide output .dxf path.');
const geo=buildHinterland(new Group()).geometry;
const p=geo.attributes.position.array,t=geo.index.array;
const data=[0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1009',0,'ENDSEC',0,'SECTION',2,'ENTITIES'];
function line(layer,a,b,h,colour){
 data.push(0,'LINE',8,layer,62,colour,10,a[0].toFixed(4),20,a[1].toFixed(4),30,h,11,b[0].toFixed(4),21,b[1].toFixed(4),31,h);
}
MAINLAND_RIM.forEach((v,i)=>line('CHART_LIMIT',MAINLAND_RIM.at(i-1),v,0,4));
geo.computeBoundingBox();
for(let h=10;h<=geo.boundingBox.max.y;h+=10){
 for(let i=0;i<t.length;i+=3){
  const pair=[];
  for(let k=0;k<3;k++){
   const j=3*t[i+k],l=3*t[i+(k+1)%3];
   const a=p[j+1],b=p[l+1];if((a>=h)===(b>=h))continue;
   const f=(h-a)/(b-a);
   pair.push([p[j]+f*(p[l]-p[j]),p[j+2]+f*(p[l+2]-p[j+2])]);
  }
  if(pair.length===2)line(h%50?'CONTOUR_10M':'INDEX_50M',...pair,h,h%50?3:2);
 }
}
data.push(0,'ENDSEC',0,'EOF','');
writeFileSync(process.argv[2],data.join('\n'));
