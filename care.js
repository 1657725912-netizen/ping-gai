// Local calendar schedule and persistent, normalized ground positions.
export const CARE_KEY='pinggai-care-v1';
const dayKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export class Care {
 constructor(storage,random=Math.random){this.storage=storage;this.random=random;this.lastAttempt=0;this.reserved=null;try{this.state=JSON.parse(storage.getItem(CARE_KEY)||'null')}catch{}if(!this.state||!Array.isArray(this.state.piles)||!Array.isArray(this.state.slots))this.state={day:'',slots:[],piles:[]};this.lastAttempt=Number(this.state.lastAttempt)||0;this.state.piles=this.state.piles.filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&typeof p.id==='string');}
 save(){try{this.storage.setItem(CARE_KEY,JSON.stringify(this.state));return true}catch{return false}}
 today(now){const day=dayKey(now);if(this.state.day===day)return;this.state.day=day;this.state.slots=[[8,12],[16,21]].map(([a,b],i)=>({id:day+'-'+i,at:new Date(now.getFullYear(),now.getMonth(),now.getDate(),a).getTime()+Math.floor(this.random()*(b-a)*3600000),done:false}));this.reserved=null;this.save();}
 due(now=new Date()){this.today(now);if(this.reserved||now.getTime()-this.lastAttempt<90000)return null;return this.state.slots.find(s=>!s.done&&s.at<=now.getTime())||null;}
 reserve(slot,now=new Date()){this.reserved=slot.id;this.lastAttempt=now.getTime();this.state.lastAttempt=this.lastAttempt;this.save();}
 deposit(x,y){const slot=this.state.slots.find(s=>s.id===this.reserved);this.reserved=null;if(!slot||slot.done)return false;slot.done=true;this.state.piles.push({id:slot.id,x:Math.max(.06,Math.min(.94,x)),y:Math.max(0,Math.min(1,y))});this.save();return true;}
 clean(){this.state.piles=[];return this.save();}
}
