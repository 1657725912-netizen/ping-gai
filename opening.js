export const QINGDAO_WEATHER_URL='https://api.open-meteo.com/v1/forecast?latitude=36.0671&longitude=120.3826&current=temperature_2m&timezone=Asia%2FShanghai&timeformat=unixtime&forecast_days=1';
export function dateGreeting(now=new Date()){
 const parts=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'numeric',day:'numeric',weekday:'long'}).formatToParts(now),get=type=>parts.find(p=>p.type===type)?.value;
 return `今天是${get('month')}月${get('day')}日，${get('weekday')}。`;
}
export function readTemperature(payload,now=Date.now()){
 const temp=payload?.current?.temperature_2m,time=payload?.current?.time;
 if(typeof temp!=='number'||!Number.isFinite(temp)||temp< -70||temp>60||payload?.current_units?.temperature_2m!=='°C'||!Number.isFinite(time)||now-time*1000>90*60000||time*1000-now>10*60000)throw new Error('weather unavailable or stale');
 return Math.round(temp*10)/10;
}
export async function fetchTemperature(fetcher=fetch,now=()=>Date.now(),timeout=6000){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
 try{const response=await fetcher(QINGDAO_WEATHER_URL,{signal:controller.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(!response.ok)throw new Error('weather request failed');return readTemperature(await response.json(),now());}catch{return null}finally{clearTimeout(timer)}
}
export function openingText(temp,now=new Date()){return dateGreeting(now)+(typeof temp==='number'&&Number.isFinite(temp)?`青岛现在的气温是${temp}℃。`:'青岛的气温暂时没取到。');}
