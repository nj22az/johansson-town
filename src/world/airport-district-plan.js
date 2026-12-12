import {TROPIC_PLACES} from './tropical-island.js';
/** One working refreshments counter and one departure gate. The runway and schedule are unchanged. */
export const AIRPORT_PLAZA=TROPIC_PLACES.plaza;
const [x,z]=TROPIC_PLACES.refreshments;
export const AIRPORT_SHOPS=Object.freeze([Object.freeze({
 title:'Terminal Refreshments',x,z,line:'Coffee for the first boat and a bowl of noodles before the Naha flight.',
 items:Object.freeze([Object.freeze(['Departure coffee',100]),Object.freeze(['Airport noodle lunch',280])]),
})]);
export const AIRPORT_GATES=Object.freeze([Object.freeze({id:1,title:'GATE 1 · NAHA'})]);
