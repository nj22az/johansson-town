// The mainland extends west and inland beyond the player's 640 m view.
// Coordinates are metres, local to the same chart as Shiosaki and its airfield.
// These are actual coast samples, shared by the raised mesh, chart and boats.
import {SHIOSAKI_AIRPORT_COAST as coast} from './shiosaki-airport-plan.js';
const fix=arr=>Object.freeze(arr.map(Object.freeze));
export const townShore=x=>-12+.055*Math.max(0,Math.abs(x)-13)+.0045*Math.max(0,Math.abs(x)-25)**2;
export const WEST_COAST=fix([
 [-870,-61],[-811,-107],[-745,-126],[-704,-97],[-646,-92],[-603,-102],[-540,-73],[-508,-58],
 [-485,-38],[-457,-35],[-435,-43],[-394,-73],[-357,-85],[-338,-107],[-301,-117],[-284,-120],
 [-273,-100],[-253,-75],[-226,-68],[-211,-58],[-200,-64],[-197,-77],[-189,-86],
 [-174,-81],[-164,-73],[-158,-50],[-149,-42],[-137,-31],[-124,-25],[-115,-12],
 [-109,-9],[-102,-10],[-97,-18],[-90,-23],[-84,-22],[-79,-19],[-75,-12],[-70,-7],
 [-66,-4],[-62,townShore(62)]
]);
// The east wall of the civic cut runs into the original runway causeway.
export const CIVIC_SHORE=fix([[62,townShore(62)],[66,-2.16],[70.36,-1.23],[71.5,2.1],[72.7,6],[76,8.5],[84,12-13*6/28]]);
// Match the north-west shore of the airfield point for point.
export const FIELD_EDGE=fix(coast.slice(8,14).reverse().filter(([x])=>x<=163));
export const INLAND_ROWS=Object.freeze([89,92,95,98,101,104,107,110,113,116,119,122,125,128,131,134,137,140,143,146,149,152,155,158,161,164,168,172,176,180,185,190,195,200,205,210,215,220,225,230,236,242,248,255,262,269,277,285,293,302,312,322,334,346,359,373,388,404,422,441,461,482,504,527,551,576,602,629,657,687,719,753,789,827,868,912]);
export const shoreEast=z=>163+Math.sin((z-89)*.047)*14+7*Math.sin((z-89)*.094)-.088*(z-89);
export const shoreWest=z=>-870+42*Math.sin((z-89)*.018)-.2*(z-89);
export const MAINLAND_RIM=fix([
 ...WEST_COAST.slice(0,-1),
 ...Array.from({length:31},(_,i)=>{const x=-62+i*4;return [x,townShore(x)];}),
 ...CIVIC_SHORE,
 [71,12],[62,12.375],[62,29],...FIELD_EDGE.slice(1),
 ...INLAND_ROWS.map(z=>[shoreEast(z),z]),
 ...INLAND_ROWS.map(z=>[shoreWest(z),z]).reverse()
]);
export function hinterlandAt(x,z,r=0){
 if(x>192+r||z< -126-r||z>912+r||x< -1090-r)return false;
 let inside=false;
 for(let i=0,j=MAINLAND_RIM.length-1;i<MAINLAND_RIM.length;j=i++){
  const [a,b]=MAINLAND_RIM[j],[c,d]=MAINLAND_RIM[i];
  if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))inside=!inside;
  if(r>0&&z>=Math.min(b,d)-r&&z<=Math.max(b,d)+r){
   const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
   if((x-a-u*t)**2+(z-b-v*t)**2<=r*r)return true;
  }
 }
 return inside;
}
