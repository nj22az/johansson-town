import {sakuraStock,saleProblem,sellToSakura} from '../commerce/sakura-economy.js';
import {workshopModel} from './catalogue.js';
import {collectPrint,canSellAtSakura} from './production.js';
import {recordFormSale} from '../progression/soft-quests.js';
import {isWorkshopSite} from '../world/businesses.js';

export function createWorkshopUI({state,show,close,save,say,note,getContext,getMinutes,preview,body,modal}){
 let embedded=null;
 const inWorkshop=()=>isWorkshopSite(getContext().inside);

 function unavailable(){show('Workshop','Visit the repair shop on the quay.',[['Back',close]]);}

 function openTool(){
  if(!inWorkshop()){unavailable();return;}
  const title='StepWise calculator';
  show(title,'Use the calculator, then return to the workshop estimate.',[['Back to StepWise estimate',stepwise],['Leave the bench',close]]);
  modal.classList.add('workshop-tool');
  const frame=document.createElement('iframe');frame.title=title;frame.src='/stepbuddy/';
  frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-downloads');frame.setAttribute('referrerpolicy','same-origin');
  frame.onload=()=>{try{frame.contentDocument.addEventListener('keydown',event=>{if(event.code==='Escape'){event.preventDefault();close();}});}catch{/* Same-origin apps; the close button remains available if a page cannot load. */}};
  frame.className='workshop-app-frame';body.append(frame);embedded=frame;
 }
 // Honour jobs paid for before the refit, without taking any new orders.
 function pendingOrder(){
  if(!inWorkshop()){unavailable();return;}
  const job=state.workshop.job;
  if(!job)return stepwise();
  const model=workshopModel(job.id);
  show('Workshop collection',model.name+(job.remaining?' · Ready in '+Math.ceil(job.remaining)+' seconds':''),[
   ['Collect model',()=>{
    if(!inWorkshop()||state.workshop.job!==job)return;
    const result=collectPrint(state);
    if(!result.ok)return show('Workshop collection',result.message,[['Back',stepwise]]);
    save();show('Collected',model.name,[['Inspect model',()=>preview(model)],['Leave the bench',close]]);
   },job.remaining>0],['Back',stepwise],
  ]);
 }
 function stepwise(){
  if(!inWorkshop()){unavailable();return;}
  show('StepWise · Workshop calculator','Tetsuo’s notebook is open to a ferry radio repair. Three metres of cable at ¥80 a metre, plus two plugs at ¥120 each.',[
   ...(state.workshop.job?[['Previous order',pendingOrder]]:[]),['Open StepWise calculator',openTool],['Leave the bench',close],
  ]);
 }
 function selling(){
  if(!canSellAtSakura(getContext(),getMinutes())){show('Thuan · Shop counter','Bring your items to Sakura while I am working, from 09:00 to 20:00.',[['Back',close]]);return;}
  const offers=sakuraStock(state),cash=state.sakura.cash;
  show('Thuan · Buy and sell','Shop takings available: ¥'+cash+'\n\nI use my sales to buy useful finds, fresh fish and your workshop creations. Personal papers stay with you.\n\n'+(offers.length?'My offers are below. Grey offers need a few more shop sales.':'There is nothing I can buy in your bag yet.'),[
   ...offers.map(offer=>['Sell '+offer.name+' · +¥'+offer.price,()=>{
    if(!canSellAtSakura(getContext(),getMinutes())){selling();return;}
    const result=sellToSakura(state,offer.name,getMinutes());if(!result.ok){show('Thuan · Shop counter',result.message,[['Back to offers',selling],['Keep looking around',close]]);return;}
    if(offer.model)recordFormSale(state,getMinutes());
    save();note('Sold '+offer.name+' to Thuan for ¥'+offer.price+'.');
    show('Thuan · Thank you',offer.name+' sold for ¥'+offer.price+'.\n\nShop funds remaining: ¥'+state.sakura.cash+'.',[['Sell another item',selling],['See you soon, Thuan',close]]);
   },!!saleProblem(state,offer.name)]),['Keep my items',close],
  ]);
 }

 return {pendingOrder,stepwise,selling,dispose(){if(embedded){embedded.src='about:blank';embedded.remove?.();embedded=null;}modal.classList.remove('workshop-tool');}};
}
