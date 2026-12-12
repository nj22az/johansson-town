// Preferred two-hour visit window, usual purchase and an occasional change.
// Each pair is a short exchange at the register, never a player notification.
const regulars={
 Thao:{slot:2,usual:'soda',lines:[
  ['Who’s minding the bar?', 'The plant. Very good listener.'],
  ['Is the jukebox working?', 'Only if you like the same song.']]},
 Nhung:{slot:0,usual:'coffee',change:'sandwich',lines:[
  ['Busy day at the clinic?', 'Three scraped knees before ten.'],
  ['Did you get a lunch break today?', 'Five minutes under the big tree.']]},
 Chin:{slot:1,usual:'bun',change:'cola',lines:[
  ['How’s that little scooter?', 'It starts! Stopping is next.'],
  ['Still fixing the fan?', 'It’s keeping me cool for once.']]},
 Sverker:{slot:2,usual:'notebook',lines:[
  ['Another freight book?', 'The tide got the last one.'],
  ['Any room for a sketch in there?', 'The last page is for boats.']]},
 'Mrs Sato':{slot:3,usual:'tea',change:'crackers',lines:[
  ['How are the tomatoes?', 'The sparrows had the first one.'],
  ['Is your cat still on the till?', 'She thinks she owns the place.']]},
 Tetsuo:{slot:4,usual:'battery',change:'coffee',lines:[
  ['Did you catch the ball game?', 'Only the last out. All that static!'],
  ['Any luck with that old radio?', 'I got a station from Taiwan.']]}
};
export const usualWindow=name=>regulars[name]?.slot;
export function shoppingList(name,day){
 const r=regulars[name];
 if(!r)return [];
 return r.change&&((day+r.slot)%4===3)?[r.change,r.usual]:[r.usual];
}
export function tillChat(name,item,day){
 const r=regulars[name];
 if(!r||!shoppingList(name,day).includes(item))return null;
 const turn=day+r.slot;
 if(turn%3===1)return null; // Some visits pass with just a nod.
 return r.lines[turn%2];
}
