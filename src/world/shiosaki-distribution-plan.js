/** A local collection point is not a second wholesale yard. Metre coordinates
 * at Shiosaki use the mainland's datum; the quay handover stays in Minato. */
export const MINATO_RETURNS_HANDOVER=Object.freeze([-9.7,-41.4]);
export const SHIOSAKI_RETURNS_YARD=Object.freeze({
 id:'shiosaki-returns-yard',formerly:'higa-crate-yard',use:'crate-yard',
 name:'Sakura Trading · bottle returns',
 rect:Object.freeze({minX:-38.15,maxX:-24.25,minZ:18.8,maxZ:23.1}),
 walls:Object.freeze({north:'block',south:'block',east:'block',west:'block'}),
 gates:Object.freeze({east:Object.freeze([[19.2,21.6]])}),
 access:Object.freeze([-21,20.4]),read:Object.freeze([-23.35,20.4]),
 why:'Cases from the Minato round are transferred at the Quay Warehouse. Sealed empties are bulk-sorted here beside Market Street for collection by the brewery’s mainland truck.',
 hours:'The island round still returns to Minato Quay at 11:30 on Tuesdays and Fridays when Kōji is ashore.',
});
export const SHIOSAKI_FREIGHT_DESK=Object.freeze({
 id:'shiosaki-freight-desk',x:-28.75,z:5.15,width:4.9,depth:7.7,
 stand:Object.freeze([-23.5,6.35]),connection:Object.freeze([-21,6.35]),
});
