import {thaoLook,setThaoLook} from '../avatars/thao-wardrobe.js';

// The wardrobe atlas contains the approved, fully dressed looks only, in code order.
// Three dresses come first, followed by five tops × five bottoms. Shoes vary fastest.
const pieces=[
 ['D','Outfit',['Separates','Lagoon dress','Poppy dress','Midnight dress']],
 ['T','Top',['Camisole','Ringer tee','Breton stripe','Blouse','Sport tee']],
 ['B','Bottom',['Jeans','Denim shorts','Linen trousers','Pleated skirt','Berry skirt']],
 ['S','Shoes',['Trainers','Mary Janes','Ankle boots']]
];

export function addThaoWardrobe(article,actions,{read=thaoLook,wear=setThaoLook}={}){
 const doc=article.ownerDocument;
 const toggle=doc.createElement('button');
 toggle.type='button';toggle.className='town-action';toggle.textContent='Wardrobe';
 toggle.dataset.wardrobe='Thao';toggle.setAttribute('aria-label','Thao’s wardrobe');
 toggle.setAttribute('aria-expanded','false');
 actions.append(toggle);
 const panel=doc.createElement('section'),preview=doc.createElement('div'),fields=doc.createElement('div'),status=doc.createElement('p');
 panel.className='town-wardrobe';panel.hidden=true;panel.setAttribute('aria-label','Thao’s outfits');
 preview.className='town-wardrobe-preview';preview.setAttribute('role','img');
 fields.className='town-wardrobe-fields';
 status.setAttribute('role','status');
 panel.append(preview,fields,status);article.append(panel);
 const selectors={};
 for(const [key,title,choices] of pieces){
  const label=doc.createElement('label'),select=doc.createElement('select');
  label.textContent=title;select.dataset.piece=key;
  for(const [i,name] of choices.entries()){
   const option=doc.createElement('option');
   option.value=key+(key==='D'?i:i+1);option.textContent=name;select.append(option);
  }
  select.onchange=change;selectors[key]={label,select};
  label.append(select);fields.append(label);
 }
 // Keep the last combination of separates when switching to a dress and back.
 let chosen={D:'D0',T:'T1',B:'B2',S:'S1'};
 function show(code){
  const next={...chosen,D:'D0'};
  for(const id of code.split('-'))next[id[0]]=id;
  chosen=next;
  const dress=next.D!=='D0',names=[];
  for(const [key,,choices] of pieces){
   const {label,select}=selectors[key];
   select.value=next[key];label.hidden=dress&&(key==='T'||key==='B');
   if(!label.hidden&&select.value!=='D0')names.push(choices[Number(next[key][1])-(key==='D'?0:1)]);
  }
  const index=(dress?Number(next.D[1])-1:3+(Number(next.T[1])-1)*5+Number(next.B[1])-1)*3+Number(next.S[1])-1;
  preview.style.backgroundPosition=(index%12)*100/11+'% '+Math.floor(index/12)*100/6+'%';
  preview.setAttribute('aria-label','Thao wearing '+names.join(', '));
  panel.dataset.outfit=code;
 }
 async function change(){
  const {D,T,B,S}=selectors;
  const code=(D.select.value==='D0'?[T,B,S]:[D,S]).map(s=>s.select.value).join('-');
  status.textContent='Changing outfit…';
  for(const {select} of Object.values(selectors))select.disabled=true;
  try{
   show(await wear(code));
   status.textContent='Outfit saved';
  }catch{
   show(read());
   status.textContent='Could not change outfit. Please try again.';
  }finally{
   for(const {select} of Object.values(selectors))select.disabled=false;
  }
 }
 toggle.onclick=()=>{
  panel.hidden=!panel.hidden;
  toggle.setAttribute('aria-expanded',String(!panel.hidden));
  if(!panel.hidden){
   show(read());status.textContent='84 outfits · Changes save automatically';
   panel.scrollIntoView?.({block:'nearest'});
  }
 };
}
