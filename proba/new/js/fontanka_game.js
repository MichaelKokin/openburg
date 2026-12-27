// ─── Мост Белинского в игре: загрузка по требованию, переходы, прохожие, машины со светофорами, что можно сделать,
// и правки рисовальщика под Фонтанку: вода в шести метрах от ног, горб моста, даль за 460 м. ───
import {Renderer} from './render.js';import {randomPerson} from './cast.js';import {rng} from './mesh.js';
import {FX,FW,BR,DESC,brL,brW,hump,arch,Ground,PATHS,PW,ROADS,JUNC,mirror,toWater,onBridge,descUV} from './fontanka_def.js';
const {hypot,min,max,abs,atan2,PI,random,sin,cos}=Math,clamp=(x,a,b)=>min(b,max(a,x)),at=x=>x>1500&&x<2500;
// ── рисовальщик ──
const RP=Renderer.prototype,pick0=RP.pick,text0=RP.text,sun0=RP.sunMat;
RP.pre=function(s){this.fon=s.zone==='fon';if(!this.fon)return;this.sea=1;this.fp=0;this.E={...s.env,fog:s.env.fog*.3+s.env.sf*.7}};
// зеркало: у воды и на мосту — Фонтанка, в стороне от неё — мокрая мостовая
RP.mir=function(s){if(!this.fon)return;const c=this.cp;this.wm=this.py=mirror(c[0]-FX,c[2],this.E.wet,this.wm);this.rOn=this.q.refl;const h=s.shadows;if(h)for(let i=0;i<h.length;i+=8)if(h[i+1]===.02)h[i+1]=hump(h[i]-FX,h[i+2])-.105};
RP.sunMat=function(H,Z,st,i){return this.fon&&H===620?sun0.call(this,300,900,30,i):sun0.call(this,H,Z,st,i)};
// первый проход — даль, второй — всё ближнее; в отражении — только то, что в нём видно
RP.pick=function(vp,s,refl){if(s.zone!=='fon')return pick0.call(this,vp,s,refl);const fr=this.frustum(vp),o=[],c=this.cp,ps=refl?0:++this.fp,w=this.py===FW,ice=s.env.snow>.5;
 for(const k of this.W.chunks){const b=k.b,n=k.name,dx=max(b[0]-c[0],0,c[0]-b[3]),dz=max(b[2]-c[2],0,c[2]-b[5]),d=hypot(dx,dz);if(n==='катера'&&ice||n[0]==='з'&&n[1]==='и'&&(!ice||n[5]==='у'&&d>=55||n[5]==='д'&&d<55))continue;
  if(refl){if(w?/^(Нева|земля|рельсы|берег бордюр|скам|огр|знаки|машины|деревья b|мост настил)/.test(n)||d>(n[0]==='к'&&n[1]==='в'?430:260):/^(Нева|земля|рельсы|берег|огр|мост|даль)/.test(n)||d>90)continue}
  else if(ps===1){const e=hypot(max(c[0]-b[0],b[3]-c[0]),max(c[2]-b[2],b[5]-c[2]));if(e<430)continue}
  else{if(d>455)continue;if(d>150&&/^(скам|огр|рельсы|берег бордюр|знаки)/.test(n))continue;if(d>250&&/^(машины|мост решётка|фонари)/.test(n))continue}
  if(!this.vis(fr,b))continue;k.d=d;o.push(k)}return o};
// зимняя Фонтанка: снег на льду лежит перемётами вдоль реки (светлый склон к фонарям, тёмный от них), кое-где ветер сдул его до серого льда, посередине протоптана тропа
const LED='float e=vP.x-2001.5-.215*vP.z,c1=vn(p*1.7+3.);op=smoothstep(-.03,.09,1.-2.*vC.a+(c1-.5)*.7);vec2 r=vec2(e*.42,vP.z*.15);float h=vn(r),sl=clamp((h-vn(r+vec2(.26,.06)))*1.7+(c1-vn(p*1.7+vec2(3.34,3.2)))*.8*f1,-.5,.5);ic=mix(vec3(.86,.85,.83)*(.93+.1*k)*(1.+.55*sl),vec3(.46,.51,.56),.6*smoothstep(.41,.27,h*.55+k*.45+(c1-.5)*.1));ic*=1.-.27*min(1.,f1*2.2)*smoothstep(.66,.2,abs(e+2.6+1.1*sin(vP.z*.045)+1.7*sin(vP.z*.013))+(c1-.5)*.55);ic*=uSkyA*1.05+uSkyH*.35+uArt*vec3(.20,.128,.060)*(.55+.75*smoothstep(8.,25.,abs(e)));';
// снег и лужи знают, где здесь мостовая и что мост горбом
RP.text=function(f){if(f.includes('// Нева: рябь')){const r=(a,b)=>{if(!f.includes(a))console.warn('вода: не нашлось',a.slice(0,40));f=f.replaceAll(a,b)};/* вод две: полная и телефонная */
  r('float open=step(.12,sk)*(1.-uIn);if(open>.5&&(uSnow','float open=(vP.x>1500.&&vP.x<2500.)?1.-uIn:step(.12,sk)*(1.-uIn);if(open>.5&&(uSnow');r('uSnow>.5&&vC.g>vC.r&&sk>.12','uSnow>.5&&vC.g>vC.r&&(sk>.12||vP.x>1500.&&vP.x<2500.)');
  if(f.includes('if(M==31){')){// в программах без воды этого куска нет
  r('if(M==31){','if(M==31){bool fo=vP.x>1500.&&vP.x<2500.;float dy=fo?smoothstep(1.6,3.,uSunC.b):0.;');r('float fr=.13*pow(2.15,s);','float fr=(fo?.24:.13)*pow(2.15,s);');r('vec3 n=normalize(vec3(-g.x*.2*ch,1.,-g.y*.2*ch));','if(fo)ch*=mix(.62,1.25,dy);vec3 n=normalize(vec3(-g.x*.2*ch,1.,-g.y*.2*ch));');
  r('F=min(F,.86);','F=min(F,.86);if(fo)F*=1.-.38*dy;');r('vec3 deep=vec3(.055,.105,.115)*','vec3 deep=(fo?mix(vec3(.088,.082,.058),vec3(.040,.052,.066),dy):vec3(.055,.105,.115))*');
  r('ic=ic*(uSkyA*1.25+uSkyH*.35)+sp*.25;','if(fo){'+LED+'}else ic=ic*(uSkyA*1.25+uSkyH*.35)+sp*.25;');
  // телефон: на Фонтанке свой лёд, вода только там, где полынья
  r('c=mix(ic*(uSkyA*1.25+uSkyH*.35),c,op);','if(fo){'+LED+'}else ic*=uSkyA*1.25+uSkyH*.35;c=mix(ic,c,op);')}}
  if(f.includes('vP.x<-600.')){f=f.replaceAll('vP.x<-600.','(vP.x<-600.||(vP.x>1500.&&vP.x<2500.))');const a=f.indexOf('// снег и вода'),b=f.indexOf('vec3 F0=mix(',a);if(a>0&&b>a){const e=f.indexOf('\n',a)+1,B=BR;f=f.slice(0,e)+`float hY=0.;if(vP.x>1500.&&vP.x<2500.){vec2 q=vP.xz-vec2(${(FX+B.c[0]).toFixed(3)},${B.c[1].toFixed(3)});float s=dot(q,vec2(${B.d[0]},${B.d[1]})),t=dot(q,vec2(${B.n[0]},${B.n[1]}));if(abs(t)<10.6&&abs(s)<${B.S.toFixed(2)})hY=${B.H.toFixed(2)}*(1.-s*s/${(B.S*B.S).toFixed(3)});}\n`+f.slice(e,b).replaceAll('vP.y','(vP.y-hY)')+f.slice(b)}}return text0.call(this,f)};
// ── сам мир ──
export function fontanka(D){const {G,ui,snd,PN}=D;let gr=null,job=null,cars=[],vh=0,gu=6,lap=0,sig=0;const N={at,go:{bel:1,nab:1,belo:1,nekz:1},get gr(){return gr}};
 N.free=(x,z,r)=>gr?gr.free(x,z,r)&&!(MODE().snow>.5&&hypot(x-FX+67,z+9)<1.7+r):true;N.floor=(x,z)=>gr?gr.floor(x,z):0;
 const load=()=>job??=(async()=>{const li=D.load('assets/light_f.webp','blob').then(D.bmp).catch(()=>null),lj=D.load('assets/light_f.json','json').catch(()=>null);const o=await(D.tel?.()?.load('fon','')??new Promise((ok,no)=>{const here=()=>import('./fontanka.js').then(w=>{const m=w.buildFontanka();ok({m,circ:w.FCIRC,road:w.FROAD,walk:w.FWALK,seats:w.FSEAT})}).catch(no);try{const w=new Worker(new URL('./fontanka_worker.js',import.meta.url),{type:'module'});w.onmessage=e=>ok(e.data);w.onerror=e=>{e.preventDefault?.();w.terminate();here()}}catch{here()}}));await D.tick();const R=D.R();await R.vnesti(o.m,'fon');o.m=null;const a=await li,b=await lj;await R.tiho();if(!await R.light(a,b,'fon'))console.warn('свет у моста Белинского не совпал с геометрией');await D.tick();if(!gr){gr=new Ground(o);folk();traffic()}})().catch(e=>{job=null;throw e});
 N.shed=()=>{if(D.R().drop('fon'))job=null};
 // ── прохожие ──
 function folk(){const R=rng(1909),P=()=>randomPerson(R,true),T=PATHS.map(p=>D.line(p.map(q=>[FX+q[0],q[1]])));const W=(w,i,n,o={})=>{const s=w.L*((i+R()*.8)/n),q=w.at(s);D.add({x:q[0],z:q[1],yaw:0,k:'walk',walk:(R()<.5?1:-1)*(.85+R()*.5),path:w,s,of:(R()-.5)*1.3,zone:'fon',c:P(),role:'walk',...o})};
  [15,14,5,7,6,7,4,4,3,3,4,3,4,3].forEach((n,j)=>{for(let i=0;i<n;i++)W(T[j],i,n,{of:(R()-.5)*PW[j]})});
  const S=(x,z,yaw,k,o={})=>D.add({x:FX+x,z,yaw,k,zone:'fon',c:P(),role:'rail',y:N.floor(FX+x,z),...o}),B=(s,t,k,o={},da=0)=>{const[x,z]=brW(s,t);return S(x,z,(t>0?BR.a:BR.a+PI)+da,k,o)};
  // у решётки моста: смотрят на воду, снимают цирк, целуются с ветром
  B(-2.6,9.12,'stand',{},.2);B(-1.9,9.1,'talk',{},-.35);B(11.5,9.12,'phone',{hold:'phone'});B(-14,9.1,'smoke',{hold:'cig',role:'smoke'},.3);B(3.2,-9.12,'stand',{},.25);B(4,-9.1,'talk',{},-.3);B(-9.8,-9.12,'phone',{hold:'phone'},.15);B(17,-9.1,'read',{hold:'book6',role:'read'},.2);
  // у цирка: ждут, встречаются, у афиши
  const F=.593;for(const[x,z,a,k,h]of[[-84.5,-20.4,F+2.9,'phone','phone'],[-82.4,-23.4,F-.8,'talk'],[-81.5,-24.1,F+2.2,'talk'],[-89.5,-18.6,F+.4,'stand'],[-94.4,-15.2,F+.2,'smoke','cig'],[-75.4,-33.8,F+1.9,'talk'],[-74.6,-33.2,F-1.6,'stand'],[-69.8,-36.6,F+2.8,'phone','phone']])S(x,z,a,k,{hold:h??null,role:k==='smoke'?'smoke':'rail'});
  // на перекрёстках и у спуска
  for(const[x,z,a,k,h]of[[-30.4,19.8,-.8,'phone','phone'],[32.6,7.4,1.2,'stand'],[42.6,-13.2,.2,'talk'],[43.3,-12.7,-1.4,'stand'],[118,-24.6,.1,'stand'],[-97,14,1.4,'talk'],[-96.4,14.9,-2.6,'talk'],[62.4,172.5,-1.4,'stand'],[62.6,173.5,-1.7,'talk'],[64.2,180.4,-1.4,'smoke','cig'],[-7.2,112,1.5,'read','book2'],[132.6,-27.6,2.8,'phone','phone'],[204,-28.4,2.9,'smoke','cig'],[204.9,-28,-2.2,'smoke','cig']])S(x,z,a,k,{hold:h??null,role:k==='smoke'?'smoke':k==='read'?'read':'rail'});
  for(const[x,z,a]of gr.o.seats){if(R()<.35)continue;for(const d of R()<.5?[-.4,.4]:[(R()-.5)*.6])D.add({x:x+cos(a)*d+sin(a)*.02,z:z-sin(a)*d+cos(a)*.02,yaw:a,k:R()<.45?'sitread':R()<.5?'sittalk':'sit',h2:.44,y:0,zone:'fon',c:P(),role:'stop'})}
  for(const n of G.npc)if(n.zone==='fon'){if(n.k==='sitread')n.hold='book'+(R()*8|0);n.y0=n.y;n.k0=n.k;n.yaw0=n.yaw}}
 // ── машины: по полосам, на перекрёстках у моста ждут зелёного ──
 function traffic(){cars=[];const K=['car0','car1','car2','car0','car2','car1','troll'];ROADS.forEach((r,j)=>{const L=D.line(r.p.map(q=>[FX+q[0],q[1]]));
   // где полоса въезжает на перекрёсток
   const J=[];if(j<4)for(const c of JUNC)for(let s=0,w=0;s<L.L;s+=1){const q=L.at(s),i=hypot(q[0]-FX-c[0],q[1]-c[1])<c[2];if(i&&!w)J.push(s);w=i}
   r.o.forEach((o,l)=>{for(let i=0;i<r.n;i++)cars.push({L,J,o,r:j*4+l,m:r.main?1:0,s:L.L*(((i+.37*l+.21*j)/r.n)%1),v:(r.main?8.6:6.8)+(i*37%5)*.32,sp:7,k:K[(i*3+j*2+l)%(r.main?7:6)],n:i,amb:null})})})}
 N.drive=dt=>{if(G.zone!=='fon'||!gr)return;const R=D.R(),p=G.p;sig=(sig+dt)%31;const go=m=>m?sig<15:sig>18.5&&sig<27.5;let nr=null,nd=99;
  for(const q of cars){const a=q.L.at(q.s),X=a[0]-a[3]*q.o,Z=a[1]+a[2]*q.o,dx=(p.x-X)*a[2]+(p.z-Z)*a[3],dy=abs((p.x-X)*-a[3]+(p.z-Z)*a[2]),lg=q.k==='troll'?5:0;let tg=q.v;if(dx>0&&dx<11+lg&&dy<2.1)tg=0;
   for(const o of cars)if(o!==q&&o.r===q.r){let g=o.s-q.s;if(g<0)g+=q.L.L;const u=(o.k==='troll'?5.5:0)+lg+6.6;if(g<u+9)tg=min(tg,g<u?0:o.sp*.9+(g-u)*.25)}
   if(!go(q.m))for(const j of q.J){const g=j-2.6-lg-q.s;if(g>-1.2&&g<24)tg=min(tg,g<.5?0:Math.sqrt(g*5))}
   q.sp+=clamp(tg-q.sp,-9*dt,2.6*dt);q.s+=max(0,q.sp)*dt;if(q.s>q.L.L)q.s-=q.L.L;
   const d=hypot(X-p.x,Z-p.z);if(d<nd){nd=d;nr=q}if(d>330)continue;if(q.n++%6===0||!q.amb)q.amb=R.ambient([X,1.2,Z],'fon',q.amb??{});const h=hump(X-FX,Z);G.props.push({k:q.k,m:D.m4(X,h-.13,Z,atan2(-a[3],a[2]),0,slope(X-FX,Z,a)),amb:q.amb,zone:'fon'})}
  // звук: машины рядом, чайки, вода у спуска
  vh+=dt;if(snd.ctx&&nr&&nd<26&&vh>.12){vh=0;const v=.045/(1+nd*.18)*nr.sp/8;snd.noise(.3,{f:nr.k==='troll'?420:210,q:.8,v,a:.1})}
  const w=toWater(p.x-FX,p.z);if(w<30&&!MODE().snow&&(gu-=dt)<0){gu=7+random()*16;snd.gull?.()}if(snd.ctx&&p.y<-1.2&&(lap-=dt)<0){lap=.9+random()*1.4;snd.noise(.9,{f:340+random()*200,f2:180,q:.8,v:.05,a:.25})}
  if(onBridge(p.x-FX,p.z)&&abs(brL(p.x-FX,p.z)[0])<18&&G.play)D.stamp('belin')};
 const MODE=()=>G.modes?.[G.mode]??{},slope=(x,z,a)=>{const h=hump(x+a[2]*1.4,z+a[3]*1.4)-hump(x-a[2]*1.4,z-a[3]*1.4);return h/2.8};
 // ── что можно сделать ──
 N.targets=(T,A0)=>{if(G.ride||G.sit||G.inside)return T;const p=G.p,o=[];const A=(x,z,r,t,f,pr=0)=>{const d=hypot(x-p.x,z-p.z);if(d>r)return;const a=abs(((atan2(x-p.x,-(z-p.z))-p.yaw+PI)%(2*PI)+2*PI)%(2*PI)-PI);if(a>1.25&&d>.7)return;o.push({s:d+a*.8-pr,t,f,x,z})};
  if(G.zone==='street'){for(const z of[-9.2,9.2])A(-93.2,z,3.2,'К мосту Белинского',()=>D.travel('belo'),.2)}
  else if(G.zone==='fon'&&gr){if(p.x>FX+259&&abs(p.z+16)<16)o.push({s:.9,t:'Дальше, на Некрасова',f:()=>D.travel('nekz'),x:FX+265,z:p.z<-16?-26:-6.8});
   for(const[x,z,a]of gr.o.seats)if(hypot(x-p.x,z-p.z)<1.8&&!G.npc.some(n=>n.h2&&hypot(n.x-x,n.z-z)<.75))A(x,z,1.7,'Присесть',()=>{G.sit={x,z,y:.44,ox:p.x,oz:p.z};p.yaw=PI-a},.1);
   // ступеньки у самой воды
   const[u,v]=descUV(p.x-FX,p.z);if(u>1&&u<DESC.l-1&&v>.4){const X=p.x,Z=p.z;if(p.y<-1.4&&v>DESC.w-1.6)A(X+.4,Z,1.2,'Посидеть у воды',()=>{G.sit={x:X,z:Z,y:p.y+.02,ox:X,oz:Z,low:1};p.yaw=-1.75;p.pit=-.05},-.3)}}
  return o.length?T.concat(o).sort((a,b)=>a.s-b.s):T};
 // ── приехать ──
 const SPOT={bel:()=>{const[x,z]=brW(-21,8.3);return[x,z,PI/2+.42,'Мост Белинского','Фонтанка, цирк и церковь Симеона и Анны']},nab:()=>[-24.4,33,-.32,'Набережная Фонтанки','Впереди мост и цирк, у моста перейдите на Белинского'],belo:()=>[258,-26,-PI/2+.06,'Улица Белинского','Прямо — мост через Фонтанку и цирк']};
 N.travel=(id,now)=>{ui.close();G.sit=null;const jump=()=>{const p=G.p,s=SPOT[id]?.();D.leave();p.pit=0;if(s){Object.assign(p,{x:FX+s[0],z:s[1],yaw:s[2]});G.zone='fon'}else{Object.assign(p,{x:-90.5,z:-9.2,yaw:PI/2});G.zone='street'}G.inside=false;G.lf=null;G.snap=2;p.y=s?0:.14;p.y=D.floorY(p.x,p.z,p.y);D.R()?.use2?.(s?'fon':'m');D.unstick(p);p.vx=p.vz=0;D.after();setTimeout(()=>ui.toast(s?s[3]:'Улица Некрасова',s?s[4]:'Дальше бары, Маяковский и стихи',true),now?640:260)};
  if(now){ui.toast=function(a,...b){if(a!=='Двор-колодец')Object.getPrototypeOf(this).toast.call(this,a,...b)};setTimeout(()=>{delete ui.toast},950)}
  if(SPOT[id]&&!(gr&&D.R().WS.fon)){ui.wait?.(1);return load().then(()=>{ui.wait?.(0);now?jump():ui.fade(jump)}).catch(e=>{console.error(e);ui.wait?.(0);ui.toast('Не доехали','Сцена не загрузилась. Проверьте интернет и попробуйте ещё раз');if(now)D.travel('mayak',1);return false})}now?jump():ui.fade(jump)};
 // метки над входами
 PN.push({n:'К мосту Белинского',c:'yard',z0:'street',x:-93,z:-9.2,y:3,R:26},{n:'К мосту Белинского',c:'yard',z0:'street',x:-93,z:9.2,y:3,R:26},{n:'Дальше, на Некрасова',c:'yard',z0:'fon',x:FX+264.5,z:-26,y:3.2,R:44},{n:'Дальше, на Некрасова',c:'yard',z0:'fon',x:FX+264.5,z:-6.8,y:3.2,R:44},{n:'Цирк Чинизелли',c:'tr',z0:'fon',x:FX-88.4,z:-18.4,y:6.2,R:90},{n:'Церковь Симеона и Анны',c:'tr',z0:'fon',x:FX+127,z:-42,y:9,R:70},{n:'Спуск к воде',c:'tr',z0:'fon',x:FX+60.4,z:158,y:1.7,R:50});
 N.cars=()=>cars;return N}
