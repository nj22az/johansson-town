// Fixed-step pier minigame. The caller owns rendering, save data and story rewards.
export const PIER_WATERS=Object.freeze(['Pier shallows','Harbour channel','Outer water']);
const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
const pull=[.75,.95,1.16];
export function createPierFishing({random=Math.random,selectCatch,onLand=()=>{}}={}){
 const state={phase:'ready',age:0,time:0,spot:0,tension:.2,progress:0,result:null,message:''};
 let held=false,pulseLeft=0,biteAt=0,target=null;
 function enter(phase){state.phase=phase;state.age=0;held=false;pulseLeft=0;}
 function select(spot){
  if(!['ready','landed','missed'].includes(state.phase)||!Number.isInteger(spot)||!PIER_WATERS[spot])return false;
  state.spot=spot;return true;
 }
 function cast(){
  if(!['ready','landed','missed'].includes(state.phase))return false;
  state.result=null;state.message='';state.tension=.2;state.progress=0;target=null;biteAt=1.65+clamp(random())*1.95;enter('casting');return true;
 }
 function hook(){
  if(state.phase!=='bite')return false;
  target=selectCatch?.(state.spot)??null;enter('reeling');return true;
 }
 function setHeld(value){held=!!value&&state.phase==='reeling';if(!held)pulseLeft=0;}
 function pulse(){if(state.phase==='reeling')pulseLeft=.43;}
 function step(delta){
  if(!Number.isFinite(delta)||delta<=0)return;
  let left=Math.min(delta,.15);
  while(left>1e-8){
   const dt=Math.min(.025,left);left-=dt;state.age+=dt;state.time+=dt;
   switch(state.phase){
    case 'casting':if(state.age>=.72)enter('waiting');break;
    case 'waiting':if(state.age>=biteAt)enter('bite');break;
    case 'bite':if(state.age>=2.8){state.message='The fish got away. Set the hook while BITE is showing.';enter('missed');}break;
    case 'reeling':{
     const reeling=held||pulseLeft>0;
     pulseLeft=Math.max(0,pulseLeft-dt);
     const surge=.76+.24*Math.sin(state.age*4.4+.8),fight=pull[state.spot];
     state.tension=clamp(state.tension+dt*(reeling?(.15+.23*surge)*fight:-.44),.1,1);
     state.progress=clamp(state.progress+dt*(reeling?(.32+.1*(1-surge))/fight:-.035));
     if(state.tension>=1){state.message='The line snapped. Let the tension fall before reeling again.';enter('missed');}
     else if(state.progress>=1){enter('landed');state.result=onLand(target)??null;}
     break;
    }
   }
  }
 }
 function cancel(){enter('closed');target=null;}
 return {state,select,cast,hook,setHeld,pulse,step,cancel};
}

// Keep the existing save schema, second-catch quest and inventory item identities.
export function awardPierLanding(state,fish,{addItem,note,fishItem}){
 if(!fish)return null;
 state.fish++;
 if(state.fish!==2){addItem(fishItem(fish));return 'fish';}
 addItem('Waterlogged page · Kings of Ben…');
 note('Recovered a Book Three fragment: Kings of Ben…');
 return 'page';
}
