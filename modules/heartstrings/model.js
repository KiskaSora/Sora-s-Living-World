const text=(v,n=500)=>typeof v==='string'?v.trim().slice(0,n):'';
export const DIMENSIONS={love:'Любовь',attraction:'Влечение',attachment:'Привязанность',trust:'Доверие',jealousy:'Ревность',fear:'Страх потери',openness:'Открытость',resentment:'Обида',respect:'Уважение',dependence:'Зависимость'};
export const LEVELS={unknown:'Неясно',absent:'Отсутствует',faint:'Слабое',growing:'Растёт',stable:'Устойчивое',strong:'Сильное',conflicted:'Противоречивое',fragile:'Хрупкое',waning:'Угасает'};
const own=(o,k)=>Object.hasOwn(o,k);
const key=(a,b)=>JSON.stringify([a,b]);
export function normalizeObservation(x,manual=false){
 if(!x||typeof x!=='object')return null;const actor=text(x.actor,100),target=text(x.target,100);if(!actor||!target||actor===target)return null;
 const o={actor,target};const fields={};for(const [k,v] of Object.entries(x.feelings??{}))if(own(DIMENSIONS,k)&&own(LEVELS,v))fields[k]=v;
 if(Object.keys(fields).length)o.feelings=fields;
 for(const [k,n] of [['summary',650],['dynamic',180],['desire',450],['conflict',450],['loveLanguage',250],['quote',300]])if(typeof x[k]==='string')o[k]=text(x[k],n);
 if(Number.isInteger(x.message)&&x.message>=0)o.message=x.message;
 if(manual){if(typeof x.locked==='boolean')o.locked=x.locked;if(x.remove===true)o.remove=true;o.certainty='manual'}
 else {o.certainty='inferred';if(!o.quote)return null}
 if(!Object.keys(fields).length&&!['summary','dynamic','desire','conflict','loveLanguage','locked','remove'].some(k=>own(o,k)))return null;
 return o
}
export function groundObservations(rows,people,messages){if(!Array.isArray(rows))return [];const ids=new Map(people.map(p=>[p.id,p]));const out=[];for(const raw of rows.slice(0,12)){const o=normalizeObservation(raw);if(!o||!ids.has(o.actor)||!ids.has(o.target)||ids.get(o.actor).player||!Number.isInteger(o.message))continue;const msg=messages[o.message];if(!msg||!String(msg.text??'').includes(o.quote))continue;out.push(o)}return out}
export function reduceHeart(state,event,world={}){const rows=event?.patch?.heart;if(!Array.isArray(rows))return state;let result=state;const manual=event.source==='manual';
 for(const raw of rows.slice(0,12)){const o=normalizeObservation(raw,manual);if(!o)continue;const k=key(o.actor,o.target),old=result.find(r=>r.id===k);if(o.remove&&manual){result=result.filter(r=>r.id!==k);continue}if(old?.locked&&!manual)continue;
 const next={...(old??{id:k,actor:o.actor,target:o.target,feelings:{},history:[],locked:false})};
 for(const field of ['summary','dynamic','desire','conflict','loveLanguage','locked','quote','certainty','message'])if(own(o,field))next[field]=o[field];
 next.feelings={...next.feelings,...o.feelings};
 const changed=JSON.stringify([next.feelings,next.summary,next.dynamic,next.desire,next.conflict,next.loveLanguage,next.locked])!==JSON.stringify([old?.feelings,old?.summary,old?.dynamic,old?.desire,old?.conflict,old?.loveLanguage,old?.locked]);
 if(changed)next.history=[...(old?.history??[]),{anchor:event.anchor??'root',clock:world.clock??null,feelings:{...next.feelings},summary:next.summary??'',quote:o.quote??'',certainty:o.certainty}].slice(-40);
 result=[...result.filter(r=>r.id!==k),next]
 }return result}
export const heartModule={id:'heartstrings',name:'Heartstrings · отношения',initial:()=>[],reduce:reduceHeart};
export const HEART_INSTRUCTION='Optional Heartstrings: return heart: [{actor,target,feelings:{love,attraction,attachment,trust,jealousy,fear,openness,resentment,respect,dependence},dynamic,summary,desire,conflict,loveLanguage,quote,message}]. Actor and target must be IDs from heartPeople, never player as actor. Only update changed fields supported by story. Allowed values: unknown, absent, faint, growing, stable, strong, conflicted, fragile, waning. Never infer affection from intimacy alone or jealousy from love; distinct independent dimensions. Use an exact contiguous quote <=300 characters from supplied messages and its zero-based array index. All emotional conclusions are hypotheses, not facts; do not invent secret wishes, force romance, assign player feelings, or act for characters. Omit unsupported fields. Write descriptions in Russian. Return [] if no change.';
