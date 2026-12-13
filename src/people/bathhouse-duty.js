import {townCalendarAt} from '../town-clock.js';
const clock=m=>((m%1440)+1440)%1440;
export const LOBBY_COFFEE=Object.freeze({opens:600,closes:690,price:300});
export function bathhouseCoffeeOpen(minutes,weekday=townCalendarAt(minutes).weekday){
 const t=clock(minutes);
 return weekday>=1&&weekday<=5&&t>=LOBBY_COFFEE.opens&&t<LOBBY_COFFEE.closes;
}
// Weekday evenings use the existing self-pay ticket tray. No new staff body.
// Christina still keeps her established Saturday J-Mart shift.
export function bathhouseAttendantAt(minutes,weekday=townCalendarAt(minutes).weekday){
 const t=clock(minutes);
 if(t<600||t>=1320)return null;
 if(weekday===6||weekday===0&&t>=1020)return 'Miss Higa';
 return t<720||t>=780&&t<1020?'Christina':null;
}
