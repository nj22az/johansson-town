import {airportWorld} from '../world/airport-ground.js';
import {TROPIC_PLACES} from '../world/tropical-island.js';

// Listening points are the public shore stops, not invisible emitters up the hill.
export const KITANO_SHORE_ZONES=Object.freeze([
 {name:'Coral Bay',at:airportWorld(...TROPIC_PLACES.coralBay),radius:23,gain:.62},
 {name:'Turtle Cove',at:airportWorld(...TROPIC_PLACES.turtleCove),radius:20,gain:.48},
].map(z=>Object.freeze({...z,at:Object.freeze(z.at)})));

export function kitanoSurfLevel(x,z){
 let level=0;
 for(const {at:[u,v],radius,gain} of KITANO_SHORE_ZONES){
  const n=Math.max(0,1-Math.hypot(x-u,z-v)/radius);
  level=Math.max(level,gain*n*n);
 }
 return level;
}
