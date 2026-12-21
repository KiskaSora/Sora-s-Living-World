import {defaults,clone,prefixes,replay,append,publicContext,dueEvents,clockValue} from './core/engine.js';
import {analyze, requestJson} from './core/ai.js';
import {createAlmanac} from './modules/almanac/index.js';
import {profileOptions,resolveProfile} from './core/profiles.js';
import {createLauncher} from './ui/launcher.js';
import {createSilk} from './modules/silk/index.js';
import {silkModule} from './modules/silk/model.js';
const KEY='sora_living_world', PROMPT='sora_living_world_continuity';
const modules=new Map([['silk',silkModule]]), integrations=new Map();
let epoch=0,busy=false,notice='',lastAttempt='',panel=null;
const ctx=()=>globalThis.SillyTavern?.getContext?.();
function session(){const c=ctx();if(!c?.chatMetadata||!Array.isArray(c.chat)||!c.chatId)return null;return c}
function doc(c){const v=c.chatMetadata[KEY];if(v?.version!==1||!Array.isArray(v.journal))return defaults();return {...v,settings:{...defaults().settings,...v.settings,modules:{...defaults().settings.modules,...v.settings?.modules}}}}
function save(c,d){c.chatMetadata[KEY]=d;(c.saveMetadataDebounced??c.saveMetadata)?.()}
function active(c,d){return replay(d,prefixes(c.chat),[...modules.values()])}
function inject(){const c=ctx();if(!c?.setExtensionPrompt)return;const s=session(),d=s&&doc(s);const text=d?.settings.enabled&&d.settings.inject&&!busy?publicContext(active(s,d),d.settings.budget):'';c.setExtensionPrompt(PROMPT,text,1,4,false,0)}
function refresh(){inject();render();almanac.sync();silk.sync();launcher.sync()}
function patchSettings(change){const c=session();if(!c)return;const d=doc(c);Object.assign(d.settings,change);save(c,d);refresh()}
function commit(patch,source='manual'){const c=session();if(!c)throw Error('No active chat');const d=doc(c);if(append(d,prefixes(c.chat),patch,source))save(c,d);refresh()}
async function runAnalysis(automatic=false){const c=session();if(!c||busy||c.isGenerating?.())return;const d=doc(c);if(!d.settings.enabled)return;const keys=prefixes(c.chat),anchor=keys.at(-1);if(!anchor)return;
 const last=keys.reduce((n,k,i)=>d.journal.some(e=>e.anchor===k&&e.source==='ai')?i:n,-1);
 if(automatic&&(!d.settings.auto||lastAttempt===anchor||keys.length-1-last<d.settings.interval))return;
 const start=Math.max(0,c.chat.length-d.settings.depth,last+1);
 if(start>=c.chat.length){notice='Нет новых сообщений';render();return}
 const token=epoch,chatId=c.chatId;lastAttempt=anchor;busy=true;notice='Анализ…';refresh();
 try{
  const patch=await analyze(c,clone(c.chat.slice(start).filter(m=>!m.is_system)),{...active(c,d),modules:{}},d.settings);
  const now=session();if(!now||epoch!==token||now.chatId!==chatId||now.chatMetadata!==c.chatMetadata||prefixes(now.chat).at(-1)!==anchor){notice='История изменилась — результат отброшен';return}
  const latest=doc(now);if(!latest.settings.enabled)return;
  if(append(latest,keys,patch,'ai'))save(now,latest);notice='Анализ завершён';
 }catch(e){notice='Ошибка: '+String(e.message??e).slice(0,200)}
 finally{busy=false;refresh()}
}
function onChange(){epoch++;lastAttempt='';refresh()}
function el(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e}
function button(text,fn){const e=el('button',text);e.type='button';e.className='menu_button';e.onclick=fn;return e}
function check(label,value,fn){const e=el('label'),i=el('input');i.type='checkbox';i.checked=!!value;i.onchange=()=>fn(i.checked);e.append(i,document.createTextNode(' '+label));return e}
function select(label,items,value,fn){const row=el('label',label+' '),s=el('select');for(const [v,t] of items){const o=el('option',t);o.value=v;s.append(o)}s.value=value;s.onchange=()=>fn(s.value);row.append(s);return row}
function num(label,value,min,max,fn){const row=el('label',label+' '),i=el('input');i.type='number';i.min=min;i.max=max;i.value=value;i.onchange=()=>fn(Math.max(min,Math.min(max,Math.trunc(Number(i.value)||min))));row.append(i);return row}
function render(){if(!panel)return;panel.replaceChildren();const c=session();if(!c){panel.append(el('p','Открой чат для настройки Living World.'));return}const d=doc(c),s=d.settings,w=active(c,d);
 panel.append(check('Включить для этого чата',s.enabled,v=>patchSettings({enabled:v})),check('Автоматический анализ (доп. API-запросы)',s.auto,v=>patchSettings({auto:v})),check('Передавать публичные факты в контекст',s.inject,v=>patchSettings({inject:v})),num('Интервал сообщений',s.interval,1,30,v=>patchSettings({interval:v})),num('Глубина анализа',s.depth,1,50,v=>patchSettings({depth:v})),num('Бюджет контекста (приблизительно)',s.budget,200,3000,v=>patchSettings({budget:v})));
 const profiles=profileOptions(c), profileItems=[['current','Текущее подключение'],...profiles.map(p=>[p.id,p.name])];if(!profileItems.some(([v])=>v===s.profile))profileItems.push([s.profile,'Недоступный профиль']);panel.append(select('AI-профиль Core',profileItems,s.profile,v=>patchSettings({profile:v})));
 const b=button('Анализ новых сообщений',()=>runAnalysis());b.disabled=busy||!s.enabled;panel.append(b,el('small',notice),el('p','Режим: наблюдатель · Персонажи: '+w.characters.length+' · События: '+w.events.length+' · Намерения: '+w.intentions.length+' · Знания: '+w.knowledge.length+' · Ожидают: '+dueEvents(w).length));
 const clock=el('div'),day=el('input'),minute=el('input'),label=el('input');day.type=minute.type='number';day.min=0;minute.min=0;minute.max=1439;day.value=w.clock?.day??0;minute.value=w.clock?.minute??0;label.placeholder='Дата/эпоха (необязательно)';label.value=w.clock?.label??'';clock.append(el('small','Сюжетный день / минута суток'),day,minute,label,button('Установить время',()=>{const v=clockValue({day:Number(day.value),minute:Number(minute.value),label:label.value});if(v)commit({clock:v});else{notice='Неверное время';render()}}));panel.append(clock);
 panel.append(check('Almanac · справочник и генераторы',s.modules.almanac!==false,v=>patchSettings({modules:{...s.modules,almanac:v}})));
 if(modules.size){panel.append(el('strong','Модули'));for(const m of modules.values())panel.append(check(m.name??m.id,s.modules[m.id],v=>patchSettings({modules:{...s.modules,[m.id]:v}})))}
 panel.append(button('Экспорт состояния',()=>{const blob=new Blob([JSON.stringify({state:w,document:d},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='living-world.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}));
 const details=el('details'),summary=el('summary','Данные ядра (спойлеры)'),pre=el('pre',JSON.stringify(w,null,2));details.append(summary,pre);panel.append(details);
}
function mount(){if(panel)return;const host=document.querySelector('#extensions_settings2')??document.querySelector('#extensions_settings');if(!host)return;const box=el('details'),title=el('summary',"Sora's Living World · Core");box.className='slw-core';panel=el('div');panel.className='slw-body';box.append(title,panel);host.append(box);almanac.mount(host);silk.mount(host);launcher.mount(host,box,host.querySelector('.slwa'),host.querySelector('.slws'));refresh()}
const almanac=createAlmanac({session,context:ctx,enabled:()=>{const c=session();return !!c&&doc(c).settings.enabled&&doc(c).settings.modules.almanac!==false},world:()=>{const c=session();return c?active(c,doc(c)):null},profiles:()=>profileOptions(ctx()),selectedProfile:()=>ctx()?.extensionSettings?.connectionManager?.selectedProfile??null,coreProfile:()=>{const c=session();return c?doc(c).settings.profile:'current'},request:async(system,payload,tokens,choice='active',usePreset=true,signal)=>{const c=session();if(!c||busy||c.isGenerating?.())throw Error('Дождись завершения текущей генерации');const profile=resolveProfile(c,choice,doc(c).settings.profile);busy=true;try{refresh();return await requestJson(c,system,payload,profile,tokens,{useProfilePreset:usePreset,signal})}finally{busy=false;refresh()}}});
const silk=createSilk({session,commit,enabled:()=>{const c=session();return !!c&&doc(c).settings.enabled&&doc(c).settings.modules.silk===true},world:()=>{const c=session();return c?active(c,doc(c)):null},request:async(system,payload,tokens)=>{const c=session();if(!c||busy||c.isGenerating?.())throw Error('Дождись завершения текущей генерации');busy=true;try{refresh();return await requestJson(c,system,payload,doc(c).settings.profile,tokens)}finally{busy=false;refresh()}}});
const launcher=createLauncher({session,coreEnabled:()=>{const c=session();return !!c&&doc(c).settings.enabled},silkEnabled:()=>{const c=session();return !!c&&doc(c).settings.enabled&&doc(c).settings.modules.silk===true},almanacEnabled:()=>{const c=session();return !!c&&doc(c).settings.enabled&&doc(c).settings.modules.almanac!==false}});
globalThis.SoraLivingWorld=Object.freeze({version:'0.4.0',getState:()=>{const c=session();return c?clone(active(c,doc(c))):null},commit,analyze:()=>runAnalysis(),registerModule(m){if(!m?.id||typeof m.initial!=='function'||typeof m.reduce!=='function'||modules.has(m.id))throw Error('Invalid or duplicate module');modules.set(m.id,m);refresh();return ()=>{modules.delete(m.id);refresh()}},registerIntegration(name,reader){if(typeof reader!=='function')throw Error('Expected reader');integrations.set(name,reader)},async readIntegration(name){if(!integrations.has(name))return null;return clone(await integrations.get(name)())}});
function init(){const c=ctx();if(!c?.eventSource)return;const t=c.eventTypes??c.event_types??{};for(const k of ['CHAT_CHANGED','MESSAGE_EDITED','MESSAGE_DELETED','MESSAGE_SWIPED'])if(t[k])c.eventSource.on(t[k],onChange);if(t.MESSAGE_RECEIVED)c.eventSource.on(t.MESSAGE_RECEIVED,()=>{if(!busy)refresh()});if(t.MESSAGE_SENT)c.eventSource.on(t.MESSAGE_SENT,()=>{if(!busy)refresh()});if(t.GENERATION_ENDED)c.eventSource.on(t.GENERATION_ENDED,()=>{if(!busy)setTimeout(()=>void runAnalysis(true),250)});if(t.APP_READY)c.eventSource.on(t.APP_READY,mount);mount();refresh()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
