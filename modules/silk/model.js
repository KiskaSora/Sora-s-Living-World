const str=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
const clock=c=>c&&Number.isSafeInteger(c.day)&&c.day>=0&&Number.isInteger(c.minute)&&c.minute>=0&&c.minute<1440?c.day*1440+c.minute:null;
export function normalizeLetter(x){if(!x||typeof x!=='object')return null;const id=str(x.id,100),from=str(x.from,120),to=str(x.to,120),body=str(x.body,8000);if(!id||!from||!to||!body||from===to)return null;return {id,direction:x.direction==='incoming'?'incoming':'outgoing',from,to,body,subject:str(x.subject,150),method:['bird','courier','magic','post','hand'].includes(x.method)?x.method:'courier',status:'draft',read:false,archived:false,due:null,dispatch:null,replyTo:str(x.replyTo,100)}}
export function phase(l,c){if(l.status!=='transit')return l.status;const now=clock(c);return now!==null&&l.due!==null&&now>=l.due?'delivered':'transit'}
export function reduceLetters(state,event,world={}){const a=event?.patch?.moduleData?.silk;if(!a||typeof a!=='object')return state;const old=state.find(x=>x.id===a.id),now=world.clock;let next;
 if(a.type==='create'){next=normalizeLetter(a.letter);return next&&!state.some(x=>x.id===next.id)?[...state,next]:state}
 if(!old)return state;const p=phase(old,now);
 if(a.type==='edit'&&p==='draft'){next=normalizeLetter({...old,...a.letter,id:old.id,direction:old.direction});if(!next)return state}
 else if(a.type==='send'&&p==='draft'){const delay=Number(a.delay);if(!Number.isInteger(delay)||delay<0||delay>43200)return state;const t=clock(now);next={...old,status:delay===0?'delivered':'transit',dispatch:t,due:t===null?null:t+delay}}
 else if(a.type==='deliver'&&p==='transit')next={...old,status:'delivered'};
 else if(a.type==='read'&&p==='delivered')next={...old,status:'delivered',read:true};
 else if(a.type==='cancel'&&['draft','transit'].includes(p))next={...old,status:'cancelled'};
 else if(a.type==='archive'&&['delivered','cancelled'].includes(p))next={...old,archived:true};
 else if(a.type==='restore'&&old.archived)next={...old,archived:false};
 else return state;
 return state.map(x=>x.id===old.id?next:x)
}
export function readableText(l,c){if(l.direction==='incoming'&&(phase(l,c)!=='delivered'||!l.read))return '';return [l.from+' → '+l.to,l.subject,l.body].filter(Boolean).join('\n\n')}
export const silkModule={id:'silk',name:'Silk & Ink · письма',initial:()=>[],reduce:reduceLetters};
