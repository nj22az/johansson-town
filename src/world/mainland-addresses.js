import {MAINLAND_RESIDENCES} from '../people/mainland-residency.js';
import {MAINLAND} from './mainland-plan.js';

const LANE='Fukugi Terrace';
export {RESIDENTIAL_LANES} from './mainland-plan.js';
const XX=[-41,-34.85,-28.7,-22.55];
const jp=['佐藤','上原','比嘉','上江洲','ターナー','我那覇','森','リード'];
const colours=[0xe9dbbc,0xded7ba,0xe3ccac,0xe7d9bb,0xbecbc0,0xd0d8c6,0xe6d6bd,0xecdfc6];
export const MAINLAND_HOME_PLOTS=Object.freeze(MAINLAND_RESIDENCES.map((h,i)=>{
 const south=i<4,x=XX[i%4],z=(south?33.45:41.95)+[.23,-.12,.36,.15,-.14,.08,-.24,.15][i],
  d=[5.0,5.25,4.95,5.15,5.22,5.06,5.16,4.95][i],w=[4.67,4.92,4.9,4.71,4.83,4.7,4.74,4.88][i],side=south?-1:1;
 return Object.freeze({...h,x,z,w,d,side,colour:colours[i],jp:jp[i],address:`${h.houseNumber} ${LANE}`,
  entrance:Object.freeze([x,.02,z+side*(d/2+.81)]),approach:Object.freeze([x,.025,south?29.2:46.5]),
  facing:south?Math.PI:0});
}));
const rectContains=(p,x,z,r=0)=>Math.abs(x-p.x)<p.w/2+r&&Math.abs(z-p.z)<p.d/2+r;
export const mainlandHomeAt=(x,z,r=0)=>MAINLAND_HOME_PLOTS.find(p=>rectContains(p,x,z,r))||null;
export function mainlandHomeTarget(id,{origin=[0,0,0]}={}){
 const p=MAINLAND_HOME_PLOTS.find(p=>p.id===id);if(!p)return null;
 const [ox,oy,oz]=origin,trans=([x,y,z])=>[x+ox,y+oy,z+oz];
 return {door:trans(p.entrance),approachPosition:trans(p.approach),entryFacing:p.facing,
  address:p.address,id:p.id,homeId:p.id,island:'mainland',residents:[...p.names]};
}


// Save keys are stable; only their addresses, entry IDs and physical plots move.
// These are the two households whose public commitments fit real launch calls.
export const REHOUSED=Object.freeze(MAINLAND_HOME_PLOTS.filter(h=>['kitahama-2','kitahama-8'].includes(h.old)));
export const replacementHome=old=>REHOUSED.find(h=>h.old===old);
export const relocatedDoor=old=>{
 const home=replacementHome(old);
 return home?mainlandHomeTarget(home.id,{origin:MAINLAND.origin}):null;
};
