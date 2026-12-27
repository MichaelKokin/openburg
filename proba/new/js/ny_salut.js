// ─── Салют над Невой: залпы, шлейфы, дым, отсветы на льду, снегу и лицах, глухое эхо. ───
// Всё считается по формулам от времени: у каждой звезды есть направление, скорость и торможение, состояния не копим.
// Рисуем сами (две маленькие программы: «sal» — звёзды и дым, «salo» — отсвет на льду), звук тоже свой, без записей.
// Вспышки не чаще трёх в секунду: все разрывы раскладывает flash(), ближе .36 с друг к другу они не встают.
import {HEAD} from './shaders.js';import {OD} from './render.js';import {four} from './astc.js';
const {PI,sin,cos,min,max,abs,hypot,exp,atan2,sqrt,floor,random}=Math,rnd=(a,b)=>a+(b-a)*random(),one=a=>a[random()*a.length|0],cl=(x,a=0,b=1)=>min(b,max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const GAP=.36;
// ── цвета: сразу яркие, линейные ──
export const C={zoloto:[5.4,2.7,.72],krasn:[5.4,.55,.28],zel:[.55,4.3,.95],sin:[.62,1.15,5.6],bel:[4.6,4.4,4.0],liloviy:[3.1,.72,4.8],birz:[.45,3.5,3.9],oranzh:[5.4,1.65,.25],roz:[5.0,1.3,2.4]};
// n — звёзд, R — радиус в метрах, k — торможение, g — как падают, life — сколько горят, tr — длина шлейфа в секундах, w — толщина, seg — на сколько кусков шлейф
const TIP={pion:{n:104,R:52,k:1.25,g:5,life:2.2,tr:.13,w:1.15,seg:1,fl:1},hriz:{n:84,R:62,k:1.0,g:6,life:2.9,tr:.55,w:.95,seg:2,fl:1},iva:{n:84,R:66,k:.86,g:9,life:4.8,tr:1.35,w:.8,seg:3,fl:1.05,dl:1},palma:{n:15,R:70,k:.8,g:9,life:3.2,tr:.95,w:2.1,seg:3,fl:.9},kolco:{n:52,R:48,k:1.3,g:4,life:2.1,tr:.12,w:1.2,seg:1,fl:.7},tresk:{n:80,R:46,k:1.35,g:6,life:3.0,tr:.05,w:1.0,seg:1,fl:.9,cr:1},serdce:{n:58,R:44,k:1.3,g:3.5,life:2.7,tr:.12,w:1.35,seg:1,fl:.8},mina:{n:13,R:62,k:.75,g:9,life:2.0,tr:.4,w:1.2,seg:2,fl:.22}};
const SV=HEAD+`layout(location=0)in vec4 aA;layout(location=1)in vec4 aB;layout(location=2)in vec4 aC;uniform mat4 uVP;uniform vec3 uCam;uniform float uPx,uFog;out vec2 vU;out vec4 vC;out vec3 vK;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 h=aA.xyz-uCam,t=aB.xyz-uCam,m=(h+t)*.5;float d=length(m);vec3 V=m/d,x=h-t;x-=V*dot(x,V);float L=length(x);vec3 X=L>.001?x/L:normalize(cross(V,vec3(0.,1.,0.))),Y=cross(V,X);bool sm=aB.w<0.;float r=sm?aA.w:max(aA.w,d*uPx),hl=sm?0.:L*.5/r;vU=vec2(q.x*(hl+1.),q.y);vK=vec3(hl,aB.w,aC.w);vC=vec4(aC.rgb*exp(-d*uFog)*(sm?1.:pow(aA.w/r,1.1)),0.);vec3 p=m+(X*vU.x+Y*vU.y)*r;gl_Position=uVP*vec4(p,1.);gl_Position.z=min(gl_Position.z,gl_Position.w*.99999);}`;
const SF=HEAD+`in vec2 vU;in vec4 vC;in vec3 vK;uniform float uDim;out vec4 o;float qh(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}float qn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(qh(i),qh(i+vec2(1.,0.)),f.x),mix(qh(i+vec2(0.,1.)),qh(i+1.),f.x),f.y);}
void main(){if(vK.y<0.){float r=dot(vU,vU);if(r>1.)discard;float k=(1.-r);k*=k;float n=qn(vU*1.7+vK.z*7.)*.65+qn(vU*4.1+vK.z*19.)*.35;k*=smoothstep(.12,.78,n+.25*(1.-r));o=vec4(vC.rgb*k,k*-vK.y)*vec4(vec3(uDim),uDim);return;}
 float x=max(abs(vU.x)-vK.x,0.),d=x*x+vU.y*vU.y;if(d>1.)discard;float t=clamp((vU.x+vK.x)/(2.*vK.x+.001),0.,1.),w=mix(vK.y,1.,vK.x<.02?1.:t);float g=exp(-d*7.)*.55+exp(-d*34.)*1.1-.0005;o=vec4(vC.rgb*max(g,0.)*w*uDim,0.);}`;
// лёд ловит отсвет: рассеянный по снегу и длинную дорожку по гладкому льду
const IV=HEAD+`layout(location=0)in vec3 aP;uniform mat4 uVP;uniform vec3 uCam;out vec3 vP;void main(){vP=aP;gl_Position=uVP*vec4(aP-uCam,1.);gl_Position.z=min(gl_Position.z,gl_Position.w*.99999);}`;
const IF=HEAD+`in vec3 vP;uniform vec3 uCam;uniform vec4 uB[6];uniform vec3 uC[6];uniform int uN;uniform float uFog,uDim;out vec4 o;float qh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float qn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(qh(i),qh(i+vec2(1.,0.)),f.x),mix(qh(i+vec2(0.,1.)),qh(i+1.),f.x),f.y);}
void main(){vec3 V=uCam-vP;float d=length(V);V/=d;vec2 p=vP.xz;float f=1./(1.+d*.02),a=qn(p*.09),k=smoothstep(.30,.72,a*.65+qn(p*.31+9.)*.35);vec3 n=normalize(vec3((qn(p*.8)-.5)*.16*f+(a-.5)*.03,1.,(qn(p*.8+31.)-.5)*.16*f));vec3 c=vec3(0.);
 for(int i=0;i<6;i++){if(i>=uN)break;vec3 L=uB[i].xyz-vP;float D=length(L);L/=D;float at=1./(1.+D*D/(uB[i].w*uB[i].w));vec3 H=normalize(L+V);float nh=max(dot(n,H),.01),t=(1.-nh*nh)/(nh*nh),F=.05+.95*pow(1.-max(dot(V,H),0.),5.);
  float s=exp(-t/.0045)*.55*(1.-k)+exp(-t/.045)*.30;c+=uC[i]*at*(max(L.y,0.)*mix(.10,.21,k)+s*F*3.2);}
 o=vec4(c*exp(-d*uFog)*uDim,0.);}`;
export class Salut{
 // места: где стоим → откуда бьют (мировые метры), y — вода, k — насколько сильно освещает
 constructor(N,mesta){this.N=N;this.G=N.G;this.snd=N.snd;this.M=mesta;this.mob=N.mob;this.B=[];this.D=[];this.Q=[];this.T=[];this.fl=[0,0,0];this.on=0;this.soft=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches?.3:1}
 init(){const R=this.R=this.N.R();if(!R.progs.sal){R.prog('sal',SV,SF);R.prog('salo',IV,IF)}
  if(!this.buf){const gl=R.gl,v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);this.cap=this.mob?1600:4200;gl.bufferData(gl.ARRAY_BUFFER,this.cap*48,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);this.buf={v,b};this.A=new Float32Array(this.cap*12)}
  // свой рисунок — сразу после ореолов, в отражении тоже; солнце-вспышка светит, но диска на небе не рисует
  const spr=R.spr,sky=R.sky,S=this;this.s0=[spr,sky];R.spr=this.s1=function(b,mode,n,vp,v,col){spr.call(this,b,mode,n,vp,v,col);if(mode===0&&b===this.glow&&S.on)S.draw(this,vp,v)};R.sky=this.s2=function(vp){const c=this.E.sun;if(S.on&&S.lit)this.E.sun=[0,0,0];try{sky.call(this,vp)}finally{this.E.sun=c}}}
 done(){const R=this.R;if(R&&this.s0){if(R.spr===this.s1)R.spr=this.s0[0];if(R.sky===this.s2)R.sky=this.s0[1]}this.s0=null;this.on=0;this.B=[];this.D=[];this.Q=[];this.T=[];if(this.buf){const gl=R.gl;gl.deleteBuffer(this.buf.b);gl.deleteVertexArray(this.buf.v);this.buf=null}for(const k in this.ice??{}){R.gl.deleteBuffer(this.ice[k].b);R.gl.deleteVertexArray(this.ice[k].v)}this.ice=null}
 here(){const z=this.G.zone;return this.M(z,this.G.p)}
 // ── расписание ──
 flash(t){for(let i=0;i<60;i++){const q=this.T.find(x=>abs(x-t)<GAP-.001);if(q===undefined)break;t=q+GAP}this.T.push(t);return t}
 // залп: через dt секунд одновременно раскроются снаряды L=[[тип,цвет,{…}],…]
 zalp(dt,L){const m=this.here();if(!m)return;const t=this.flash(this.G.t+dt);for(const[tip,c,o={}]of L)this.shell(t+rnd(0,.05),tip,c,o)}
 shell(t,tip,c,o={}){const T=TIP[tip],mb=this.mob,n=max(8,Math.round(T.n*(mb?.6:1))),st=[],m=this.here(),i=o.i??random()*m.p.length|0,p=m.p[i%m.p.length],up=tip==='mina';
  const y=up?m.y+2:o.y??rnd(...m.h),x=p[0]+(up?0:rnd(-m.w,m.w)),z=p[1]+(up?0:rnd(-m.w,m.w)),V=(o.R??T.R)*T.k*(m.s??1);const ax=random()*PI*2,fq=hypot(x-this.G.p.x,z-this.G.p.z)||1,fw=[(x-this.G.p.x)/fq,(z-this.G.p.z)/fq],sz=m.s??1;
  for(let j=0;j<n;j++){let d;if(tip==='kolco'){const a=j/n*PI*2,h=cos(a),e=sin(a),rl=ax,X=h*cos(rl)-e*sin(rl)*.62,Y=h*sin(rl)+e*cos(rl)*.62,D=(h*sin(rl*2)+e*cos(rl*2))*.6;d=[fw[1]*X+fw[0]*D,Y,-fw[0]*X+fw[1]*D]}else if(tip==='serdce'){// сердце лицом к тому, кто смотрит, и всегда немного набок
    const a=j/n*PI*2,u=16*sin(a)**3/16,v=(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16+.1,q=this.G.p,b=atan2(x-q.x,z-q.z)+PI/2,r=.32,uu=u*cos(r)-v*sin(r),vv=u*sin(r)+v*cos(r);d=[sin(b)*uu,vv,cos(b)*uu]}else if(up){const a=random()*PI*2,e=rnd(.05,.34);d=[cos(a)*e,1,sin(a)*e];const q=rnd(.7,1.15);d=d.map(v=>v*q)}else{const b=1-(j+.5)/n*2,a=j*2.39996+ax,q=sqrt(max(0,1-b*b)),k=tip==='palma'?rnd(.75,1.05):rnd(.93,1.05);d=[cos(a)*q*k,(tip==='palma'?abs(b)*.7+.3:b)*k,sin(a)*q*k]}
   st.push(d[0],d[1],d[2],random())}
  const b={t,x,y,z,T,tip,st,n,V,c:C[c]??c,c2:o.c2&&C[o.c2],c3:o.c3&&C[o.c3],up,sz,gx:p[0],gy:m.y,gz:p[1],rise:up?.05:rnd(1.7,2.3),d:hypot(x-this.G.p.x,y-this.G.p.y,z-this.G.p.z),s:o.s??1,k:m.k,snd:0};this.B.push(b);return b}
 // ── звук: удар приходит позже вспышки, потом возвращается от дворцов и крепости ──
 boom(b){const S=this.snd,dl=b.d/343,v=cl(300/b.d,.10,1)*(b.up?.3:1)*b.s*(this.G.inside?.35:1),f=max(180,min(2200,480000/b.d))*(this.G.inside?.3:1);S.tone(rnd(50,62),.95,{f2:25,v:.40*v,dl,a:.004});S.noise(1.1,{type:'lowpass',f,f2:60,q:.6,v:.62*v,a:.003,dl});if(b.up)return;for(const[t,g]of[[.44,.30],[1.02,.22],[1.85,.15],[3.1,.09]])S.noise(1.5+t*.5,{type:'lowpass',f:min(f,420),f2:50,q:.5,v:g*v,a:.05+t*.07,dl:dl+t+rnd(0,.12)});if(b.T.cr||b.tip==='iva'&&random()<.6)for(let i=0;i<(this.mob?14:28);i++)S.noise(.025,{type:'highpass',f:rnd(1800,3600),v:.05*v*random(),dl:dl+(b.T.cr?.9:2.4)+random()*1.5})}
 thump(b){const S=this.snd,d=hypot(b.gx-this.G.p.x,b.gz-this.G.p.z),v=cl(240/d,.05,1)*(this.G.inside?.3:1),dl=d/343;S.tone(92,.24,{f2:38,v:.16*v,dl,a:.003});S.noise(.22,{type:'lowpass',f:420,f2:90,v:.16*v,dl});if(b.T.w>1.3&&random()<.4)S.tone(rnd(900,1200),b.rise*.9,{f2:rnd(2200,2900),v:.006*v,dl,a:.3})}
 // «ура» вдали: пилы разной высоты через форманты «у» → «а», никакой записи
 ura(v=.06,dl=0){const S=this.snd,c=S.ctx;if(!c||!S.vol)return;const t=c.currentTime+dl,D=2.3,out=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1500;out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(v,t+.28);out.gain.setValueAtTime(v,t+1.2);out.gain.exponentialRampToValueAtTime(.0004,t+D);const mx=c.createGain();mx.gain.value=.09;for(const[a,b,q,g]of[[330,760,5,1],[820,1220,7,.75],[2300,2600,8,.22]]){const f=c.createBiquadFilter(),h=c.createGain();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(a,t);f.frequency.setTargetAtTime(b,t+.34,.09);h.gain.value=g;mx.connect(f).connect(h).connect(lp)}lp.connect(out).connect(S.out);for(let i=0;i<(this.mob?9:18);i++){const o=c.createOscillator(),w=i%3===2,f=w?rnd(215,320):rnd(105,185),s=t+random()*.34;o.type='sawtooth';o.frequency.setValueAtTime(f*.86,s);o.frequency.linearRampToValueAtTime(f*1.2,s+.5+random()*.2);o.frequency.linearRampToValueAtTime(f*rnd(.9,1.05),t+D);o.connect(mx);o.start(s);o.stop(t+D+.05)}const n=c.createBufferSource(),ng=c.createGain();n.buffer=S.nb;n.loop=true;ng.gain.value=.35;n.connect(ng).connect(mx);n.start(t);n.stop(t+D)}
 // сработала чья-то машина
 siren(v=.012,dl=0){for(let i=0;i<9;i++)this.snd.tone(i%2?1180:880,.17,{f2:i%2?1240:860,v,type:'square',a:.02,dl:dl+i*.21})}
 // ── программа ──
 // одиночный: пара снарядов; kon — большой, полночный, на полторы минуты с паузами
 malo(){const c=one(['zoloto','krasn','zel','sin','liloviy','birz','roz']);this.zalp(2.2,[[one(['pion','hriz','iva','kolco','tresk']),c]]);if(random()<.6)this.zalp(rnd(3.2,4.4),[[one(['pion','iva','palma']),one(['zoloto','bel','oranzh'])]])}
 yashik(){let t=2.4;const q=['krasn','zel','sin','liloviy','oranzh','birz'];for(let i=0;i<6;i++){this.zalp(t,[['pion',q[i],{R:rnd(40,54),i:0}]]);t+=.85}this.zalp(t+.9,[['serdce','roz',{i:0,y:this.here()?.h[1]}]]);this.zalp(t+3.4,[['iva','zoloto',{i:0,s:1.1}],['tresk','bel',{i:0}]])}
 bolshoy(){let t=2.6;const Z=(d,...L)=>{t+=d;this.zalp(t,L)};
  // начало: три золотые ивы, тишина между ними
  Z(0,['iva','zoloto',{i:1}]);Z(3.4,['iva','zoloto',{i:0}],['iva','zoloto',{i:2}]);Z(4.6,['hriz','bel',{i:1,s:1.2}]);
  // цветные по одному, потом парами
  Z(3.2,['pion','krasn',{i:0}]);Z(.9,['pion','zel',{i:2}]);Z(.9,['pion','sin',{i:1}]);Z(1.4,['kolco','bel',{i:1}],['pion','krasn',{i:1,R:30}]);
  for(let i=0;i<5;i++)Z(i?.5:2.0,['mina',['zoloto','oranzh','bel'][i%3],{i}]);
  Z(1.0,['palma','zoloto',{i:0}]);Z(1.0,['palma','zoloto',{i:2}]);Z(2.4,['serdce','krasn',{i:1}]);Z(3.6,['hriz','liloviy',{i:0,c2:'bel'}],['hriz','birz',{i:2,c2:'bel'}]);
  Z(1.6,['tresk','bel',{i:1}]);Z(.8,['tresk','zoloto',{i:0}]);Z(4.6,['pion','roz',{i:1,c2:'zel'}]);
  for(let i=0;i<8;i++)Z(.62,['pion',['krasn','bel','sin','zoloto','zel','liloviy','oranzh','birz'][i],{i:i%3}],...(i%2?[['mina','zoloto',{i:i+1}]]:[]));
  Z(4.4,['iva','zoloto',{i:1,R:80,s:1.2}]);
  // конец: гуще, но вспышки всё равно не чаще трёх в секунду
  for(let i=0;i<16;i++)Z(i?.46:3.4,[one(['pion','hriz','tresk','pion']),one(Object.keys(C)),{i:i%4}],...(i%3===0?[['palma','oranzh',{i:i+1}]]:i%3===1?[['mina',one(['zoloto','bel']),{i:i+2}]]:[]));
  Z(1.3,['iva','zoloto',{i:0,R:78,s:1.3}],['iva','zoloto',{i:1,R:88,s:1.3}],['iva','zoloto',{i:2,R:78,s:1.3}],['iva','bel',{i:3,R:60}]);return this.end=this.G.t+t+6}
 get busy(){return this.B.some(b=>!b.up&&b.t>this.G.t-1)}
 // ── кадр ──
 frame(dt){const G=this.G,t=G.t,m=this.here();if(m?.key!==this.key){this.key=m?.key;this.B=[];this.D=[]}this.T=this.T.filter(x=>x>t-2);const F=this.fl;F[0]=F[1]=F[2]=0;this.L=[];const par=this.par?.(this.G.zone)??[];if(!m||!this.B.length&&!this.D.length&&!par.length){if(!m){this.B=[];this.D=[]}this.n=0;this.on=0;this.lit=0;return}
  this.on=1;this.lit=this.B.length&&m.az!==undefined?1:0;const A=this.A;let n=0;const cap=this.cap-(this.mob?60:140),q=(x,y,z,r,X,Y,Z,w,c,k,s)=>{if(n>=this.cap)return;const i=n++*12;A[i]=x;A[i+1]=y;A[i+2]=z;A[i+3]=r;A[i+4]=X;A[i+5]=Y;A[i+6]=Z;A[i+7]=w;A[i+8]=c[0]*k;A[i+9]=c[1]*k;A[i+10]=c[2]*k;A[i+11]=s};
  for(const b of this.B){const u=t-b.t,T=b.T;
   if(u<0){const r=1+u/b.rise;if(r<0)continue;if(!b.snd){b.snd=1;this.thump(b);if(!b.up){const c=[2.2,1.3,.5];for(let i=0;i<3;i++)q(b.gx,b.gy+2+i*2.4,b.gz,2.4-i*.5,b.gx,b.gy+2+i*2.4,b.gz,1,c,.5,0)}}
    if(!b.up){const at=e=>{const k=1-(1-e)**1.9;return[b.gx+(b.x-b.gx)*e,b.gy+(b.y-b.gy)*k,b.gz+(b.z-b.gz)*e]};for(let i=0;i<3;i++){const e0=r-i*.045,e1=r-(i+1)*.045;if(e1<0)break;const a=at(e0),c=at(e1);q(...a,(.8-.15*i)*b.sz,...c,.45,C.zoloto,(.34-.1*i)*(1-r*.45)*(.75+.25*sin(t*60+i)),0)}}continue}
   if(b.snd<2){b.snd=2;this.boom(b);if(!b.up)this.puff(b)}
   if(u>T.life+T.tr){b.dead=1;continue}
   // отсвет: мягкий подъём, долгий спад
   const I=T.fl*b.s*ss(0,.09,u)*(exp(-u/.5)*.82+.30*exp(-u/1.7))*(1-ss(T.life*.7,T.life,u)),cc=b.c2&&u<.5?b.c.map((v,i)=>(v+b.c2[i])/2):b.c;if(I>.004)this.L.push([b,I,cc]);
   if(u<.22&&!b.up)q(b.x,b.y,b.z,(9+u*70)*b.sz,b.x,b.y,b.z,1,cc,.9*(1-u/.22),0);
   const k=T.k,g=T.g,pos=(j,e)=>{const s=(1-exp(-k*e))/k*b.V,h=(e-(1-exp(-k*e))/k)/k*g;return[b.x+b.st[j]*s+h*.35,b.y+b.st[j+1]*s-h,b.z+b.st[j+2]*s+h*.12]};
   for(let i=0;i<b.n&&n<cap;i++){const j=i*4,sd=b.st[j+3],life=T.life*(.78+.24*sd);if(u>life+T.tr)continue;let br=u<life?1-ss(life*.45,life,u)*.92:.05;if(T.cr&&u>.55){const f=floor(t*14+sd*90);br*=.25+2.1*(abs(sin(f*12.9898+sd*78.2)*43758.5)%1>.78?1:0)}else if(T.dl&&u>life*.55)br*=.6+.8*(abs(sin(floor(t*18)*3.1+sd*400)*917.3)%1);
    const in2=b.c2&&i%3===0,c=in2?b.c2:b.c,sc=in2?.55:1,hot=1+1.4*exp(-u*5);const S=max(1,this.mob?T.seg-1:T.seg),lt=min(T.tr,u);let a=pos(j,u);if(in2){a=[b.x+(a[0]-b.x)*sc,b.y+(a[1]-b.y)*sc,b.z+(a[2]-b.z)*sc]}
    for(let s=0;s<S;s++){const e=u-lt*(s+1)/S;if(e<0)break;let p=pos(j,e);if(in2)p=[b.x+(p[0]-b.x)*sc,b.y+(p[1]-b.y)*sc,b.z+(p[2]-b.z)*sc];const h0=(1-s/S)**1.5,h1=(1-(s+1)/S)**1.5;q(a[0],a[1],a[2],T.w*b.sz*(s?.8:1),p[0],p[1],p[2],h1/h0+.02,c,br*h0*hot*.80,sd);a=p}}}
  this.B=this.B.filter(b=>!b.dead);this.L.sort((a,b)=>b[1]-a[1]);
  // дым виден, пока его что-то подсвечивает
  const am=(G.envN?.a??[.05,.05,.05]);for(const d of this.D){d.a+=dt;if(d.a>d.L)continue;d.x+=dt*2.6;d.z+=dt*.9;d.y+=dt*.35;const r=d.r+13*sqrt(d.a),k=ss(0,.6,d.a)*(1-ss(d.L*.45,d.L,d.a)),c=[am[0]*.26,am[1]*.25,am[2]*.26];for(const[b,I,cc]of this.L.slice(0,6)){const D2=(b.x-d.x)**2+(b.y-d.y)**2+(b.z-d.z)**2,w=I*.021/(1+D2/3600);for(let i=0;i<3;i++)c[i]+=cc[i]*w}q(d.x,d.y,d.z,r,d.x,d.y,d.z,-.15*k,c,k,d.s)}this.D=this.D.filter(d=>d.a<d.L);
  // пар над чёрной водой: медленные клубы, без состояния
  for(const[i,p]of par.entries())for(let k=0;k<(this.mob?2:4);k++){const f=(t*.055+k/(this.mob?2:4)+i*.37)%1,sd=(i*.618+k*.27)%1,a=sin(f*PI)*(p[3]??.10),X=p[0]+(sd-.5)*p[2]*1.6+f*3.2,Y=p[4]+.3+f*4.2,Z=p[1]+(((i*.41+k*.55)%1)-.5)*p[2]*1.6+f*1.1;q(X,Y,Z,p[2]*(.45+f*.9),X,Y,Z,-a,[am[0]*1.15+F[0]*.10,am[1]*1.15+F[1]*.10,am[2]*1.2+F[2]*.10],a,sd)}
  this.n=n;for(const[b,I,c]of this.L){const w=I*b.k*this.soft*.22;for(let i=0;i<3;i++)F[i]+=c[i]*w}const mx=max(...F);if(mx>1.5)for(let i=0;i<3;i++)F[i]*=1.5/mx;
  if(mx>.002)this.N.nebo(F.map(v=>v*(G.inside?.10:.055)))}
 puff(b){for(let i=0;i<(this.mob?2:5);i++)this.D.push({x:b.x+rnd(-.45,.45)*b.T.R*b.sz,y:b.y+rnd(-.35,.4)*b.T.R*b.sz,z:b.z+rnd(-.45,.45)*b.T.R*b.sz,r:rnd(10,20)*b.sz,a:0,L:rnd(7,13),s:random()});if(this.D.length>(this.mob?24:90))this.D.splice(0,this.D.length-(this.mob?24:90))}
 // небо с салютом: вспышка — как низкое цветное солнце со стороны крепости, с настоящими тенями
 env(E){if(!this.on||!this.lit)return E;const m=this.here();if(!m||m.az===undefined||this.mob&&!m.sea)return E;return{...E,az:m.az,el:m.el,sun:[max(.0021,this.fl[0]),max(.0021,this.fl[1]),max(.0021,this.fl[2])]}}
 draw(R,vp,v){if(!this.n&&!this.L?.length||!this.buf)return;const gl=R.gl,rf=!v.m,m=this.here();if(!m)return;const dim=R.inside?.8:1;
  if(!rf&&m.ice&&this.L.length&&R.E.snow>.4){this.ice??={};const I=this.ice[m.key]??=this.plane(gl,m.ice,m.y+.035),u=R.use('salo');gl.uniformMatrix4fv(u.uVP,false,vp.r);gl.uniform3fv(u.uCam,R.cp);const P=new Float32Array(24),K=new Float32Array(18),L=this.L.slice(0,6);L.forEach(([b,i,c],j)=>{P.set([b.x,b.y,b.z,300],j*4);K.set(c.map(q=>q*i*b.k*this.soft*.5),j*3)});gl.uniform4fv(u.uB,P);gl.uniform3fv(u.uC,K);gl.uniform1i(u.uN,L.length);gl.uniform1f(u.uFog,R.E.fog);gl.uniform1f(u.uDim,1);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-6);gl.bindVertexArray(I.v);gl.drawArrays(gl.TRIANGLES,0,I.n);gl.disable(gl.POLYGON_OFFSET_FILL)}
  if(!this.n)return;const u=R.use('sal');gl.uniformMatrix4fv(u.uVP,false,vp.r);gl.uniform3fv(u.uCam,R.cp);gl.uniform1f(u.uPx,1/(R.h*.5)*(rf?2.4:1.15));gl.uniform1f(u.uFog,R.E.fog*.55);gl.uniform1f(u.uDim,dim);gl.bindBuffer(gl.ARRAY_BUFFER,this.buf.b);if(!this.up||this.up!==this.G.t){this.up=this.G.t;gl.bufferSubData(gl.ARRAY_BUFFER,0,this.A.subarray(0,this.n*12))}gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(this.buf.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.n);gl.blendFunc(gl.ONE,gl.ONE)}
 // лёд: полосы между двумя ломаными берегов, порезаны, чтобы дальний край не терялся
 plane(gl,[A,B],y){const o=[],K=14,at=(P,t)=>{const s=t*(P.length-1),i=min(P.length-2,floor(s)),f=s-i;return[P[i][0]+(P[i+1][0]-P[i][0])*f,P[i][1]+(P[i+1][1]-P[i][1])*f]},M=max(A.length,B.length)-1,W=M*4;const V=(i,j)=>{const a=at(A,i/W),b=at(B,i/W),t=j/K;return[a[0]+(b[0]-a[0])*t,y,a[1]+(b[1]-a[1])*t]};for(let i=0;i<W;i++)for(let j=0;j<K;j++)o.push(...V(i,j),...V(i+1,j),...V(i+1,j+1),...V(i,j),...V(i+1,j+1),...V(i,j+1));const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null);return{v,b,n:o.length/3}}
}
// ── подсветка зданий: дописываем тёплый свет в уже посчитанную карту света и кладём обратно при выключении ──
// правила: [имя куска (regexp), (x,y,z,nx,ny,nz)=>[r,g,b]|null]
// точки куска обратно из видеопамяти: места, нормали и, если просят, треугольники. На телефоне у каждого куска свой буфер, вершина в нём 28 байт подряд (kuski.js)
export function tochki(gl,W,k,tri){const n=k.v1-k.v0,rd=(b,o,A)=>{gl.bindBuffer(gl.COPY_READ_BUFFER,b);gl.getBufferSubData(gl.COPY_READ_BUFFER,o,A);gl.bindBuffer(gl.COPY_READ_BUFFER,null);return A};let P,N,I=null;
 if(k.gb){const F=rd(k.gb,0,new Float32Array(n*7)),B=new Int8Array(F.buffer);P=new Float32Array(n*3);N=new Int8Array(n*4);for(let i=0;i<n;i++)for(let j=0;j<4;j++){if(j<3)P[i*3+j]=F[i*7+j];N[i*4+j]=B[i*28+12+j]}if(tri)I=rd(k.ge,0,new(k.iw===2?Uint16Array:Uint32Array)(k.i1-k.i0))}
 else{P=rd(W.B[0],k.v0*12,new Float32Array(n*3));N=rd(W.B[1],k.v0*4,new Int8Array(n*4));if(tri){I=rd(W.B[4],k.i0*4,new Uint32Array(k.i1-k.i0));for(let i=0;i<I.length;i++)I[i]-=k.v0}}
 return{n,P,N,I}}
export function podsvetka(R,wk,rules){const w=R.WS[wk];if(!w?.lm)return null;const gl=R.gl,f=gl.createFramebuffer(),old=[];gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,w.lm,0);const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;if(ok)for(const c of w.W.chunks){const r=rules.find(r=>r[0].test(c.name));if(!r||r[2]&&!r[2](c))continue;const n=c.v1-c.v0;if(!(n>0))continue;const{P,N:Q}=tochki(gl,w.W,c),L=c.lb??c.v0;
  const y0=L>>11,y1=(L+n-1)>>11,H=y1-y0+1,px=new Uint8Array(2048*H*4);gl.readPixels(0,y0,2048,H,gl.RGBA,gl.UNSIGNED_BYTE,px);const a=new Uint8Array(2048*H*3);for(let i=0,j=0;i<px.length;i+=4){a[j++]=px[i];a[j++]=px[i+1];a[j++]=px[i+2]}const b=a.slice();let any=0;for(let i=0;i<n;i++){const e=r[1](P[i*3],P[i*3+1],P[i*3+2],Q[i*4]/127,Q[i*4+1]/127,Q[i*4+2]/127);if(!e)continue;any=1;const k=((L+i)-(y0<<11))*3;for(let j=0;j<3;j++)b[k+j]=min(255,Math.round((((b[k+j]/255)**2.2*8+e[j])/8)**(1/2.2)*255))}
  if(any)old.push([y0,H,L,L+n,a,b])}gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);
 // соседние куски могут делить строку карты: пишем только свои точки
 const put=i=>{if(R.WS[wk]!==w)return;gl.bindTexture(gl.TEXTURE_2D,w.lm);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);for(const q of old){const[y0,H,v0,v1]=q,s=q[i];for(let y=0;y<H;y++){const a=max(v0,(y0+y)<<11),b=min(v1,(y0+y+1)<<11),x=a&2047;const j=(y*2048+x)*3;if(R.l4)gl.texSubImage2D(gl.TEXTURE_2D,0,x,y0+y,b-a,1,gl.RGBA,gl.UNSIGNED_BYTE,four(s,j,b-a));else gl.texSubImage2D(gl.TEXTURE_2D,0,x,y0+y,b-a,1,gl.RGB,gl.UNSIGNED_BYTE,s,j)}}gl.pixelStorei(gl.UNPACK_ALIGNMENT,4)};put(5);return{w,off:()=>put(4)}}
