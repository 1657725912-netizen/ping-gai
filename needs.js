export const NEEDS_KEY='pinggai-needs-v1';
const clamp=v=>Math.max(0,Math.min(100,v));
export class Needs {
 constructor(storage,now=Date.now()){this.storage=storage;this.saved=now;try{this.state=JSON.parse(storage.getItem(NEEDS_KEY)||'null')}catch{}if(!this.state||!['food','water','energy','at'].every(k=>Number.isFinite(this.state[k])))this.state={food:90,water:90,energy:85,at:now};this.advance(now);}
 advance(now=Date.now(),mode='',seconds=0){const hours=Math.max(0,Math.min(24,(now-this.state.at)/3600000));this.state.food=clamp(this.state.food-hours*8);this.state.water=clamp(this.state.water-hours*12);this.state.energy=clamp(this.state.energy-hours*3);const dt=Math.max(0,Math.min(.1,seconds));if(mode==='rest')this.state.energy=clamp(this.state.energy+dt*.7);else if(mode==='run'||mode==='jump'||mode==='nestHop')this.state.energy=clamp(this.state.energy-dt*.1);else if(mode==='walk')this.state.energy=clamp(this.state.energy-dt*.045);this.state.at=now;if(now-this.saved>=15000)this.save(now);return this.state;}
 feed(){this.state.food=clamp(this.state.food+32);this.save();}
 drink(){this.state.water=clamp(this.state.water+48);this.save();}
 save(now=Date.now()){this.saved=now;try{this.storage.setItem(NEEDS_KEY,JSON.stringify(this.state));}catch{}}
 cue(){return this.state.water<30?'有点渴':this.state.food<30?'肚子饿了':this.state.energy<30?'有点困':'状态很好';}
}
