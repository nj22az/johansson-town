import {townCalendarAt} from '../town-clock.js';
export const BULLETIN_TITLE='Minato Shimbun · weekly community bulletin';
const NOTICES=[
 ['Harbour notes','Minato Maru carries cars to Shiosaki. Read the next sailing on the pier board. The school boat is the separate passenger launch.'],
 ['From the classroom','Miss Higa’s class is measuring the tide marks. If you see pupils at the rail, give them room to read the numbers.'],
 ['Around town','Morning coffee has moved to the Umi-no-yu lobby, weekdays from ten to half past eleven. The old Higa storefront is closed.'],
 ['A note from Dr Nhung','Minato has a one-bed emergency room. Shiosaki has the district hospital. After hours, follow the number on the emergency room door.'],
];
const edition=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',timeZone:'UTC'});
export function communityBulletin(minutes){
 const date=townCalendarAt(minutes),start=Math.floor(minutes/1440)-((date.weekday+6)%7);
 const topic=NOTICES[((Math.floor(start/7)%NOTICES.length)+NOTICES.length)%NOTICES.length];
 const monday=townCalendarAt(start*1440+720);
 return 'Week of '+edition.format(new Date(Date.UTC(monday.date.getFullYear(),monday.date.getMonth(),monday.date.getDate())))+'\n\n'+topic.join('\n')+'\n\nLeave notices at the hall for next week’s sheet.';
}
