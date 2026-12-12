/** Mainland housing is a map change, not a cast retirement. Keep these records
 * opt-in until the mainland is connected to its ferry, homes and routines.
 * IDs of public spaces and shore/ship berths deliberately don't migrate. */
export const PERMANENT_MINATO=Object.freeze(['Johansson','Thuan','Thao','Tetsuo','Vy']);
export const MINATO_HOME_PLAN=Object.freeze({
 Johansson:'minato-johansson-home',Thuan:'minato-johansson-home',
 Thao:'kitahama-1',Vy:'kitahama-1',Tetsuo:'resident-home-kenji',
});
const residence=(id,old,houseNumber,names,extra={})=>Object.freeze({
 id:'mainland-home-'+id,old,houseNumber,names:Object.freeze(names),...extra,
});
/** Eight front doors and six existing addresses
 * that can be retired as residences after their inhabitants can go home.
 * Mori and Sverker no longer need to live at work; those buildings stay public. */
export const MAINLAND_RESIDENCES=Object.freeze([
 residence('sato','kitahama-2',1,['Mrs Sato']),
 residence('uehara','kitahama-3',2,['Nhung','Kōji','Riku']),
 residence('higa','higa',3,['Miss Higa','Christina']),
 residence('uezu','kitahama-8',4,['Ms Uezu']),
 residence('turner','kitahama-flat-3',5,['Erik']),
 residence('ganaha','kitahama-flat-4',6,['Ms Ganaha']),
 residence('mori','koban',7,['Officer Mori'],{retains:'koban'}),
 residence('reed','office',8,['Sverker'],{retains:'office'}),
]);
/** Ship berths remain work accommodation. Chin keeps his family visits and
 * the master keeps his shed/boat; neither is an extra Minato shore household.
 * Fuji needs a verified berth relocation before changing his own home. */
export const DUTY_ACCOMMODATION=Object.freeze({
 Chin:{home:'ferry-crew-cabin',visit:'kitahama-1'},
 'Mr Fujita':{home:'fujita-houseboat',movesWithBoat:true,work:'fujita-shed'},
});
export const mainlandResidenceFor=name=>MAINLAND_RESIDENCES.find(h=>h.names.includes(name))||null;
const OLD_ENTRANCES=Object.freeze(Object.fromEntries(MAINLAND_RESIDENCES.filter(h=>!h.retains)
 .flatMap(h=>[[h.old,h.id],['home-'+h.old,h.id],...(h.old==='kitahama-2'?[['resident-home-mrs-sato',h.id]]:[])])));
/** Only call after a physical destination is registered. Public work doors
 * must win over the household mapping, and old aliased IDs still work. */
export function migratedMainlandDoor(id,{hasDoor=()=>false}={}){
 const to=typeof id==='string'?OLD_ENTRANCES[id]:null;
 return to&&hasDoor(to)?to:id;
}
export function residenceForNewPlan(name){
 if(Object.hasOwn(MINATO_HOME_PLAN,name))return Object.freeze({island:'minato',home:MINATO_HOME_PLAN[name]});
 const home=mainlandResidenceFor(name);
 if(home)return Object.freeze({island:'mainland',home:home.id});
 if(DUTY_ACCOMMODATION[name])return Object.freeze({island:name==='Chin'?'aboard':'pending',...DUTY_ACCOMMODATION[name]});
 return null;
}

/** Positively proven handover, not a feature flag that can accidentally
 * remove every home. The physical plot, its old entrance and power service
 * drop consult the same object while public paths are retained. Pass
 * readyAtNewHome only when both the resident's daytime circuit and their
 * exact dwelling target have been verified in the weekly route controller. */
export function createMinatoHousingPhase({hasDoor=()=>false,readyAtNewHome=()=>false}={}){
 const candidates=MAINLAND_RESIDENCES.filter(h=>['kitahama-3','kitahama-8'].includes(h.old)&&hasDoor(h.id)&&
   h.names.every(name=>readyAtNewHome(name,h.id)));
 const next=new Map(candidates.map(h=>[h.old,h.id]));
 return Object.freeze({
  suppressPlot:id=>next.has(id),
  replacementFor:id=>next.get(id)??null,
  retiredPlotIds:Object.freeze([...next.keys()]),
 });
}
