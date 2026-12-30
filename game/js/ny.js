// ─── Новый год: праздничный город, который включается кнопкой. ───
//
// КАК УСТРОЕНО
//   G.ny — включён ли; G.setNy(on) — включить или выключить (в игре — через затемнение).
//   Праздник стоит на режиме «Январь, снег, 00:00»: снег, светлое от города небо. Запоминаем, что было, и возвращаем при выключении.
//   Человек сам сменил время — гирлянды остаются, снежные украшения (куски «снег…») прячутся до зимы.
//   Основной мир не трогаем: под него посчитан свет по номеру вершины. Украшения — отдельная сетка поверх, своя на каждый мир
//   ('m' — Некрасова, Литейный, Троицкий; 'cen' — центр; 'fon' — Фонтанка; 'p:<id>' — музеи и Репина). Строится, когда праздник
//   включён и человек в этом мире; выключили или мир выгрузили — выбрасываем.
//   Рисует ny_gl.js: свои варианты шейдеров собираются при первом включении. Выключено — не работает ни строчки.
//
// ЧАСТИ: ny_street.js, ny_center.js, ny_inside.js. Каждая отдаёт
//   export const parts=[{zone:'street', world:'m', build(m,K){…}}, …]
//      zone — как у кусков мира: 'street','lit','br' (Троицкий),'cen','fon','p:oberiu', либо бар или магазин: 'hroniki','podp',…
//      m — Mesh (mesh.js), K — всё из ny_kit.js плюс то, что ниже. Кусок уже начат; чтобы дальнее не рисовалось зря, бейте на свои:
//      K.begin(m,'имя'[,{zone,room,snow:1}]) — snow:1 видно, только когда на улице снег. room — id комнаты дома с комнатами.
//   export const props={bokal:(m,K)=>{…}} — вещи: потом k:'ny:bokal' в N.put, в n.hold у человека, в n.hat (на голову).
//   export function play(N){return{on(){},off(){},frame(dt){},targets(o){},enter(wk){},leave(wk){}}} — любое можно не писать.
//      polnoch() — отбили куранты (примерно через минуту прогулки по улице, один раз за включение): салют, крики, звон
//      on — праздник включился (тут N.add людей), off — выключился (люди N.add, их вещи и таймеры N.after уберутся сами),
//      frame — каждый кадр прогулки, targets(o) — добавить кнопки через N.spot, enter(wk) — построен мир, где человек.
//
// N: G, ui, snd, t, zone, inside, me{x,y,z,yaw}, mob, V, toW
//   N.add({x,z,yaw,zone,k,y?,c?|name?,hold,hat,say:[разговор,…],ask,…как add в game.js}) — человек; в разговоре узел: 'строка' | [строка,[[ответ,узел,f?],…]] | f=>узел
//   N.talk(n,узел), N.say(n,текст,сек), N.after(сек,f), N.near(x,z,r), N.spot(o,x,z,r,'Подпись',f,pr?) — кнопка E (зовите из targets)
//   N.put('ny:bokal'|любой предмет,x,y,z,{yaw,rx,rz,s,zone}) — предмет на этот кадр (зовите из frame)
//   N.spr(x,y,z,r,[r,g,b]) — светящаяся точка на этот кадр (салют, бенгальский огонь; до 6000), видна сколь угодно далеко и в воде
//   N.svet(x,y,z,[r,g,b],R) — источник света на этот кадр: ложится на стены, снег и людей. N.nebo([r,g,b]) — вспышка на всё небо
//   N.hat(n,'ny:shapka') — надеть; N.toWorld(n,[см]) — точка у тела; N.hand(n) — где правая кисть, в метрах
//   N.once('ключ') — true один раз за включение. N.stamp не заводим: штампы общие.
//   Напрямую из игры тоже есть: R(), PN, store, speak, answer, endTalk, chat, stamp, give, take, pay, purse, travel, m4, onHead, toWorld, floorY, free, unstick, randomPerson
// K (кроме ny_kit.js): K.G, K.V, K.toW(v,вдоль,вглубь) → [x,z], K.floor(x,z,y), K.free(x,z,r,y), K.mob, K.begin, K.solid(x,z,r) — сквозь это не ходят
import './ny_gl.js';import {Mesh} from './mesh.js';import * as KIT from './ny_kit.js';import {V,toW,toL} from './venues.js';import {randomPerson} from './cast.js';import {rng} from './mesh.js';
import {OD} from './render.js';import {handPt} from './folk.js';
import * as TREE from './ny_dvor.js';import * as ST from './ny_street.js';import * as CE from './ny_center.js';import * as IN from './ny_inside.js';
const {min,max,abs,hypot,atan2,PI,sin,cos,random}=Math,ang=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI;
const MOD=[ST,CE,IN,TREE],ZIMA=2;// январь, снег

export function initNY(D){const {G,ui,snd,say,m4,store}=D,mob=D.mob();KIT.setMob(mob);
 const N={on:false,W:{},dynL:[],dynS:[],props:null,mob,k:0,V,toW,KIT};let prev=null,own=false,hold=0,T=[],P=[],sk=null,R=null,job=0,sd=new Set();
 const parts=()=>MOD.flatMap(m=>m.parts??[]),safe=(w,f)=>{try{return f()}catch(e){console.error('праздник, '+w+':',e)}},each=(k,...a)=>{for(const[i,p]of P.entries())if(p[k])safe(['улицы','центр','внутри','ёлки'][i]+'.'+k,()=>p[k](...a))};
 const tick=()=>new Promise(r=>setTimeout(r,0));
 // ── украшения ──
 const K={...KIT,G,V,toW,toL,mob,OD,floor:(x,z,y)=>D.floorY(x,z,y??.14),free:(x,z,r,y)=>D.free(x,z,r,y),solid(x,z,r){N.sol.push([x,z,r])},begin(m,name,o={}){const c=m.cur,z=o.zone??c?.zone??m.zone;m.begin(name,z);if(o.room)m.cur.room=o.room;if(o.snow)m.cur.snow=1;return m}};
 // телефон держит улицы по частям (kuski.js): вешаем только на ту, что загружена
 const PT={s:z=>z!=='br'&&!/^(lit|podp)$/.test(z),l:z=>/^(lit|podp)$/.test(z),b:z=>z==='br'},pt=wk=>mob&&wk==='m'?R.WS?.m?.W?.part??'':'';
 async function make(wk){const pn=pt(wk),e=N.W[wk]={w:null,st:0,pn},m=new Mesh();m.bulbs=[];m.nl=[];e.c=[];const L=parts().filter(p=>p.world===wk&&(!PT[pn]||PT[pn](p.zone)));
  for(const[i,p]of L.entries()){m.m=[1,0,0,0,0,1,0,0,0,0,1,0];m.st=[];m.glass=false;m.zone=p.zone;m.begin('праздник '+p.zone+' '+i,p.zone);N.sol=e.c;safe('украшения '+p.zone,()=>p.build(m,K));m.end();await tick();if(N.W[wk]!==e)return}
  if(m.n){e.w=R.nyWorld(m);e.n=m.n}e.st=1;if(wk===R.wk&&!G.sit&&!G.ride&&!G.inside&&!N.free(G.p.x,G.p.z))safe('место',()=>D.unstick(G.p));each('enter',wk)}
 function free(wk){const e=N.W[wk];if(!e)return;delete N.W[wk];if(e.w)R?.nyFree(e.w);each('leave',wk)}N.drop=free;
 // вещи: одна сетка на всё, пока праздник включён
 function things(){const m=new Mesh();for(const q of MOD)for(const k in q.props??{}){m.begin('ny:'+k,'prop');m.bulbs=[];m.nl=[];m.m=[1,0,0,0,0,1,0,0,0,0,1,0];m.st=[];safe('вещь '+k,()=>q.props[k](m,K))}m.end();if(m.n)N.props=R.ownProps(m)}
 // ── включить и выключить ──
 function start(){N.on=G.ny=true;R??=D.R();if(!R)return;run()}
 function run(){if(N.live)return;N.live=1;R=D.R();if(mob)KIT.setMob(true);R.nyInit(N);prev??=store.get('nym',null);if(G.mode!==ZIMA){prev=G.mode;if(!visit)store.set('nym',prev);G.setMode(ZIMA,1,visit);G.mkd=2.5;if(G.snap)G.mk=1;own=true}else own=prev!==null&&prev!==ZIMA;things();sd=new Set();N.pt=0;N.pn=0;P=MOD.map(m=>m.play?safe('начало',()=>m.play(A))??{}:{});each('on')}
 function stop(){N.on=G.ny=false;if(N.wt){N.wt=0;ui.wait(0)}if(!N.live)return;N.live=0;if(G.tk?.ny||ui.tree?.ny)D.endTalk();each('off');for(const n of G.npc)if(n.ny0)Object.assign(n,n.ny0,{ny0:undefined});if(G.tk?.n?.ny)D.endTalk();G.npc=G.npc.filter(n=>!n.ny);for(const n of G.npc)n.hat=undefined;T=[];P=[];N.dynL=[];N.dynS=[];for(const k in N.W)free(k);if(N.props){R.dropProps(N.props);N.props=null}R.nyA=false;R.nyW=null;N.k=0;N.nb=null;if(own&&G.mode===ZIMA&&prev!==null&&prev!==ZIMA){G.setMode(prev,1,visit);G.mkd=2.5}prev=null;own=false;if(!visit)store.set('nym',null);visit=false}
 G.setNy=(v,now)=>{v=!!v;if(v===!!G.ny)return;G.ny=v;if(!v&&!N.live)visit=false;store.set('ny',v?1:0);D.label?.();G.onNy?.(v);const f=()=>{hold=0;v===!!G.ny&&(v?start():stop())};if(!G.play){if(v)D.R()?.nyInit?.(N);else f()}else if(now)f();else{hold=1;const snyali=()=>{f();G.snap=2;ui.toast(G.modes[G.mode].n,'Гирлянды сняли до следующего года')};
  // телефон: у обычного города рисунки свои. Собираем их под заставкой, а не в первом кадре: там картинка вставала на секунды
  if(mob&&!v){ui.wait(1,'Новый год','Снимаем гирлянды');setTimeout(()=>{snyali();ui.wait(0)},60)}else ui.fade(()=>{if(v){f();G.snap=2;N.hi=1}else{snyali();D.teplo?.()}})}};
 // Новогодняя ссылка открывает праздник на эту прогулку. Настройки меняет только кнопка.
 const params=new URLSearchParams(location.search),id=params.get('place');
 G.ny=!!store.get('ny',0);
 let visit=!G.ny&&(id==='dvortsovaya'||(id==='vino'&&params.get('start')==='ogonek'));
 if(visit)G.ny=true;
 // ── небо над праздничным городом: снег подсвечен снизу ──
 const F={a:[1.75,1.62,1.55],h:[2.1,1.65,1.55],z:[1.5,1.45,1.5],g:[2.4,1.9,1.7],grd:[1.8,1.65,1.5],fc:[1.75,1.5,1.45],ss:[1.9,1.62,1.62]};
 N.sky=e=>{const q=N.nb;if(!(N.k>0)&&!q)return e;const k=N.k,o={...e};if(k>0){for(const n in F)if(o[n])o[n]=o[n].map((v,i)=>v*(1+(F[n][i]-1)*k));if(o.sr)o.sr=o.sr.map((v,i)=>v*(1+(F.ss[i]-1)*k));o.fog=e.fog*(1-.28*k);o.sat=e.sat*(1+.05*k)}if(q)for(const n of['a','grd','fc'])o[n]=o[n].map((v,i)=>v+q[i]*(n==='a'?1:.6));return o};
 // ── что дано частям ──
 const rnd=rng(20181231);const A={...D,V,randomPerson,G,ui,snd,mob,V,toW,toL,K,rnd,get t(){return G.t},get zone(){return G.zone},get inside(){return G.inside||!!G.mi},get me(){return G.p},
  add(o){const n=D.add({zone:'street',role:'ny',c:o.c||o.h||o.name?undefined:randomPerson(rnd,!V[o.zone],o.f===undefined?undefined:{f:o.f}),...o});n.ny=1;if(o.say)n.nt=o.say;delete n.say;if(!V[n.zone]&&o.y===undefined)n.y=D.floorY(n.x,n.z,.14);n.y0=n.y;if(o.hat)n.hat=o.hat;return n},
  // подменить что-то у обычного человека; само вернётся при выключении
  mod(n,o){n.ny0??={};for(const k in o){if(!(k in n.ny0))n.ny0[k]=n[k];n[k]=o[k]}return n},hat(n,k){n.hat=k;return n},
  talk,say,after(s,f){T.push([G.t+s,f])},near:(x,z,r)=>hypot(x-G.p.x,z-G.p.z)<r,once(k){if(sd.has(k))return false;sd.add(k);return true},
  spot(o,x,z,r,t,f,pr=0){const p=G.p,d=hypot(x-p.x,z-p.z);if(d>r)return;const a=abs(ang(atan2(x-p.x,-(z-p.z))-p.yaw));if(a>1.25&&d>.7)return;o.push({s:d+a*.8-pr,t,f,x,z})},
  put(k,x,y,z,o={}){const q=o.zone??G.zone,c=A.am??=new Map(),i=k+Math.round(x*2)+','+Math.round(y*2)+','+Math.round(z*2);let a=c.get(i);if(!a){if(c.size>400)c.clear();a=R.ambient([x,y+.3,z],q,{});c.set(i,a)}G.props.push({k,m:m4(x,y,z,o.yaw??0,o.rx??0,o.rz??0,o.s??1),amb:a,zone:q,nr:o.nr})},
  spr(x,y,z,r,c){N.dynS.push(x,y,z,r,c[0],c[1],c[2],0)},svet(x,y,z,c,R=8,zone=G.zone){N.dynL.push({p:[x,y,z],c,R,ph:0,zone:G.inside?zone:OD[zone]?zone:G.zone})},nebo(c){N.nb=N.nb?N.nb.map((v,i)=>v+c[i]):c.slice()},
  toWorld:D.toWorld,hand:(n,r=1)=>D.toWorld(n,handPt(n.bones,n.g,r,2.4)),fade:f=>ui.fade(f),unstick:D.unstick,give:D.give,stamp:D.stamp,purse:D.purse,floor:K.floor,free:K.free,boy:kuranty};
 // ── разговоры деревом, как у мест ──
 function talk(n,node,auto){let q=node;while(typeof q==='function')q=q(n);D.endTalk();if(!q)return;const[t,a]=Array.isArray(q)?q:[q,null],d=D.speak(n,null,t);const L=(a??[]).map(([r,to,f])=>[r,()=>{f?.();const k=G.tk;if(!k)return;ui.replies(null);if(!to){D.endTalk();return}k.st=3;k.till=G.t+9;A.after(.75,()=>{if(G.tk===k)talk(n,to)})}]);n.fc=G.t+d+3;if(L.length){G.tk={ny:true,n,st:0,till:G.t+d+(auto?9:22),a:L};ui.replies(L.map(r=>r[0]),n.n0)}else if(!auto)ui.said(n,t)}
 N.chat=(n,auto)=>{if(!N.live||!n.nt)return false;if(n.quiet>1)return true;if(G.tk&&G.tk.n===n&&G.tk.st<2)return true;n.ni=(n.ni??-1)+1;const L=n.nt;talk(n,L[n.ni%L.length],auto);return true};
 // ── куранты: четыре четверти перебором и бой, всё своими тонами ──
 function kuranty(n=12,v=1){const B=(f,dl,g)=>{for(const[k,a,d]of[[1,1,5.2],[2.005,.55,3.4],[2.76,.42,2.6],[4.1,.22,1.6],[5.43,.16,1.1],[.5,.5,6]])snd.tone(f*k,d,{v:.05*a*g*v,a:.006,dl});snd.noise(.05,{f:2400,q:.8,v:.03*g*v,dl})};let t=0;for(const f of[494,440,392,294,392,440,494,392]){B(f,t,.55);t+=.62}t+=1.1;for(let i=0;i<n;i++)B(165,t+i*2.1,1.25);return t+n*2.1}
 // ── кадр ──
 const need=()=>{const wk=R.wk;if(R.nyReady()&&!N.W[wk]&&job<1){job++;make(wk).catch(e=>console.error('праздник:',e)).finally(()=>job--)}};
 N.frame=(dt,ppl)=>{if(!hold&&(G.ny!==N.on||G.ny&&!N.live))G.ny?start():stop();const tg=N.live&&G.mode===ZIMA?1:0;N.k+=Math.sign(tg-N.k)*min(abs(tg-N.k),dt/1.6);if(G.snap&&tg)N.k=1;N.nb=null;if(!N.live)return;N.dynL.length=0;N.dynS.length=0;const wk=R.wk;need();
  // на телефоне под заставкой кадры не идут, поэтому и работу, и конец ожидания проверяет таймер, а не кадр
  {const w=()=>!!G.ny&&N.live&&!N.W[R.wk]?.st&&!R.nyBad&&G.play;if(!N.wt&&w()){N.wt=1;ui.wait(1,'Новый год','Развешиваем гирлянды');const iv=setInterval(()=>{if(w()){need();return}clearInterval(iv);N.wt=0;D.teplo?.();ui.wait(0);if(N.hi&&G.ny){N.hi=0;ui.toast('Новый год','31 декабря, без пяти двенадцать')}},80)}}
  if(mob||window.SHED)for(const k in N.W)if(k!==wk&&N.W[k].st)free(k);
  if(mob&&wk&&N.W[wk]&&N.W[wk].pn!==pt(wk))free(wk);
  if(T.length){const g=T.filter(q=>q[0]<=G.t);if(g.length){T=T.filter(q=>q[0]>G.t);for(const q of g)safe('таймер',q[1])}}
  // без пяти двенадцать: погуляли с минуту — бьют куранты
  if(OD[G.zone]&&!G.inside&&tg&&!N.pn){N.pt=(N.pt??0)+dt;if(N.pt>55){N.pn=1;const t=kuranty(12,.8);T.push([G.t+t,()=>{each('polnoch')}])}}
  each('frame',dt);for(const n of ppl)if(n.hat&&n.amb&&!n.arms&&hypot(n.x-G.p.x,n.z-G.p.z)<34&&R.has(n))G.props.push(D.onHead(n,n.hat))};
 N.targets=o=>{if(!N.live)return o;const l=o.length;each('targets',o);return o.length>l?o.sort((a,b)=>a.s-b.s):o};
 N.free=(x,z,r=.26)=>{const c=N.live&&N.W[R.wk]?.c;if(c)for(const q of c)if(abs(q[0]-x)<q[2]+r&&hypot(q[0]-x,q[1]-z)<q[2]+r)return false;return true};
 N.ready=()=>N.live&&!!N.W[R.wk]?.st;return G.NY=N}
