import {SAKURA_UPPER_ROOF} from './sakura-roof-layout.js';

// Owner, 28 November: the seagulls' home and nest belong on Sakura Konbini's roof.
// Positions are LOCAL to the actual 'Sakura glass storefront', whose matrix is
// supplied by the assembled town; the historical footprint is not its transform.
const top=SAKURA_UPPER_ROOF.slab.top;
const parapet=SAKURA_UPPER_ROOF.parapet,capTop=parapet.capY+parapet.capHeight/2;
export const GULL_HOME=Object.freeze({
 id:'sakura-roof',name:'Sakura Konbini roof',frame:'Sakura glass storefront',
 why:'The gulls roost above Sakura, overlooking Main Street and the harbour; their small nest stays inside the upper roof parapet, away from the shop entrance.',
 nest:Object.freeze([.9,top,-7.35]),
 // Shio watches the island from the front cap; the others shelter beside the nest.
 roosts:Object.freeze([[.1,capTop,parapet.z.at(-1)],[1.8,top,-6.35],[1.85,top,-8.25],[.05,top,-8.25]].map(Object.freeze)),
 // A temporary standalone fixture frame only. Live builds use the actual storefront matrix.
 fixtureFrame:Object.freeze({position:Object.freeze([-7.45,0,-26.8]),yaw:Math.PI/2}),
});
