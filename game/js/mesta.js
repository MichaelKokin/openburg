// ─── Места, которые добавили люди: значки на карте, загрузка, прогулка, комнаты, люди и разговоры. ───
// Само место — папка places/<имя>: place.json, topo.json, build.js (что стоит), play.js (кто живёт и что можно делать), art.svg.
// Как сделать своё — AGENTS.md. Здесь только то, что оживляет такую папку в игре.
import {Renderer,OD} from './render.js';import {A,local,drawLocal} from './atlas.js';import {Nav,MX,ZN,ry,hash} from './mesto_nav.js';
import {Mesh,M,rng,hex,mixc,lerp} from './mesh.js';import {STAMPS} from './data.js';import {ART} from './places.js';import {look,randomPerson,named,NAMED,HEADS,BODIES} from './cast.js';
import {SK} from './folk.js';import {bitmap} from './bayty.js';
const {PI,sin,cos,min,max,abs,hypot,atan2,random}=Math,clamp=(x,a,b)=>min(b,max(a,x)),ang=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI,rad=d=>d*PI/180;
const inP=(q,x,z)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const a=q[i],b=q[j];if(a[1]>z!==b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c},edge=(q,x,z)=>{let d=1e9;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);d=min(d,hypot(x-a[0]-dx*t,z-a[1]-dz*t))}return d};
// ── картинка: дымка до горизонта, зеркало в полу, луже или воде, комнаты видны через проёмы ──
const RP=Renderer.prototype,pre0=RP.pre,mir0=RP.mir,pick0=RP.pick,text0=RP.text,sun0=RP.sunMat,dp0=RP.drawProps,sh0=RP.shadow;
RP.pre=function(s){pre0?.call(this,s);this.mst=s.zone.startsWith('p:')&&!!s.ms;if(!this.mst)return;this.sea=1;this.mp=0;const E=this.E={...s.env,fog:s.env.fog*.5+s.env.sf*.5},q=s.ms.day,d=q?min(1,E.sun[0]/3):0;
 // днём глаз привыкает к тени (place.json, "day"): ev — докуда поднимать выдержку на улице, sky — во сколько раз двор и небо светлее, когда смотришь на них из дома с лампами
 if(d<.01){this.dsk=0;return}E.ev=[E.ev[0],E.ev[1]+max(0,(q.ev??0)-E.ev[1])*d];const t=s.inside?q.sky??1:1;this.dsk=s.snap||!this.dsk?t:this.dsk+(t-this.dsk)*min(1,(s.dt??.016)*1.8);const k=1+(this.dsk-1)*d;if(k>1.001)for(const n of['a','h','z','g','grd','ss','sr'])if(E[n])E[n]=E[n].map(v=>v*k)};
RP.mir=function(s){mir0?.call(this,s);if(!this.mst)return;this.py=s.inside?s.floor:s.ms.wy??-.13;this.rOn=this.q.refl&&(s.inside||s.ms.wy!==undefined||this.E.wet>.3)};
RP.sunMat=function(H,Z,st,i){return this.mst&&H===620?sun0.call(this,170,420,18,i):sun0.call(this,H,Z,st,i)};
RP.pick=function(vp,s,refl){if(!this.mst)return pick0.call(this,vp,s,refl);const q=s.ms,o=[];if(!refl&&!this.mp++)return o;/* первый проход — даль: у места её нет */const fr=this.frustum(vp),c=this.cp;
 for(const k of this.W.chunks){const b=k.b,d=hypot(max(b[0]-c[0],0,c[0]-b[3]),max(b[2]-c[2],0,c[2]-b[5]));if(k.room){if(q.room?!q.see.has(k.room):d>46||!q.vis.has(k.room))continue}else if(q.room&&!q.out)continue;if(refl&&(d>(s.inside?26:80)||/^(земля|вода)/.test(k.name)))continue;if(!this.vis(fr,b))continue;k.d=d;o.push(k)}return o};
RP.text=function(f){return text0.call(this,f.replaceAll('vP.x<-600.','(vP.x<-600.||vP.x>5000.)'))};
// свои предметы места лежат отдельно от общих
const own=(r,f)=>{const q=r.own,P=r.P,pr=r.pr;r.P=q.P;r.pr=q.pr;try{f()}finally{r.P=P;r.pr=pr}};
RP.drawProps=function(n,vp,s,rf,g){dp0.call(this,n,vp,s,rf,g);if(this.mst&&this.own)own(this,()=>dp0.call(this,n,vp,s,rf,g))};
RP.shadow=function(s){const all=s.people;if(this.mst)s.people=all.filter(p=>!p.gh);sh0.call(this,s);s.people=all;if(!this.mst||!this.own||this.E.sun[0]<.002||!s.props.some(p=>this.own.pr[p.k]))return;const gl=this.gl,q=this.sunMat(24,120,.5,2);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fS[2]);gl.viewport(0,0,this.sN[2],this.sN[2]);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.colorMask(false,false,false,false);const u=this.use('smd');gl.uniformMatrix4fv(u.uVP,false,q.m);gl.bindVertexArray(this.own.P.v);for(const p of s.props){const c=this.own.pr[p.k];if(!c||hypot(p.m[12]-this.cp[0],p.m[14]-this.cp[2])>30)continue;gl.uniformMatrix4fv(u.uM,false,p.m);gl.drawElements(gl.TRIANGLES,c.i1-c.i0,gl.UNSIGNED_INT,c.i0*4)}gl.colorMask(true,true,true,true);gl.enable(gl.CULL_FACE)};
// полупрозрачные люди (P.ghost): сначала глубина, потом цвет, чтобы не просвечивали собственные рёбра
const ppl0=RP.drawPeople;RP.drawPeople=function(n,vp,s,rf,fr){const g=this.mst?s.people.filter(p=>p.gh):[];if(!g.length)return ppl0.call(this,n,vp,s,rf,fr);const all=s.people,gl=this.gl,m=this.fM;s.people=all.filter(p=>!p.gh);ppl0.call(this,n,vp,s,rf,fr);this.fM=null;s.people=g;gl.colorMask(false,false,false,false);ppl0.call(this,n,vp,s,rf,fr);gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL);const U=this.use(n).uGh;for(const p of g){s.people=[p];gl.uniform1f(U,p.gh);ppl0.call(this,n,vp,s,rf,fr)}gl.uniform1f(U,0);gl.depthFunc(gl.LESS);gl.disable(gl.BLEND);this.fM=m;s.people=all};
RP.ownProps=function(m){const P=this.upload(m),pr={};for(const c of m.chunks)pr[c.name]=c;return{P,pr}};RP.dropProps=function(o){const gl=this.gl;for(const b of o.P.B)gl.deleteBuffer(b);gl.deleteVertexArray(o.P.v)};

import {keys as pianoKeys} from './klavishi.js';
export function mesta(D){const {G,ui,snd,PN,load,bmp,tick,m4,line,add,stamp}=D,LIST=[],GO={},W={};let cur=null,mob=D.mob,pics=null;
 const base=id=>'places/'+id+'/',mod=(id,f)=>import('../places/'+id+'/'+f+'.js'),err=(w,e)=>{console.error('место '+w.id+':',e)},safe=(w,f,...a)=>{try{return f(...a)}catch(e){err(w,e)}};
 const at=x=>x>5000,here=()=>cur&&G.zone===cur.zone?cur:null;
 // ── список мест ──
 const ready=load('places/index.json','json').then(L=>{for(const p of L){if(!p.go?.length)continue;const m=p.map??{};const q={...p,w:m.w??88,lw:m.lw??150,place:1};ART[p.id]='<img src="'+base(p.id)+'art.svg" alt="" draggable="false">';LIST.push(q);p.go.forEach((g,i)=>{GO[g[0]]={id:p.id,i}});if(!m.ny&&!STAMPS.some(s=>s[0]===p.id))STAMPS.push([p.id,p.n]);if(!m.ny||G.ny)ui.map2?.add(q)}
  const w=new URLSearchParams(location.search).get('place'),q=LIST.find(p=>p.id===w);if(q)ui.map2?.when(()=>ui.map2.sel(q,true))}).catch(e=>console.warn('места',e.message));
 if(ui.map2)ui.map2.placesReady=ready;
 // ── собрать место: геометрия в отдельном потоке, свет рядом ──
 const make=id=>new Promise((ok,no)=>{const side=async()=>{const K=await import('./mesto_kit.js'),def=await load(base(id)+'place.json','json'),[topo,b,p]=await Promise.all([load(base(id)+'topo.json','json'),mod(id,'build'),def.pics?mod(id,'pics'):null]);return{def,...K.make(def,topo,b.default,p?.default)}};let w;const alt=()=>{w?.terminate();side().then(ok,no)};try{w=new Worker(new URL('./mesto_worker.js',import.meta.url),{type:'module'});w.onmessage=e=>e.data.error?no(new Error(e.data.error)):ok(e.data);w.onerror=e=>{e.preventDefault?.();alt()};w.postMessage(id)}catch{alt()}});
 // голоса места: все реплики подряд в vo.mp3, оглавление {реплика:[начало,байты,секунды]} в vo.json; кто каким голосом говорит — voices в place.json
 const voice=w=>Promise.all([load(base(w.id)+'vo.json','json'),load(base(w.id)+'vo.mp3','blob').then(b=>b.arrayBuffer())]).then(([j,b])=>{const T=snd.tp??={};w.vo={};for(const t in j)T[w.vo[t]='p:'+w.id+':'+t]=[...j[t],b]}).catch(e=>console.warn('голоса места '+w.id,e.message));
 async function start(id){const lj=load(base(id)+'light.json','json').catch(()=>null),li=lj.then(j=>j&&load(base(id)+(j.f??'light.webp'),'blob').then(bmp)).catch(()=>null),pl=mod(id,'play').catch(e=>{console.error(e);return null});const o=await(D.tel?.()?.load('p',id)??make(id)),R=D.R(),zone=ZN(id),w={id,zone,def:o.def,rooms:o.rooms,seats:o.seats,marks:o.marks,paths:o.paths??[],water:o.water??[],nav:new Nav(o.nav),spots:[],fr:[],pins:[],on:{},T:[],npc:[],snds:[],props:[]};
  if(o.log?.length)console.info('место '+id+': '+o.log.join('; '));OD[zone]=1;await tick();await R.vnesti(o.m,zone);o.m=null;const a=await li,b=await lj;await R.tiho();if(!await R.light(a,b,zone))console.warn('место '+id+': свет не посчитан или не совпал с геометрией');
  R.rmOf??=(p,z)=>{if(!at(p[0]))return;const w=W[z.slice(2)];if(!w?.zone)return;return roomOf(w,p[0]-MX,p[2],p[1]-1.2)?.id};
  for(const r of w.rooms)r.seeS=new Set(r.see);w.vis=new Set(w.rooms.filter(r=>r.win).flatMap(r=>r.see));w.pics=o.def.pics?(await mod(id,'pics')).default:null;/* на телефоне картинки места уже запечены в лист */if(w.pics&&R.strip)w.strip=await R.strip(id,w.pics);for(const k in w.strip?{}:w.pics??{}){const q=w.pics[k];if(q.src&&!q.im)q.im=await load(base(id)+q.src,'blob').then(b=>bitmap(b)).catch(()=>null)}
  await tick();const p=(await pl)?.default;
  if(p){
   const P=api(w);
   if(id==='ring'){
    const {sparring}=await import('./trenirovka.js');
    P.spar=sparring(G,ui,stand,here)
   }
   safe(w,p,P)
  }
  flush(w);if(o.def.voices)voice(w);W[id]=w;return w}
 const get=id=>{const w=W[id];if(w?.then)return w;if(w)return Promise.resolve(w);const p=W[id]=start(id).catch(e=>{delete W[id];throw e});p.catch(()=>{});return p};
 // память: на телефоне держим одно место, на компьютере три
 function shed(){const L=Object.values(W).filter(w=>w.zone&&w.zone!==D.R()?.wk).sort((a,b)=>(b.used??0)-(a.used??0)),R=D.R(),n=mob()||window.SHED?0:2;for(const w of L.slice(n)){if(R.wk===w.zone||!R.drop(w.zone))continue;G.npc=G.npc.filter(q=>q.zone!==w.zone);for(const q of w.pins){const i=PN.indexOf(q);if(i>=0)PN.splice(i,1)}if(w.own)R.dropProps(w.own);for(const t in w.vo)delete snd.tp[w.vo[t]];delete W[w.id]}}
 // картинки места: рисуем в свободный низ общего листа
 function draw(w){if(pics===w.id)return;pics=w.id;for(const k in A)if(k.includes(':'))delete A[k];if(!w.pics)return;const R=D.R(),s=R.as??1;const L=local(w.id,w.pics);if(R.stripPut?.(w))return;drawLocal(L,s,(c,x,y)=>R.atlasPut(c,x,y),z=>err(w,z));R.atlasDone()}
 // ── где стоим ──
 function roomOf(w,x,z,y,keep){let b=null,bd=1e9;for(const r of w.rooms){if(y<r.y-.7||y>r.y+r.h-.9||!inP(r.q,x,z))continue;const d=abs(y-r.y);if(d<bd){b=r;bd=d}}if(b)return b;bd=.42;for(const r of w.rooms){if(y<r.y-.7||y>r.y+r.h-.9)continue;const d=edge(r.q,x,z)-(r===keep?.1:0);if(d<bd){bd=d;b=r}}return b}
 const NR={see:new Set(),out:true};
 function view(){const w=here();if(!w)return null;const r=G.mi;let wy;if(!r&&w.water.length)wy=w.water[0];return{room:r?.id??null,see:r?.seeS??NR.see,vis:w.vis,out:r?r.out:true,wy,day:w.def.day}}
 // ── приехать ──
 function travel(id,now){const g=GO[id];ui.close();G.sit=null;const go=w=>{const s=w.def.start.find(a=>a.id===id)??w.def.start[0],jump=()=>{D.leave();const old=here();if(old&&old!==w)leave(old);const p=G.p;cur=w;w.used=performance.now();G.zone=w.zone;G.inside=false;G.lf=null;G.cr=null;G.snap=2;G.ey=undefined;Object.assign(p,{x:MX+s.at[0],z:s.at[1],yaw:rad(s.yaw??0),pit:s.pit??0,vx:0,vz:0});p.y=w.nav.floor(s.at[0],s.at[1],s.y??0,1.5)??s.y??0;D.R().use2(w.zone);draw(w);D.R().own=w.own;D.unstick(p);p.y=w.nav.floor(p.x-MX,p.z,p.y,1.5)??p.y;G.mi=roomOf(w,p.x-MX,p.z,p.y);if(G.mi?.in===false)G.mi=null;D.after();shed();for(const f of w.on.enter??[])safe(w,f,s.id);const t=s.t??[w.def.n,w.def.s];setTimeout(()=>{if(here()!==w)return;ui.toast(t[0],t[1]??'',true);if(!w.def.map?.ny)setTimeout(()=>here()===w&&stamp(w.id),5600)},now?640:260)};now?jump():ui.fade(jump)};
  const w=W[g.id];if(w?.zone){go(w);return}const p=LIST.find(q=>q.id===g.id);ui.wait(1,p?.n??'Едем','Собираем дома по карте');return get(g.id).then(w=>{ui.wait(0);go(w)}).catch(e=>{console.error(e);ui.wait(0);ui.toast('Не доехали','Место не собралось. Проверьте интернет и попробуйте ещё раз');if(now)D.travel('mayak',1);return false})}
 function leave(w){w.returnItem?.();w.vs?.stop();for(const f of w.on.leave??[])safe(w,f);for(const s of w.snds)s.stop();w.T.length=0;G.mi=null;ui.verse(null)}
 // уезжаем отсюда в другое место игры
 function out(){leave(cur);cur=null;D.R().own=null}
 // поставить гостя в точку: для снимков и проверки
 const stand=(x,z,y=0)=>{const w=here(),p=G.p;p.x=MX+x;p.z=z;p.y=w.nav.floor(x,z,y,2)??y;D.unstick(p);p.vx=p.vz=0;G.mi=roomOf(w,p.x-MX,p.z,p.y);G.ey=undefined;G.snap=2;return[p.x-MX,p.z,p.y]};

 // ── разговоры: реплика, ответы на выбор, продолжение любой длины ──
 // узел: 'строка' | ['строка',[['ответ гостя',узел,что сделать],…]] | функция, которая возвращает узел
 const node=q=>{while(typeof q==='function')q=q();return q==null?null:Array.isArray(q)?{s:q[0],a:q[1]??[]}:typeof q==='string'?{s:q,a:[]}:q};
 function talk(w,n,q,auto,o={}){q=safe(w,node,q);D.endTalk();if(!q)return;w.vs?.stop();const d=q.s?D.speak(n,q.clip??w.vo?.[q.s]??null,q.s):0;if(!n&&q.s)ui.line(o.title??'',q.s,d);const a=q.a??[];if(!a.length){if(n){n.fc=G.t+d+3;if(n.walk)n.stay=G.t+d+1.2}return}if(n?.walk)n.stay=1;
  G.tk={n,x:o.x,z:o.z,title:o.title,st:0,till:G.t+d+(auto?9:28),w,a:a.map(r=>[typeof r[0]==='function'?r[0]():r[0],()=>{const k=G.tk;r[2]&&safe(w,r[2],n);if(G.tk!==k)return;if(r[1]==null){D.endTalk();if(n)n.fc=G.t+2.5;return}k.st=1;k.at=1e9;k.nx=G.t+.7;k.next=r[1];k.o=o;ui.replies(null)}])};ui.replies(G.tk.a.map(r=>r[0]),n?.n0||undefined)}
 // разговор с человеком места; false — пусть говорит обычными фразами прохожих
 function chat(n,auto){const w=W[n.zone?.slice(2)];if(!w?.zone)return false;if(G.tk&&G.tk.n===n&&G.tk.st<2)return true;const L=n.mt;if(!L){if(!n.mr)return false;D.endTalk();n.fc=G.t+3;n.nod=G.t;return true}n.mk=(n.mk??-1)+1;if(n.once&&n.mk>=L.length){n.nod=G.t;n.fc=G.t+3;return true}talk(w,n,L[n.mk%L.length],auto);return true}

 // ── что умеет play.js ──
 function api(w){const P={},R=rng(hash(w.id)),V=k=>[MX+k[0],k[1]],fl=(x,z,y)=>w.nav.floor(x,z,y??0,1.6)??y??0,rid=(x,z,y,r)=>r===null?undefined:r??roomOf(w,x,z,y)?.id;
  const who=o=>{const f=o.g==='f'?true:o.g==='m'?false:undefined,l=o.look??{},own=k=>w.names?.has(k)?w.id+':'+k:k;if(l.who){if(!NAMED[l.who])throw new Error('нет такого человека '+l.who);const c=named(l.who);if(l.glasses!==undefined)c.glasses=own(l.glasses);return c}if(l.h&&!HEADS[l.h])throw new Error('нет головы '+l.h);if(l.b&&!BODIES[l.b])throw new Error('нет одежды '+l.b);const c=randomPerson(R,o.out??!o.mr,{f:l.h?HEADS[l.h].f===1:f,h:l.h,b:l.b});if(o.look)c.q0=c.q=look({h:c.h,b:c.b,...l},R);if(l.b||l.top!==undefined){c.bc=c.b;c.qc=c.q}if(l.glasses!==undefined)c.glasses=own(l.glasses);return c};
  ((a,b)=>Object.defineProperties(a,Object.getOwnPropertyDescriptors(b)))(P,{id:w.id,def:w.def,marks:w.marks,rooms:w.rooms,seats:w.seats,paths:w.paths,rnd:R,M,hex,mixc,lerp,PI,ry,
   get t(){return G.t},get mode(){return G.mode},get me(){const p=G.p;return{x:p.x-MX,z:p.z,y:p.y,dir:((p.yaw*180/PI)%360+360)%360,room:G.mi?.id??null,sit:!!G.sit,name:G.name}},get hand(){return G.hand?.id??G.hand?.k??null},get coins(){return G.coins},get open(){return!!ui.open},get talking(){return!!G.tk},
   // человек: at, dir (куда лицом), k (поза), g ('m'|'f'), look, hold (что в руке), sit (высота сиденья), say (разговоры), n (имя над ответами)
   person(o){const[x,z]=o.at,y=o.y??fl(x,z,0),mr=rid(x,z,y,o.room),c=who({...o,mr});const n=add({x:MX+x,z,y,yaw:ry(o.dir??180),k:o.k??(o.sit!==undefined?'sit':'stand'),zone:w.zone,c,role:o.role??'mesto',ph:o.ph??R()*20,...(o.sit!==undefined?{h2:o.sit}:{}),...(o.hold?{hold:o.hold}:{})});n.mr=mr;n.n0=o.n;n.say0=1;if(o.say)n.mt=o.says?o.say:Array.isArray(o.say)&&o.say.length&&Array.isArray(o.say[0])?o.say:[o.say];n.quiet=o.quiet??0;n.once=o.once;n.ask=o.ask;n.pr0=o.pr;if(o.sc)n.sc=o.sc;if(o.two)n.two=o.two.map(k=>k&&(w.names?.has(k)?w.id+':'+k:k));w.npc.push(n);return n},
   // прохожие: n человек по дорожкам, которые игра нашла вдоль улиц, или по своей: walkers(3,{path:[[x,z],…]})
   walkers(n,o={}){const L=(o.path?[{l:o.path}]:w.paths.filter(p=>!o.on||p.n===o.on||o.on.includes?.(p.n))).map(p=>line(p.l.map(V)));if(!L.length)return[];const S=L.reduce((a,p)=>a+p.L,0),r=[];for(let i=0;i<n;i++){let q=S*((i+R()*.7)/n)%S,k=0;while(k<L.length-1&&q>L[k].L)q-=L[k++].L;const p=L[k],e=p.at(q),y=fl(e[0]-MX,e[1],o.y??0);const m=add({x:e[0],z:e[1],y,yaw:0,k:'walk',walk:(R()<.5?1:-1)*(o.v??.8+R()*.5),path:p,s:q,of:(R()-.5)*.5,ofm:.32,zone:w.zone,c:o.look||o.g?who(o):randomPerson(R,true),role:'walk',...(o.hold?{hold:o.hold}:{})});m.mt0=1;m.mr=rid(e[0]-MX,e[1],y);if(o.say)m.mt=Array.isArray(o.say[0])?o.say:[o.say];w.npc.push(m);r.push(m)}return r},
   // точка, где появляется кнопка действия
   spot(a,r,t,f,o={}){const y=o.y??fl(a[0],a[1],0),s={x:MX+a[0],z:a[1],y,r,t,f,pr:o.pr??0,when:o.when,rm:o.any?undefined:roomOf(w,a[0],a[1],y)?.id??null,any:o.any};w.spots.push(s);return s},
   seat(x,z,y,dir){w.seats.push({x,z,y,dir})},pin(n,a,y=3,r=40,o={}){const q={n,c:o.c??'yard',z0:w.zone,x:MX+a[0],z:a[1],y,R:r};w.pins.push(q);PN.push(q);return q},
   talk:(n,q)=>talk(w,n,q),ask(title,q,a){const p=G.p;talk(w,null,q,0,{title,x:a?MX+a[0]:p.x,z:a?a[1]:p.z})},say:(n,t,d=5)=>w.vo?.[t]?D.speak(n,w.vo[t],t):D.say(n,t,d),line:(t,x)=>ui.line(t,x),toast:(a,b,big)=>ui.toast(a,b??'',big),
   // чтение вслух: q — {a:'Автор',t:'Название',y:1930,l:['строка\nстрока','…']}; куски звучат по очереди голосом человека и идут титрами. o.end — когда дочитал, o.stop — когда прервали
   verse(n,q,o={}){
    w.vs?.stop();D.endTalk();const L={a:q.a,t:q.t,y:q.y,l:q.l.map(s=>[s])};let i=-1;
    const s=w.vs={n,on:1,stop(e){if(!s.on)return;s.on=0;n.rd=0;n.spT=0;if(!e&&snd.sp?.n===n)snd.hush();ui.verse(null);const f=e?o.end:o.stop;f&&safe(w,f)}};
    const active=()=>{if(s.on&&(G.tk||!G.play||here()!==w))s.stop();return s.on};
    const go=()=>{if(!active())return;if(++i>=L.l.length){s.stop(1);return}ui.verse(L,i);const t=L.l[i][0],d=snd.speak?.(w.vo?.[t],n)?.d??max(1.9,t.length*.075);n.spT=G.t+d;w.T.push([G.t+d+(o.gap??.35),go])};
    const begin=()=>{if(!active())return;n.rd=1;ui.verse(L,null);w.T.push([G.t+(o.wait??1.4),go])};
    if(o.delay)w.T.push([G.t+o.delay,begin]);else begin();
    return s
   },
   piano(note,answer){D.endTalk();w.vs?.stop();pianoKeys(ui,i=>safe(w,note,i),()=>safe(w,answer))},
   photo(){if(G.anim)return;G.take('cam',1);G.sip()},
   sheet:(t,x,b=[['Закрыть']],who)=>ui.talk(t,x,b.map(q=>[q[0],()=>{ui.close(true);q[1]&&safe(w,q[1])}]),who),
   stamp(k,n){const id=w.id+(k?'.'+k:'');if(!STAMPS.some(s=>s[0]===id))STAMPS.push([id,n??w.def.n]);stamp(id)},
   // Временный реквизит. Не пишем его в карман и не теряем книгу или заказ, который был в руке.
   borrow(k,n,button,back){
    w.returnItem?.();
    const prev=G.hand,prop={k:w.names?.has(k)?w.id+':'+k:k,n,button,use:()=>safe(w,back)};
    G.hand=prop;ui.hand();
    const release=()=>{
     if(w.returnItem!==release)return;
     w.returnItem=null;
     if(G.hand===prop){G.hand=prev;ui.hand()}
    };
    return w.returnItem=release
   },
   go:id=>D.travel(id),give:(k,n,a=0,left=4)=>{D.give({k,n,a});G.hand.left=left;G.hand.full=left;ui.hand()},drop:()=>D.drop(),take:k=>D.take(k,1),pay:p=>D.pay(p),purse:d=>D.purse(d),act:(k='hold',d=2)=>{G.anim={k,t:0,d}},look(a,y){const p=G.p;p.yaw=atan2(MX+a[0]-p.x,-(a[1]-p.z));if(y!==undefined)p.pit=atan2(y-p.y-1.64,hypot(MX+a[0]-p.x,a[1]-p.z))},
   sit(x,z,y,dir){const p=G.p;G.sit={x:MX+x,z,y,ox:p.x,oz:p.z};if(dir!==undefined)p.yaw=rad(dir)},stand(){const s=G.sit;if(s){G.sit=null;G.p.x=s.ox;G.p.z=s.oz}},move(x,z,y=0,dir){ui.fade(()=>{if(here()!==w)return;stand(x,z,y);if(dir!==undefined)G.p.yaw=rad(dir);G.sit=null})},
   // предмет из общего набора ('cat', 'cup', 'book3'…) или свой, сделанный через P.mesh: рисуется, пока вы здесь
   prop(k,x,y,z,o={}){const q={k:w.names?.has(k)?w.id+':'+k:k,x,y,z,dir:o.dir??180,rx:o.rx??0,rz:o.rz??0,s:o.s??1,mr:rid(x,z,o.floor??y,o.room),on:o.on??true};w.props.push(q);return q},
   // свой движущийся предмет: f(m,M) рисует его сеткой вокруг нуля, см. AGENTS.md
   mesh(k,f){(w.ms??=[]).push([k,f]);(w.names??=new Set()).add(k)},
   frame:f=>{w.fr.push(f)},after:(s,f)=>{w.T.push([G.t+s,f])},on:(e,f)=>{(w.on[e]??=[]).push(f)},
   // звук: общие шумы игры и свой файл из snd/
   snd:{meow:()=>snd.meow(),clink:()=>snd.clink(),page:()=>snd.page(),pour:()=>snd.pour(),bell:()=>snd.bell(),clap:()=>snd.clap(),gull:()=>snd.gull(),coin:()=>snd.coin(),stamp:()=>snd.stamp(),noise:(d,o)=>snd.noise(d,o),tone:(f,d,o)=>snd.tone(f,d,o)},
   play(f,o={}){const s=sound(w,f,o);w.snds.push(s);return s},
   // призрак: прозрачный человек (a — плотность 0…1) в табачном дыму (smoke 0…1); сквозь него можно пройти, сам он молчит
   ghost(o){const n=P.person({quiet:o.say?1:2,...o});n.gh=o.a??.4;n.fume=o.smoke??1;return n},
   store:{get:(k,d)=>D.store.get('m.'+w.id+'.'+k,d),set:(k,v)=>D.store.set('m.'+w.id+'.'+k,v)}});
  P.cat=(a,o={})=>{const y=o.y??fl(a[0],a[1],0),q=P.prop('cat',a[0],y,a[1],{dir:o.dir,floor:o.y}),n=o.n??'Кот';P.spot(a,1.9,o.t??'Погладить: '+n,()=>{snd.meow();ui.toast(n,o.say??'Мурчит');o.f?.()},{pr:.6,y});return q};
  P.exit=(a,r,t,to)=>P.spot(a,r,t,()=>P.go(to),{pr:.2});return P}
 // свои предметы: одна сетка на место
 function flush(w){if(!w.ms)return;const m=new Mesh();for(const[k,f]of w.ms){m.begin(w.id+':'+k,'prop');safe(w,f,m,M);m.end()}w.own=D.R().ownProps(m);if(here()===w)D.R().own=w.own}
 function sound(w,f,o){const s={on:1,stop(){s.on=0;try{s.q?.stop()}catch{}s.q=null},x:o.at?MX+o.at[0]:null,z:o.at?.[1],v:o.v??.6,r:o.r??4,loop:!!o.loop};const c=snd.ctx;if(!c)return s;load(base(w.id)+'snd/'+f,'blob').then(b=>b.arrayBuffer()).then(b=>c.decodeAudioData(b)).then(b=>{if(!s.on)return;const q=s.q=c.createBufferSource(),g=s.g=c.createGain();q.buffer=b;q.loop=s.loop;g.gain.value=0;q.connect(g).connect(snd.out);q.onended=()=>{if(!s.loop){s.on=0;o.end?.()}};q.start()}).catch(e=>console.warn('звук '+f,e.message));return s}
 // ── каждый кадр ──
 function frame(dt){const w=here(),p=G.p;if(!w){if(cur)out();return}const X=p.x-MX;const r=roomOf(w,X,p.z,p.y,G.mi);G.mi=r&&r.in!==false?r:null;const mi=G.mi;
  for(const n of w.npc)n.hid=mi?!(n.mr?mi.seeS.has(n.mr):mi.out):!!n.mr&&!w.vis.has(n.mr);
  // продолжение разговора
  const k=G.tk;if(k?.w===w&&k.next&&G.t>k.nx){const q=k.next,o=k.o;k.next=null;talk(w,k.n,q,0,o)}
  for(let i=0;i<w.T.length;i++)if(G.t>=w.T[i][0]){const f=w.T.splice(i--,1)[0][1];safe(w,f)}
  for(let i=0;i<w.fr.length;i++)try{w.fr[i](dt,G.t)}catch(e){err(w,e);w.fr.splice(i--,1)}
  for(const q of w.props){if(!q.on||mi&&!(q.mr?mi.seeS.has(q.mr):mi.out)||!mi&&q.mr&&!w.vis.has(q.mr)||hypot(q.x-X,q.z-p.z)>(q.far??60))continue;if(!q.amb||q.ax!==q.x||q.az!==q.z){q.amb=D.R().ambient([MX+q.x,q.y+.5,q.z],w.zone,q.amb??{});q.ax=q.x;q.az=q.z}const m=m4(MX+q.x,q.y,q.z,ry(q.dir),q.rx,q.rz);if(q.s!==1)for(let i=0;i<11;i++)m[i]*=q.s;G.props.push({k:q.k,m,amb:q.amb,zone:w.zone})}
  if(w.vs?.on){G.hail=max(G.hail,2);G.alm=max(G.alm,2);if(!G.play||G.tk||hypot(w.vs.n.x-p.x,w.vs.n.z-p.z)>12)w.vs.stop()}
  for(const s of w.snds)if(s.g&&s.on){const d=s.x===null?0:hypot(s.x-p.x,s.z-p.z);s.g.gain.setTargetAtTime(s.v/(1+(d/s.r)**2),snd.ctx.currentTime,.15)}}
 // дым вокруг призрака идёт от его же костей: [x,y,z,размер,0,0,густота,зерно]
 const FUME=[[4,4,.09,22,1],[3,4,.05,5,1],[1,2,.13,14,1],[2,3,.13,14,1],[0,1,.13,10,1],[5,6,.055,8,1],[6,7,.045,8,1],[8,9,.055,8,1],[9,10,.045,8,1],[11,12,.08,8,.7],[12,13,.055,7,.5],[14,15,.08,8,.7],[15,16,.055,7,.5]],fr=x=>x-Math.floor(x);
 function smoke(o,ppl){const w=here();if(!w)return;let c;for(const n of ppl){if(!n.gh||!n.fume)continue;const J=SK[n.g].J,b=n.bones,q=k=>{const i=k*12,j=k===4?[0,J[21][1]+1,J[21][2]-8]:J[k];return D.toWorld(n,[b[i]*j[0]+b[i+1]*j[1]+b[i+2]*j[2]+b[i+3],b[i+4]*j[0]+b[i+5]*j[1]+b[i+6]*j[2]+b[i+7],b[i+8]*j[0]+b[i+9]*j[1]+b[i+10]*j[2]+b[i+11]])};let s=n.ph;for(const[a,e,r,N,k]of FUME){const A=q(a),B=q(e);for(let i=0;i<N&&o.length<5100;i++){s+=1;const h1=fr(sin(s*12.9898)*43758.5),h2=fr(sin(s*78.233)*12543.2),h3=fr(sin(s*39.425)*24634.6),u=fr(G.t*(.10+.08*h3)+h2),an=h1*6.283+G.t*.25*(h3-.5),t=(i+.5)/N,R=r*(.55+.6*u),dy=u*.16,al=sin(u*PI);o.push(A[0]+(B[0]-A[0])*t+cos(an)*R+sin(G.t*.5+s)*.03*u,A[1]+(B[1]-A[1])*t+(h3-.5)*r*1.5+dy,A[2]+(B[2]-A[2])*t+sin(an)*R,r*(.8+.9*u),0,0,.5*n.fume*k*al,h3)}}if(n.amb?.a){c=[0,0,0];for(let i=0;i<6;i++)for(let j=0;j<3;j++)c[j]+=n.amb.a[i*4+j]/6;const S=n.amb.a[7]??0,E=G.envN?.a??[0,0,0];c=c.map((v,j)=>min(.9,v*1.6+S*E[j]*.5+.012))}}return c}
 // ── что рядом: точки, места, где сесть ──
 function targets(o){const w=here();if(!w||G.ride)return o;const p=G.p;if(G.sit)return o;const mi=G.mi?.id??null,Q=(x,z,r,t,f,pr=0)=>{const d=hypot(x-p.x,z-p.z);if(d>r)return;const a=abs(ang(atan2(x-p.x,-(z-p.z))-p.yaw));if(a>1.25&&d>.7)return;o.push({s:d+a*.8-pr,t:typeof t==='function'?t():t,f,x,z})};
  if(!(G.tk&&G.tk.st<2))for(const s of w.spots){if(!s.any&&s.rm!==mi||abs(s.y-p.y)>1.3||s.when&&!safe(w,s.when))continue;Q(s.x,s.z,s.r,s.t,()=>safe(w,s.f,s),s.pr)}
  for(const s of w.seats){const x=MX+s.x;if(abs(s.x+MX-p.x)>1.6||abs(s.z-p.z)>1.6||abs(s.y-.45-p.y)>.7||G.npc.some(n=>n.zone===w.zone&&n.h2&&hypot(n.x-x,n.z-s.z)<.5))continue;Q(x,s.z,1.45,s.t??'Присесть',()=>{G.sit={x,z:s.z,y:s.y,ox:p.x,oz:p.z};p.yaw=rad(s.dir??180);G.anim=null},-.35)}
  return o.sort((a,b)=>a.s-b.s)}
 return{at,here,ready,list:LIST,go:GO,W,view,travel,out,chat,talk,frame,smoke,targets,stand,shed,load:get,title:id=>GO[id]?1:0,free:(x,z,r,y)=>{const w=here();return w?w.nav.free(x-MX,z,r,y):true},floor:(x,z,y)=>here()?.nav.floor(x-MX,z,y,1.2)??y??0,gr:{floor:(x,z,_,y)=>here()?.nav.floor(x-MX,z,y??0,1.2)??y??0},room:(x,z,y)=>{const w=here();return w?roomOf(w,x-MX,z,y)?.id??null:null}}}
