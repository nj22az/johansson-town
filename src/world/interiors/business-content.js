import {ELECTRICAL_WORKSHOP} from '../../workshop/electrical-workshop.js';
import {ITEMS} from '../../../content-data.js';
import {makeContentObject} from '../../../content-items.js';

const positions={
 frontrow:{
  ...Object.fromEntries(['book','book2','book3','book4','book5','book6'].map((id,i)=>[id,{pos:[-2.3+i*.31,1.60,-.86],upright:true}])),
  bligh:{pos:[0,.95,-.91]},discipline:{pos:[.36,.95,-.91]},vietnam:{pos:[.72,.95,-.91]},wordpress:{pos:[1.09,.95,-.91]},journal:{pos:[-1.75,.95,.70]},
 },
 form3d:{keychain:{pos:[-1.97,.96,-.87]},model:{pos:[-.54,.99,-.87],scale:.30,upright:true},stepwise:{pos:[.93,.96,-.99]},github:{pos:[1.23,.96,-1.10],scale:.18},etsy:{pos:[1.97,.96,-.91],scale:.18}},
 office:{cv:{pos:[1.95,1.145,-2.64],scale:.32},linkedin:{pos:[-.12,.97,-2.70],scale:.28}},
};
// Since 9 December 2026 the workshop's things lie on the lower shelf of the Form 3D printer's rack, under the printer
// (src/workshop/electrical-workshop.js ELECTRICAL_WORKSHOP.form3d; the shelf board's top is 0.49 m).
const DOCK_SPOTS=[-.46,-.23,0,.23,.46];
const dockContent=Object.fromEntries(Object.entries(positions.form3d).map(([id,p],i)=>[id,{...p,pos:[ELECTRICAL_WORKSHOP.form3d.x+DOCK_SPOTS[i%DOCK_SPOTS.length],.49+(p.pos[1]-.9),ELECTRICAL_WORKSHOP.form3d.z]}]));
export const BUSINESS_CONTENT=Object.freeze(positions);
export const COMBINED_CONTENT=Object.freeze({
 ...Object.fromEntries(['book','book2','book3','book4','book5','book6'].map((id,i)=>[id,{pos:[-3.84,1.60,-1.4+i*.18],upright:true}])),
 bligh:{pos:[-1.65,.96,-3.12]},discipline:{pos:[-1.65,.97,-2.92]},vietnam:{pos:[-2.35,.96,2.12]},wordpress:{pos:[-2.0,.96,2.12]},journal:{pos:[-2.7,.96,2.12]},
 keychain:{pos:[3.7,.96,-.48]},model:{pos:[3.7,1,.0],scale:.30,upright:true},stepwise:{pos:[1.5,.97,-3.02]},github:{pos:[3.7,.96,.65],scale:.18},etsy:{pos:[3.7,.96,1.3],scale:.18},
});
export const BUSINESS_CONTENT_CATALOGUE=ITEMS.map(item=>{
 const originalSite=Object.keys(positions).find(id=>positions[id][item.id]);
 return {...item,get siteId(){return originalSite;},get place(){return (this.siteId==='frontrow'?'Front-Row Books · Main Street':this.siteId==='form3d'?'Dock Electrical & Repair Workshop · western quay':'Johansson Harbour Office · quay');}};
});
export function buildBusinessContent({site,room,register,onInspect,onAction}){
 const entries=site.bookshop?Object.fromEntries(Object.entries(COMBINED_CONTENT).filter(([id])=>Object.hasOwn(positions.frontrow,id))):site.industrialWorkshop?dockContent:positions[site.id]||{},objects=new Map();
 for(const [id,placement] of Object.entries(entries)){
  const original=ITEMS.find(item=>item.id===id);if(!original)continue;
  const item={...original,place:site.title,pos:placement.pos},object=makeContentObject(item,{pageScale:.5});
  object.position.set(...placement.pos);object.rotation.x=placement.upright?0:-Math.PI/2+.12;object.scale.setScalar(placement.scale??.24);room.add(object);
  object.userData.npcInteraction=false;register(object,id==='stepwise'&&onAction?'Use StepWise calculator':'Lift '+item.title,()=>id==='stepwise'&&onAction?onAction('stepwise'):onInspect(item),true);objects.set(id,object);
 }
 return {items:BUSINESS_CONTENT_CATALOGUE,objects};
}
