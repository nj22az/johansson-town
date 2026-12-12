import {sakuraTillOpen,sakuraOpenAt,SAKURA_HOURS_TEXT} from './sakura-rota.js';
import {kitahamaShopOpen,HOURS} from '../world/okinawa/kitahama-shop.js';

// Only offered when someone checks a door. The last half hour at Sakura
// is for closing stock, so it isn't a shopping alternative then.
export function shopDoorNotice(id,minutes){
 if(id==='market'){
  if(sakuraOpenAt(minutes))return 'The shutter is going up. Just a moment.';
  const hours='Sakura Shōten · '+SAKURA_HOURS_TEXT+', closed Saturdays. Last sale at 20:00.';
  return hours+(kitahamaShopOpen(minutes)?' Johansson Mart at the entrance to Kitahama is open until 21:00.':'');
 }
 return HOURS.signEnglish+(sakuraTillOpen(minutes)?' Sakura Shōten on Main Street is selling until 20:00.':'');
}
