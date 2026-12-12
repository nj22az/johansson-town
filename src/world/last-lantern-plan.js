/** Kitano island coordinates. The cabana's +z entrance faces the trail to the east. */
export const LAST_LANTERN_TITLE='The Last Lantern';
export const LAST_LANTERN=Object.freeze({
 u:-25,v:74,base:1.23,yaw:Math.PI/2,deckTop:1.58,
 deck:{x0:-4.61,x1:4.61,z0:-2.84,z1:3.18},
 // From the sand to the raised deck. Each tread and landing is also a game floor.
 steps:[
  {x0:-1.14,x1:1.14,z0:3.18,z1:3.46,top:1.46},
  {x0:-1.14,x1:1.14,z0:3.46,z1:3.74,top:1.34},
  {x0:-1.14,x1:1.14,z0:3.74,z1:4.02,top:1.22},
  {x0:-1.14,x1:1.14,z0:4.02,z1:4.85,top:1.14},
 ],
 guest:[[0,5.15],[0,2.84],[0,1.58],[0,1.22],[-.15,1.22]],
 staff:[[0,2.84],[-2.61,2.84],[-2.61,1.21],[-3.40,1.21],[-3.40,-1.43],[-1.60,-1.43],[.20,-1.43]],
 shop:[-.10,.78],
 plantBounds:{minU:-28.6,maxU:-20.1,minV:68.9,maxV:79.1},
});
export const lanternIsland=(x,z)=>[LAST_LANTERN.u+z,LAST_LANTERN.v-x];
export const LANTERN_TRAIL=Object.freeze([[-13,76],[-16.9,75],lanternIsland(0,4.75)]);
export const LAST_LANTERN_SHOP=Object.freeze({
 id:'coral-bay-bar',title:LAST_LANTERN_TITLE,
 line:'Coral Bay’s beach pub, built with timbers salvaged from an old boat. Sakura Trading sends the juice and Umineko over on the Minato ferry. This is also the counter for the rental parasols.',
 items:[['Umineko lager, cold bottle',300],['Shikuwasa juice',150]],
});
export const LANTERN_FLOORS=Object.freeze([
 {...LAST_LANTERN.deck,top:LAST_LANTERN.deckTop,id:'last-lantern-deck'},
 ...LAST_LANTERN.steps.map((f,i)=>({...f,id:i===3?'last-lantern-landing':`last-lantern-tread-${i}`})),
].map(f=>Object.freeze({...f,minX:LAST_LANTERN.u+f.z0,maxX:LAST_LANTERN.u+f.z1,minZ:LAST_LANTERN.v-f.x1,maxZ:LAST_LANTERN.v-f.x0})));
/** [name, local x, local z, width, depth, top above deck]. Omit feet-level board surfaces. */
export const LANTERN_SOLIDS=Object.freeze([
 ['service counter',0,-.59,5.5,.87,1.09],
 ['backbar',0,-2.16,5.41,.63,2.65],
 ...[-3.66,3.67].flatMap(x=>[-2.14,2.18].map(z=>['cabana post',x,z,.64,.65,3.1])),
 ['right drink table',3.10,1.74,1.38,1.38,.79],
 ['right inner bench',2.38,2.30,.72,.57,.44],['right outer bench',3.83,2.36,.72,.57,.44],
 ['last-orders bell post',2.16,3.24,.38,.30,2.18],['reserve cask',3.30,-1.05,.78,.76,.87],
 ['entry lantern',-1.446,4.08,.32,.32,1.50],
 ['left safety rail',-4.38,.09,.25,5.02,.96],['right safety rail',4.38,.09,.25,5.02,.96],
 ...[[-1.89,.29],[-.62,.69],[.65,.32],[1.94,.32]].map(([x,z])=>['bar stool',x,z,.49,.48,.74]),
]);
export function clearLanternPlant(u,v,reach=0){
 const {minU,maxU,minV,maxV}=LAST_LANTERN.plantBounds;
 const du=Math.max(minU-u,0,u-maxU),dv=Math.max(minV-v,0,v-maxV);
 return Math.hypot(du,dv)>reach;
}
