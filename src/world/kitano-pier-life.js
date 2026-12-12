import {FERRY_TIMETABLE,FERRY_PREPARE_MINUTES,nextSailing} from './ferry-timetable.js';
import {serviceTime} from '../people/commuter-schedule.js';
import {TROPIC_PLACES} from './tropical-island.js';

export const KITANO_BOARD=Object.freeze({u:-45,v:34.4,angle:Math.PI,level:1.22});
// Off to one side of the reading point, not occupying the passenger approach.
export const KITANO_BOARD_CHECK=Object.freeze([-44.15,32.95]);
const arrivals=FERRY_TIMETABLE.filter(s=>s.to==='airport');
const departures=FERRY_TIMETABLE.filter(s=>s.from==='airport');
export const KITANO_LAST_BOAT=departures.at(-1).departs;
// Check the board after the morning return and again well before the afternoon
// departure. Derive both windows from the same timetable the ferry follows.
const layover=arrivals.find(s=>s.id==='out-0');
const after=departures.find(s=>s.id==='in-1');
const checkAfter=layover.arrives+18,checkBefore=after.departs-22;
export const KITANO_BOARD_ROUNDS=Object.freeze([
 [checkAfter,Math.min(checkAfter+7,after.departs-FERRY_PREPARE_MINUTES-5)],
 [checkBefore,after.departs-FERRY_PREPARE_MINUTES-8],
].filter(([a,b])=>a<b).map(Object.freeze));
const dayMinute=m=>((m%1440)+1440)%1440;
export const kitanoBoardRound=minutes=>KITANO_BOARD_ROUNDS.some(([a,b])=>dayMinute(minutes)>=a&&dayMinute(minutes)<b);

export function kitanoLandingNotice(minutes){
 const next=nextSailing(minutes,'airport');
 const tomorrow=Math.floor(next.at/1440)>Math.floor(minutes/1440);
 const departure=serviceTime(next.sailing.departs);
 return (tomorrow?'No more scheduled boats tonight. First boat tomorrow: ':'Next scheduled boat to Minato: ')
  +departure+'. Last daily boat: '+serviceTime(KITANO_LAST_BOAT)+'. Be aboard before the departure horn.'
  +'\n\nFor The Last Lantern, Coral Bay and Hinata lookout, follow the passenger walk to the timber trail gate at the market square. The two houses behind the cargo court are private homes.';
}

/** Kai speaks from what he is actually doing, not from a guessed ship position. */
export function kaiPierLine({task,state,rest,minutes}){
 if(task&&state==='reported complete')return 'That line’s fast. Leave the bitts clear, please.';
 if(task)return state==='waiting for ship crew'?'I’m at the bitt. Just waiting for their deckhand.':'Give the lines a little room, would you? I’ll be with you after.';
 if(rest==='to board'||rest==='at board')return 'I check the board before people start coming down from the plaza. Saves a walk if they know when the last boat goes.';
 if(rest==='to lunch'||rest==='at lunch')return 'Best seat on Kitano, this. Open the lunch tin and you can still keep an eye on the channel.';
 if(rest==='going home'||rest==='home')return 'That’s me done for the day. My place is just up the lane.';
 if(rest==='to the pier')return 'Morning. Down to check the berth before the first boat.';
 const next=nextSailing(minutes,'airport'),time=serviceTime(next.sailing.departs);
 if(next.wait<=5)return 'Minato boat’s due out at '+time+'. Best head for the gangway before the horn.';
 if(Math.floor(next.at/1440)>Math.floor(minutes/1440))return 'No more scheduled boats today. First one to Minato is '+time+' tomorrow.';
 return 'Going back to Minato? Next one’s at '+time+'. For Coral Bay, take the trail from the market square.';
}

/** Public places on Kitano, from the island's local metre grid, not the last transport action. */
const {plaza:AIRPORT_PLAZA,coralBay,lookout,turtleCove}=TROPIC_PLACES;
const SHORE_DISTRICTS=[[coralBay,23,'Coral Bay'],[lookout,11,'Hinata lookout'],[turtleCove,16,'Turtle Cove']];
export function kitanoPlaceAt(u,v){
 if(u<AIRPORT_PLAZA.minX-24&&v>=18&&v<38)return 'Ferry landing';
 if(u>=AIRPORT_PLAZA.minX-1&&u<=AIRPORT_PLAZA.maxX+1&&v>=AIRPORT_PLAZA.minZ-1&&v<=AIRPORT_PLAZA.maxZ+1)return 'Kitano market square';
 for(const [[x,z],r,name] of SHORE_DISTRICTS){
  if(Math.hypot(u-x,v-z)<r)return name;
 }
 if(u<-23&&v<73&&v>=38)return 'Kitano hamlet';
 return 'Island trails';
}
