// Only public display metadata. Never expose keys, secret identifiers or URLs.
export function profileOptions(ctx){
 const s=ctx?.extensionSettings,svc=ctx?.ConnectionManagerRequestService;
 if(s?.disabledExtensions?.includes('connection-manager')||typeof svc?.sendRequest!=='function')return [];
 let list;try{list=typeof svc.getSupportedProfiles==='function'?svc.getSupportedProfiles():s?.connectionManager?.profiles}catch{return []}
 if(!Array.isArray(list))return [];
 return list.filter(p=>typeof p?.id==='string'&&p.id).map(p=>({id:p.id,name:String(p.name||p.id),model:typeof p.model==='string'?p.model:'',api:typeof p.api==='string'?p.api:''}))
}
export function resolveProfile(ctx,choice='active',core='current'){
 const selected=choice==='inherit'?core:choice;
 const id=selected==='active'||selected==='current'?ctx?.extensionSettings?.connectionManager?.selectedProfile:selected;
 if(!id)throw Error('Выбери готовый профиль Connection Manager в SillyTavern.');
 if(!profileOptions(ctx).some(p=>p.id===id))throw Error('Профиль недоступен или удалён. Проверь Connection Manager и выбери профиль заново.');
 return id
}
