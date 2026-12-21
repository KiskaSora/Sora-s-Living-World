export function clip(v,n=1000){return typeof v==="string"?v.trim().slice(0,n):""}

export function entries(v,n=30){return Array.isArray(v)?v.slice(0,n):[]}

export function normalizeResult(raw,kind){if(!raw||typeof raw!=="object"||Array.isArray(raw))throw Error("Некорректный ответ AI");if(kind==="nomina"){const names=entries(raw.names,20).map(x=>({name:clip(x?.name,120),original:clip(x?.original,120),pronunciation:clip(x?.pronunciation,120),meaning:clip(x?.meaning,300),culture:clip(x?.culture,150),gender:['male','female','any'].includes(x?.gender)?x.gender:'',race:clip(x?.race,150),type:clip(x?.type,60),status:["real","plausible","invented"].includes(x?.status)?x.status:"uncertain",note:clip(x?.note,500)})).filter(x=>x.name);if(!names.length)throw Error("Модель не вернула имена");return {title:clip(raw.title,160)||"Nomina",kind,names}}const sections=entries(raw.sections,12).map(x=>({title:clip(x?.title,120),text:clip(x?.text,4000),status:["historical","uncertain","fiction","practical"].includes(x?.status)?x.status:"uncertain"})).filter(x=>x.text);if(!sections.length)throw Error("Модель не вернула статью");return {title:clip(raw.title,160)||"Almanac",kind,sections,keywords:entries(raw.keywords,12).map(x=>clip(x,80)).filter(Boolean),imagePrompt:clip(raw.imagePrompt,1800)}}

export function toText(a){if(a.kind==="nomina")return a.title+"\n"+a.names.map(n=>[n.name,n.original,n.pronunciation,n.meaning,n.culture,({real:"реальное (не проверено)",plausible:"правдоподобное",invented:"вымышленное",uncertain:"не подтверждено"})[n.status],n.note].filter(Boolean).join(" · ")).join("\n");return a.title+"\n\n"+a.sections.map(s=>s.title+"\n"+s.text).join("\n\n")}

export function randomNames(pool,filter,random=Math.random){const norm=s=>clip(s,300).toLowerCase();const gender=norm(filter.gender),culture=norm(filter.culture),q=norm(filter.query),type=norm(filter.type||"person"),race=norm(filter.race);const terms=q.split(/\s+/).filter(Boolean);const hits=pool.filter(n=>(gender===""||gender==="any"||n.gender===gender||n.gender==="any")&&(!culture||culture==="all"||norm(n.culture).includes(culture))&&(!race||race==="any"||norm(n.race).includes(race))&&(!type||type==="any"||n.type===type)&&terms.every(t=>norm([n.name,n.meaning,n.culture,n.note].join(" ")).includes(t)));for(let i=hits.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[hits[i],hits[j]]=[hits[j],hits[i]]}return hits.slice(0,Math.min(20,Math.max(1,Number(filter.count)||10)))}
export const seed = [
  {
    "name": "Перл",
    "original": "Pearl",
    "meaning": "жемчужина",
    "culture": "Англия",
    "gender": "female",
    "status": "real",
    "race": "",
    "type": "person",
    "note": "Начальная база; этимология требует проверки для строгого режима"
  },
  {
    "name": "Маргарита",
    "original": "Margaret / Margarita",
    "meaning": "жемчужина (этимологический корень)",
    "culture": "Европа",
    "gender": "female",
    "status": "real",
    "race": "",
    "type": "person",
    "note": "Начальная база; этимология требует проверки для строгого режима"
  },
  {
    "name": "Мэй",
    "original": "梅 · Méi",
    "meaning": "слива",
    "culture": "Китай",
    "gender": "female",
    "status": "plausible",
    "race": "",
    "type": "person",
    "note": "Слово или именной элемент; историческое употребление не подтверждено"
  },
  {
    "name": "Лань",
    "original": "兰 · Lán",
    "meaning": "орхидея",
    "culture": "Китай",
    "gender": "female",
    "status": "plausible",
    "race": "",
    "type": "person",
    "note": "Слово или именной элемент; историческое употребление не подтверждено"
  },
  {
    "name": "Юй",
    "original": "玉 · Yù",
    "meaning": "нефрит",
    "culture": "Китай",
    "gender": "any",
    "status": "plausible",
    "race": "",
    "type": "person",
    "note": "Слово или именной элемент; историческое употребление не подтверждено"
  },
  {
    "name": "Мин",
    "original": "明 · Míng",
    "meaning": "светлый, ясный",
    "culture": "Китай",
    "gender": "any",
    "status": "plausible",
    "race": "",
    "type": "person",
    "note": "Слово или именной элемент; историческое употребление не подтверждено"
  },
  {
    "name": "Чжэнь",
    "original": "珍 · Zhēn",
    "meaning": "драгоценный",
    "culture": "Китай",
    "gender": "any",
    "status": "plausible",
    "race": "",
    "type": "person",
    "note": "Слово или именной элемент; историческое употребление не подтверждено"
  },
  {
    "name": "Чжэньчжу",
    "original": "珍珠 · Zhēnzhū",
    "meaning": "жемчужина",
    "culture": "Китай",
    "gender": "female",
    "status": "plausible",
    "race": "",
    "type": "person",
    "note": "Слово или именной элемент; историческое употребление не подтверждено"
  },
  {
    "name": "Акира",
    "original": "明 · Akira",
    "meaning": "ясность (при таком написании)",
    "culture": "Япония",
    "gender": "any",
    "status": "real",
    "race": "",
    "type": "person",
    "note": "Начальная база; этимология требует проверки для строгого режима"
  },
  {
    "name": "Хана",
    "original": "花 · Hana",
    "meaning": "цветок (при таком написании)",
    "culture": "Япония",
    "gender": "female",
    "status": "real",
    "race": "",
    "type": "person",
    "note": "Начальная база; этимология требует проверки для строгого режима"
  },
  {
    "name": "Юки",
    "original": "雪 · Yuki",
    "meaning": "снег (при таком написании)",
    "culture": "Япония",
    "gender": "any",
    "status": "real",
    "race": "",
    "type": "person",
    "note": "Начальная база; этимология требует проверки для строгого режима"
  },
  {
    "name": "София",
    "original": "Σοφία",
    "meaning": "мудрость",
    "culture": "Греция",
    "gender": "female",
    "status": "real",
    "race": "",
    "type": "person",
    "note": "Начальная база; этимология требует проверки для строгого режима"
  },
  {
    "name": "Александр",
    "original": "Ἀλέξανδρος",
    "meaning": "защитник людей",
    "culture": "Греция",
    "gender": "male",
    "status": "real",
    "race": "",
    "type": "person",
    "note": "Начальная база; этимология требует проверки для строгого режима"
  },
  {
    "name": "Лев",
    "original": "Leo",
    "meaning": "лев",
    "culture": "Европа",
    "gender": "male",
    "status": "real",
    "race": "",
    "type": "person",
    "note": "Начальная база; этимология требует проверки для строгого режима"
  },
  {
    "name": "Ирис",
    "original": "Iris",
    "meaning": "радуга",
    "culture": "Греция",
    "gender": "female",
    "status": "real",
    "race": "",
    "type": "person",
    "note": "Начальная база; этимология требует проверки для строгого режима"
  },
  {
    "name": "Валериан",
    "original": "Valerianus",
    "meaning": "связано с силой и здоровьем",
    "culture": "Рим",
    "gender": "male",
    "status": "real",
    "race": "",
    "type": "person",
    "note": "Начальная база; этимология требует проверки для строгого режима"
  },
  {
    "name": "Накреалия",
    "original": "Nacrealia",
    "meaning": "дочь перламутра",
    "culture": "Фэнтези",
    "gender": "female",
    "status": "invented",
    "race": "дух",
    "type": "person",
    "note": "Авторское значение для фэнтези"
  },
  {
    "name": "Вельсар",
    "original": "Velsar",
    "meaning": "пепельный князь",
    "culture": "Фэнтези",
    "gender": "male",
    "status": "invented",
    "race": "демон",
    "type": "person",
    "note": "Авторское значение для фэнтези"
  },
  {
    "name": "Морвелла",
    "original": "Morvella",
    "meaning": "ночной цветок",
    "culture": "Фэнтези",
    "gender": "female",
    "status": "invented",
    "race": "демон",
    "type": "person",
    "note": "Авторское значение для фэнтези"
  },
  {
    "name": "Эйларис",
    "original": "Eilaris",
    "meaning": "лунное сияние",
    "culture": "Фэнтези",
    "gender": "any",
    "status": "invented",
    "race": "эльф",
    "type": "person",
    "note": "Авторское значение для фэнтези"
  },
  {
    "name": "Саэри",
    "original": "Saeri",
    "meaning": "белое пламя",
    "culture": "Фэнтези",
    "gender": "female",
    "status": "invented",
    "race": "дух",
    "type": "person",
    "note": "Авторское значение для фэнтези"
  },
  {
    "name": "Ноктевир",
    "original": "Noctevir",
    "meaning": "хранитель ночи",
    "culture": "Фэнтези",
    "gender": "male",
    "status": "invented",
    "race": "демон",
    "type": "person",
    "note": "Авторское значение для фэнтези"
  },
  {
    "name": "Павильон Лунной Росы",
    "original": "",
    "meaning": "тихий сад у воды",
    "culture": "Фэнтези",
    "gender": "any",
    "status": "invented",
    "race": "",
    "type": "place",
    "note": "Авторский вариант"
  },
  {
    "name": "Дом Серебряной Лисицы",
    "original": "",
    "meaning": "род духов",
    "culture": "Фэнтези",
    "gender": "any",
    "status": "invented",
    "race": "",
    "type": "clan",
    "note": "Авторский вариант"
  }
];

export const ALMANAC_KINDS=['encyclopedia','nomina','lexicon','handmade','inspiration'];
export function articleKey(a){return JSON.stringify([a.kind,a.title,a.kind==='nomina'?a.names:a.sections])}
export function matchesArticle(a,query='',kind='all'){if(kind!=='all'&&a.kind!==kind)return false;const hay=[toText(a),a.setting,...(a.keywords??[])].join(' ').toLowerCase();return query.trim().toLowerCase().split(/\s+/).filter(Boolean).every(q=>hay.includes(q))}
export function importEntries(raw){if(!Array.isArray(raw))throw Error('Ожидается массив статей из экспорта Almanac');if(raw.length>500)throw Error('Не более 500 записей за один импорт');const items=[];let rejected=0;for(const x of raw){try{if(!ALMANAC_KINDS.includes(x?.kind))throw Error('kind');const a=normalizeResult(x,x.kind);items.push({...a,setting:clip(x.setting,300),favorite:x.favorite===true})}catch{rejected++}}return {items,rejected}}
