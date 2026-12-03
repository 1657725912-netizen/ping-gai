// November 30 is day one of Pinggai's little home.
export const HOME_START={year:2026,month:11,day:30};
export function homeDays(now=new Date()){
 const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
 const first=Date.UTC(HOME_START.year,HOME_START.month-1,HOME_START.day);
 return Math.max(1,Math.floor((today-first)/86400000)+1);
}
export function nextDayDelay(now=new Date()){
 const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
 return Math.max(1000,midnight.getTime()-now.getTime()+500);
}
