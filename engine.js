export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export class PetEngine {
 constructor(data,{random=Math.random,ensure=async()=>{},onChange=()=>{},onHearts=()=>{},onSpeech=()=>{},onPotty=()=>{},onDrink=()=>{}}={}){
  this.data=data;this.random=random;this.ensure=ensure;this.onChange=onChange;this.onHearts=onHearts;this.onSpeech=onSpeech;this.onPotty=onPotty;this.onDrink=onDrink;this.mode='seat';this.age=0;this.hold=8;this.queue=[];this.pending='';this.busy=false;this.token=0;this.paused=false;this.time=0;this.feeding=false;this.lastJump=-100;this.nextBlink=3;this.blinkUntil=-1;this.nextSpeech=25;this.role='哥哥';this.sign=-1;this.x=0;this.y=0;this.w=330;this.h=231;this.W=375;this.H=500;this.lastRub=-10;this.rubUntil=0;this.bellyUntil=0;this.nextLook=6;this.lookUntil=2;this.pointer=null;this.entry={clip:'seat'};this.atNest=false;this.homeMessageSaid=false;
 }
 rand(a,b){return a+this.random()*(b-a)}
 nestLayout(){const width=Math.min(this.W-28,this.w*.98),height=width*2/3,left=this.W-width-14,top=Math.max(this.h*.27,Math.min(this.H*.32,this.H-height-95));return {left,top,width,height}}
 bounds(){const bed=this.nestLayout(),bottom=Math.max(0,this.H-this.h*.96),ground=Math.max(this.H*.61,bed.top+bed.height*.92+40);return {left:-.18*this.w,right:this.W-.82*this.w,top:Math.min(bottom,Math.max(0,ground-this.h*.946)),bottom}}
 home(){const bed=this.nestLayout(),b=this.bounds();return {bed,x:clamp(bed.left+bed.width*.5-this.w*.453,b.left,b.right),y:bed.top+bed.height*.68-this.h*.946}}
 porch(){const b=this.bounds(),home=this.home(),stride=this.data.walkStride*this.w/360;return {x:home.x,y:Math.min(b.bottom,b.top+stride*.55)}}
 planWalkTo(target){const b=this.bounds(),stride=this.data.walkStride*this.w/360;let x=this.x,y=this.y;const plan=[];
  for(let leg=0;leg<6;leg++){
   const dy=target.y-y;let slope=0,sign,steps;
   if(Math.abs(dy)>stride*.27){slope=dy>0?.5:-.5;const leftRoom=x-b.left,rightRoom=b.right-x;sign=rightRoom>=leftRoom?1:-1;const room=sign>0?rightRoom:leftRoom;steps=Math.min(Math.max(1,Math.round(Math.abs(dy)/(stride*.5))),Math.floor(room/stride));const yRoom=slope>0?b.bottom-y:y-b.top;steps=Math.min(steps,Math.floor(Math.max(0,yRoom)/(stride*.5)));}
   else{sign=target.x>=x?1:-1;steps=Math.round(Math.abs(target.x-x)/stride);const room=sign>0?b.right-x:x-b.left;steps=Math.min(steps,Math.floor(room/stride));}
   if(steps<1)break;
   const right=sign>0,clip=slope<0?'walkUp':slope>0?'walkDown':'walkFlat';
   plan.push(this.clip('rise'),this.clip(right?'faceWalkRight':'faceWalk'),this.clip('startWalk',{mirror:right}),{clip,mode:'walk',duration:steps*.9,steps,stride,period:.9,sign,slope,fromX:x,fromY:y},this.clip('stopWalk',{mirror:right}),this.clip(right?'faceViewerRight':'faceViewer'),this.clip('sit'),this.seat(0));
   x+=sign*steps*stride;y+=steps*stride*slope;
  }
  return {plan,x,y};
 }
 nestHop(from,to,inside){return this.clip('jump',{mode:'nestHop',fromX:from.x,fromY:from.y,toX:to.x,toY:to.y,nestTarget:inside})}
 goHome(){
  const home=this.home();if(this.atNest){this.sequence([this.clip('turnToLie'),this.clip('lieDown'),this.clip('rest',{duration:this.rand(22,48)})]);return}
  const approach=this.planWalkTo(this.porch());const plan=approach.plan;
  plan.push(this.clip('rise'),this.clip('faceWalk'),this.nestHop(approach,home,true),this.clip('faceViewer'),this.clip('sit'),this.clip('turnToLie'),this.clip('lieDown'),this.clip('rest',{duration:this.rand(22,48)}));this.sequence(plan);
 }
 leaveNest(action){this.pending=action;const porch=this.porch();this.sequence([this.clip('rise'),this.clip('faceWalk'),this.nestHop({x:this.x,y:this.y},porch,false),this.clip('faceViewer'),this.clip('sit'),this.seat(0)])}
 behindNestRim(){const bed=this.nestLayout();return this.mode==='nestHop'?this.y+this.h*.946<bed.top+bed.height*.87:this.atNest}
 resize(W,H){this.W=W;this.H=H;this.w=Math.min(360,W*.94,H*1.05);this.h=this.w*.7;const b=this.bounds();if(this.atNest){const home=this.home();this.x=home.x;this.y=home.y}else{this.x=clamp(this.x,b.left,b.right);this.y=clamp(this.y||b.bottom,b.top,b.bottom)}if(this.mode==='walk'||this.mode==='run'||this.mode==='nestHop'){this.queue=[];this.pending='';this.busy=false;this.token++;this.mode='seat';this.entry={clip:'seat'};this.age=0;this.hold=6;}}
 async begin(entry){const token=++this.token;this.busy=true;try{await this.ensure(entry.clip)}catch(error){this.busy=false;this.onChange('error',error);return}if(token!==this.token)return;this.busy=false;this.entry=entry;this.mode=entry.mode||entry.clip;this.age=entry.offset||0;this.hold=entry.duration??this.data.clips[entry.clip].duration;this.onChange(this.mode);if(this.mode==='belly'){this.bellyUntil=this.time+12;this.rubUntil=0}if(this.mode==='happy'){this.onHearts(4,.61,.36);this.onSpeech(`谢谢${this.role}，肠肠真好吃。`);}if(this.mode==='rest'&&this.atNest&&!this.homeMessageSaid){this.homeMessageSaid=true;this.onSpeech('我现在在我们未来的家，在这里等着爸爸、妈妈和哥哥。');this.nextSpeech=this.time+this.rand(55,110);}}
 sequence(entries){this.queue=entries.slice();const first=this.queue.shift();if(first)this.begin(first)}
 clip(clip,extra={}){return {clip,...extra}}
 seat(duration=this.rand(8,20)){return this.clip('seat',{duration})}
 sleeping(){return ['rest','lookUp','liftHead','sitUp','turnToRise','lieDown','turnToLie'].includes(this.mode)}
 bellyScene(){return ['belly','bellyRoll','bellyReturn','bellyBridge','bellyUnbridge','lieForBelly'].includes(this.mode)}
 request(action,target){this.paused=false;if(action!=='feedReady'&&action!=='eat')this.feeding=false;if(target)this.target=target;this.pending=action;
  if(this.busy)return;
  if(this.mode==='seat'){this.execute();return}
  if(this.mode==='rest'){this.sequence([this.clip('liftHead'),this.clip('sitUp'),this.clip('turnToRise'),this.seat(0)]);return}
  if(this.mode==='lookUp'){this.sequence([this.clip('sitUp'),this.clip('turnToRise'),this.seat(0)]);return}
  if(this.mode==='belly'){this.returnBelly();return}
  if(this.mode==='bellyRoll'){const progress=clamp(this.age/this.hold,0,1);this.sequence([this.clip('bellyReturn',{offset:(1-progress)*this.data.clips.bellyReturn.duration}),this.clip('bellyUnbridge'),this.clip('sitUp'),this.clip('turnToRise'),this.seat(0)]);return}
  if(this.mode==='walk'){const units=Math.ceil(this.age/.9);this.hold=Math.min(this.hold,Math.max(1,units)*.9);this.entry.steps=Math.round(this.hold/.9);}
 }
 execute(){const action=this.pending;this.pending='';if(this.atNest&&['walk','run','call','jump','drink'].includes(action)){this.leaveNest(action);return}
  if(action==='drink'){this.sequence([this.clip('seat',{mode:'drink',duration:4}),this.seat(this.rand(6,12))]);return}
  if(action==='potty'){this.sequence([this.clip('seat',{mode:'potty',duration:4.5}),this.seat(this.rand(6,12))]);return}
  if(action==='belly'){this.sequence([this.clip('turnToLie'),this.clip('lieForBelly'),this.clip('bellyBridge'),this.clip('bellyRoll'),this.clip('belly',{duration:Infinity})]);return}
  if(action==='rest'){this.goHome();return}
  if(action==='feedReady'){this.feeding=true;this.onSpeech('想吃肠肠。');this.sequence([this.clip(this.random()<.5?'callTiltLeft':'callTiltRight'),this.seat(Infinity)]);return}
  if(action==='eat'){this.feeding=false;this.sequence([this.clip('eat'),this.clip('happy'),this.seat(this.rand(10,22))]);return}
  if(action==='jump'){this.lastJump=this.time;this.sign=-1;this.sequence([this.clip('rise'),this.clip('faceWalk'),this.clip('jump'),this.clip('faceViewer'),this.clip('sit'),this.seat(this.rand(12,24))]);return}
  if(action==='call'||action==='walk'||action==='run'){this.route(action);return}
  if(action==='seat'){this.begin(this.seat(this.rand(12,24)));return}
  this.choose();
 }
 route(action){const b=this.bounds(),call=action==='call';let run=action==='run',stride=(run?this.data.runStride:this.data.walkStride)*this.w/360;const target=call?clamp((this.target?.x??this.W*.5)-this.w*.47,b.left,b.right):this.rand(b.left,b.right);this.sign=target>=this.x?1:-1;let room=this.sign>0?b.right-this.x:this.x-b.left;if(!call&&room<stride*2){this.sign*=-1;room=this.sign>0?b.right-this.x:this.x-b.left}
  if(call&&Math.abs(target-this.x)<stride*.75){this.sequence([this.clip(this.random()<.5?'callTiltLeft':'callTiltRight'),this.seat(8)]);return}
  if(run&&room/stride<3){run=false;stride=this.data.walkStride*this.w/360}
  const max=Math.floor(room/stride);if(max<1){this.begin(this.seat(8));return}
  let steps=Math.max(1,Math.min(max,call?Math.round(Math.abs(target-this.x)/stride):Math.floor(this.rand(run?3:5,run?10:23)))),period=run?.8:.9;let slope=run||call?0:[-.5,0,0,.5][Math.floor(this.random()*4)];if(slope){const roomY=slope>0?b.bottom-this.y:this.y-b.top,maxY=Math.floor(Math.max(0,roomY)/(stride*Math.abs(slope)));if(maxY<2)slope=0;else steps=Math.min(steps,maxY)}const move={clip:run?'runLoop':slope<0?'walkUp':slope>0?'walkDown':'walkFlat',mode:run?'run':'walk',duration:steps*period,steps,stride,period,sign:this.sign,slope,fromX:this.x,fromY:this.y};
  const right=this.sign>0,plan=[];if(call)plan.push(this.clip(this.random()<.5?'callTiltLeft':'callTiltRight'));plan.push(this.clip('rise'),this.clip(right?'faceWalkRight':'faceWalk'));if(!run)plan.push(this.clip('startWalk',{mirror:right}));plan.push(move);if(!run)plan.push(this.clip('stopWalk',{mirror:right}));plan.push(this.clip(right?'faceViewerRight':'faceViewer'),this.clip('sit'),this.seat(run?this.rand(16,30):this.rand(7,20)));this.sequence(plan);
 }
 returnBelly(){this.sequence([this.clip('bellyReturn'),this.clip('bellyUnbridge'),this.clip('sitUp'),this.clip('turnToRise'),this.seat(0)])}
 rub(){if(this.mode!=='belly'||this.paused)return;this.bellyUntil=this.time+9;this.rubUntil=this.time+.7;if(this.time-this.lastRub>=.9){this.lastRub=this.time;this.onHearts(2,.63,.65)}}
 feed(){if(!this.feeding||this.mode!=='seat'||this.busy)return false;this.request('eat');return true}
 choose(){if(this.feeding){this.begin(this.seat(Infinity));return}const r=this.random();if(this.time-this.lastJump>90&&r<.065){this.pending='jump';this.execute()}else if(r<.42){this.pending='rest';this.execute()}else{this.pending=this.random()<.22?'run':'walk';this.execute()}}
 complete(){
  if(this.mode==='potty')this.onPotty();
  if(this.mode==='drink')this.onDrink();
  if(this.mode==='nestHop'){this.x=this.entry.toX;this.y=this.entry.toY;this.atNest=this.entry.nestTarget;this.lastJump=this.time;}
  if(this.mode==='seat'&&this.pending){this.queue=[];this.execute();return}
  if(this.mode==='walk'||this.mode==='run'){this.x=this.entry.fromX+this.entry.sign*this.entry.steps*this.entry.stride;this.y=this.entry.fromY+this.entry.steps*this.entry.stride*(this.entry.slope||0);}
  if(this.mode==='belly'&&this.pending){this.returnBelly();return}
  if(this.queue.length){const next=this.queue.shift();if(next.clip==='rest'&&this.pending){this.queue=[];this.sequence([this.clip('liftHead'),this.clip('sitUp'),this.clip('turnToRise'),this.seat(0)]);return}if(next.clip==='seat'&&this.pending)next.duration=0;if(next.mode==='belly'||next.clip==='belly'){if(this.pending){this.queue=[];this.returnBelly();return}}this.begin(next);return}
  if(this.mode==='rest'){this.sequence([this.clip('liftHead'),this.clip('sitUp'),this.clip('turnToRise'),this.seat(this.rand(2,6))]);return}
  if(this.mode==='seat'){if(this.pending)this.execute();else this.choose();return}
  this.begin(this.seat(6));
 }
 movementUnits(){const e=this.entry;if(this.mode!=='run')return Math.min(e.steps,this.age/e.period);const duration=e.steps*e.period,ramp=Math.min(.35,duration/3),v=e.steps/(duration-ramp),t=clamp(this.age,0,duration),start=q=>v*(q/2-ramp/(2*Math.PI)*Math.sin(Math.PI*q/ramp));return t<ramp?start(t):t>duration-ramp?e.steps-start(duration-t):v*(t-ramp/2)}
 tick(dt){if(this.paused||this.busy)return;dt=clamp(dt,0,.1);this.time+=dt;this.age+=dt;if(this.mode==='nestHop'){const u=clamp((this.age-1.03)/.62,0,1),ease=u*u*(3-2*u);this.x=this.entry.fromX+(this.entry.toX-this.entry.fromX)*ease;this.y=this.entry.fromY+(this.entry.toY-this.entry.fromY)*ease;}
  if(this.mode==='walk'||this.mode==='run'){const units=this.movementUnits();this.x=this.entry.fromX+this.entry.sign*units*this.entry.stride;this.y=this.entry.fromY+units*this.entry.stride*(this.entry.slope||0)}
  if(this.mode==='seat'){if(this.time>=this.nextBlink){this.blinkUntil=this.time+.28;this.nextBlink=this.time+this.rand(3,8)}if(this.time>=this.nextLook){this.lookUntil=this.time+this.rand(1.5,3.5);this.nextLook=this.lookUntil+this.rand(6,18)}}
  if(this.time>=this.nextSpeech&&!this.feeding&&['seat','belly','lookUp'].includes(this.mode)){this.onSpeech(this.random()<.25?'爷爷、奶奶、姥姥、姥爷都在屋里呢，我在这儿陪着你们。':`我爱你，${this.role}。`);this.nextSpeech=this.time+this.rand(55,110)}
  if(this.mode==='belly'&&this.time>=this.bellyUntil){this.returnBelly();return}if(this.age>=this.hold)this.complete();
 }
 frame(){let name=this.entry.clip,u=this.hold===Infinity?0:this.age/this.hold,mirror=!!this.entry.mirror;
  if(this.mode==='drink'){name='gaze7';u=0;}
  if(this.mode==='seat'){name='seat';u=0;if(this.time<this.blinkUntil){name='blink';u=1-(this.blinkUntil-this.time)/.28}else if(this.pointer&&(this.feeding||this.time>this.lookUntil)){const gx=this.pointer.x<this.x+this.w*.3?-1:this.pointer.x>this.x+this.w*.63?1:0,gy=this.pointer.y<this.y+this.h*.2?-1:this.pointer.y>this.y+this.h*.6?1:0;name='gaze'+((gy+1)*3+gx+1)}}
  if(this.mode==='walk'){const units=this.movementUnits();u=units-Math.floor(units);mirror=this.entry.sign>0}
  if(this.mode==='run'){const units=this.movementUnits();name=units<1?'runStart':units>=this.entry.steps-1?'runStop':'runLoop';u=units-Math.floor(units);mirror=this.entry.sign>0}
  const c=this.data.clips[name],index=c.loop?Math.floor((u-Math.floor(u))*c.frames.length):Math.round(clamp(u,0,1)*(c.frames.length-1));return {name,index,frame:c.frames[index],mirror};
 }
}
