// Calendar dates are represented as UTC labels, never as elapsed 24-hour periods.
export const zone='America/Los_Angeles'
const calendar=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'})
export function pacific(time){
 const [month,day,year]=calendar.format(time).split('/').map(Number)
 return new Date(Date.UTC(year,month-1,day))
}
export const dayNumber=(time=Date.now())=>pacific(time).getTime()/86400000
export const weekOf=(time=Date.now())=>Math.floor((dayNumber(time)-4)/7) // Monday
export function midnight(year,month,day=1){
 // At 07:00 UTC it is either midnight PDT or still yesterday in PST.
 const date=Date.UTC(year,month,day),early=date+7*3600000
 return pacific(early).getTime()===date?early:early+3600000
}
