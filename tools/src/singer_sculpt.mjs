// Скульптуры дома Зингера: лепка формулами по фотографиям → сетка → (Blender: упрощение) → game/js/singer_data.js
// node singer_sculpt.mjs sculpt ПАПКА   → сырые сетки;  python singer_thin.py ПАПКА;  node singer_sculpt.mjs pack ПАПКА
import {polygonize} from '../../game/js/bust.js';import {writeFileSync,readFileSync} from 'node:fs';
const {min,max,abs,sqrt,hypot,sin,cos,PI,atan2,exp}=Math,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
// капсула с разными радиусами; t — где вдоль неё ближайшая точка
let T=0;const cap=(x,y,z,a,b,r0,r1)=>{const px=x-a[0],py=y-a[1],pz=z-a[2],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];T=cl((px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz),0,1);return hypot(px-dx*T,py-dy*T,pz-dz*T)-(r0+(r1-r0)*T)};
const ell=(x,y,z,c,r)=>{x-=c[0];y-=c[1];z-=c[2];const k0=hypot(x/r[0],y/r[1],z/r[2]),k1=hypot(x/r[0]/r[0],y/r[1]/r[1],z/r[2]/r[2]);return k1<1e-6?-min(...r):k0*(k0-1)/k1};
const path=(x,y,z,P,R,k=.05)=>{let d=9;for(let i=0;i<P.length-1;i++)d=smin(d,cap(x,y,z,P[i],P[i+1],R[i],R[i+1]),k);return d};
// перо: плоский вытянутый лист в плоскости (u,v) с нормалью n; длина L, ширина w, толщина h
const feather=(x,y,z,o,a,L,w,h,tip=1)=>{const c=cos(a),s=sin(a),px=x-o[0],py=y-o[1],pz=z-o[2],u=px*c+py*s,v=-px*s+py*c,t=u/L;const e=cl(t,0,1),ww=w*(tip?sqrt(max(.02,1-Math.pow(e,3.2)))*(.75+.25*e):1);const du=u<0?-u:u>L?u-L:0,dv=max(0,abs(v)-ww*.8);const rib=.012*cos(v*PI/(w*.55))*(1-e*.5);const bow=h*(1-.65*(v/w)*(v/w));return hypot(du,dv,max(0,abs(pz)-bow*.5-rib))-.012};
// голова с причёской: c — центр, f — куда смотрит (угол вокруг y), R — радиус
const head=(x,y,z,c,f,R,bun=1)=>{const cx=cos(f),sx=sin(f);let px=x-c[0],py=y-c[1],pz=z-c[2];const u=(px*cx+pz*sx)/R,w=(-px*sx+pz*cx)/R,v=py/R;let d=ell(u,v,w,[0,.05,0],[.86,1.08,.76]);d=smin(d,ell(u,v,w,[.3,-.55,0],[.5,.5,.5]),.3);d=smin(d,cap(u,v,w,[.82,.12,0],[1.0,-.2,0],.08,.13),.12);d=smin(d,cap(u,v,w,[.72,.2,-.4],[.72,.2,.4],.1,.1),.15);d=smax(d,-ell(u,v,w,[.93,.02,abs(w)>0?(w>0?.3:-.3):.3],[.14,.12,.2]),.1);d=smin(d,ell(u,v,w,[.8,-.48,0],[.12,.09,.24]),.06);
 const hr=ell(u,v,w,[-.22,.22,0],[1.0,1.02,.98])+.09*sin(v*9+u*5+sin(w*6)*1.5)*.5;d=smin(d,smax(hr,u*.9-.42-v*.35,.12),.06);if(bun)d=smin(d,ell(u,v,w,[-1.0,.35,0],[.5,.46,.46])+.05*sin(v*14+w*9),.15);return d*R};
const arm=(x,y,z,s,e,h,r=.12)=>{let d=cap(x,y,z,s,e,r*1.25,r*.95);d=smin(d,cap(x,y,z,e,h,r*.95,r*.6),.05);d=smin(d,ell(x,y,z,h,[r*.95,r*1.2,r*.8]),.05);return d};

// ── две валькирии с глобусом (глобус рисует игра): y=0 — верх рифлёной шапки, центр шара на 3.9 ──
function pair(x,y,z){const one=(x,y,z)=>{// смотрит в +x
  let d=cap(x,y,z,[.52,.82,0],[.50,1.55,0],.40,.30);d=smin(d,ell(x,y,z,[.56,1.72,0],[.30,.32,.40]),.16);for(const e of[-1,1])d=smin(d,ell(x,y,z,[.80,1.68,e*.17],[.14,.15,.14]),.06);
  d=smin(d,cap(x,y,z,[.52,1.96,-.32],[.52,1.96,.32],.13,.13),.12);d=smin(d,cap(x,y,z,[.56,2.0,0],[.86,2.22,0],.1,.09),.08);
  d=smin(d,head(x,y,z,[1.0,2.36,0],.25,.235),.03);
  d=smin(d,arm(x,y,z,[.52,1.96,-.36],[.84,2.46,-.80],[.62,3.08,-.94]),.06);d=smin(d,arm(x,y,z,[.52,1.96,.36],[.93,2.42,.78],[.88,3.0,.66]),.06);
  // бёдра, голени, ступни: сидит, ноги свисают по шапке
  const leg=(e,k,a,t)=>{let q=cap(x,y,z,[.55,.72,e*.2],k,.27,.2);q=smin(q,cap(x,y,z,k,a,.18,.1),.08);return smin(q,cap(x,y,z,a,t,.08,.05),.05)};
  d=smin(d,leg(1,[1.18,.58,.36],[1.62,-.5,.34],[1.86,-.62,.36]),.1);d=smin(d,leg(-1,[1.12,.42,-.3],[1.78,-.92,-.26],[2.02,-1.06,-.26]),.1);
  // платье: складки бегут вниз по ногам
  const g=z*13+1.4*sin(x*3.1+y*2.3)+.9*sin(y*5.3-x*2),fo=.030*sin(g)+.016*sin(g*2.3+1.3);
  let c=cap(x,y,z,[.35,.95,0],[1.15,.35,.02],.46,.42);c=smin(c,cap(x,y,z,[1.1,.35,.02],[1.62,-.62,.06],.40,.26),.2);c=smin(c,cap(x,y,z,[.5,.6,-.35],[.95,-.35,-.75],.3,.2),.25);c=smin(c,cap(x,y,z,[.5,.6,.35],[.9,-.3,.8],.3,.16),.25);d=smin(d,c+fo,.05);
  // пояс и перекинутая ткань
  d=smin(d,path(x,y,z,[[.22,1.95,.34],[.78,1.45,.2],[.86,1.1,-.12],[.5,1.0,-.44]],[.05,.07,.09,.07])+.012*sin((x+y*1.7)*40),.03);
  d=smin(d,path(x,y,z,[[.0,1.7,-.5],[.3,1.0,-.75],[.75,.3,-.95],[.8,-.3,-1.15]],[.1,.16,.17,.07])+.022*sin(z*22+x*9),.06);return d};
 let d=smin(one(x,y,z),one(-x,y,-z),.12);
 // сердцевина в складках, чаша под шар, венок у основания, круглые щиты спереди и сзади
 const a=atan2(z,x);let c=cap(x,y,z,[0,.0,0],[0,2.05,0],.78,.40)+.035*sin(a*11+y*2.5+sin(y*3)*1.2);d=smin(d,c,.14);d=min(d,cap(x,y,z,[0,2.1,0],[0,2.5,0],.34,.44)+.012*sin(a*18));
 const rr=hypot(x,z);d=smin(d,hypot(rr-1.38,y-.02)-.13-.022*sin(a*30+atan2(y,rr-1.38)*2),.04);
 for(const e of[-1,1]){const X=x*cos(.45)+z*e*sin(.45)*0,Z=z*e;let q=ell(x-e*.05,y,Z,[0,.42,1.06],[.36,.36,.13]);const pr=hypot(x,y-.42),pa=atan2(y-.42,x);q=smin(q,ell(x,y,Z,[0,.42,1.16],[.13,.13,.1]),.03)+.02*sin(pa*8)*ss(.1,.2,pr);d=smin(d,q,.04);d=smin(d,path(x,y,Z,[[-.75,.55,.8],[-.35,.2,1.12],[0,.02,1.2],[.4,.22,1.1],[.8,.5,.75]],[.07,.1,.12,.1,.06])+.02*sin(x*26),.05)}
 return d}

// ── валькирия на фасаде: y от 0 до 5, стена позади (z<0), окно слева ──
function maid(x,y,z){let d;const g=x*12+1.5*sin(y*2.2)+z*4,fo=.03*sin(g)+.018*sin(g*2.1+y*3);
 // тело, грудь, шея
 d=cap(x,y,z,[.02,2.45,.18],[.0,3.0,.2],.33,.25);d=smin(d,ell(x,y,z,[.02,3.28,.2],[.33,.32,.25]),.14);for(const e of[-1,1])d=smin(d,ell(x,y,z,[.02+e*.15,3.26,.40],[.125,.13,.12]),.05);d=smin(d,cap(x,y,z,[-.32,3.52,.16],[.36,3.52,.16],.12,.12),.1);d=smin(d,cap(x,y,z,[.02,3.56,.18],[.05,3.82,.24],.095,.085),.07);d=smin(d,head(x,y,z,[.06,4.0,.28],PI/2+.25,.215,0),.03);
 // волосы вьются по плечам
 d=smin(d,ell(x,y,z,[.05,4.02,.12],[.3,.3,.22])+.03*sin(y*30+x*24+sin(z*20)),.05);d=smin(d,path(x,y,z,[[-.2,3.95,.1],[-.34,3.7,.14],[-.36,3.45,.2]],[.12,.1,.05])+.02*sin(y*34+x*10),.04);
 d=smin(d,arm(x,y,z,[.40,3.50,.18],[.86,3.42,.34],[.92,4.02,.3],.09),.06);d=smin(d,arm(x,y,z,[-.36,3.48,.18],[-.52,2.95,.36],[-.02,2.80,.56],.09),.06);
 // бёдра и ткань: широкий вихрь, сужается книзу
 let c=cap(x,y,z,[.05,2.35,.16],[.18,1.75,.24],.42,.48);c=smin(c,cap(x,y,z,[.18,1.75,.24],[.02,.75,.12],.46,.24),.2);c=smin(c,cap(x,y,z,[.02,.75,.12],[-.02,.05,.02],.22,.07),.12);d=smin(d,c+fo*ss(3,2.3,y),.06);
 d=smin(d,path(x,y,z,[[-.45,2.75,.2],[-.1,2.42,.52],[.4,2.45,.48],[.55,2.75,.1]],[.1,.16,.15,.07])+.028*sin((x*.6+y)*30+z*8),.05);d=smin(d,path(x,y,z,[[-.55,2.5,.05],[-.6,2.15,.25],[-.25,2.0,.5],[.35,2.2,.52],[.62,1.9,.25],[.5,1.4,.2]],[.09,.13,.15,.16,.13,.05])+.028*sin((y*1.1-x*.5)*28+z*9),.05);
 // крылья за плечами: вверх у окна, короче снаружи
 for(let i=0;i<9;i++){const t=i/8;d=smin(d,feather(x,y,z-.02-.03*(i%2),[-.18-.05*i,3.25-.06*i,0],1.72+t*.62,1.95-t*.75,.13,.09),.02)}for(let i=0;i<8;i++){const t=i/7;d=smin(d,feather(x,y,z-.12-.02*(i%2),[-.2-.04*i,3.2-.05*i,0],1.8+t*.7,1.1-t*.35,.12,.08),.02)}
 for(let i=0;i<7;i++){const t=i/6;d=smin(d,feather(x,y,z-.0-.03*(i%2),[.25+.04*i,3.3-.07*i,0],1.35-t*.75,1.35-t*.45,.12,.08),.02)}
 // перья у бедра и веер внизу
 for(let i=0;i<8;i++){const t=i/7;d=smin(d,feather(x,y,z-.34+.02*i,[.2-.02*i,1.95-.08*i,0],PI+.35+t*.55,1.0-t*.3,.1,.09),.025)}for(let i=0;i<4;i++)d=smin(d,feather(x,y,z-.2,[.1,.98-.09*i,0],-.06+.07*i,.85-.06*i,.055,.07),.02);
 return d}

// ── орёл со щитом на драпировке: y=0 — лапы, z наружу ──
const WG=[];{const o=[.42,1.05];// маховые: длинные, вверх; ниже короче, до горизонтали
 for(let i=0;i<9;i++){const t=i/8;WG.push([[o[0]+.10+.16*t,o[1]+.55-.06*i,-.02+.03*(i%2)],.94-t*.52,2.5-t*.75,.10,.09])}for(let i=0;i<9;i++){const t=i/8;WG.push([[o[0]+.05+.1*t,o[1]+.22-.07*i,.02+.03*(i%2)],.40-t*.70,1.62-t*.5,.10,.09])}
 for(let i=0;i<10;i++){const t=i/9;WG.push([[o[0]+.06+.05*t,o[1]+.42-.09*i,.12+.025*(i%2)],.98-t*1.1,1.15-t*.35,.095,.09])}for(let i=0;i<9;i++){const t=i/8;WG.push([[o[0]-.02+.03*t,o[1]+.38-.09*i,.2+.02*(i%2)],.95-t*1.15,.68-t*.18,.09,.08])}}
function eagle(x,y,z){let d;const X=abs(x);
 // туловище, перья чешуёй
 d=cap(x,y,z,[0,.42,.12],[0,1.0,.16],.36,.40);d=smin(d,cap(x,y,z,[0,1.1,.16],[-.06,1.48,.22],.31,.185),.16);{const a=atan2(x,z-.1),r=Math.round(y/.115),q=(a*5.2+(r&1)*.5);d-=.022*abs(cos(q*PI))*(.5+.5*cos((y/.115-r)*2*PI-.8))}
 // голова повёрнута влево, крючок клюва
 d=smin(d,ell(x,y,z,[-.1,1.58,.25],[.21,.18,.18]),.08);d=smin(d,cap(x,y,z,[-.25,1.60,.29],[-.42,1.55,.33],.085,.06),.05);d=smin(d,cap(x,y,z,[-.42,1.55,.33],[-.46,1.44,.33],.055,.018),.03);d=smin(d,cap(x,y,z,[-.22,1.67,.36],[-.05,1.69,.39],.035,.03),.03);
 // плечи крыльев и перья
 d=smin(d,cap(X,y,z,[.25,1.02,.1],[.58,1.42,.1],.2,.19),.12);d=smin(d,cap(X,y,z,[.58,1.42,.1],[.66,1.72,.08],.17,.12),.08);
 for(const[o,a,L,w,h]of WG)d=smin(d,feather(X,y,z-o[2]-.10*X*0+.05*(X-1)*(X>1?1:0),o,a,L,w,h),.018);
 // щит: полосы и звёздное поле
 {const v=(y-.82)/.42,w=.29*(v>-.1?1:sqrt(max(0,1-Math.pow(min(1,(-.1-v)/.95),2))));const q=max(abs(x)-w,abs(y-.80)-.42,abs(z-.60+x*x*.7)-.05);d=smin(d,q-.012+(y<.98?.010*sin(x*46):.008*sin(x*60)*sin(y*60)),.015);d=smin(d,max(abs(x)-.31,abs(y-1.24)-.03,abs(z-.585+x*x*.7)-.06)-.01,.015)}
 // лапы
 for(const e of[-1,1]){d=smin(d,ell(x,y,z,[e*.24,.24,.3],[.17,.24,.18])+.015*sin(y*40+x*20),.06);d=smin(d,ell(x,y,z,[e*.26,.03,.42],[.15,.1,.16]),.04);for(let i=-1;i<=1;i++)d=smin(d,path(x,y,z,[[e*.26+i*.08,.02,.5],[e*.26+i*.13,-.02,.62],[e*.26+i*.14,-.13,.63]],[.05,.045,.015],.02),.02)}
 // хвост веером позади и лавр справа
 for(let i=-3;i<=3;i++)d=smin(d,feather(x,y,z+.12,[i*.05,.35,0],-PI/2+i*.2,.75,.09,.08),.02);
 d=smin(d,path(x,y,z,[[.3,-.05,.45],[.8,.0,.42],[1.45,.16,.3]],[.035,.03,.015]),.02);for(let i=0;i<13;i++){const t=i/12,px=.4+t*1.05,py=-.04+.18*t;d=smin(d,feather(x,y,z-.42+.12*t,[px,py,0],(i&1?1:-1)*.75+.15,.36,.05,.05),.012)}
 // драпировка: широкая сверху, сходится остриём, складки веером
 {const Y=-.02-y,h=1.72;if(Y>-.3&&Y<h+.3){const t=cl(Y/h,0,1),cx=-.38+.42*t,hw=mix(1.1,.07,Math.pow(t,.8)),u=(x-cx)/hw;const zf=.40-.22*t+.10*cos(u*1.4)+(.085*(1-t*.45))*sin(u*(8.5-3*t)+t*3.0+.8*sin(t*5))+.035*sin(u*17+t*7);const q=max(abs(x-cx)-hw,-Y-.06,Y-h,abs(z-zf*.9)-.05)*.62;d=smin(d,q,.05)}d=smin(d,path(x,y,z,[[-1.4,.0,.25],[-.7,-.08,.48],[0,-.1,.52],[.65,-.1,.42]],[.09,.1,.1,.08])+.02*sin(x*24),.05)}
 return d}

// ── картуш над ребром: 1.6 × 2.1 м, центр в нуле, z наружу ──
const volute=(x,y,z,c,s,R)=>{const px=(x-c[0])*s,py=y-c[1],r=hypot(px,py),a=atan2(py,px),k=.30*R;let n=(r-k*.35*0-(a+PI)/(2*PI)*k)/k;const rr=r-(Math.round(n)+(a+PI)/(2*PI))*k;return smax(hypot(rr,(z-c[2])*.9)-k*.36,r-R,.03)};
function cart(x,y,z){const X=abs(x);
 // выпуклый щиток с загнутыми краями и жилкой-листом посередине
 let d=ell(x,y,z,[0,-.05,.02],[.40,.62,.20]);{const v=(y+.05)/.62;d-=.028*sin(v*9+X*7)*ss(.36,.1,X)*ss(1,.6,abs(v))}
 d=smin(d,path(x,y,z,[[0,.42,.19],[0,-.1,.25],[0,-.62,.14]],[.035,.05,.03]),.04);
 d=smin(d,path(X,y,z,[[.05,-.78,.08],[.26,-.62,.12],[.42,-.30,.13],[.45,.10,.13],[.36,.42,.16],[.44,.60,.20],[.60,.62,.20]],[.05,.065,.07,.065,.06,.075,.06]),.03);
 // верх: лента с двумя завитками внутрь, как у капители, и малая раковина
 d=smin(d,path(x,y,z,[[-.62,.70,.16],[-.3,.80,.22],[0,.84,.25],[.3,.80,.22],[.62,.70,.16]],[.09,.095,.10,.095,.09]),.03);d=smin(d,path(X,y,z,[[.62,.70,.16],[.76,.60,.17],[.78,.44,.19],[.66,.35,.22],[.56,.42,.24],[.59,.50,.25]],[.09,.085,.075,.065,.06,.055],.02),.02);
 for(let i=-2;i<=2;i++)d=smin(d,feather(x,y,z-.24+.03*abs(i),[i*.03,.80,0],PI/2+i*.42,.34-.04*abs(i),.07,.10),.015);
 // аканты: длинная подвеска вниз и листья вбок
 for(let i=-2;i<=2;i++)d=smin(d,feather(x,y,z-.10+.02*abs(i),[i*.07,-.62,0],-PI/2+i*.36,.78-.17*abs(i),.10,.10),.02);
 for(const[a,l,oy]of[[-.5,.62,.1],[-.95,.6,-.15],[.0,.42,.25]])d=smin(d,feather(X,y,z-.08,[.42,oy,0],a,l,.10,.10),.02);
 // плоды гирлянды стекают к плечам арок
 d=smin(d,path(X,y,z,[[.40,.1,.08],[.66,-.05,.07],[.92,-.32,.05],[1.12,-.74,.02]],[.09,.08,.07,.05]),.04);d=smin(d,path(x,y,z,[[-.5,.62,.04],[0,.66,.10],[.5,.62,.04]],[.14,.18,.14]),.06);for(let i=0;i<6;i++){const t=i/5,px=.52+.60*t,py=-.02-.62*t*t-.1*t;d=smin(d,ell(X,y,z,[px,py+.03*sin(i*2.4),.13-.07*t],[.12-.03*t,.11-.03*t,.11-.03*t]),.03);d=smin(d,feather(X,y,z-.1+.05*t,[px,py,0],-.4-1.0*t+(i&1?.9:-.9),.26,.06,.06),.012)}
 return d}

// ── валик с раковиной у основания: x вдоль стены, z наружу ──
function roll(x,y,z){let d=cap(x,y,z,[-.72,0,.2],[.42,.02,.24],.27,.31);d=smin(d,abs(x+.05)<2?hypot(max(0,abs(x-.46)-.05),max(0,hypot(y-.02,z-.24)-.33))-.03:9,.02);d=smin(d,hypot(max(0,abs(x+.62)-.03),max(0,hypot(y,z-.2)-.29))-.02,.02);d=smin(d,ell(x,y,z,[-.98,0,.2],[.1,.14,.14]),.05);
 {const V=[];for(let i=0;i<=11;i++){const t=i/11,a=-2.2+t*7.6,q=.36*(1-t*.78);V.push([.60+cos(a)*q,.40+sin(a)*q,.2+.05*t])}d=smin(d,path(x,y,z,V,V.map((_,i)=>.085-.003*i),.015),.02);const W=[];for(let i=0;i<=8;i++){const t=i/8,a=PI+2.0-t*6,q=.22*(1-t*.75);W.push([-.42+cos(a)*q,.40+sin(a)*q,.16])}d=smin(d,path(x,y,z,W,W.map(()=>.06),.015),.02)}
 for(let i=0;i<7;i++)d=smin(d,feather(x,y,z-.2,[.2-.06*i,.26,0],1.0+i*.24,.55-.03*i,.075,.08),.015);for(let i=0;i<9;i++)d=smin(d,feather(x,y,z-.24,[-.8+i*.19,-.2,0],-PI/2+.5*sin(i*2.3),.42+.1*sin(i*1.7),.085,.09),.015);
 d=smin(d,path(x,y,z,[[-1.0,-.2,.1],[-.4,-.34,.26],[.3,-.33,.3],[.9,-.12,.16]],[.08,.12,.12,.07])+.03*sin(x*22+y*14),.03);return d}

// ── кресло-мешок: вмятина для спины, складки от швов ──
function bag(x,y,z){const a=atan2(z,x),r=hypot(x,z);let d=ell(x,y,z,[0,.27,0],[.56,.32,.54]);d=smin(d,ell(x,y,z,[-.27,.52,0],[.30,.33,.42]),.22);d=smax(d,-ell(x,y,z,[.20,.78,0],[.36,.36,.34]),.16);d=smax(d,-(y-.0),.05);
 d+=.018*sin(a*7+y*3)*ss(.15,.5,r)*ss(.0,.2,y)+.013*sin(a*13-y*9+sin(r*9))*ss(.2,.5,r)+.012*sin(x*17+y*22+3*sin(z*5))*ss(.7,.3,r);d=smin(d,path(x,y,z,[[-.42,.86,-.05],[-.47,.93,0],[-.44,.86,.06]],[.03,.035,.03]),.05);return d}

export const S={bag:[bag,[-.72,-.06,-.66,.68,1.02,.66],.032,.4],pair:[pair,[-2.4,-1.4,-1.7,2.4,3.6,1.7],.05,.30],maid:[maid,[-1.25,-.1,-.12,1.2,5.35,.95],.05,.32],eagle:[eagle,[-2.95,-1.95,-.35,2.95,3.95,.95],.045,.34],cart:[cart,[-1.45,-1.55,-.16,1.45,1.25,.55],.034,.36],roll:[roll,[-1.2,-.85,-.15,1.15,.95,.65],.034,.36]};
const[,,cmd,dir]=process.argv;
if(cmd==='sculpt')for(const k in S){const[f,b,h]=S[k],t=performance.now(),g=polygonize(f,b,h);writeFileSync(`${dir}/${k}.bin`,Buffer.concat([Buffer.from(new Uint32Array([g.n,g.I.length]).buffer),Buffer.from(new Float32Array(g.P.slice(0,g.n*3)).buffer),Buffer.from(new Uint32Array(g.I).buffer)]));console.log(k,g.n,g.I.length/3,(performance.now()-t|0)+' мс')}
if(cmd==='pack'){const out=[],meta={};let off=0;for(const k in S){const f=S[k][0],b=readFileSync(`${dir}/${k}.thin.bin`),u=new Uint32Array(b.buffer.slice(b.byteOffset,b.byteOffset+8)),n=u[0],ni=u[1],P=new Float32Array(b.buffer.slice(b.byteOffset+8,b.byteOffset+8+n*12)),I=new Uint32Array(b.buffer.slice(b.byteOffset+8+n*12,b.byteOffset+8+n*12+ni*4));if(n>65535)throw k;
  const B=Buffer.alloc((n*10+ni*2+3)&~3);for(let i=0;i<n;i++){const p=[P[i*3],P[i*3+1],P[i*3+2]],e=.012;let g=[f(p[0]+e,p[1],p[2])-f(p[0]-e,p[1],p[2]),f(p[0],p[1]+e,p[2])-f(p[0],p[1]-e,p[2]),f(p[0],p[1],p[2]+e)-f(p[0],p[1],p[2]-e)];const l=hypot(...g)||1;g=g.map(v=>v/l);let c=0;for(const r of[.05,.1,.2])c+=cl(f(p[0]+g[0]*r,p[1]+g[1]*r,p[2]+g[2]*r)/r,0,1)/3;for(let q=0;q<3;q++){B.writeInt16LE(Math.round(p[q]*4000),i*6+q*2);B.writeInt8(Math.round(g[q]*127),n*6+i*3+q)}B.writeUInt8(Math.round(c*255),n*9+i)}
  const io=(n*10+1)&~1;for(let i=0;i<ni;i++)B.writeUInt16LE(I[i],io+i*2);meta[k]=[off,n,ni];off+=B.length;out.push(B);console.log(k,n,ni/3)}
 writeFileSync(new URL('../../game/js/singer_data.js',import.meta.url),'// Скульптуры дома Зингера, вылеплены по фотографиям. Собрано tools/src/singer_sculpt.mjs\nexport const SM='+JSON.stringify(meta)+';\nexport default "'+Buffer.concat(out).toString('base64')+'";\n');console.log('всего байт',off)}
