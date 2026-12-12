// Station-local metres; the moving coach has its own local frame and source.
// Exposed endpoints correspond to modeled brackets/cabinets. Concealed routes
// are an authoring record, not another visible wire hanging in player space.
const station='station',coach='coach';
const source=(id,at,purpose,space=station)=>({id,at,purpose,space,kind:'source'});
const linked=(id,kind,up,at,via,mount,cover,purpose)=>({
 id,kind,at,space:up.space,feed:up.id,route:[up.at,...via,at],mount,cover,purpose,
});
const plant=source('shiosaki-plant',[39.3,1,-1.7],'Local generation; upstream of the railway and separate from Minato standby.');
const panel=linked('station-panel','panel',plant,[13.91,1.36,36.75],
 [[39.3,-.62,-1.7],[44,-.62,-1.7],[44,-.62,39.6],[13.91,-.62,39.6],[13.91,-.62,36.75]],
 'recess on interior face of east service wall','buried service duct and wall riser','Isolate railway building lighting and equipment.');
const vault=linked('vault-junction','junction',panel,[1.53,5.84,30.46],
 [[13.91,3.8,36.75],[13.91,3.8,30.46],[2.7,3.8,30.46],[2.7,5.4,30.46]],
 'above cedar lining','service wing ceiling void and column chase','Split feeds along the two pendant rows.');
const porch=linked('porch-junction','junction',panel,[13.91,-.22,27.35],
 [[13.91,-.22,36.75]],
 'buried weatherproof service box beneath entrance','wall chase and buried entrance duct','Feed the quay-side walkway fixtures.');
const waiting=linked('waiting-junction','junction',panel,[-8.6,3.63,33],
 [[13.91,-.22,36.75],[-8.6,-.22,36.75],[-8.6,-.22,37.85],[-8.6,3.63,37.85]],
 'above timber blocking','slab duct, rear wall and ceiling void','Feed the waiting-room pendants.');
const platform=linked('platform-junction','junction',panel,[0,-.22,43.15],
 [[13.91,-.22,36.75],[13.91,-.22,43.15]],
 'buried service box beneath platform','service wall chase and covered platform under-slab duct','Feed the covered platform lights.');
const aux=source('coach-auxiliary',[0,.48,0],'Self-contained motor coach auxiliary battery circuit; not fed by station.',coach);
const lamp=(id,up,at,via,mount,cover,purpose)=>linked(id,'lamp',up,at,via,mount,cover,purpose);
const lamps=[
 ...[-1,1].flatMap(s=>[28.85,32.22,35.65].map((z,i)=>lamp(
  'vault-'+s+'-'+i,vault,[s*1.53,5.464,z],
  [...(s===-1?[[0,6.12,30.46],[-1.53,5.84,30.46]]:[]),[s*1.53,5.84,z],[s*1.53,5.58,z+.68],[s*1.53,5.58,z]],
  'paired hanger fixed to cedar support','concealed lining chase and one fixture drop','Illuminate the through-walk from doors to gates.'))),
 ...[-12.8,-7.2,7.2,12.8].map((x,i)=>lamp('porch-'+i,porch,[x,3.729,27.06],
  [[x,-.22,27.35],[x,3.805,27.35],[x,3.805,27.06]],
  'bracket returns to entrance header','sub-slab feed to each wing, facade and bracket','Light the quay approach and sheltered walkway.')),
 ...[-10.7,-6.55].map((x,i)=>lamp('waiting-'+i,waiting,[x,2.685,33],[[x,3.63,33],[x,3.53,33]],
  'ceiling rose on transverse timber blocking','ceiling void and pendant stem','Light the benches and passenger notices.')),
 ...[-10,-4,4,10].map((x,i)=>lamp('platform-'+i,platform,[x,3.025,43.15],[[x,-.22,43.15],[x,-.22,44.47],[x,3.39,44.47],[x,3.39,43.15]],
  'riser fixed to platform soffit','sub-slab feed to each wing, canopy drop and roof void','Light the canopy, seats and route to the platform edge.')),
 ...[-1,1].flatMap(s=>[-.86,.86].map((z,i)=>lamp('coach-'+s+'-'+i,aux,[s*6.725,1.31,z],
  [[s*6.43,.48,0],[s*6.43,.48,z],[s*6.43,1.31,z]],
  'cab end lamp socket','vehicle underframe and cab fascia','Mark the ends of the moving vehicle.'))),
];
const passive=[
 {id:'counter-slip',kind:'passive',at:[-5.771,.576,27.799],mount:'ticket return tray',purpose:'Shows where the issued ticket appears.'},
 {id:'waiting-room-paper',kind:'passive',at:[-12.88,1.001,33.73],mount:'reading table top',purpose:'Reading matter near the waiting benches.'},
 {id:'line-map',kind:'passive',at:[-10.68,1.775,37.685],mount:'west waiting-room rear wall',purpose:'Explains the route without needing electricity.'},
];
export const SHIOSAKI_STATION_SERVICES={nodes:[plant,panel,vault,porch,waiting,platform,aux],loads:lamps,passive};
export const SHIOSAKI_LUMINAIRES=new Map(lamps.map(f=>[f.id,f]));
