import {normalizePrefs,clampPosition,visiblePins} from './launcher-model.js';

const KEY='sora_living_world_launcher_v1';
const PAGES={home:['Главная','fa-house'],almanac:['Almanac','fa-book-open'],silk:['Письма','fa-envelope'],heartstrings:['Отношения','fa-heart'],redthread:['Красная нить','fa-infinity'],core:['Настройки Core','fa-sliders'],widget:['Виджет и док','fa-gear']};
const ICONS={flower:'✿',lily:'⚜',butterfly:'🦋',paw:'🐾',fox:'🦊'};
const PLANNED=[['Семья','fa-people-roof'],['Воспоминания','fa-book'],['Сокровища','fa-gem'],['События','fa-calendar-days'],['Тайны','fa-lock']];
function node(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}
function icon(name){const n=node('i',null,'fa-solid '+name);n.setAttribute('aria-hidden','true');return n}
function button(label,fn,cls='slwl-button',ico){const b=node('button',null,cls);b.type='button';if(ico)b.append(icon(ico));b.append(node('span',label));b.addEventListener('click',fn);return b}
function read(){try{return normalizePrefs(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{return normalizePrefs()}}
function choice(label,values,value,change){const l=node('label',null,'slwl-field'),s=node('select');l.append(node('span',label),s);for(const [v,t] of values){const o=node('option',t);o.value=v;s.append(o)}s.value=value;s.onchange=()=>change(s.value);return l}
function toggle(label,value,change){const l=node('label',null,'slwl-toggle'),i=node('input');i.type='checkbox';i.checked=value;i.onchange=()=>change(i.checked);l.append(i,node('span',label));return l}
function range(label,value,min,max,step,change){const l=node('label',null,'slwl-field'),s=node('input'),out=node('output',String(value));s.type='range';s.min=min;s.max=max;s.step=step;s.value=value;s.oninput=()=>{out.textContent=s.value;change(Number(s.value))};l.append(node('span',label),s,out);return l}

export function createLauncher(api){
 let prefs=read(),flower=null,dock=null,dialog=null,nav=null,content=null,host=null,fallback=null,active='home',lastChat=null,lastAvailable='',drag=null,skipClick=false,restoreFocus=null;
 const panels=new Map(),anchors=new Map(),originalOpen=new Map();
 function available(){return ['core',...(api.almanacEnabled()?['almanac']:[]),...(api.silkEnabled()?['silk']:[]),...(api.heartEnabled()?['heartstrings']:[]),...(api.threadEnabled()?['redthread']:[])]}
 function persist(patch){prefs=normalizePrefs({...prefs,...patch});try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch{}applyFlower();if(dock&&!dock.hidden)renderDock()}
 function place(x,y){const p=clampPosition(x,y,window.innerWidth,window.innerHeight,prefs.size);flower.style.left=p.x+'px';flower.style.top=p.y+'px';return p}
 function applyFlower(){if(!flower)return;flower.hidden=!prefs.visible||!api.session()||!api.coreEnabled();flower.style.setProperty('--slwl-size',prefs.size+'px');flower.style.setProperty('--slwl-opacity',String(prefs.opacity));flower.textContent=ICONS[prefs.icon];flower.setAttribute('aria-label','Открыть док Living World');if(flower.hidden){closeDock();return}
 const right=prefs.corner.endsWith('r'),bottom=prefs.corner.startsWith('b'),composer=document.querySelector('#send_form'),r=composer?.getBoundingClientRect();const y=bottom?Math.min(window.innerHeight-prefs.size-10,r&&r.top>prefs.size+14?r.top-prefs.size-8:window.innerHeight-prefs.size-96):50;
 const p=prefs.position;place(p?.x??(right?window.innerWidth-prefs.size-10:10),p?.y??y);
 if(dock&&!dock.hidden)positionDock();
 }
 function closeDock(){if(!dock)return;dock.hidden=true;flower?.setAttribute('aria-expanded','false')}
 function positionDock(){const r=flower.getBoundingClientRect(),w=dock.offsetWidth,h=dock.offsetHeight;const right=r.left>window.innerWidth/2,bottom=r.top>window.innerHeight/2;const x=right?r.right-w:r.left;const y=bottom?r.top-h-7:r.bottom+7;dock.style.left=Math.max(5,Math.min(x,window.innerWidth-w-5))+'px';dock.style.top=Math.max(5,Math.min(y,window.innerHeight-h-5))+'px'}
 function renderDock(){dock.replaceChildren();dock.classList.toggle('slwl-petals',prefs.mode==='petals');for(const id of visiblePins(prefs.pins,available())){const [name,ic]=PAGES[id];dock.append(button(name,()=>open(id),'slwl-dock-button',ic))}dock.append(button('Living World',()=>open('home'),'slwl-dock-button slwl-full','fa-seedling'));positionDock()}
 function toggleDock(){if(!dock.hidden){closeDock();return}dock.hidden=false;flower.setAttribute('aria-expanded','true');renderDock()}
 function restore(){for(const [id,p] of panels){const a=anchors.get(id);if(a?.parentNode){a.after(p);if(originalOpen.has(id))p.open=originalOpen.get(id)}}originalOpen.clear()}
 function close(){if(dialog?.open)dialog.close();else restore()}
 function showPanel(id){const p=panels.get(id);if(!p)return;if(!originalOpen.has(id))originalOpen.set(id,p.open);content.append(p);p.open=true}
 function tabs(){nav.replaceChildren();for(const id of ['home',...available().filter(x=>x!=='core'),'core','widget']){const [label,ic]=PAGES[id],b=button(label,()=>show(id),'slwl-tab',ic);b.classList.toggle('active',id===active);b.setAttribute('aria-current',id===active?'page':'false');nav.append(b)}}
 function show(id){if(!dialog?.open)return;if(['almanac','silk','heartstrings','redthread'].includes(id)&&!available().includes(id))id='home';active=id;restore();content.replaceChildren();tabs();if(panels.has(id)){showPanel(id);return}
 if(id==='home'){const head=node('div',null,'slwl-welcome');head.append(node('small','SORA’S LIVING WORLD'),node('h2','Маленькая вселенная'),node('p','Все инструменты твоих историй в одном месте.'));content.append(head);const grid=node('div',null,'slwl-grid');for(const k of available()){const [label,ic]=PAGES[k];grid.append(button(label,()=>show(k),'slwl-tile',ic))}grid.append(button('Виджет и док',()=>show('widget'),'slwl-tile','fa-gear'));content.append(grid,node('h4','Будущие модули'));const planned=node('div',null,'slwl-grid');for(const [label,ic] of PLANNED){const item=node('div',null,'slwl-tile slwl-planned');item.append(icon(ic),node('span',label),node('small','В разработке'));planned.append(item)}content.append(planned);return}
 const settings=node('div',null,'slwl-settings');settings.append(node('h3','Незаметный вход'),node('p','Настройки виджета действуют в этом браузере. Скрытый цветок можно вернуть через меню расширений.'),toggle('Показывать цветок',prefs.visible,v=>persist({visible:v})),range('Размер (px)',prefs.size,24,40,1,v=>persist({size:v})),range('Прозрачность',prefs.opacity,.25,1,.05,v=>persist({opacity:v})),choice('Значок',[['flower','Цветок'],['lily','Лилия'],['butterfly','Бабочка'],['paw','Лапка'],['fox','Лисичка']],prefs.icon,v=>persist({icon:v})),choice('Расположение',[['br','Справа снизу'],['bl','Слева снизу'],['tr','Справа сверху'],['tl','Слева сверху']],prefs.corner,v=>persist({corner:v,position:null})),choice('Раскрытие дока',[['list','Мини-список'],['petals','Лепестки']],prefs.mode,v=>persist({mode:v})),button('Вернуть цветок в выбранный угол',()=>persist({position:null})),node('h4','Закреплённые модули'));
 for(const id of ['almanac','silk','heartstrings','redthread','core'])settings.append(toggle(PAGES[id][0],prefs.pins.includes(id),v=>persist({pins:v?[...prefs.pins,id]:prefs.pins.filter(x=>x!==id)})));settings.append(node('small','Уведомления не показываются. Никаких автоматических открытий.'));content.append(settings)
 }
 function open(id='home'){if(!dialog)return;closeDock();if(!dialog.open){restoreFocus=document.activeElement;dialog.showModal()}show(id)}
 function mount(settingsHost,core,almanac,silk,heartstrings,redthread){if(host)return;host=settingsHost;for(const [id,p] of [['core',core],['almanac',almanac],['silk',silk],['heartstrings',heartstrings],['redthread',redthread]])if(p){const anchor=document.createComment('slwl-'+id);p.before(anchor);anchors.set(id,anchor);panels.set(id,p)}
 fallback=button('Living World · открыть',()=>open('home'),'menu_button slwl-fallback','fa-seedling');host.append(fallback);
 flower=node('button',null,'slwl-flower');flower.type='button';flower.hidden=true;flower.setAttribute('aria-expanded','false');flower.title='Living World · перетащи, чтобы переместить';dock=node('div',null,'slwl-dock');dock.hidden=true;document.body.append(flower,dock);
 flower.addEventListener('pointerdown',ev=>{if(ev.button!==0)return;const r=flower.getBoundingClientRect();drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,left:r.left,top:r.top,moved:false};skipClick=false;flower.setPointerCapture?.(ev.pointerId)});
 flower.addEventListener('pointermove',ev=>{if(!drag||drag.id!==ev.pointerId)return;const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<6)return;drag.moved=true;closeDock();place(drag.left+dx,drag.top+dy)});
 flower.addEventListener('pointerup',ev=>{if(!drag||drag.id!==ev.pointerId)return;if(drag.moved){const r=flower.getBoundingClientRect();skipClick=true;persist({position:{x:r.left,y:r.top}})}drag=null;flower.releasePointerCapture?.(ev.pointerId)});
 flower.addEventListener('pointercancel',()=>{drag=null;skipClick=false;applyFlower()});
 flower.addEventListener('click',ev=>{if(skipClick&&ev.detail!==0){skipClick=false;return}skipClick=false;toggleDock()});
 document.addEventListener('pointerdown',ev=>{if(!dock.hidden&&!dock.contains(ev.target)&&!flower.contains(ev.target))closeDock()});
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!dock.hidden){closeDock();flower.focus()}});
 window.addEventListener('resize',applyFlower);
 dialog=node('dialog',null,'slwl-dialog');dialog.setAttribute('aria-label','Living World');const top=node('header',null,'slwl-header');top.append(node('strong','✿ Living World'),button('Закрыть',close,'slwl-button','fa-xmark'));nav=node('nav',null,'slwl-nav');content=node('div',null,'slwl-content');dialog.append(top,nav,content);document.body.append(dialog);
 dialog.addEventListener('click',ev=>{if(ev.target===dialog){const r=dialog.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)close()}});
 dialog.addEventListener('close',()=>{restore();content.replaceChildren();if(restoreFocus?.isConnected&&!restoreFocus.hidden)restoreFocus.focus();else fallback?.focus();restoreFocus=null});
 sync()
 }
 function sync(){if(!host)return;const c=api.session(),key=c?.chatMetadata??null,avail=available().join('|');if(key!==lastChat){if(lastChat!==null){closeDock();close()}lastChat=key}if(avail!==lastAvailable){lastAvailable=avail;if(dialog.open)show(active);if(!dock.hidden)renderDock()}if(!drag)applyFlower()}
 return {mount,sync,open}
}
