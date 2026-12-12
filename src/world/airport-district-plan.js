import {TROPIC_PLACES} from './tropical-island.js';
/** A pair of useful shops by the ferry: a hot meal near the landing and provisions for the trail. */
export const AIRPORT_PLAZA=TROPIC_PLACES.plaza;
const [x,z]=TROPIC_PLACES.refreshments;
const counter=(title,x,z,colour,roof,line,items)=>Object.freeze({title,x,z,colour,roof,line,items:Object.freeze(items.map(Object.freeze))});
export const AIRPORT_SHOPS=Object.freeze([
 counter('Kitano Noodles',x,z,0x67948b,0x557c78,'A hot bowl for lunch, and coffee for the first boat.',[['Canned coffee',100],['Kitano noodle lunch',280,'eat-here']]),
 counter('Trail Pantry',x+9.4,z,0xb47c59,0x945f4d,'Pick up a rice ball or a bottle of island tea before walking into the hills.',[['Pork tamago onigiri',140],['Sanpin jasmine tea',120]]),
]);
