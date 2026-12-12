// The mainland school day preserves the existing 08:15 arrival, 08:25 lesson
// and 15:30 end of lessons. Ferry departures are a transport decision.
const mins=(h,m=0)=>h*60+m;
export const MAINLAND_SCHOOL_DAY=Object.freeze({
 doorsOpen:mins(7,30),assembly:mins(8,15),lesson:mins(8,25),serving:mins(12,20),
 lunch:mins(12,30),cleaning:mins(12,55),lessonPm:mins(13,15),dismissal:mins(15,30),closes:mins(17),
});
export const MAINLAND_SCHOOL_PHASES=Object.freeze({
 closed:'School is closed.',weekend:'No classes today.',morning:'Pupils arrive and change shoes.',assembly:'Morning assembly.',
 lesson:'Morning lessons.',serving:'The lunch squad is serving school lunch.',lunch:'School lunch.',
 cleaning:'Pupils clean their classroom.',lessonPm:'Afternoon lessons.',after:'Lessons are over. Island pupils head for the ferry.',
});
export const schoolClock=minutes=>Math.floor(((minutes%1440)+1440)%1440);
export const schoolWeekday=weekday=>Number.isInteger(weekday)&&weekday>=1&&weekday<=5;
export function mainlandSchoolPhase(minutes,weekday=1){
 const t=schoolClock(minutes),s=MAINLAND_SCHOOL_DAY;
 if(!Number.isFinite(t)||t<s.doorsOpen||t>=s.closes)return 'closed';
 if(!schoolWeekday(weekday))return 'weekend';
 for(const [key,at] of Object.entries(s).reverse()){
  if(t>=at)return key==='doorsOpen'?'morning':key==='dismissal'?'after':key;
 }
 return 'closed';
}
export const mainlandSchoolNotice=(minutes,weekday=1)=>MAINLAND_SCHOOL_PHASES[mainlandSchoolPhase(minutes,weekday)]+'\n08:15 Assembly · 08:25 Lessons · 12:20 Lunch service · 12:55 Cleaning · 15:30 Dismissal';
