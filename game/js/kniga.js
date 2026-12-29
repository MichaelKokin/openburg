// Книга жалоб и пожеланий: строка как в чате, записи и проверка для хозяина.
// Где лежат записи: в базе страницы, а на открытом сайте у приёмника рядом с игрой (worker/kniga.js).
// Новая запись видна только хозяину. Всем она видна, когда он нажмёт «Пустить».
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const MAX=400,AR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.500 11.500L12 5l6.500 6.500"/></svg>';
// первые записи придуманы для затравки, так они и подписаны; Пушкин настоящий
const SEED=[['Хочу двор на Моховой, где кот спал на капоте «Волги».\nКот был рыжий. «Волга» тоже.',''],['Жалоба. Ходил по Некрасова два часа, промок, счастлив. Пожелание: сделайте, сука, чтобы и вправду промокал.','Гена'],['Верните рюмочную на Пушкинской. Там было четыре стола и вся моя юность.','Лёха с Лиговки'],['Почините фонарь у «Хроник». Нет, не чините, так лучше.','С третьего этажа']].map(([t,n],i)=>({id:'z'+i,t,n,z:1})).concat({id:'pushkin',n:'А. С. Пушкин',t:'Там некогда гулял и я: но вреден север для меня.'});
// что подсказывает пустая строка
// подсказки в пустой строке: целиком и коротко, для узкого экрана
const HINT=[['Чего не хватает? Пишите','Чего не хватает?'],['Хочу двор на Пушкинской, где мы жгли гитару','Хочу двор на Пушкинской','Хочу двор'],['Жалоба: у вас в ноябре слишком сухо','В ноябре слишком сухо','В ноябре сухо'],['Сделайте рюмочную, где бутерброд с килькой','Сделайте рюмочную'],['Верните кота, он ушёл в парадную','Верните кота'],['Не хватает запаха корюшки','Запаха корюшки'],['Добавьте бабушку на первом этаже, она всё видит','Добавьте бабушку']];
const ST={get(k){try{return JSON.parse(localStorage.getItem('nevy.'+k))}catch{return null}},set(k,v){try{localStorage.setItem('nevy.'+k,JSON.stringify(v))}catch{}}};
const clean=(s,n)=>String(s??'').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,' ').replace(/ {2,}/g,' ').replace(/\n{2,}/g,'\n').trim().slice(0,n);
const rec=(id,d)=>{const t=clean(d?.t,MAX);return t?{id:String(id),t,n:clean(d.n,40),c:clean(d.c,60),at:+d.at||0,w:+d.w||+d.at||0}:null};
const day=t=>t?new Date(t).toLocaleDateString('ru-RU',{day:'numeric',month:'long'}):'';
// на что хозяину посмотреть внимательнее; запись это не запрещает
const odd=t=>[[/https?:|www\.|t\.me|@\w{4}|\.(ru|com|net|org|рф|me|xyz)\b/i,'ссылка'],[/\+?\d[\d\s()-]{8,}\d/,'телефон'],[/[\w.-]+@[\w-]+\.\w+/,'почта'],[/\bуб(ей|ь[её]м|ить|ивать)|взорв|зареж|расстрел|сж(ечь|игать)|повес(ить|им)/i,'угроза?'],[/митинг|вступай|подписывай|голосуй|все на /i,'призыв?']].filter(q=>q[0].test(t)).map(q=>q[1]);

// база страницы: свои новые записи — в документе inbox/<я>, отобранные — в kniga/<запись>
async function page(){const c=window.claude;if(!c?.use)return null;const db=await c.use('db');if(!db)return null;const u=await c.use('user'),id=await u?.id()??null,adm=await u?.canEdit()??false,can=await u?.can('data.write')??null,mine=id&&db.doc('inbox/'+id),L=s=>s.exists?[...(s.data().items??[])]:[],warn=e=>console.warn('книга',e?.code??e);
 return{adm,can:!!id&&can!==false,
  watch(f){db.collection('kniga').orderBy('at','desc').limit(200).onSnapshot(s=>f(s.docs.map(d=>rec(d.id,d.data())).filter(Boolean)),warn)},
  async add(r){const l=L(await mine.get());if(l.length>9)throw new Error('Ваши прошлые записи ещё ждут. Загляните позже.');l.push(r);await mine.set({items:l})},
  wait(f){db.collection('inbox').onSnapshot(s=>f(s.docs.flatMap(d=>L(d).map(q=>({...rec(q?.id,q),box:d.id}))).filter(q=>q.t).sort((a,b)=>a.at-b.at)),warn)},
  async drop(r){const d=db.doc('inbox/'+r.box);await d.set({items:L(await d.get()).filter(q=>q.id!==r.id)})},
  async ok(r){await db.doc('kniga/'+r.id).set({n:r.n,t:r.t,w:r.at,at:Date.now()});await this.drop(r)},
  out:r=>db.doc('kniga/'+r.id).delete()}}
// приёмник на открытом сайте: проверяет хозяин на странице kniga/stol
// server() отвечает null, если игру раздают просто папкой: тогда нет ни книги, ни общей прогулки (net.js)
let SV;export const server=()=>SV??=window.claude?Promise.resolve(null):fetch('kniga',{headers:{accept:'application/json'}}).then(r=>/json/.test(r.headers.get('content-type')??'')?r:null,()=>null);
async function own(u='kniga'){const r=await server();if(!r?.ok)return null;const j=await r.json();
 return{adm:false,can:true,watch(f){f((j.list??[]).map(q=>rec(q.id,q)).filter(Boolean))},wait(){},
 async add(r){const q=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(r)});if(!q.ok)throw new Error((await q.json().catch(()=>null))?.error||'')}}}

export class Kniga{
 constructor(ui){this.ui=ui;this.L=[];this.W=[];this.S=null;this.F=[this.line($('bks')),this.line($('kns'),1)];$('bkb').onclick=()=>this.open();this.show();this.hint();this.go=this.start()}
 async start(){try{this.S=await page()??(window.claude?null:await own())}catch(e){console.warn('книга',e)}const S=this.S;if(S){S.watch(l=>{this.L=l;this.show()});if(S.adm)S.wait(l=>{this.W=l;$('bkw').textContent=l.length;$('bkw').hidden=!l.length;this.desk()})}
  if(!S?.can)for(const q of this.F){q.F.classList.add('no');q.s.textContent='Писать здесь пока могут только приглашённые.'}return S}
 open(){this.ui.sv.to($('kn'))}
 // строка: пишут прямо в неё, Enter отправляет; подпись появляется, когда начали писать
 line(F,big){const r=el('div','say-r'),T=el('textarea'),go=el('button'),n=el('div','say-n'),inp=(ph,l,k)=>{const i=el('input');i.placeholder=ph;i.setAttribute('aria-label',ph);i.maxLength=l;i.autocomplete='off';i.id=F.id+'_'+k;i.value=ST.get('kniga.'+k)??'';i.oninput=()=>{ST.set('kniga.'+k,i.value);for(const o of this.F)if(o[k]&&o[k]!==i)o[k].value=i.value};n.append(i);return i};
  T.rows=1;T.id=F.id+'_t';T.maxLength=MAX;T.autocomplete='off';T.enterKeyHint='send';T.setAttribute('aria-label','Запись в книгу жалоб и пожеланий');go.type='submit';go.setAttribute('aria-label','Записать');go.innerHTML=AR;r.append(T,go);const q={F,T,go,s:el('p','say-s'),n:inp('Подпись. Любая, можно прозвище',40,'n')};if(big)q.c=inp('Телеграм, если ждёте ответа. Увидит только Михаил',60,'c');q.s.setAttribute('role','status');F.append(r,n,q.s);
  q.set=v=>{if(T.value!==v)T.value=v;T.style.height='';if(v)T.style.height=Math.min(180,T.scrollHeight)+'px';F.classList.toggle('on',!!v)};q.set(ST.get('kniga.txt')??'');
  T.oninput=()=>{ST.set('kniga.txt',T.value);q.s.textContent='';for(const o of this.F)o.set(T.value)};r.onclick=e=>{if(e.target===r)T.focus()};
  T.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!this.ui.touch){e.preventDefault();F.requestSubmit()}};F.onsubmit=e=>{e.preventDefault();this.send(q)};return q}
 async send(q){const t=clean(q.T.value,MAX),s=q.s;if(t.length<3){q.T.focus();return}if(this.busy)return;const now=Date.now();if(now-(this.was??0)<2e4){s.textContent='Не так быстро. Чернила сохнут.';return}this.busy=1;q.go.disabled=true;s.textContent='Записываем…';
  const r={id:now.toString(36)+Math.random().toString(36).slice(2,7),t,n:clean(q.n.value,40),c:clean(q.c?.value??ST.get('kniga.c')??'',60),at:now};
  try{await this.go;if(!this.S?.can)throw new Error('Писать здесь пока могут только приглашённые.');await this.S.add(r);this.was=now;ST.set('kniga.txt','');for(const o of this.F)o.set('');ST.set('kniga.me',[...(ST.get('kniga.me')??[]),{id:r.id,t:r.t,n:r.n,at:r.at}].slice(-10));s.textContent=this.S.adm?'Записали. Ждёт вас на проверке, ниже на странице.':'Записали. Появится у всех, когда Михаил прочтёт.';this.show()}
  catch(e){s.textContent=/^[А-Я]/.test(e?.message??'')?e.message:'Не записалось. Текст никуда не делся, попробуйте ещё раз.'}this.busy=0;q.go.disabled=false}
 // пустая строка сама показывает, что сюда можно написать
 hint(){let k=0,n=99,d=0;const X=document.createElement('canvas').getContext('2d');
  // в каждой строке — самый длинный вариант, который влезает целиком: обрезанное начало или хвост читается как поломка
  const fit=q=>{const w=q.T.clientWidth-6,L=HINT[k];if(w<40)return L[0];X.font=getComputedStyle(q.T).font;return L.find(t=>X.measureText(t).width<=w)??''};
  const len=()=>Math.max(...this.F.map(q=>fit(q).length)),put=()=>{for(const q of this.F)q.T.placeholder=fit(q).slice(0,n)||' '};put();document.fonts?.ready.then(put);addEventListener('resize',put);if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const step=()=>{let w=34;if(document.hidden||this.ui.G.play||this.F.some(q=>q.T.value))w=900;else if(d){n=Math.min(n,len())-3;if(n<=0){n=0;d=0;k=(k+1)%HINT.length;w=260}put()}else if(n<len()){n++;put()}else{d=1;w=0}this.ht=setTimeout(step,w||3600)};this.ht=setTimeout(step,4200)}
 // записи: своя ждёт проверки, потом свежие, потом затравка; у каждого свой почерк
 all(){const seen=new Set(this.L.map(r=>r.id));return[...(ST.get('kniga.me')??[]).filter(r=>!seen.has(r.id)&&Date.now()-r.at<2.6e9).reverse().map(r=>({...r,mine:1})),...this.L,...SEED]}
 one(r){let h=7;for(const c of r.id+r.t)h=(h*31+c.charCodeAt(0))>>>0;const q=el('article','rec h'+h%4+(r.mine?' w':''));q.append(el('p','',r.t));const s=el('footer'),t=r.mine?'ждёт проверки':r.z?'для затравки':day(r.w||r.at);s.append(el('span','',r.n||'без подписи'));if(t)s.append(el('small','',t));q.append(s);return q}
 show(){const A=this.all(),B=$('bkl'),L=document.querySelector('.kn-l');B.replaceChildren(...A.slice(0,2).map(r=>this.one(r)));for(const q of B.children)q.onclick=()=>this.open();
  L.replaceChildren(...A.map(r=>{const q=this.one(r);if(this.S?.adm&&!r.mine&&!r.z&&r.id!=='pushkin'){const b=el('button','','Убрать');b.type='button';b.onclick=()=>this.act(b,()=>this.S.out(r));q.lastChild.append(b)}return q}));this.desk()}
 // стол хозяина: что пришло
 desk(){const D=document.querySelector('.kn-d');D.replaceChildren();if(!this.S?.adm||!this.W.length)return;D.append(el('h3','','На проверке: '+this.W.length));
  for(const r of this.W){const q=el('article');q.append(el('p','',r.t));const s=el('footer');s.append(el('span','',(r.n||'без подписи')+', '+day(r.at)));for(const o of odd(r.t+' '+r.n))s.append(el('mark','',o));const g=/^@?([A-Za-z]\w{3,31})$/.exec(r.c)?.[1];if(g){const a=el('a','','Ответить @'+g);a.href='https://t.me/'+g;a.target='_blank';a.rel='noopener';s.append(a)}else if(r.c)s.append(el('span','','ответить: '+r.c));
   const b=el('div'),y=el('button','chip on','Пустить'),n=el('button','chip','Убрать');y.type=n.type='button';y.onclick=()=>this.act(y,()=>this.S.ok(r));n.onclick=()=>this.act(n,()=>this.S.drop(r));b.append(y,n);q.append(s,b);D.append(q)}}
 async act(b,f){b.disabled=true;try{await f()}catch(e){console.warn('книга',e);b.disabled=false;b.textContent='Не вышло, ещё раз'}}
}
