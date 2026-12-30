// ─── Телефон. Айфон молча закрывает вкладку, которая просит слишком много памяти, и открывает её заново.
// Поэтому здесь всё по одному: на видеокарте только та часть города, где вы стоите (kuski.js), прежняя выгружается
// ДО того, как строится новая; картинки людей и неба мельче, лишние отпускаются; лендинг ничего не грузит, пока не открыли карточку места.
// Настольная версия этот файл не трогает: tel() вызывается только на телефоне. ───
import {Renderer} from './render.js';import {CH} from './folk.js';import {TX,HAIR} from './cast.js';import {A,AH,drawAtlas,local,fonts} from './atlas.js';import * as Z from './astc.js';import * as Y from './bayty.js';import {feed,take} from './zaran.js';import {progrev,zaranee} from './progrev.js';import {FOTO,QUAD} from './shaders.js';
const P=Renderer.prototype,{min,max,abs,hypot,ceil}=Math,RAW={premultiplyAlpha:'none',colorSpaceConversion:'none'};
const frames=n=>new Promise(r=>{let i=0;const f=()=>++i>n?r():setTimeout(f,17);f()}),clear=b=>{try{b.transfer?.(0)}catch{}};
// уменьшенная картинка: сразу при раскрытии, а где браузер так не умеет — через холст
export async function small(b,w,h){let i;if(Y.APPLE)i=await Y.pic(b);else try{i=await createImageBitmap(b,{...RAW,resizeWidth:w,resizeHeight:h,resizeQuality:'high'})}catch{i=await createImageBitmap(b)}if(i.width===w)return i;const c=document.createElement('canvas');c.width=w;c.height=h;const x=Y.g2(c);x.imageSmoothingQuality='high';x.drawImage(i,0,0,w,h);i.close?.();return c}
// ── экран «дальше никак»: вместо чёрного прямоугольника — слова и кнопка ──
export function lost(G,ui,a,b,again=()=>location.reload()){G.play=false;document.exitPointerLock?.();if(G.dead)return;G.dead=1;ui.wait(1,a,b);
 // рисовать больше нечем. Что бы ни догрузилось следом, слова и кнопка остаются на экране: раньше заставка снималась, и человек видел чёрное
 ui.wait=ui.progress=()=>{};Object.defineProperty(G,'play',{get:()=>false,set(){}});const w=document.getElementById('wait');const k=document.createElement('button');k.className='go2';k.type='button';k.textContent='Загрузить заново';k.style.marginTop='1rem';k.onclick=again;w.append(k)}
export const LOST=['Картинка пропала','Видеокарте не хватило памяти. Загрузим заново, все на своих местах'];

// ноль — обычный телефон; единица — если в прошлый раз вкладка упала: меньше людей держим в запасе. Картинка в обоих случаях одна и та же
const Q0={tex:512,as:.5,sh:[2048,2048,1024],lo:512,hd:2,mid:3,sky:2048,leaf:1024,ppl:26},Q=[Q0,{...Q0,mid:1,ppl:16}];
// куда ведёт каждое место: мир и его часть
const TO={troi:['m','b'],troin:['m','b'],stop:['m','l'],podp:['m','l'],med:['cen','a'],neva:['cen','a'],isa:['cen','a'],zin:['cen','b'],kupol:['cen','b'],nekz:['m','s'],bel:['fon',''],nab:['fon',''],belo:['fon','']};
const SAY={ms:['Улица Некрасова','Идём дворами, так быстрее'],ml:['Литейный проспект','Ждём зелёного, он тут длинный'],mb:['Троицкий мост','Мост сведён, я проверил'],cena:['Сенатская площадь','Медный всадник никуда не ускакал'],cenb:['Дом Зингера','На Невском пробка, но мы пешком'],fon:['Мост Белинского','Сворачиваем к Фонтанке'],p:['Едем','Собираем дома по карте']};

const kuda=(G,id)=>TO[id]??(G.MS?.go[id]?['p',G.MS.go[id].id]:['m',G.VEN?.[id]?.zone==='lit'?'l':'s']);
// слова на заставке: куда едем
export const slova=(G,id)=>{const n=kuda(G,id);return SAY[n[0]==='p'?'p':n[0]+n[1]]??SAY.p};

export function tel(D){const {G,ui,snd,store}=D,R=()=>D.R(),T={busy:false,on:0,first:['m','s'],want:null,n:0};
 let bye=0;
 // ── защита от петли: если прошлый запуск оборвался посреди игры, следующий легче ──
 const S=store.get('tel4',{})??{};let lv=S.l?1:0,good=lv?max(0,S.n|0):0,seconds=lv?max(0,min(59,S.s|0)):0,live=0,step='карта';const save=on=>store.set('tel4',{l:lv,n:good,s:seconds,on:on?1:0,st:step}),was=S.on?S.st:'';/* на чём оборвалось: видно в ?fps */
 /* Сафари после вылета сам открывает страницу заново, поэтому обрывы храним отдельно: последние три */const FELL=store.get('obryv',[])??[];if(S.on){lv=1;good=seconds=0;T.fell=1;FELL.unshift([was,Date.now()]);FELL.length=min(3,FELL.length);store.set('obryv',FELL)}else if(lv&&good>=3){lv=good=seconds=0}save(0);
 // чёрный ящик: последние шаги с временем. Упадёт вкладка — в ?fps видно, на чём именно
 const LAST=S.on?store.get('sled',[])??[]:null,SL=[],t00=performance.now(),sled=T.sled=s=>{SL.push(((performance.now()-t00)/1e3).toFixed(1)+' '+s);if(SL.length>30)SL.shift();store.set('sled',SL)};if(LAST)store.set('sled0',LAST);
 /* звук и самые подробные стены для входа не нужны. Если страница закрылась сразу после такого шага, в следующий раз без него */const bad=store.get('bez2',[])??[],bez=T.bez=k=>bad.includes(k);{const e=LAST?.map(x=>x.split(' ')).filter((x,i,a)=>/^(звук|steny_a2|чётко)$/.test(x[1])&&a[a.length-1][0]-x[0]<=1.6).pop()?.[1];if(e&&e!=='звук'&&!bez(e)){bad.push(e);store.set('bez2',bad)}
  // Страницу часто просто закрывают рядом с шагом «звук». Один обрыв не в счёт, два подряд — музыка только с кнопки. Запрет, поставленный раньше за один обрыв, снимаем
  let z=store.get('zvk',0)|0;if(bez('звук')){if(z<2){bad.splice(bad.indexOf('звук'),1);store.set('bez2',bad)}}else{z=e==='звук'?z+1:0;store.set('zvk',z);if(z>1){bad.push(e);store.set('bez2',bad)}}
  // Один обрыв при включении сглаживания может быть случайным. Два — оставляем без MSAA.
  if(S.on&&(e==='чётко'||/чётко/.test(S.st))){const k=(store.get('chet',0)|0)+1;store.set('chet',k);if(k>1&&!bez('чётко')){bad.push('чётко');store.set('bez2',bad)}}}
 const noAA=(store.get('chet',0)|0)>=2;
 // В старых записях даже один оборванный запуск мог запретить сглаживание навсегда.
 if(!lv&&bez('чётко')&&!noAA)lv=1;
 // Разрешаем регулятору пробовать AO через минуту и MSAA через три. Стартовый кадр и запас людей не меняем на ходу.
 T.top=()=>lv&&!good?3:lv||noAA?2:0;
 const recover=f=>{
  if(!lv||f<20||!G.texOk||bye||G.dead||T.gone||++seconds<60)return;
  seconds=0;
  if(++good===3){
   lv=good=0;
   if(!noAA&&bez('чётко')){bad.splice(bad.indexOf('чётко'),1);store.set('bez2',bad)}
  }
  mark()
 };
 const mark=()=>save(live&&!document.hidden);let seen=0;document.addEventListener('visibilitychange',()=>{seen=performance.now();mark();if(!document.hidden)snd.resume()});
 // после звонка или блокировки экрана айфон ждёт касания, чтобы вернуть звук
 document.addEventListener('touchend',e=>{if(!e.target.closest?.('#bs'))snd.resume()},{passive:true});
 // кнопки на ходу: пока один палец держит джойстик, браузер не присылает клик от второго, и кнопка молчит. Такое касание засчитываем сами
 const press=new Map();let duo=-1e9;const drop=e=>{for(const c of e.changedTouches)press.delete(c.identifier)};
 document.addEventListener('touchstart',e=>{const t=performance.now();if(e.touches.length>1)duo=t;if(!G.play||t-duo>400)return;for(const c of e.changedTouches){const b=c.target.closest?.('button,#scrim');if(b)press.set(c.identifier,[b,c.clientX,c.clientY])}},{passive:true});
 document.addEventListener('touchend',e=>{if(e.touches.length)duo=performance.now();for(const c of e.changedTouches){const q=press.get(c.identifier);press.delete(c.identifier);if(!q||!q[0].isConnected||Math.hypot(c.clientX-q[1],c.clientY-q[2])>16)continue;if(e.cancelable)e.preventDefault();q[0].click()}},{passive:false});
 document.addEventListener('touchcancel',drop,{passive:true});
 // картинку отобрали (видеопамять кончилась или долго были в другом окне): один раз за три минуты начинаем заново сами и везём туда же. Повторится — покажем кнопку
 const anew=()=>{const e=store.get('eshe',null);if(!T.to||e&&Date.now()-e[1]<18e4)return false;store.set('eshe',[T.to,Date.now()]);live=0;save(0);bye=1;location.reload();return true};
 T.lost=()=>{sled('картинка потеряна');if(bye)return true;if(!document.hidden&&performance.now()-seen>3000&&live){lv=1;good=seconds=0}if(document.hidden)T.gone=1;else if(anew())return true;live=0;save(0)};
 // кнопка везёт туда же, где картинка пропала
 T.again=()=>{if(T.to)store.set('eshe',[T.to,Date.now()]);location.reload()};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&T.gone){T.gone=0;anew()}});
 const q=T.q=Q[lv];T.level=lv;

 // ── ожидание: пока оно на экране, кадры не рисуем ──
 const w0=ui.wait.bind(ui);let ti=null,top=0,lo=0,hi=1;ui.wait=(on,a,b)=>{const k=++wn;if(!on&&T.busy&&T.on&&G.play){warm(()=>k===wn).catch(e=>console.warn('разогрев',e)).then(()=>{if(k===wn){T.busy=false;w0(0);vh=performance.now();tih=vh+4e3;step='гуляем: '+G.zone;sled(step);mark()}});return}const was=T.busy;T.busy=!!on;/* без своих слов прежние не стираем: иначе на мосту Белинского написано «Едем в центр» */if(on&&(a||!was))ti=[a??'Едем в центр',b??'Мосты сведены, пробок нет'];w0(on,...(ti??[]))};
 // первые кадры рисуем ещё под заставкой, на все четыре стороны: видеокарта собирает программы и забирает дома заранее, а не когда вы уже идёте
 let wn=0,vh=0;/* когда вошли */
 // пробные кадры: по одному новому рисунку в каждом (progrev.js)
 const drip=T.drip=progrev(sled);
 const warm=async ok=>{const r=R(),p=G.p,t=performance.now(),k=r.q.scale,
  // пробные кадры крошечные, а готовности ждём не стоя: страница живёт, процент идёт
  draw=(a=0,full)=>{const y=p.yaw;p.yaw=y+a*1.5708;r.q.scale=full?k:.25;try{G.frame(.001)}finally{p.yaw=y;r.q.scale=k}},rest=()=>calm(12e3),shot=(a,full)=>{draw(a,full);return rest()},
  // сглаживание и тени в углах включаются уже на прогулке (game.js, level), а рисунки у них свои. Собираем и их здесь, даже после обрыва: через три минуты прогулки сглаживание вернётся. На ходу они собирались все в одном кадре, и картинка замирала на две-три секунды
  // Чередуем порядок, чтобы следующий ракурс начинался с уже выделенным буфером.
  all=(a,f)=>{const m=r.q.msaa,x=m>1?0:4;return drip.all(r,ok,noAA?[m]:a%2?[x,m]:[m,x],()=>draw(a),rest,()=>ui.progress(.88+.1*min(1,drip.pipe.size/28)),f)};
  await frames(2);for(const a of[0,1,2,3]){if(!ok())return;await all(a,a?0:1)}// последний полный кадр покажем сразу. Если стены ещё едут, ждём их вместе с последним боковым видом
  let walls;for(const a of[1,2,3,0]){if(!ok())return;if(a===3&&T.soon&&!T.fine)walls=Promise.race([T.soon,new Promise(s=>setTimeout(s,1500))]);if(!a&&walls){await walls;if(!ok())return;T.fine=1}sled('кадр '+(a||'полный'));await shot(a,!a)}
  while(ok()&&performance.now()-t<3e3&&(fl||r.fh||Object.values(r.skT??{}).some(z=>!z.t))){await frames(3);await shot(0,1)}
  // руки и люди доехали последними
  if(ok()){await all(0,1);await shot(0,1)}G.snap=2};
 const go=(a,b,x=0,y=1)=>{lo=top=x;hi=y;ui.wait(1,a,b)};
 ui.progress=v=>{if(!T.busy||!ti)return;{const q=top*10|0;top=max(top,lo+(hi-lo)*min(1,v));if((top*10|0)!==q&&live){step=ti[0]+' '+(top*100|0)+'%';mark()}}const e=document.getElementById('wait')?.lastChild;if(e?.tagName==='SPAN')e.textContent=ti[1]+' · '+(top*100|0)+'%'};
 // вход или переезд сорвался. Связь на месте — один раз за три минуты пробуем сами и везём туда же; связи нет или сорвалось снова — слова и кнопка. Причину помним: видно в ?fps
 ui.fail=async(t,e)=>{if(bye)return;G.play=false;const w='не вошли: '+String(e?.message??t).slice(0,90);sled(w);FELL.unshift([w,Date.now()]);FELL.length=min(3,FELL.length);store.set('obryv',FELL);
  const ok=navigator.onLine!==false&&await Promise.race([fetch(location.href,{method:'HEAD',cache:'no-store'}).then(r=>r.ok,()=>0),new Promise(s=>setTimeout(s,4e3))]);if(ok&&anew())return;live=0;save(0);lost(G,ui,'Не загрузилось',t,T.again)};

 // ── подождать, пока видеокарта заберёт отданное. Страница за это время живёт ──
 const calm=T.calm=async(ms=4e3)=>{const gl=R()?.gl;if(!gl||gl.isContextLost())return;const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0),e=performance.now()+ms;gl.flush();while(f&&performance.now()<e){await new Promise(q=>setTimeout(q,8));if(gl.clientWaitSync(f,0,0)!==gl.TIMEOUT_EXPIRED)break}gl.deleteSync(f)};
 // каждые три мегабайта — передышка: следующую порцию просим, когда прошлая уже на видеокарте
 let heap=0,sum=0;const pace=async b=>{heap+=b;sum+=b;if(heap<3e6)return;heap=0;await calm();sled('дома '+(sum/1e6|0)+' МБ')};
 // ── сборка: отдельный поток шлёт куски, каждый сразу уходит на видеокарту, и память от него свободна ──
 function put(W,k){const gl=R().gl,c=k.c,v=gl.createVertexArray(),b=gl.createBuffer(),e=gl.createBuffer(),A=(i,n,t,z,o)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,z,28,o)};gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,k.vb,gl.STATIC_DRAW);A(0,3,gl.FLOAT,false,0);A(1,4,gl.BYTE,true,12);A(2,2,gl.FLOAT,false,16);A(3,4,gl.UNSIGNED_BYTE,true,24);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,k.ib,gl.STATIC_DRAW);gl.bindVertexArray(null);
  // разводное крыло качается, поэтому коробка у него сразу на оба положения
  if(c.name==='развод'){const z=c.b;c.b=[z[0]-6,min(z[1],-13),z[2]-1,z[3]+6,max(z[4],46),z[5]+1]}
  // линия гранита: по ней решаем, близко ли вода
  if(/^берег -?\d/.test(c.name)){const f=new Float32Array(k.vb.buffer??k.vb),L=W.bk??=[];for(let i=0;i+7<f.length;i+=28)if(f[i+1]<-3.5&&f[i+8]<-3.5)L.push(f[i],f[i+2],f[i+7],f[i+9])}
  W.by=(W.by??0)+k.vb.byteLength+k.ib.byteLength;clear(k.vb);clear(k.ib);W.chunks.push(Object.assign(c,{v,gb:b,ge:e,iw:k.w,it:k.w===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT}));W.B.push(b,e);W.vs.push(v)}
 T.geo=(w,p)=>new URL('../assets/t/geo_'+(w==='p'?'p_':w)+p+'.bin',import.meta.url).href;
 // ── заранее ── открыли карточку места — его файлы уже едут, и «Гулять» почти не ждёт. Видеокарту и карту города это не трогает
 const held=new Map(),box=new Map();T.get=u=>{const f=box.get(u);box.delete(u);return f?take(f,u):fetch(u)};Z.net.get=T.get;Z.net.calm=()=>calm();
 const hold=(w,p)=>{const k=w+p;if(!held.has(k))try{const W=new Worker(new URL('./part_worker.js',import.meta.url),{type:'module'});W.all=new Promise(s=>{W.got=s});W.onmessage=e=>{if(e.data.got)W.got()};W.onerror=e=>{e.preventDefault?.();held.delete(k);W.got()};W.postMessage({w,p,u:T.geo(w,p),hold:1});held.set(k,W)}catch{}};
 // Это только подсказка для предзагрузки. Возможности всегда проверяем
 // заново у настоящего контекста, когда человек нажал «Гулять».
 const preAstc=()=>T.can??(typeof DecompressionStream!=='undefined'&&store.get('astcHint',true));
 const early=n=>{const[w,p]=n??[],K=new Set(),L=[];if(n){K.add(w+p);if(!T.on){K.add('veshi');if(w!=='m')K.add('m-');L.push(Y.can?'assets/t/lyudi.bin':'assets/folk.webp','assets/folk.json','assets/light.json');if(preAstc())for(const u of['list','steny_a','steny_b','leaf'])L.push('assets/t/astc/'+u+'.bin')}
   if(Y.can)L.push('assets/t/svet_'+(w==='p'?'':w)+p+'.bin');if(w==='cen')L.push('assets/light_c.json');if(w==='fon')L.push('assets/light_f.json');if(w==='p'&&preAstc()&&!G.MS?.list.find(q=>q.id===p)?.map?.noAtlas)L.push('assets/t/astc/m_'+p+'.bin')}
  // передумали: дома прошлого места не нужны, а общее пусть доедет
  for(const[k,W]of held)if(!K.has(k)&&!(!T.on&&/^(veshi|m-)$/.test(k))){W.terminate();held.delete(k)}for(const[u,f]of box)if(!L.includes(u)&&/svet_|\/m_/.test(u)){f.stop();box.delete(u)}
  for(const k of K)k==='veshi'?hold(k,''):hold(k==='m-'?'m':w,k==='m-'?'-':p);for(const u of L)if(!box.has(u))box.set(u,feed(u));
  // стены поподробнее — следом, когда приедет всё нужное для входа
  if(n&&!T.on&&preAstc()){const all=Promise.race([Promise.allSettled([...[...K].map(k=>held.get(k)?.all),...L.map(u=>box.get(u)?.all)]),new Promise(s=>setTimeout(s,4e4))]);let q=all;for(const k of['steny_a1','steny_b1']){const u='assets/t/astc/'+k+'.bin',o=box.get(u);if(!o?.on){o?.stop();box.set(u,feed(u,q))}q=box.get(u).all}}};
 // программы видеокарты — самое долгое при первом входе. Открыли карточку — собираем их заранее, строго по одной, на холсте в одну точку: города на видеокарте ещё нет.
 // Потом холст отдаём, а браузер собранное помнит и при входе достаёт сразу. Начался вход — бросаем и сразу отдаём холст: настоящий заводим, когда этого уже нет. Остальное соберёт вход
 // Праздник включён — сначала его программы, потом обычные, строго по одной. Собираем на том же холсте, где пойдёт игра, и там же пустым треугольником делаем все рисунки (progrev.js, zaranee): память о них у каждого холста своя.
 // Нажали «Гулять» — вход забирает готовое (fit), недостающее соберёт сам
 // Пока рисунок собирается, карта стоит, поэтому под пальцем не начинаем
 let palec=0;for(const e of['touchstart','touchmove','touchend'])document.addEventListener(e,()=>{palec=performance.now()},{passive:true});const tiho=async()=>{while(!stop&&performance.now()-palec<400)await new Promise(s=>setTimeout(s,50))};
 let zar=null,stop=0,idet=0,zr=null,ris='';const ahead=async()=>{const M=noAA?[0]:[0,4],k=G.ny?'ny':'0';if(idet||stop||R()||ris===k)return;idet=1;try{if(!zr){const cv=document.getElementById('c');cv.width=cv.height=1;zr=new Renderer(cv);zr.lite=1}}catch{idet=0;return}const r=zr,gl=r.gl,e=gl.getExtension('KHR_parallel_shader_compile'),L=[],off=()=>stop||R()||gl.isContextLost();r.prog=(n,v,f)=>{if(r.progs[n]?.p)return r.progs[n];const q=r.progs[n]={p:null,u:null,n,v,f};L.push(q);return q};
  let n=0;try{if(e){if(G.ny)r.nyInit();r.compile();for(const q of L){r.build(q);while(!off()&&!gl.getProgramParameter(q.p,e.COMPLETION_STATUS_KHR))await new Promise(s=>setTimeout(s,25));if(off())break}if(!off())n=await zaranee(r,()=>!off(),{M,say:sled,ny:G.ny?'+':'',gap:tiho});if(!off())ris=k}}catch(e){console.warn('заранее',e)}finally{idet=0;sled('программ заранее '+new Set(Object.values(r.progs).filter(q=>q.p)).size+', рисунков '+n)}};
 let pk=0;T.peek=id=>{clearTimeout(pk);if(!boot||T.busy||navigator.connection?.saveData)return;const n=id&&need(id);if(n&&T.on&&have(n))return;pk=setTimeout(()=>{if(T.busy)return;early(n);if(n&&!T.on&&!idet)zar=ahead()},n?400:15e3)};
 const build=(w,p,add)=>new Promise((ok,no)=>{let W=null,t=0,n=0;const end=(f,v,k)=>{clearTimeout(t);if(!k)W?.terminate();W=null;f(v)},wait=()=>{clearTimeout(t);t=setTimeout(()=>end(no,new Error('сборка не отвечает')),90000)},here=()=>{clearTimeout(t);W?.terminate();W=null;if(n||w==='veshi')return no(new Error('сборка оборвалась'));import('./kuski.js').then(k=>k.part(w,p,add)).then(ok,no)};
  const own=held.get(w+p);held.delete(w+p);try{W=own??new Worker(new URL('./part_worker.js',import.meta.url),{type:'module'});W.onmessage=e=>{const d=e.data;if(d.got){own?.got?.();return}wait();if(d.k){n++;const z=d.k.vb.byteLength+d.k.ib.byteLength;add(d.k);pace(z).then(()=>W?.postMessage({ok:z}))}else if(d.error){console.warn(d.error);here()}else end(ok,d,1)/* отдал всё и закрылся сам */};W.onerror=e=>{e.preventDefault?.();here()};wait();W.postMessage(own?{go:1}:{w,p,u:T.geo(w,p)})}catch{here()}});
 // свет везём байтами (bayty.js), нужную часть; не нашлось файла — load() возьмёт обычную картинку
 T.url=u=>{if(!Y.can)return u;const w={'assets/light.webp':'m','assets/light_c.webp':'cen','assets/light_f.webp':'fon'}[u]??/^places\/(\w+)\/light\.webp$/.exec(u)?.[1];return w?'assets/t/svet_'+w+(w==='m'?T.want?.[0]==='m'?T.want[1]:T.first[1]:w==='cen'?T.want?.[1]??'a':'')+'.bin':u};
 T.load=async(w,p)=>{
  p??=T.want?.[1]??'';
  for(let attempt=0;;attempt++){
   const W={v:null,ni:0,chunks:[],B:[],vs:[],part:p};
   try{
    const o=await build(w,p,k=>{put(W,k);ui.progress(.05+.75*(k.p??min(1,W.chunks.length/90)))});
    o.m.W=W;o.m.chunks=[{v0:o.m.n0}];return o
   }catch(e){
    // До первого куска build умеет достроить место сам. После обрыва посередине
    // убираем только незавершённую геометрию и один раз запрашиваем это же место.
    if(w!=='p'||!W.chunks.length)throw e;
    const gl=R()?.gl;if(!gl||gl.isContextLost())throw e;
    for(const v of W.vs)gl.deleteVertexArray(v);
    for(const b of W.B)gl.deleteBuffer(b);
    if(attempt)throw e;
    sled('загружаем место повторно '+p)
   }
  }
 };

 // машины, трамваи, посуда: тоже готовыми, одним куском
 let pv=null;T.props=async mk=>{sled('вещи');const r=R();let W={chunks:[],B:[],vs:[]},o=null;try{o=await(pv??=T.veshi())}catch(e){console.warn('вещи',e)}pv=null;if(!o){r.props(mk());return}put(W,o.k);const c=W.chunks[0];r.P={v:c.v,ni:c.i1,chunks:o.ch,B:W.B};r.pr={};for(const q of o.ch)r.pr[q.name]=q};
 T.veshi=async()=>{let k=null;const o=await build('veshi','',q=>k=q);return k&&{k,ch:o.ch}};

 // вывески и плакаты рисуем на лист полосами: целиком холст — тридцать мегабайт
 let ls=null;const rects=k=>Object.entries(A).filter(([n,e])=>e?.r&&n.startsWith(k)&&(k||!n.includes(':'))).map(([n,e])=>[n,e.x,e.y,e.w,e.h].join()).join(';');
 T.sheet=async()=>{sled('вывески');const r=R();let t=null;if(ls)try{const f=await ls,J=f.J,n=J.L.length;if(J.r!==rects(''))throw new Error('лист вывесок устарел: node tools/pack_astc.mjs');t=Z.make(r.gl,J,J.w,J.h,n,8);for(const k of['TEXTURE_WRAP_S','TEXTURE_WRAP_T'])r.gl.texParameteri(r.gl.TEXTURE_2D,r.gl[k],r.gl.CLAMP_TO_EDGE);for(let i=0;i<n;i++){const d=await f.next();Z.put(r.gl,J,t,n-1-i,J.L[i][0],J.L[i][1],d);if(d.length>1e6)await calm()}r.tAt=t;r.as=1;T.zip=1;return}catch(e){console.warn(e.message);if(t)r.gl.deleteTexture(t)}await fonts();T.paper()};
 // по-старому, несжатым: если нет готового листа
 T.paper=()=>{const r=R();if(r.tAt)r.gl.deleteTexture(r.tAt);T.zip=0;r.as=q.as;const s=q.as,h=1024,c=document.createElement('canvas');drawAtlas(c,s,0,h);P.atlas.call(r,c,AH*s);for(let y=h;y<ceil(A.$h*s);y+=h){drawAtlas(c,s,y,h);P.atlasPut.call(r,c,0,y)}P.atlasDone.call(r);c.width=c.height=0};
 // ── рисовальщик под телефон ──
 let keep=null;// лампы и зонды улиц одни на все части: на них держатся огни разводки
 T.fit=r=>{const gl=r.gl;Object.assign(r.q,{sh:q.sh,hd:3.4,kb:1});r.lite=1;let W=null;const zip=T.can=Z.can(gl);r.l4=Z.way(gl)>0;if(r.l4)sled(zip?'картинки вторым способом':'сжатые картинки не читаются');
  store.set('astcHint',zip);
  if(!zip)for(const[u,f]of box)if(u.startsWith('assets/t/astc/')){f.stop();box.delete(u)}
  if(zip){ls=Z.open('list');ls.catch(()=>{})}
  r.single(()=>sled('программы готовы'));
  // всё, что собрали, пока была открыта карточка, лежит на этом же холсте: берём как есть, вместе с рисунками
  if(zr?.gl===gl){const was=zr.progs,add=r.prog;zr=null;r.prog=(n,v,f)=>was[n]?.p?r.progs[n]=was[n]:add(n,v,f)}
  // картинки места (музеи, Репина): готовая полоса листа
  if(zip){r.strip=async(id,P)=>{if(!T.zip)return null;try{const f=await Z.open('m_'+id),L=[];local(id,P);if(f.J.r!==rects(id+':'))throw new Error('картинки места '+id+' устарели: node tools/pack_astc.mjs');for(let d;(d=f.next());)L.push(await d);return{J:f.J,L}}catch(e){console.warn(e.message);await fonts();T.paper();return null}};
  // второй способ (astc.js, way) полосу внутрь готового листа не положит: собираем лист целиком ещё раз, уже с ней
   const list=async s=>{const f=await Z.open('list'),J=f.J,n=J.L.length,m=s.L.length,D=[];for(let d;(d=f.next());)D.push(await d);for(let v=0;v<m;v++)D[n-1-v].set(s.L[m-1-v],(s.J.y>>v)/J.b*ceil(J.L[n-1-v][0]/J.b)*16);const t=Z.make(gl,J,J.w,J.h,n,8);for(const k of['TEXTURE_WRAP_S','TEXTURE_WRAP_T'])gl.texParameteri(gl.TEXTURE_2D,gl[k],gl.CLAMP_TO_EDGE);D.forEach((d,i)=>Z.put(gl,J,t,n-1-i,J.L[i][0],J.L[i][1],d));gl.deleteTexture(r.tAt);r.tAt=t;r.sk=[null,null]};
   r.stripPut=w=>{const s=w.strip;w.strip=null;if(!T.zip||!s)return false;if(Z.way(gl)){list(s).catch(e=>console.warn('лист заново',e));return true}const n=s.L.length;s.L.forEach((d,i)=>Z.put(gl,s.J,r.tAt,n-1-i,s.J.L[i][0],s.J.L[i][1],d,s.J.y>>n-1-i));return true};
  // стены: сперва все уровни, кроме самого подробного, — сразу настоящие; полный кладём, когда уже гуляем
  const wl=['steny_a','steny_b'].map(u=>Z.open(u));wl.forEach(q=>q.catch(()=>{}));W=null;
  r.textures=async function(R){sled('стены');try{const F=await Promise.all(wl);W=[];for(const f of F){const J=f.J,n=J.L.length,c=J.c??1,D=[];for(let i=0;i<n-c;i++)D.push(await f.next());const t=Z.make(gl,J,J.w>>c,J.h>>c,n-c,8);D.forEach((d,i)=>Z.put(gl,J,t,n-c-1-i,J.L[i][0],J.L[i][1],d));await calm();W.push({J,D,n,c,t})}}catch(e){console.warn(e.message);W=null;return P.textures.call(this,R)}
   this.empty=gl.createVertexArray();[this.tA,this.tB]=W.map(w=>w.t)};
  // подробные слои приезжают по одному: цвет и рельеф в 512 точек, потом цвет во все 1024. Первые два стараемся положить ещё под заставкой, а на прогулке кладём понемногу, между кадрами
  const grow=async(k,w,d)=>{const J=w.J,m=w.D.push(d),v=w.n-m,t=Z.make(gl,J,J.w>>v,J.h>>v,m,8);for(let i=0;i<m;i++){const[x,y,b]=J.L[i];if(!T.busy&&b>1e6){await frames(2);await calm()}Z.put(gl,J,t,m-1-i,x,y,w.D[i]);r.sk=[null,null];if(!T.busy&&b>1e6)await calm()}gl.deleteTexture(r[k]);r[k]=t;r.sk=[null,null];if(T.busy)await calm()};
  T.walls=async()=>{let hi;T.soon=new Promise(s=>{hi=s});try{for(const[i,k,q,u]of[[0,'tA',0,'steny_a1'],[1,'tB',1,'steny_b1'],[2,'tA',0,'steny_a2']]){if(i>1){hi();if(bez(u))break;do await new Promise(s=>setTimeout(s,500));while(T.busy||!vh||performance.now()-vh<6e3)}let d=null;for(let j=0;!d;j++)try{d=await Z.bytes(u)}catch(e){if(j>3)throw e;await new Promise(s=>setTimeout(s,4000<<j))}sled(u);await grow(k,W[q],d);if(i===1)W[1].D=null/* рельеф уже полный, его копия в памяти страницы больше не нужна */}}finally{hi();for(const w of W)w.D=null}return 12}}
  r.upload=function(m){if(m.W)return m.W;const o=P.upload.call(this,m);for(const k of['pos','nrm','uv','col','idx'])clear(m[k].buffer);return o};
  r.drop=function(k){const vs=this.WS?.[k]?.W.vs,ok=P.drop.call(this,k);if(ok&&vs)for(const v of vs)gl.deleteVertexArray(v);return ok};
  r.world=function(m,k='m'){if(k==='m'&&m.W){const o=this.WS?.m;if(o){gl.deleteBuffer(o.glow.b);gl.deleteVertexArray(o.glow.v)}if(keep){m.lights=keep.lights;m.probes=keep.probes}else keep={lights:m.lights,probes:m.probes}}return P.world.call(this,m,k)};
  // свет: из большого снимка берём только строки тех вершин, что загружены
  r.light=async function(img,meta,k='m'){sled('свет '+k);const w=this.WS[k],C=w?.W.chunks;if(!meta||!w||meta.n!==w.n&&meta.n0!==w.n0)return false;Object.assign(w,{pd:meta.p});if(k==='m')keep.meta=meta;if(this.wk===k)this.pd=w.pd;if(!img)return!C.length;const z=await Y.packed(img)?await Y.rows(img):null;if(!z)img=await Y.pic(img);const hh=z?z.h:img.naturalHeight;
   const L=[];for(const c of[...C].sort((a,b)=>a.v0-b.v0)){const a=c.v0>>11,b=(c.v1-1>>11)+1,l=L[L.length-1];if(l&&a<=l[1]+8)l[1]=max(l[1],b);else L.push([a,b])}let H=0;for(const l of L){l[2]=H;H+=l[1]-l[0]}if(!H)return true;
   const own=hh!==meta.h*2;if(own&&hh!==H*2)return false;const t=gl.createTexture(),bind=()=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t)};bind();const l4=r.l4,FM=l4?gl.RGBA:gl.RGB;gl.texStorage2D(gl.TEXTURE_2D,1,l4?gl.RGBA8:gl.RGB8,2048,H*2);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
   // M: с какой строки файла, сколько строк, куда на видеокарту. Кладём порциями и ждём, пока видеокарта заберёт
   const M=[];for(const s of[0,1])for(const[a,b,o]of L)M.push([(own?o+s*H:a+s*meta.h),b-a,o+s*H]);const put=(y,n,to,d,at)=>{bind();gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);if(d)gl.texSubImage2D(gl.TEXTURE_2D,0,0,to,2048,n,FM,gl.UNSIGNED_BYTE,l4?Z.four(d,at,n*2048):d,l4?0:at);else{gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,y);gl.texSubImage2D(gl.TEXTURE_2D,0,0,to,2048,n,FM,gl.UNSIGNED_BYTE,img);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0)}};
   if(z){let g=0;for(let q;(q=await z.next());){for(const[f,c,o]of M){const a=max(q.y,f),b=min(q.y+q.n,f+c);if(b>a)put(0,b-a,o+a-f,q.d,(a-q.y)*6144)}if((g+=q.n)>=512){g=0;await calm()}}}else for(const[f,c,o]of M)for(let y=0;y<c;y+=512){put(f+y,min(512,c-y),o+y);await calm()}
   for(const c of C){const l=L.find(l=>c.v0>>11>=l[0]&&c.v0>>11<l[1]);c.lb=c.v0+(l[2]-l[0])*2048}
   Object.assign(w,{lm:t,lh:H});if(this.wk===k)Object.assign(this,{lm:t,lh:H});return true};
  // выкройки людей приходят байтами. Старый браузер достаёт их из точек картинки: полосами, чтобы не держать три копии разом
  r.people=async function(img,J){sled('люди');if(img.px)return P.people.call(this,img,J);const i=await Y.pic(img),W=i.naturalWidth,H=i.naturalHeight,b=new Uint8Array(W*H*3),h=256,px=new Uint8Array(W*h*4);let j=0;for(let y=0;y<H;y+=h){const n=min(h,H-y),t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,y);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,n,0,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);const f=this.fbo(t);gl.readPixels(0,0,W,n,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.deleteTexture(t);for(let k=0,e=W*n*4;k<e;k+=4){b[j++]=px[k];b[j++]=px[k+1];b[j++]=px[k+2]}}return P.people.call(this,{px:b},J)};
  // мелочь вдали: машина за полтораста метров — десяток точек, а треугольников в ней восемь тысяч
  r.pick=function(vp,s,refl){const c=this.cp,far=refl&&!this.sea?45:1e9,m=refl?.06:.03;if(refl&&s.zone==='cen'&&this.py<-3&&away(c))return[];return P.pick.call(this,vp,s,refl).filter(k=>{if(refl&&s.inside&&k.zone!==s.zone)return false;const b=k.b,d=k.dz=hypot(max(b[0]-c[0],0,c[0]-b[3]),max(b[2]-c[2],0,c[2]-b[5]));return d<(refl?12:30)||d<far&&(k.sz??=hypot(b[3]-b[0],b[4]-b[1],b[5]-b[2]))/d>m}).sort((a,b)=>a.dz-b.dz)};
  // в центре отражает только вода; дальше тридцати метров от гранита она отражает одно небо, город второй раз не рисуем
  let wt=-9,wd=0;const away=c=>{const t=performance.now()/1000;if(abs(t-wt)<.2)return wd;wt=t;const L=r.W?.bk??[];let d=1e9;for(let i=0;i<L.length;i+=4){const x=L[i],z=L[i+1],u=L[i+2]-x,v=L[i+3]-z,k=max(0,min(1,((c[0]-x)*u+(c[2]-z)*v)/(u*u+v*v||1)));d=min(d,hypot(x+u*k-c[0],z+v*k-c[2]))}return wd=d>30};
  // фактуры стен ждут, пока город построится: вместе они не помещаются
  r.gap=async()=>{do await frames(3);while(T.busy)};
  // размер экрана на айфоне дёргается, пока прячется адресная строка: ждём, когда успокоится
  let ok='',nx='',nt=0;r.resize=function(){const k=this.cv.clientWidth+'x'+this.cv.clientHeight,t=performance.now();if(this.T&&k!==ok){if(k!==nx){nx=k;nt=t}if(t-nt<300)return}ok=nx=k;P.resize.call(this)};
  r.leaves=async function(){sled('листва');let t=zip?await Z.whole(gl,'leaf',4,7).catch(()=>null):null;const zp=!!t;if(!t){const r=await fetch('assets/t/leaf.webp'),i=await small(await r.blob(),q.leaf,q.leaf>>1);t=this.up(i,1)}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(!zp)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,6);this.tLf=t;this.sk=[null,null]};
  // небо: держим только то, что видно
  r.skyTex=function(i){const Z=this.skT??={},z=Z[i]??={t:null,w:0};z.u=this.t;if(!z.w){z.w=1;fetch('assets/t/sky/'+i+'.webp').then(r=>{if(!r.ok)throw new Error(i);return r.blob()}).then(b=>small(b,q.sky,Math.round(q.sky*.2578125))).then(b=>{const t=this.up(b,0);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);z.t=t;z.s=2;for(const k in Z)if(Z[k]!==z&&Z[k].t&&this.t-Z[k].u>1){gl.deleteTexture(Z[k].t);delete Z[k]}}).catch(e=>{z.w=0;console.warn('небо',e)})}return z.t??this.t1s};
  r.fget=async(id,k,t)=>{const u=await fetch('assets/'+(t?'t/':'')+'folk/'+id+'_'+k+'.webp');if(!u.ok)throw new Error(id+k);return u.blob()};
  r.folkLoad=folk;
  // фактуры стен складывает сама видеокарта: верхняя треть снимка — цвет, нижняя — рельеф
  r.photos=async function(base,L,R){if(T.walls&&W)return T.walls().catch(e=>{console.warn('стены',e);return 0});let ok=0;this.prog('foto',QUAD,FOTO);for(const l of L)try{await this.gap();const b=await fetch('assets/t/tex/'+l+'.webp');if(!b.ok)continue;const i=await Y.bitmap(await b.blob(),RAW);await frames(1);const t=gl.createTexture(),f=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,i);i.close?.();for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);await frames(1);
   gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,this.tA,0,l);gl.viewport(0,0,R,R);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);const u=this.use('foto');this.bind(u.uS,0,t);gl.uniform1f(u.uR,R);gl.bindVertexArray(this.empty);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.deleteTexture(t);this.bind(u.uS,0,this.tA,gl.TEXTURE_2D_ARRAY);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);ok++}catch(e){console.warn('фактура '+l,e.message)}return ok}};
 // ── звук: одна дорожка и 32 килогерца вместо 23 мегабайт на запись; что не слышно восемь секунд, то отпускаем ──
 let oc=null;snd.dec=async a=>{const c=snd.ctx,C=window.OfflineAudioContext||window.webkitOfflineAudioContext;let b;try{b=await(oc??=new C(1,1,32000)).decodeAudioData(a.slice(0))}catch{oc=null;b=await c.decodeAudioData(a)}if(b.numberOfChannels<2)return b;const m=c.createBuffer(1,b.length,b.sampleRate),o=m.getChannelData(0),x=b.getChannelData(0),y=b.getChannelData(1);for(let i=0;i<o.length;i++)o[i]=(x[i]+y[i])*.5;return m};
 snd.low=(k,s,g,t)=>{if(g>=.012){s.z=0;return false}s.z||=t;if(t-s.z<8)return false;try{s.n.stop();s.n.disconnect();s.p.disconnect()}catch{}delete snd.src[k];return true};
 // дорожки включаем по одной и не раньше, чем через четыре секунды прогулки: раскрывать звук вместе с первыми кадрами — самый тяжёлый миг для телефона
 const mt=snd.mute.bind(snd);snd.mute=m=>{if(!m&&bez('звук')){bad.splice(bad.indexOf('звук'),1);store.set('bez2',bad)}mt(m)};/* включили звук кнопкой — пробуем снова */let zv=0,tih=Infinity;const tr=snd.track.bind(snd);snd.track=k=>{if(snd.src[k])return snd.src[k];if(!snd.vol||zv||performance.now()<tih||bez('звук'))return{};zv=1;sled('звук '+k);const s=tr(k),end=performance.now()+15000,t=setInterval(()=>{
  // Одна зависшая дорожка не должна оставить весь город без звука.
  if(!s.g&&!s.err&&snd.src[k]===s){
   if(document.hidden||performance.now()<end)return;
   s.err=1;s.abort?.abort();oc=null;snd.changed?.()
  }
  clearInterval(t);setTimeout(()=>{zv=0},500)
 },250);return s};
 // Айфон в беззвучном режиме глушит игру, и узнать об этом нельзя. Человек сам включил звук кнопкой — играем как плеер: слышно и в беззвучном, но чужая музыка встанет. Поэтому только по кнопке; последний выбор помним
 const ses=t=>{try{navigator.audioSession.type=t}catch{}},gr=()=>store.get('gromko',0),m1=snd.mute,s1=snd.start.bind(snd),r1=snd.resume.bind(snd);
 snd.mute=m=>{if(m&&navigator.audioSession&&!gr())ui.toast('Звук выключен','Нажмите ещё раз: заиграет и в беззвучном режиме');if(!m)store.set('zvk',0);store.set('gromko',m?0:1);ses(m?'auto':'playback');m1(m)};
 snd.start=()=>{if(gr())ses('playback');s1()};
 // плеер играет и под заблокированным экраном, а прогулке там звучать незачем
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&navigator.audioSession?.type==='playback')snd.ctx?.suspend().catch(()=>{})});
 // бывает, звук числится включённым, а часы его стоят: по касанию выключаем и включаем заново
 let stoit=0,chas;setInterval(()=>{const c=snd.ctx,t=c?.currentTime;stoit=!document.hidden&&c?.state==='running'&&t===chas?stoit+1:0;chas=t},1000);
 snd.resume=()=>{const c=snd.ctx;if(!snd.vol||stoit<2)return r1();stoit=0;c.suspend().then(()=>{if(snd.vol)return c.resume()}).catch(()=>snd.changed?.())};
 // ── люди: вдали 512 точек, рядом — полная картинка, но только у знакомых лиц и двух-трёх ближайших ──
 let fl=0,vip=null;const kill=(gl,f,...k)=>{for(const n of k)if(f[n]&&(n!=='c'||f.c!==f.lo)){gl.deleteTexture(f[n]);f[n]=null}};
 function folk(){const zip=T.can,gl=this.gl,F=Object.values(this.ft),t=performance.now()/1000;vip??=new Set(G.npc.filter(n=>n.name).map(n=>n.tx??n.h));for(const f of F)if(f.d<1e9){f.see=t;f.dn=f.d}else if(t-(f.see??0)>.4)f.dn=1e9;
  const need=F.filter(f=>f.s===0&&!f.w&&f.d<1e9).sort((a,b)=>a.d-b.d);
  while(fl<3&&need.length){const f=need.shift();f.w=1;fl++;(async()=>{const pic=(k,...z)=>{const old=()=>this.fget(f.id,k,1).then(b=>small(b,...z)).then(i=>this.up(i,1));return zip?Z.whole(gl,'folk/'+f.id+'_'+k).catch(old):old()},h=await Promise.all([pic('c',q.lo,q.lo>>1),HAIR[f.id]||CH[TX[f.id]??f.id].op?pic('h',256,256):null,f.hm??(HAIR[f.id]?this.hairOf(f.id):null)]);f.lo=f.c=h[0];if(h[1])f.h=h[1];f.hm=h[2];f.see=performance.now()/1000;f.s=1;f.w=0;f.er=0})().catch(e=>{f.er=(f.er??0)+1;/* связь моргнула: пробуем снова, всё реже, а не прячем человека до перезагрузки */setTimeout(()=>{f.w=0},Math.min(15e3,250*2**f.er));console.warn(e)}).finally(()=>fl--)}
  // крупные: ближайшим; ушёл — отпускаем
  const big=(v)=>F.filter(f=>f.hd&&vip.has(f.id)===v),hot=F.filter(f=>f.s>0&&f.d<3.4&&!f.hd&&!f.hw).sort((a,b)=>a.d-b.d);
  for(const f of F)if(f.hd&&t-(f.u2??0)>4){kill(gl,f,'c','n');f.c=f.lo;f.n=null;f.hd=0}for(const f of F)if(f.hd&&f.dn<4.5)f.u2=t;
  const f=hot.find(f=>big(vip.has(f.id)).length<(vip.has(f.id)?q.hd:q.mid));if(f&&!this.fh){const v=vip.has(f.id),W=v?2048:1024;f.hw=1;this.fh=1;sled('лицо '+f.id);(async()=>{let c=zip?await Z.whole(gl,'folk/'+f.id+'_'+(v?'v':'m')).catch(()=>null):null;if(!c){const a=await this.fget(f.id,v?'c':'m',!v);c=this.up(await(v?Y.bitmap(a,RAW):small(a,W,W>>1)),1)}if(!(f.s>0)){gl.deleteTexture(c);return}f.c=c;f.hd=1;f.u2=performance.now()/1000})().catch(e=>console.warn(e)).finally(()=>{f.hw=0;this.fh=0})}
  // кого давно не видно — забываем, если картинок накопилось много
  const on=F.filter(f=>f.s>0);if(on.length>q.ppl)for(const f of on.sort((a,b)=>(a.see??0)-(b.see??0)).slice(0,on.length-q.ppl))if(t-(f.see??0)>6&&!f.hw){f.s=0;f.hd=0;kill(gl,f,'c','n','lo','h');f.c=null}
  for(const f of F)f.d=1e9}

 // ── переезды ──
 const need=id=>kuda(G,id),have=(n,r=R())=>n[0]==='p'?!!r.WS?.['p:'+n[1]]:r.WS?.[n[0]]?.W.part===n[1];
 // всё тяжёлое — долой; от улиц остаются только размеры залов, лампы и пустой список кусков
 function free(){const r=R(),gl=r.gl;for(const k in G.NY?.W??{})G.NY.drop(k);r.wk=null;r.own=null;D.shed();const m=r.WS?.m;if(m){for(const b of m.W.B)gl.deleteBuffer(b);for(const v of m.W.vs)gl.deleteVertexArray(v);if(m.lm)gl.deleteTexture(m.lm);m.lm=null;Object.assign(m.W,{chunks:[],B:[],vs:[],part:'-',by:0})}r.lm=null;gl.flush()}
 async function street(p){const li=D.load('assets/light.webp','blob').then(D.bmp).catch(()=>null),o=await T.load('m',p),r=R();r.world(o.m,'m');if(!await r.light(await li,keep.meta,'m'))console.warn('свет не совпал с геометрией')}
 const swap=async(n,f)=>{sled('едем '+n.join(''));const[a,b]=SAY[n[0]==='p'?'p':n[0]+n[1]]??SAY.p;ui.close?.();go(a,b,T.half?.5:0);T.half=0;T.want=n;early(n);await frames(3);try{free();await frames(2);if(n[0]==='m')await street(n[1]);const v=await f();if(n[0]==='m')ui.wait(0);return v}catch(e){console.error(e);ui.fail('Не хватило памяти или интернета. Попробуйте ещё раз',e)}};
 T.travel=v=>(id,now)=>{const n=need(id);T.to=id;if(T.mv){/* ещё едем: запомним последнее, поедем сразу после */T.nx=[id,now];return}if(have(n))return v(id,now);T.mv=1;return swap(n,()=>v(id,1)).finally(()=>{T.mv=0;const q=T.nx;T.nx=null;if(q)G.travel(...q)})};
 // трамвай с Литейного на мост и обратно
 T.over=(z,f)=>{const n=['m',z==='br'?'b':'l'];if(have(n))ui.fade(f);else swap(n,f)};
 // от Сенатской до Зингера можно дойти пешком: на полпути меняем одну половину центра на другую
 setInterval(()=>{const r=D.R();if(!G.play||T.busy||T.mv||G.zone!=='cen'||!r?.WS?.cen)return;const p=r.WS.cen.W.part,w=p==='a'&&G.p.x>-1840?'b':p==='b'&&G.p.x<-1960?'a':null;if(!w)return;T.mv=1;(async()=>{T.want=['cen',w];go(...SAY['cen'+w]);await frames(3);free();await D.center();R().use2('cen');G.snap=2;ui.wait(0)})().catch(e=>{console.error(e);ui.fail('Связь пропала на полдороге',e)}).finally(()=>{T.mv=0})},1000);

 // ?fps в адресе — счётчик кадров в углу: по одному снимку экрана видно, чего не хватает телефону
 if(/[?&]fps\b/.test(location.search)){const e=document.createElement('pre');e.style.cssText='position:fixed;left:6px;bottom:6px;z-index:99;margin:0;padding:4px 7px;font:11px/1.35 monospace;color:#fff;background:#000a;pointer-events:none;white-space:pre-wrap;max-width:60vw';document.body.append(e);let n=0,w=0,l=performance.now(),t=l,er='';const mem=()=>{const r=R();let b=0;for(const k in r?.WS??{})b+=r.WS[k].W.by??0;return Math.round(b/2**20+(T.zip?90:160))};addEventListener('error',x=>er=x.message);addEventListener('unhandledrejection',x=>er=String(x.reason?.message??x.reason));const f=()=>{const a=performance.now();w=max(w,a-l);l=a;n++;if(a-t>1000){const r=R();e.textContent=`${Math.round(n*1000/(a-t))} к/с · худший ${w|0} мс\nступень ${G.lv}/${lv} · ${r?.w??0}×${r?.h??0} · ${G.zone}\n${FELL.map(([a,t])=>'оборвалось '+Math.round((Date.now()-t)/6e4)+' мин назад: '+(a||'?')+'\n').join('')}${G.play?'':(store.get('sled0',[])??[]).slice(-14).join(' · ')+'\n'}память видео ~${mem()} МБ${r?.gl?.isContextLost()?' · картинка потеряна':''}\n${er}`;n=w=0;t=a}requestAnimationFrame(f)};f()}

 // ── вход ──
 let boot=null;const begin=n=>{T.first=n[0]==='m'?n:['m','-'];return boot().then(()=>{if(!window.READY)return false;T.on=1;return true})};
 T.run=b=>{boot=()=>{pv=T.veshi();pv.catch(()=>{});return b()};if(window.MANUAL===1){begin(['m','s']);return}ui.ready();{const e=store.get('eshe',null);if(e?.[0]&&Date.now()-e[1]<2e4){store.set('eshe',[0,e[1]]);ui.go=e[0];setTimeout(()=>document.getElementById('go').onsubmit({preventDefault(){}}),300)}}if(T.fell){const s=document.getElementById('st');if(s)s.textContent='В прошлый раз телефон не осилил культурную программу. Теперь пойдём налегке.'}};
 // карту города под игрой не держим: её холсты вернёт ui.city()
 // первый вход и переезд начинаем, когда их уже нет: иначе на видеокарте разом и карта (полсотни мегабайт), и город
 const off=()=>{sled('карта убрана');for(const c of document.querySelectorAll('#top canvas'))c.width=c.height=1;/* сама страница с картой, листами и значками тоже: под игрой её не видно, а слои экрана она держит */document.getElementById('start').hidden=true},fold=()=>setTimeout(()=>{if(G.play)off()},900),shut=()=>new Promise(r=>setTimeout(()=>{if(T.busy)off();setTimeout(r,120)},420));
 // страницу закрывают или обновляют — видеопамять отдаём сразу: новая прогулка начинается, когда старая ещё не убрана
 addEventListener('pagehide',()=>{const r=R();if(!live&&!r?.gl)return;bye=1;live=0;save(0);if(!r?.gl)return;r.gl.getExtension('WEBGL_lose_context')?.loseContext();r.cv.width=r.cv.height=1;off()});const back=()=>{if(bye&&!document.hidden)location.reload()};addEventListener('pageshow',e=>{if(e.persisted)back()});document.addEventListener('visibilitychange',back);
 // помечаем, где гуляем: первые пятнадцать секунд — каждую, потом раз в пять
 let sec=0,nk=0;setInterval(()=>{const f=T.n-nk;nk=T.n;if(live&&G.play&&!T.busy&&!document.hidden){recover(f);sec++;const n=(performance.now()-vh)/1e3|0;if(n>15&&sec%5)return;step='гуляем: '+G.zone+', '+n+' с'+(G.lv<2?', чётко':'');sled(step+' · '+f+' к/с');mark()}},1000);
 T.start=s=>(o,g)=>{T.to=g??'mayak';stop=1;clearTimeout(pk);if(T.on||!boot){live=1;mark();fold();return s(o,g)}snd.start();live=1;mark();G.play=false;const n=need(g??'mayak'),t=slova(G,g??'mayak');T.half=n[0]!=='m';sled('вход '+(g??'?')+' '+n.join(''));go(t[0],t[1],0,T.half?.5:1);early(n);Promise.all([shut(),zar]).then(()=>{/* холст за это время отобрали — берём чистый */if(zr?.gl.isContextLost()){zr=null;const c=document.getElementById('c');c.replaceWith(c.cloneNode())}return begin(n)}).then(k=>{if(!k)return;s(o,g);fold();if(!T.mv)ui.wait(0)})};
 return T}
