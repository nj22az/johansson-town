// The owner's 28 November 2026 setback: move the complete shed 1.6 m west and
// 0.4 m inland, away from the ferry ramp. Its dimensions and working frontage
// stay the same. Shell, fittings, advertising and delivery destinations all
// take their world positions from this placement.
export const WAREHOUSE=Object.freeze({x:-15.2,z:-41.0,halfWidth:3.07,halfDepth:4.1,scale:.55,yaw:-Math.PI/2,groundY:.095,sourceMinY:-.022709667682647705});
const front=WAREHOUSE.x+WAREHOUSE.halfWidth;
const entrance=Object.freeze([front+1.93,0,WAREHOUSE.z+2.75]);
export const WAREHOUSE_PLACE=Object.freeze({
 id:'warehouse',title:'Harbour Warehouse',jp:'港倉庫',sub:'WESTERN QUAY',
 x:WAREHOUSE.x,z:WAREHOUSE.z,color:0x9a9588,accent:'#314d51',
 line:'Fishing gear, ice and quay stores · open at all hours.',
 door:entrance,exitPosition:entrance,entryFacing:Math.PI/2,
 directions:'Walk past Sakura Konbini towards the water. At the end of the main street, look left for the blue tin shed marked HARBOUR WAREHOUSE.',
});
export const WAREHOUSE_FITTINGS=Object.freeze({
 shutterZ:WAREHOUSE.z-1.6,
 streetDoor:Object.freeze([front+.05,0,entrance[2]]),
 entranceLabel:Object.freeze([front+.41,2.85,entrance[2]]),
 entranceMarker:Object.freeze([front+1.08,1.25,entrance[2]]),
 loading:Object.freeze([front+.83,WAREHOUSE.z]),
 // Old-town dressing is built outside buildWarehouse. Preserve both signs'
 // established offsets from this same shed, including the projecting fascia.
 fasciaSign:Object.freeze([front+.51,4.55,WAREHOUSE.z-1.7]),
 cooperativeSign:Object.freeze([front+.05,2,WAREHOUSE.z+1.2]),
 // These two bracket centres coincide with the 30 cm wall corrugations.
 fasciaSupportZ:Object.freeze([WAREHOUSE.z-3.05,WAREHOUSE.z-.35]),
});
// Keep the established western boundary and include the actual tin ribs and
// shutter projections. The low concrete footing/door threshold are steps;
// the 3.8 m canopy is overhead, rather than a wall at walking height.
export const WAREHOUSE_PLOT=Object.freeze({id:'warehouse',
 minX:WAREHOUSE.x-.04-WAREHOUSE.halfWidth,maxX:front+.10,
 minZ:WAREHOUSE.z-WAREHOUSE.halfDepth-.03,maxZ:WAREHOUSE.z+WAREHOUSE.halfDepth+.03,
});
// The closed person door's recess, jambs and handle project farther than tin.
// Its entrance action transfers to the separately built warehouse interior.
export const WAREHOUSE_DOOR_SOLID=Object.freeze({minX:front+.10,maxX:front+.45,
 minZ:entrance[2]-.665,maxZ:entrance[2]+.665,height:2.64});
/** Shared north return for building circuits and the full 2.4 m coastal walk. */
export const WAREHOUSE_NORTH_WALK=-35.65;
