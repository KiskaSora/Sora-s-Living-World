const clamp=(v,min,max)=>Math.min(Math.max(v,min),max);
const numeric=(v,fallback)=>typeof v==='number'&&Number.isFinite(v)?v:fallback;
export function normalizePrefs(raw={}){raw=raw&&typeof raw==='object'?raw:{};const p=raw.position;return {visible:raw.visible!==false,size:clamp(Math.round(numeric(raw.size,32)),24,40),opacity:clamp(numeric(raw.opacity,.65),.25,1),mode:raw.mode==='petals'?'petals':'list',icon:['flower','lily','butterfly','paw','fox'].includes(raw.icon)?raw.icon:'flower',corner:['br','bl','tr','tl'].includes(raw.corner)?raw.corner:'br',position:p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.y>=0?{x:p.x,y:p.y}:null,pins:[...new Set(Array.isArray(raw.pins)?raw.pins:['almanac','silk','core'])].filter(x=>['almanac','silk','core'].includes(x))}}
export function clampPosition(x,y,w,h,size){return {x:clamp(x,8,Math.max(8,w-size-8)),y:clamp(y,8,Math.max(8,h-size-8))}}
export function visiblePins(pins,available){return pins.filter(x=>available.includes(x))}
