// Ссылка ведёт на карточку места с выбранным входом. Никаких координат игрока или данных из профиля.
export function entrances(p){
 const go=p.go??[];
 if(p.id==='nek')return [['nekr','Пройти от начала'],...go];
 if(p.id==='mayak')return [['mayak','К памятнику'],...go.slice(1)];
 return go
}
export function placeLink(href,p,start){
 const page=new URL(href);
 if(page.pathname==='/openburg')page.pathname+='/';
 const link=new URL('.',page);
 link.searchParams.set('place',p.id);
 if(start&&start!==entrances(p)[0]?.[0]&&entrances(p).some(q=>q[0]===start))
  link.searchParams.set('start',start);
 return link.href
}
export function requested(p,href){
 const params=new URL(href).searchParams;
 if(params.get('place')!==p.id)return 0;
 return Math.max(0,entrances(p).findIndex(q=>q[0]===params.get('start')))
}
// Внутри игры показываем, куда именно попадёт друг. Ссылок с точной позицией человека нет.
export function sharedEntry(G,cards){
 const current=G.MS?.here?.(),inner=G.inside&&G.zone;
 const roof=G.zone==='cen'&&['ter','ball','dome'].includes(G.cr);
 const id=roof?'kupol':inner||G.lastEntry;
 for(const p of cards){
  if(p.soon||!p.go?.length||current&&current.id!==p.id)continue;
  const list=entrances(p);
  const target=list.find(q=>q[0]===id)??(current?list[0]:null);
  if(!target)continue;
  const name=list.length>1&&target[1]?p.n+' · '+target[1]:p.n;
  return {p,id:target[0],name}
 }
 return null
}
export function sharePlace(p,getEntry,label='Поделиться местом'){
 const wrap=document.createElement('div'),b=document.createElement('button');
 wrap.className='send-place';b.type='button';b.textContent=label;
 b.setAttribute('aria-live','polite');wrap.append(b);
 let reset,version=0;
 b.onclick=async()=>{
  const entry=getEntry(),url=placeLink(location.href,p,entry),attempt=++version;
  const active=()=>attempt===version&&wrap.isConnected&&!wrap.closest('[hidden]')&&entry===getEntry();
  const title=p.n+' · На берегах не вы';
  clearTimeout(reset);b.textContent=label;
  wrap.querySelector('input')?.remove();
  if(navigator.share){
   try{await navigator.share({title,url});return}
   catch(e){if(e.name==='AbortError')return}
  }
  if(!active())return;
  try{
   await navigator.clipboard.writeText(url);
   if(!active())return;
   b.textContent='Ссылка скопирована'
  }catch{
   if(!active())return;
   const i=document.createElement('input');i.readOnly=true;i.type='url';i.value=url;
   i.setAttribute('aria-label','Ссылка на место');wrap.append(i);i.focus();i.select();
   b.textContent='Скопируйте ссылку'
  }
  reset=setTimeout(()=>{if(active())b.textContent=label},2600)
 };
 return wrap
}
