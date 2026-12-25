// ─── Новый год, залы: чем украсили бары, книжные, парадную и два музея. ───
// Только геометрия поверх готовых комнат (K — ny_kit.js, договор в ny.js). Точки — как в venues.js: x вдоль фасада, d вглубь, F — пол.
// Меру держим: украшено то, на что смотрят, проходы и лица свободны.
import {A} from './atlas.js';import {glassware} from './venues.js';import {mandarin,dolka} from './ny_veshi.js';
const {sin,cos,min,max,abs,hypot,PI,round,pow,sqrt}=Math,TAU=PI*2,lerp=(a,b,t)=>a+(b-a)*t;
const zal=(id,f)=>({zone:id,world:'m',build(m,K){const v=K.V[id],dz=v.dz??0;m.push();v.side==='S'?m.T(v.x1,0,11+dz).RY(PI):m.T(v.x0,0,-11-dz);const wall=(w,p,g)=>{m.push();const i=.15;if(w===0)m.T(p,0,-v.D+.01);else if(w===1)m.T(i+.01,0,-p).RY(PI/2);else if(w===2)m.T(p,0,-.46).RY(PI);else m.T(v.W-i-.01,0,-p).RY(-PI/2);g();m.pop()};
 f(m,K,{v,F:v.fl,W:v.W,D:v.D,T:v.top,wall,solid:(x,d,r)=>{const[X,Z]=K.toW(v,x,d);K.solid?.(X,Z,r)}});m.pop()}});
// ── мелочи ──
// светящееся: материал лампочки с рисунком мигания
const svetit=(m,K,c,ph,i,f)=>{m.set(K.N.BULB,c);const s=m.n;f();for(let k=s;k<m.n;k++){m.uv[k*2]=ph;m.uv[k*2+1]=i}};
// свеча: воск с потёками, фитиль, огонёк
function svecha(m,K,x,y,z,h=.16,r=.011,o={}){const R=K.rng((x*917+z*331+h*77)*7|0);m.push().T(x,y,z);m.set(K.M.SMOOTH,o.c??0xefe6d2);m.lathe([[r*1.02,0],[r,h*.4],[r*.98,h-.003],[r*.9,h],[r*.5,h-.004],[0,h-.005]],12);for(let i=0;i<4;i++){const a=R()*TAU,l=h*(.12+R()*.4);m.tube([[cos(a)*r*.96,h-.002,sin(a)*r*.96],[cos(a)*r*1.03,h-l*.6,sin(a)*r*1.03],[cos(a)*r*1.02,h-l,sin(a)*r*1.02]],t=>.0011+.0012*t*t,5)}m.set(K.M.SMOOTH,0x17120e);m.tube([[0,h-.005,0],[.0008,h+.007,0]],.0007,4);const ph=K.RITM.svecha+R()*.99;svetit(m,K,0xffa23c,ph,2.6,()=>{m.push().T(0,h+.004,0).lathe([[0,0],[.0040,.005],[.0050,.011],[.0034,.021],[0,.036]],8);m.pop()});K.oreol(m,0,h+.018,0,.075,0xffb45a,.75,ph);m.pop();if(o.l)K.svet(m,x,y+h+.05,z,0xffb060,o.l,o.R??2.6,ph)}
// блюдце или подсвечник под свечу
const podsv=(m,K,x,y,z,c=0xb08a44)=>{m.push().T(x,y,z);m.set(K.M.CHROME,c);m.lathe([[.052,0],[.056,.004],[.050,.006],[.016,.007],[.014,.030],[.019,.036],[.013,.038],[0,.036]],16);m.pop()};
// миска с мандаринами, рядом еловая лапка и кожура
function miska(m,K,x,y,z,o={}){const{c=0xeef0f2,k=1,lapka=1}=o,R=K.rng(o.seed??4);m.push().T(x,y,z).RY(o.ry??0).S(k);m.set(K.M.GLOSS,c);m.lathe([[.060,0],[.062,.010],[.058,.014],[.100,.040],[.138,.080],[.142,.086],[.136,.086],[.095,.046],[0,.024]],26);m.set(K.M.SMOOTH,0x2c4f8c);m.lathe([[.1235,.0632],[.1262,.0665]],26);m.lathe([[.1315,.0730],[.1328,.0745]],26);
 const P=[];for(let i=0;i<7;i++){const a=i/7*TAU;P.push([cos(a)*.080,.074+R()*.006,sin(a)*.080])}P.push([0,.062,0]);for(let i=0;i<4;i++){const a=i/4*TAU+.5;P.push([cos(a)*.044,.121+R()*.004,sin(a)*.044])}P.push([.006,.162,-.004]);for(const[i,p]of P.entries())mandarin(m,...p,{lo:1,seed:i+3,k:1.02+R()*.12,rz:(R()-.5)*1.1,list:i%3===0?2:i%3===1?0:1});
 if(lapka){for(const[a,l]of[[.4,.20],[.9,.17],[.1,.15],[3.7,.16]])K.lapa(m,[cos(a)*.13,.03,sin(a)*.13],[cos(a)*l,.02,sin(a)*l],{w:.8,iz:.014,droop:.10,mid:[cos(a)*.13,-.1,sin(a)*.13]});mandarin(m,-.19,.024,.07,{seed:44,rz:.3,list:1});// съеденный: кожура звёздочкой и три дольки
  for(let i=0;i<3;i++)dolka(m,.17+i*.022,.018,.12-i*.018,.6+i*.4,.86,PI/2)}m.pop()}
// бумажная снежинка: вырезана ножницами из сложенного листка. Смотрит по z
function snezh(m,K,x,y,z,r,sd=1,o={}){const R=K.rng(sd*31+5),k=sd%3;m.push().T(x,y,z).RY(o.ry??0).RZ(o.rz??R()*2);const c=o.c??0xf4f5f3,pl=(P,dz=0)=>{m.set(K.M.SMOOTH,c);m.fan(P.map(p=>[p[0]*r,p[1]*r]),.0007+dz,1);m.fan(P.map(p=>[p[0]*r,p[1]*r]),-.0007+dz,-1)};
 for(let i=0;i<6;i++){m.push().RZ(i*PI/3);const w=.055;pl([[-.02,.10],[.02,.10],[w,.40],[-w,.40]]);pl([[-w,.40],[w,.40],[.03,.80],[-.03,.80]]);pl([[-.03,.80],[.03,.80],[.09,.88],[0,1],[-.09,.88]]);// ветви
  for(const s of[-1,1]){const b=(y0,L,q,a)=>{const e=[s*sin(a)*L,y0+cos(a)*L],n=[cos(a)*q*s,-sin(a)*q];const P=[[0,y0+q],[e[0]-n[0]*.8,e[1]-n[1]*.8],[e[0]*1.12,e[1]+cos(a)*L*.12],[e[0]+n[0]*.8,e[1]+n[1]*.8],[0,y0-q]];pl(s>0?P.reverse():P)};b(.44,k===1?.36:.30,.038,.95);b(.64,k===2?.26:.20,.030,.90);if(k!==2)b(.28,.16,.026,1.0)}
  // кольцо между лучами
  const a=PI/6;if(k===0){pl([[0,.30],[sin(2*a)*.30,cos(2*a)*.30],[sin(2*a)*.23,cos(2*a)*.23],[0,.23]].reverse())}else if(k===1){pl([[0,.40],[sin(a)*.30,cos(a)*.30],[sin(a)*.22,cos(a)*.22],[0,.30]].reverse());pl([[sin(2*a)*.40,cos(2*a)*.40],[sin(2*a)*.30,cos(2*a)*.30],[sin(a)*.22,cos(a)*.22],[sin(a)*.30,cos(a)*.30]])}else pl([[0,.12],[sin(a)*.36,cos(a)*.36],[sin(2*a)*.12,cos(2*a)*.12]].reverse());m.pop()}
 m.pop()}
// нитка от потолка до снежинки
const naNitke=(m,K,x,y0,y1,z,r,sd,ry=0)=>{m.set(K.M.SMOOTH,0xd9dad8);m.tube([[x,y0,z],[x,y1+r*.9,z]],.0007,3);snezh(m,K,x,y1,z,r,sd,{rz:0,ry})};
// окно в снежинках: q — [x0,x1,y0,y1]
const okno=(m,K,q,n,sd,z=-.222)=>{const R=K.rng(sd*97+3),w=q[1]-q[0],h=q[3]-q[2],S=[];for(let i=0,t=0;i<n&&t<90;t++){const r=.075+R()*.075,x=q[0]+.16+R()*(w-.32),y=q[2]+h*.34+R()*(h*.60-.1);if(S.some(s=>hypot(s[0]-x,s[1]-y)<s[2]+r+.05))continue;S.push([x,y,r]);i++;snezh(m,K,x,y,z,r,sd+i)}};
// вата с блёстками полосой
const vata=(m,K,x0,x1,y,z0,z1,h=.035,sd=1)=>K.shapka(m,x0,y,z0,x1,z1,h,{seed:sd,ov:.004,c:0xf4f3ee});
// старые стеклянные игрушки: 0 шишка, 1 мухомор, 2 домик, 3 часы без пяти двенадцать, 4 кукуруза, 5 шар с зимой. y — петелька
export function igr(m,K,k,x,y,z,s=1,o={}){const{M,N}=K,B=(c,a=1)=>m.set(N.BALL,c,a);m.push().T(x,y,z).RY(o.ry??0).S(s);m.set(M.GOLD,0xb99a5a);m.cyl(0,-.010,0,.0055,.010,7);m.tube([[0,.0,0],[.004,.006,0],[0,.011,0],[-.004,.006,0],[0,0,0]],.0007,4);m.T(0,-.010,0);
 if(k===0){B(0xb5803a);const P=[];for(let i=0;i<=22;i++){const t=i/22;P.push([max(.0005,.0185*pow(sin(min(1,t*1.02)*PI),.62)*(1+.10*sin(t*46))),-.062*(1-t)])}m.lathe(P,14);m.set(N.SNOW,0xf2f2ee);for(let i=0;i<14;i++){const a=i*2.4,t=.35+.6*i/14;m.sphere(cos(a)*.0175*pow(sin(t*PI),.6),-.062*(1-t)+.001,sin(a)*.0175*pow(sin(t*PI),.6),.0028,5)}}
 else if(k===1){B(0xe9e2cf);m.lathe([[0,-.060],[.0085,-.058],[.0075,-.03],[.0065,-.012]],12);B(0xb5241d);m.lathe([[.007,-.018],[.027,-.022],[.029,-.017],[.022,-.004],[.010,.001],[0,.002]],18);m.set(M.SMOOTH,0xf3efe4);for(let i=0;i<9;i++){const a=i*2.4,q=.008+.015*((i*.37)%1);m.sphere(cos(a)*q,-.004-.55*q*q/.022,sin(a)*q,.0026,6,.0014)}}
 else if(k===2){B(0xc98a3a);m.box(-.016,-.050,-.012,.016,-.020,.012,'xXyzZ',1);svetit(m,K,0xffc860,0,.55,()=>{for(const q of[-.007,.007])m.box(q-.0038,-.040,.0122,q+.0038,-.029,.0126,'Z',1)});m.set(N.SNOW,0xf2f3f4);for(const q of[-1,1])m.push().T(0,-.004,0).RZ(q*.72).box(q<0?-.026:-.001,-.0035,-.0155,q<0?.001:.026,.0015,.0155,'xXyYzZ',1),m.pop();B(0x8a3a2a);m.box(.007,-.012,-.004,.012,.003,.003,'xXYzZ',1);m.set(N.SNOW,0xf2f3f4);m.sphere(0,-.051,0,.020,10,.0045)}
 else if(k===3){B(0xc7a24a);m.push().T(0,-.027,0).RX(PI/2);m.lathe([[0,-.007],[.022,-.007],[.0265,-.003],[.0265,.003],[.022,.007],[.020,.0055]],22);m.set(M.SMOOTH,0xf3ecd8);m.lathe([[.0205,.0056],[0,.0058]],22);m.pop();m.set(M.SMOOTH,0x1a1713);for(let i=0;i<12;i++){const a=i/12*TAU;m.push().T(sin(a)*.0168,-.027+cos(a)*.0168,.0060).RZ(-a).box(-.0006,-.0018,0,.0006,.0018,.0004,'xXyYZ',1),m.pop()}for(const[a,l,w]of[[-.5236,.0135,.0007],[-.04,.0095,.0011]])m.push().T(0,-.027,.0066).RZ(-a).box(-w,-.002,0,w,l,.0004,'xXyYZ',1),m.pop()}
 else if(k===4){B(0xd6a92e);for(let i=0;i<9;i++)for(let j=0;j<11;j++){const t=i/8,r=.0125*pow(sin((.12+t*.80)*PI),.7),a=(j+(i%2)*.5)/11*TAU;m.sphere(cos(a)*r,-.055+t*.048,sin(a)*r,.0036,5)}B(0x3f7a3a);for(const a of[0,2.1,4.2])m.tube([[cos(a)*.004,-.060,sin(a)*.004],[cos(a)*.0155,-.040,sin(a)*.0155],[cos(a)*.0165,-.022,sin(a)*.0165]],t=>.0052*(1-t*.8),5)}
 else{const c=o.c??0x3a5f96;B(c);m.sphere(0,-.027,0,.027,16);m.set(N.SNOW,0xf2f3f4);m.push().T(0,-.027,0).lathe([[.0,-.0274],[.016,-.0224],[.0245,-.0126],[.0262,-.009]],16),m.pop();for(let i=0;i<7;i++){const a=i/7*TAU;B(0x2d5a3a);m.push().T(cos(a)*.0262,-.036,sin(a)*.0262).lathe([[.0036,0],[.0005,.013]],6),m.pop()}}
 m.pop()}
// бусы из стекляруса по точкам
const busy=(m,K,P,c=0xc9cdd2,sag=.03)=>{const Q=K.nit(P,sag,14),L=K.along(Q),n=round(L.L/.021);for(let i=0;i<n;i++){const p=L.at((i+.5)*L.L/n),q=L.at(min(L.L,(i+.5)*L.L/n+.004)),k=i%4;m.set(K.N.BALL,k===3?0xc4322a:c,1);if(k===3)m.sphere(...p,.0058,8);else{const d=q.map((v,j)=>v-p[j]),l=hypot(...d)||1,u=d.map(v=>v/l*.008);m.tube([p.map((v,j)=>v-u[j]),p.map((v,j)=>v+u[j])],.0027,6)}}};
// вырезанные из бумаги буквы на нитке: каждая на своём флажке. P — концы, читается со стороны +z
const GL={С:[[[.72,.78],[.5,.92],[.24,.78],[.18,.5],[.24,.22],[.5,.08],[.72,.22]]],Н:[[[.22,.06],[.22,.94]],[[.78,.06],[.78,.94]],[[.22,.5],[.78,.5]]],О:[[[.5,.92],[.24,.78],[.18,.5],[.24,.22],[.5,.08],[.76,.22],[.82,.5],[.76,.78],[.5,.92]]],В:[[[.22,.06],[.22,.94],[.58,.94],[.70,.82],[.68,.62],[.55,.53],[.22,.53]],[[.55,.53],[.74,.42],[.76,.2],[.6,.06],[.22,.06]]],Ы:[[[.14,.94],[.14,.06],[.44,.06],[.56,.18],[.56,.40],[.44,.52],[.14,.52]],[[.86,.06],[.86,.94]]],М:[[[.14,.06],[.18,.94],[.5,.36],[.82,.94],[.86,.06]]],Г:[[[.26,.06],[.26,.94],[.78,.94]]],Д:[[[.10,-.04],[.10,.14],[.90,.14],[.90,-.04]],[[.22,.14],[.38,.94],[.74,.94],[.76,.14]]]};
function bukvy(m,K,txt,a,b,o={}){const{h=.24,sag=.14,cs=[0xa8231f,0x1f4d3a,0xc79a2e,0xe9e3d3],w=h*.80}=o,Q=K.nit([a,b],sag,24),L=K.along(Q),n=txt.length,ry=Math.atan2(-(b[2]-a[2]),b[0]-a[0]);m.set(K.M.SMOOTH,0xd9cfb8);m.tube(Q,.0022,4);const st=min(w*1.16,L.L/(n+1));for(let i=0;i<n;i++){if(txt[i]===' ')continue;const s=L.L/2+(i-(n-1)/2)*st,p=L.at(s),q=L.at(s+.02),c=cs[i%cs.length],f=c===0xe9e3d3?0xa8231f:c===0xc79a2e?0x3a1512:0xf3ecdc;m.push().T(...p).RY(ry).RZ(Math.asin(Math.max(-1,min(1,(q[1]-p[1])/.02)))*.8).RX(.04*sin(i*3));m.set(K.M.SMOOTH,c);const P=[[-w/2,.004],[-w/2,-h],[0,-h*1.13],[w/2,-h],[w/2,.004]];m.fan(P,.001,1);m.fan(P,-.001,-1);m.set(K.M.SMOOTH,f);for(const S of GL[txt[i]]??[]){for(let e=0;e<S.length-1;e++){const x0=(S[e][0]-.5)*w*.78,y0=-h*.94+S[e][1]*h*.80,x1=(S[e+1][0]-.5)*w*.78,y1=-h*.94+S[e+1][1]*h*.80,l=hypot(x1-x0,y1-y0)||1,k=h*.052,X=(y1-y0)/l*k,Y=-(x1-x0)/l*k,ex=(x1-x0)/l*k*.7,ey=(y1-y0)/l*k*.7;m.fan([[x0+X-ex,y0+Y-ey],[x1+X+ex,y1+Y+ey],[x1-X+ex,y1-Y+ey],[x0-X-ex,y0-Y-ey]],.0022+e*.00006,1)}}m.pop()}}
// раскладная доска: мелом
function doska(m,K,x,y,z,ry){const{M}=K,w=.56,h=.98;m.push().T(x,y,z).RY(ry);for(const s of[1,-1]){m.push().T(0,h*.985,0).RY(s>0?0:PI).RX(-.17).T(0,-h,0);const z0=0;m.set(M.WOOD,0x7a5232);for(const q of[-1,1])m.rbox(q*w/2-(q>0?.035:0),0,z0-.010,q*w/2+(q>0?0:.035),h,z0+.014,.004,.4);for(const q of[.10,h-.035])m.rbox(-w/2+.035,q,z0-.010,w/2-.035,q+.035,z0+.014,.004,.4);m.set(M.SMOOTH,0x1b1d1e);m.box(-w/2+.03,.13,z0-.004,w/2-.03,h-.03,z0+.004,'zZ',.4);
  if(s>0&&A.nym0){const W=.47,H=W*62/356;m.set(M.ATLASLIT,[1,1,1],.10);for(let i=0;i<4;i++){const e=A['nym'+i];if(e)m.pic([-W/2,h-.20-i*.135-(i===3?.035:0),z0+.0046],[W,0,0],[0,H,0],e.r,.5)}m.set(M.SMOOTH,0xeceadf);// еловая ветка мелом
   for(let k=0;k<3;k++){const q=[-.17,0,.17][k];m.tube([[q-.055,.24+.01*k,z0+.0046],[q+.055,.255-.008*k,z0+.0046]],.0012,3);for(let j=0;j<7;j++)for(const e of[-1,1]){const X=q-.05+j*.0165;m.tube([[X,.24+.003*j,z0+.0046],[X-.012,.24+.003*j+e*.017,z0+.0046]],.0009,3)}}}m.pop()}m.set(M.METAL,0x8d9094);for(const q of[-1,1])m.tube([[q*(w/2-.01),h*.40,-.10],[q*(w/2-.01),h*.40,.10]],.0025,4);K.mishura(m,K.nit([[-w/2,h+.005,.0],[0,h+.012,.012],[w/2,h+.005,.0]],.03,6),.036,0xf2f5ff);m.pop()}
// ведёрко со льдом и шампанским, горлышко в серебре
function vedro(m,K,x,y,z,o={}){const{M,N}=K,R=K.rng(9);m.push().T(x,y,z);m.set(M.CHROME,0xd9dcdf);m.lathe([[.070,0],[.074,.004],[.092,.185],[.097,.190],[.092,.194],[.086,.186],[.080,.12]],26);for(const s of[-1,1])m.push().T(s*.094,.145,0).RZ(PI/2).tube(Array.from({length:10},(_,i)=>[cos(i/10*TAU)*.018,.004,sin(i/10*TAU)*.018]),.0035,6,true),m.pop();m.set(N.ICE,0xdcebf2);for(let i=0;i<20;i++){const a=R()*TAU,q=sqrt(R())*.070;m.push().T(cos(a)*q,.158+R()*.022,sin(a)*q).RY(R()*3).RX(R()*2);m.rbox(-.014,-.014,-.014,.014,.014,.014,.004,1);m.pop()}
 m.push().T(.012,.040,0).RZ(-.20);m.set(M.GLOSS,0x16301c);m.lathe([[0,0],[.040,0],[.0415,.10],[.036,.15],[.017,.205],[.0150,.25]],20);m.set(M.CHROME,0xdfe2e4);m.lathe([[.0165,.205],[.0165,.262],[.0185,.268],[.0185,.283],[.012,.292],[0,.294]],16);m.set(M.SMOOTH,0xefe9d8);m.lathe([[.0420,.060],[.0420,.115]],20,.4,2.8);m.pop();if(o.l!==0)K.lapa(m,[.05,.185,.05],[.12,.05,.05],{w:.7,iz:.013,droop:.2});m.pop()}
// долька сушёного апельсина с палочкой корицы на нитке
function apel(m,K,x,y0,z,n,sd){const R=K.rng(sd),{M}=K;let y=y0;m.set(M.SMOOTH,0xc9b48a);m.tube([[x,y0,z],[x,y0-.19*n-.08,z]],.0011,3);for(let i=0;i<n;i++){y-=.10+R()*.03;const r=.034+R()*.006;m.push().T(x,y,z).RY((R()-.5)*1.6).RX((R()-.5)*.1);for(const s of[1,-1]){m.push();if(s<0)m.RY(PI);const N=10;for(let k=0;k<N;k++){const a=k/N*TAU,b=(k+.90)/N*TAU,c=(a+b)/2,g=.8+R()*.4;m.set(M.EMIT,[.90*g,.36*g,.05],.17);m.fan([[cos(c)*r*.10,sin(c)*r*.10],[cos(a+.05)*r*.84,sin(a+.05)*r*.84],[cos(c)*r*.90,sin(c)*r*.90],[cos(b)*r*.84,sin(b)*r*.84]],.0016,1)}m.set(M.SMOOTH,0xd8a45a);m.fan(Array.from({length:20},(_,k)=>[cos(k/20*TAU)*r*.95,sin(k/20*TAU)*r*.95]),.0008,1);m.pop()}m.set(M.LEATHER,0xb5561a);m.tube(Array.from({length:22},(_,k)=>[cos(k/22*TAU)*r*.97,sin(k/22*TAU)*r*.97,0]),.0024,5,true);m.pop();y-=.09}m.set(M.WOOD,0x6a3a1c);m.push().T(x,y+.02,z).RZ(1.35+R()*.3).cyl(0,-.04,0,.0055,.08,7);m.pop()}
// ветка в банке: еловая лапа, пара игрушек
function vetka(m,K,x,y,z,h=.42,o={}){const{M}=K,R=K.rng(o.seed??3),jar=o.jar??1;m.push().T(x,y,z).RY(o.ry??0);if(jar){m.glass=true;m.set(M.GLASS,0xdfeef0,.30);m.lathe([[.036,0],[.040,.006],[.040,.088],[.034,.10],[.034,.116]],18);m.lathe([[.031,.116],[.031,.10],[.037,.086],[.037,.010]],18);m.glass=false;m.set(M.LIQUID,0xc9d6d2);m.lathe([[.0355,.008],[.0355,.062],[0,.063]],14)}
 const st=[[0,.012,0],[.02,.12,.004],[.05,h*.55,.01],[.075,h*.92,.02]];m.set(M.WOOD,0x5a4430);m.tube(st,t=>.0044*(1-t*.6),6);const Q=K.along(st),e=[];for(let i=0;i<15;i++){const s=Q.L*(.30+.70*i/15),p=Q.at(s),a=(i%2?1:-1)*(1.0+R()*.25),l=h*(.42-.20*i/15)*(.85+R()*.3),q=(R()-.5)*1.2,d=[sin(a)*l*cos(q)*.95+.03,l*(.42+R()*.22),sin(q)*l];K.lapa(m,p,d,{w:.74,iz:.015,droop:.26,mid:[p[0],p[1]-.12,p[2]],c:K.hex(0x2f4a2a).map(v=>v*(.8+R()*.4))});e.push([p[0]+d[0]*.86,p[1]+d[1]*.86-l*.20,p[2]+d[2]*.86])}K.lapa(m,Q.at(Q.L*.93),[.03,h*.25,.01],{w:.6,iz:.013,droop:.05});
 for(const[i,k]of(o.igr??[]).entries()){const p=e[(i*5+2)%e.length];m.set(M.SMOOTH,0xcfc6b0);m.tube([p,[p[0],p[1]-.018,p[2]]],.0006,3);igr(m,K,k,p[0],p[1]-.026,p[2],o.s??1,{ry:R()*6})}m.pop()}
// Дед Мороз из ваты и папье-маше, под ёлку; h — рост
function dedik(m,K,x,y,z,h=.32,ry=0){const{M,N}=K;m.push().T(x,y,z).RY(ry).S(h/.32);m.set(N.SNOW,0xf0eee6);m.sphere(0,.006,0,.115,18,.014);m.set(M.LEATHER,0xa02a24);m.lathe([[.078,.010],[.074,.05],[.058,.14],[.046,.19],[.030,.205]],22);m.set(N.SNOW,0xf3f1ea);m.push().T(0,.016,0).lathe([[.074,-.012],[.084,0],[.074,.014]],22),m.pop();m.tube([[0,.02,.080],[0,.10,.066],[0,.19,.044]],.0085,7);for(const s of[-1,1]){m.set(M.LEATHER,0xa02a24);m.tube([[s*.040,.182,.002],[s*.074,.140,.022],[s*.066,.112,.050]],.0165,9);m.set(N.SNOW,0xf3f1ea);m.sphere(s*.066,.112,.050,.0185,9,.012);m.set(M.LEATHER,0x2a3f6a);m.sphere(s*.063,.101,.058,.013,8)}m.set(M.SMOOTH,0xe0a58a);m.sphere(0,.232,.004,.031,14);m.set(M.SMOOTH,0xc9625a);m.sphere(0,.230,.035,.0062,7);m.set(M.SMOOTH,0x1d1a17);for(const s of[-1,1])m.sphere(s*.0115,.239,.0315,.0028,6);m.set(N.SNOW,0xf6f5f0);for(const s of[-1,1])m.sphere(s*.012,.247,.031,.006,6,.0028);m.push().T(0,.196,.032).RX(-.16).S(1,1.6,.55).sphere(0,0,0,.034,12),m.pop();for(const s of[-1,1])m.sphere(s*.012,.221,.034,.011,8,.006);m.set(M.LEATHER,0xa02a24);m.push().T(0,.252,0).lathe([[.031,0],[.027,.022],[.012,.036],[0,.038]],14),m.pop();m.set(N.SNOW,0xf3f1ea);m.push().T(0,.254,0).lathe([[.028,-.010],[.037,0],[.028,.010]],16),m.pop();m.set(M.WOOD,0x8a6a44);m.tube([[.075,.012,.064],[.072,.300,.056]],.0036,6);m.set(N.BALL,0xd9b25a,1);m.sphere(.072,.306,.056,.010,9);m.set(M.LEATHER,0x6a4a2a);m.push().T(-.088,.035,.02).S(1,1.05,.85).sphere(0,.012,0,.042,12),m.pop();m.pop()}
// валенки парой
const valenki=(m,K,x,y,z,ry,c=0x6d675f)=>{m.push().T(x,y,z).RY(ry);for(const s of[-1,1]){m.push().T(s*.075,0,0).RY(s*.12);m.set(K.M.LEATHER,c);m.lathe([[.050,.05],[.055,.12],[.058,.30],[.056,.335],[.050,.336],[.047,.30],[0,.28]],18);m.push().S(.92,1,1).T(0,.048,.055).sphere(0,0,0,.062,16,.050),m.pop();m.push().T(0,.045,-.01).sphere(0,0,0,.054,14,.046),m.pop();m.push().T(0,.042,.115).S(.95,.86,1.1).sphere(0,0,0,.050,14),m.pop();m.set(K.M.LEATHER,0x3a2c22);m.push().S(.92,1,1.72).T(0,0,.026).lathe([[.058,0],[.061,.010],[.056,.018]],20),m.pop();m.pop()}m.pop()};
// колпачок на пивной кран
const kolpachok=(m,K,x,y,z,s=1)=>{m.push().T(x,y,z).S(s);m.set(K.M.LEATHER,0xb01f1c);m.tube([[0,0,0],[.001,.016,.001],[.005,.029,.004],[.013,.034,.009]],t=>.0125*(1-t*.82),9);m.set(K.N.SNOW,0xf6f5f1);m.lathe([[.0125,-.004],[.0158,0],[.0125,.004]],10);m.sphere(.0145,.0325,.010,.0046,7);m.pop()};
// ёлка из пивных бутылок на трёх досках
function butylki(m,K,x,y,z){const{M,N}=K,b=(X,Y,Z,i)=>{m.push().T(X,Y,Z).RY(i*2.4);m.set(M.GLOSS,i%5===3?0x4a2a10:0x1f5a2c,1);m.lathe([[0,0],[.029,0],[.0305,.004],[.0305,.128],[.026,.150],[.0135,.182],[.0125,.226],[.0142,.229],[.0142,.236],[0,.237]],14);m.set(M.GOLD,[0xd9b25a,0xb3262a,0xdadde0][i%3]);m.lathe([[.0150,.226],[.0154,.236],[.012,.240],[0,.240]],12);m.pop()};m.push().T(x,y,z);const T=[[0,.215,9],[.262,.150,6],[.524,.085,3],[.786,0,1]];let k=0;for(const[Y,r,n]of T){if(n>1)for(let i=0;i<n;i++){const a=i/n*TAU+Y*3;b(cos(a)*r,Y,sin(a)*r,k++)}else b(0,Y,0,k++);if(Y<.7){m.set(M.WOOD,0xc79a62);const q=r*.90+.012;m.push().T(0,Y+.240,0).lathe([[0,0],[q,0],[q+.002,.010],[q,.020],[0,.0205]],26),m.pop()}}
 const P=[];for(let i=0;i<=46;i++){const t=i/46,a=t*TAU*3.2,r=lerp(.262,.05,t);P.push([cos(a)*r,.03+t*.93,sin(a)*r])}K.garland(m,P,{sag:0,step:.05,c:K.TEPLO,r:.0055,g:.05,b:K.RITM.sami,l:.55,le:9,R:3.2,drop:.0,wr:.0018});K.zvezda(m,0,1.085,0,.055,{c:0xe0a52a,f:1});m.pop()}
// ёлка из книг: корешками наружу, внизу большие, наверху карманные
function knigi(m,K,x,y,z,h=1.75){const{M}=K,R=K.rng(1880),C=[0x7a2a22,0x23384e,0x2f4a3a,0xe3d8c0,0xb5862e,0x18181a,0x8a4a3a,0x51606a,0xd6cdb9,0x3a5a3f,0x6a2f4a];m.push().T(x,y,z);let Y=0,k=0;while(Y<h){const t=Y/h,r=lerp(.52,.050,pow(t,.92)),n=max(1,round(r*TAU/.235)),th=lerp(.052,.026,t)*(.85+.3*R()),L=lerp(.30,.15,t);if(r<.09){for(let i=0;i<1;i++){m.push().T(0,Y,0).RY(R()*3);m.set(M.SMOOTH,C[R()*C.length|0]);m.box(-L*.36,0,-L*.5,L*.36,th,L*.5,'xXyYzZ',1);m.set(M.SMOOTH,0xeee6d3);m.box(-L*.34,.003,-L*.505,L*.365,th-.003,L*.505,'XzZ',1);m.pop()}}else for(let i=0;i<n;i++){const a=(i+(k%2)*.5)/n*TAU+(R()-.5)*.06,q=r-(R()*.018),w=min(L,r*.95),ln=.225*(.92+R()*.12)*min(1,.55+r);m.push().T(cos(a)*q,Y,sin(a)*q).RY(-a);const c=C[R()*C.length|0];m.set(M.SMOOTH,c);m.box(-w,th-.0035,-ln/2,0,th,ln/2,'YzZ',1);m.tube([[-.0035,th/2,-ln/2],[-.0035,th/2,ln/2]],th*.5,6);m.set(M.SMOOTH,0xe9e0cb);m.box(-w+.006,.0035,-ln/2+.004,-.006,th-.0035,ln/2-.004,'zZ',1);m.set(c===0xe3d8c0||c===0xd6cdb9?M.SMOOTH:M.GOLD,c===0xe3d8c0||c===0xd6cdb9?0x5a2a20:0xcfae62);for(const e of[-.30,.30])m.box(th*.40,th*.12,e*ln-.0016,th*.485,th*.88,e*ln+.0016,'XY',1);if(R()<.6)m.box(th*.42,th*.36,-ln*.14,th*.49,th*.64,ln*.14,'X',1);m.pop()}Y+=th+.0006;k++}
 const P=[];for(let i=0;i<=80;i++){const t=i/80,a=t*TAU*5.2,r=lerp(.555,.075,pow(t,.92));P.push([cos(a)*r,.05+t*(h-.04)-.02*sin(a*3),sin(a)*r])}K.garland(m,P,{sag:0,step:.075,c:K.TEPLO,r:.0075,g:.075,b:K.RITM.volna,wl:3,l:1.0,le:6,R:4.5,drop:.004,wr:.002});K.zvezda(m,0,h+.12,0,.10,{c:0xd9402c,f:1,l:.25});m.pop()}
// блестящий дождик: редкие нити
const dozhd=(m,K,a,b,n,len,sd=1)=>{const R=K.rng(sd);for(let i=0;i<n;i++){const t=(i+R()*.7)/n,x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t),z=lerp(a[2],b[2],t),l=len*(.55+R()*.6),c=R();m.set(K.M.CHROME,0xe3e7ea);const w=.0011,dx=cos(c*6)*w,dz=sin(c*6)*w,s=m.n;for(let k=0;k<=5;k++){const u=k/5,A=c*6+u*3;m.v(x-cos(A)*w+.004*sin(u*4+c*9),y-l*u,z-sin(A)*w,sin(A),.1,cos(A),0,u);m.v(x+cos(A)*w+.004*sin(u*4+c*9),y-l*u,z+sin(A)*w,sin(A),.1,cos(A),1,u)}for(let k=0;k<5;k++){const q=s+k*2;m.tri(q,q+1,q+3);m.tri(q,q+3,q+2);m.tri(q,q+3,q+1);m.tri(q,q+2,q+3)}}};
// бант и колпак побольше человеческого: для бюстов
const kolpak=(m,K,x,y,z,s,c1,c2,rz=.2)=>{m.push().T(x,y,z).RZ(rz).S(s);const n=26,L=12,C1=K.hex(c1),C2=K.hex(c2),o=m.n;m.set(K.M.GLOSS,c1);for(let i=0;i<=L;i++)for(let j=0;j<=n;j++){const t=i/L,a=j/n*TAU,r=.056*(1-t)+.0012;m.c=(j/n*6+t*2.4)%1<.42?C2:C1;m.v(cos(a)*r,t*.168,sin(a)*r,cos(a),.33,sin(a),a*.05,t*.17)}for(let i=0;i<L;i++)for(let j=0;j<n;j++){const k=o+i*(n+1)+j;m.tri(k,k+n+1,k+n+2);m.tri(k,k+n+2,k+1)}K.mishura(m,Array.from({length:27},(_,j)=>[cos(j/26*TAU)*.057,.002,sin(j/26*TAU)*.057]),.009,c2);const R=K.rng(3);for(let i=0;i<14;i++){const a=R()*TAU,q=R()*1.6-.6;K.mishura(m,[[0,.168,0],[cos(a)*.016,.168+q*.016,sin(a)*.016],[cos(a)*.024,.166+q*.022,sin(a)*.024]],.0035,c2)}m.pop()};
const sharf=(m,K,x,y,z,rx,rz,c,w=.02,len=.12)=>{const P=[];for(let i=0;i<=26;i++){const a=i/26*TAU*1.08+1.9;P.push([x+cos(a)*rx,y-.12*rx*sin(a),z+sin(a)*rz])}const e=P.at(-1);P.push([e[0],e[1]-len*.5,e[2]+.012],[e[0]+.005,e[1]-len,e[2]+.012]);K.mishura(m,P,w,c)};
const TX=[0xc4261c,0xd9a62e,0xd7dbe0];

// ─── «Хроники» ───
const hroniki=zal('hroniki',(m,K,{F,T,wall,solid,v})=>{const Y=F+1.121;
 // лапник над меловым меню, огоньки по верхней полке
 wall(3,5.35,()=>{const P=[];for(let i=0;i<=4;i++)P.push([-3.10+i*1.64,F+3.13,.09]);K.hvoya(m,P,{r:.058,sag:.10,toys:1,lights:1,c:K.TEPLO,tc:TX,l:.55});const Q=[];for(let i=0;i<=5;i++)Q.push([-3.05+i*1.28,F+1.895,.285]);K.garland(m,Q,{sag:.045,step:.105,r:.0065,g:.06,b:K.RITM.sami,l:.35,le:3.2,R:3.2,drop:.012,wr:.002})});
 // окна: снежинки; на подоконнике-стойке живая ёлка в ведре
 okno(m,K,[.6,2.55,F+1.0,F+3.0],4,11);okno(m,K,[6.35,9,F+1.35,F+3.0],5,23);
 K.elka(m,3.24,F+1.001,-.70,1.02,{gus:.78,pot:'vedro',toys:1.3,lights:.9,tc:[0xc4261c,0xd9a62e,0xd7dbe0,0x1f4f9a],star:0xd8301c,seed:8,l:.8,wd:.34});
 // стойка: мандарины, свечи, шампанское — подальше от компании у окна в зал
 miska(m,K,7.0,Y,-4.02,{ry:.7,seed:4});vedro(m,K,7.12,Y,-2.62);
 for(const[x,d,h]of[[6.86,3.60,.20],[6.96,3.68,.145],[7.05,3.58,.17]]){podsv(m,K,x,Y,-d);svecha(m,K,x,Y+.036,-d,h,.0105,{l:h===.20?.35:0})}
 podsv(m,K,6.74,Y,-8.1);svecha(m,K,6.74,Y+.036,-8.1,.17,.0105,{l:.3});
 for(const[x,d]of[[7.17,3.05],[7.23,3.15],[7.13,3.19]])glassware(m,x,Y,-d,'flute',0xe8d48a);
 // Некрасов: один в колпаке, другой в мишуре
 sharf(m,K,4.02,F+.93,-7.0,.105,.085,0xb01f22,.018,.09);kolpak(m,K,4.36,F+1.085,-7.12,1.0,0x1f4f9a,0xd9b25a,-.22);kolpak(m,K,6.98,F+1.535,-7.6,1.25,0xb3171c,0xe9c15a,.24);
 // свеча и веточка на каждом втором столике, огни вдоль вентиляции
 for(const i of[0,2,4]){const d=2.3+i*1.22;podsv(m,K,1.16,F+.753,-d+.02);svecha(m,K,1.16,F+.789,-d+.02,.13,.0105,{l:i===2?.3:0});K.lapa(m,[1.20,F+.762,-d-.02],[.13,.012,.05],{w:.7,iz:.013,droop:.05})}
 {const P=[];for(let d=1.0;d<9.3;d+=1.62)P.push([.56,T-.32,-d]);K.garland(m,P,{sag:.13,step:.15,r:.008,g:.085,c:K.TEPLO,b:K.RITM.volna,l:.5,le:2.8,R:4.2,drop:.018,wr:.0025})}
 // длинный зеркальный пояс — в мишуре, у люстр немного дождика
 wall(1,5.35,()=>{const P=[];for(let i=0;i<=5;i++)P.push([-3.6+i*1.44,F+2.085,.06]);K.mishura(m,K.nit(P,.10,9),.040,0xf2f5ff)});
 for(const[x,d,y]of[[3.35,4.0,2.62],[4.17,7.6,2.62]])for(let k=0;k<6;k++){const a=k/6*TAU;dozhd(m,K,[x+cos(a)*.24,F+y,-d+sin(a)*.24],[x+cos(a+.9)*.24,F+y,-d+sin(a+.9)*.24],4,.20,k+3)}
 doska(m,K,6.12,F,-1.42,-.50);solid(6.12,1.42,.24);
 // простенок над дверью: ветки и лента
 wall(2,4.95,()=>K.hvoya(m,[[-.72,F+2.98,.06],[0,F+3.04,.06],[.72,F+2.98,.06]],{r:.051,sag:.03,toys:1,lights:1,tc:TX,l:.3}))});

// ─── Redrum ───
const redrum=zal('redrum',(m,K,{F,T,wall})=>{// лампочки зигзагом под потолком, красные колпачки на кранах, ёлка из бутылок
 {const P=[[.35,T-.16,-1.6],[10.6,T-.16,-3.0],[.35,T-.16,-4.7],[10.6,T-.16,-6.3],[.35,T-.16,-7.9],[10.6,T-.16,-9.3]];for(let i=0;i<5;i++)K.garland(m,[P[i],P[i+1]],{sag:.30,step:.42,r:.021,g:.17,c:K.SOVOK,b:K.RITM.sami,l:.75,le:5.2,R:5.5,drop:.05,wr:.004,i:3.4})}
 wall(0,5.5,()=>{for(let i=0;i<24;i++){const x=-1.42+i*.1235;kolpachok(m,K,x,F+1.664,.104,1.0+.1*sin(i*2))}K.mishura(m,K.nit([[-1.55,F+3.18,.05],[-.5,F+3.18,.05],[.5,F+3.18,.05],[1.55,F+3.18,.05]],.10,9),.046,0xff4038);for(const s of[-1,1])K.garland(m,[[s*1.72,F+2.99,.32],[s*2.62,F+2.99,.32]],{sag:.03,step:.10,r:.0065,g:.06,l:.3,drop:.01,wr:.002})});
 bukvy(m,K,'С НОВЫМ ГОДОМ',[1.5,F+3.02,-8.55],[9.6,F+3.02,-8.55],{h:.27,sag:.20});
 okno(m,K,[5.0,8.7,F+.9,F+3.1],6,31);for(const[x,y,r,s]of[[1.2,2.62,.16,2],[2.2,2.30,.13,4],[3.1,2.72,.17,3],[3.8,2.42,.12,7]])naNitke(m,K,x,T-.02,F+y,-1.02,r,s,.4*sin(s));
 butylki(m,K,8.25,F+1.036,-.63);
 // на стойке: мандарины и свечи между лампами-грибами
 const at=t=>{const a=PI*(1-t);return[5.5+cos(a)*2.08,-11.65+sin(a)*1.50]},Y=F+1.137;{const p=at(.27);miska(m,K,p[0],Y,p[1],{ry:1.2,seed:7,c:0x20242a})}{const p=at(.76);vedro(m,K,p[0],Y,p[1])}for(const t of[.58,.60]){const p=at(t);podsv(m,K,p[0],Y,p[1]);svecha(m,K,p[0],Y+.036,p[1],t===.58?.18:.13,.0105,{l:t===.58?.35:0})}
 for(const[x,d,y]of[[2.45,3.75,.757],[6.1,3.7,.757],[8.6,2.7,.757],[3.0,7.6,1.062],[8.3,7.7,1.062]]){podsv(m,K,x+.08,F+y,-d+.05,0x8d9094);svecha(m,K,x+.08,F+y+.036,-d+.05,.12,.0105,{l:d<4?.28:.2});K.lapa(m,[x-.02,F+y+.010,-d-.04],[-.13,.012,-.05],{w:.7,iz:.013,droop:.05})}
 // обычная ёлка — в углу у цветка, со старыми пробками вместо шаров
 K.elka(m,10.28,F,-2.75,1.75,{gus:.78,pot:'krest',toys:1.1,lights:1,c:K.SOVOK,tc:[0xd9a62e,0xc4261c,0xdadde0],seed:15,l:1.4,wd:.30})});

// ─── винное место ───
const vino=zal('vino',(m,K,{F,T,wall,solid})=>{// тёплый свет, хвоя над полками, апельсины в окнах
 wall(0,4.9,()=>{const P=[];for(let i=0;i<=3;i++)P.push([-1.95+i*1.35,F+2.20,.12]);K.hvoya(m,P,{r:.054,sag:.09,toys:1,lights:1,tc:[0x6a1424,0xd9a62e,0xe3d8c0],l:.5})});
 for(const[a,b]of[[[.4,-1.0],[4.4,-5.0]],[[4.4,-1.0],[8.2,-5.0]],[[.4,-3.4],[2.6,-5.9]],[[7.4,-1.0],[9.2,-3.6]]])K.garland(m,[[a[0],F+2.62,a[1]],[b[0],F+2.62,b[1]]],{sag:.16,step:.19,r:.0085,g:.095,c:K.TEPLO,b:K.RITM.volna,l:.55,le:2.6,R:4,drop:.02,wr:.0025});
 let k=0;for(const[a,b]of[[1.15,2.2],[3.7,4.75],[6.5,7.55]])for(const t of[.18,.40,.62,.84]){apel(m,K,lerp(a,b,t),F+2.38,-.30,k%2?3:2,k+5);k++}
 K.elka(m,8.86,F,-4.35,1.45,{gus:.78,pot:'krest',toys:1,lights:1,tc:[0x6a1424,0xd9a62e,0xe3d8c0,0x8a5a2a],star:0xe0a52a,seed:21,l:1.1,wd:.33});solid(8.86,4.35,.34);
 // свечи в пустых бутылках вдоль окна
 for(const[x,d]of[[.62,.66],[3.05,.64],[5.60,.66],[8.05,.64]]){m.push().T(x,F+.487,-d);m.set(K.M.GLOSS,0x1c3a22);m.lathe([[0,0],[.036,0],[.037,.13],[.030,.17],[.0135,.22],[.0135,.27],[.0155,.272],[.0155,.284],[.010,.285]],16);m.set(K.M.SMOOTH,0xe9dfc8);const R=K.rng(x*50|0);for(let i=0;i<9;i++){const a=R()*TAU,l=.05+R()*.12;m.tube([[cos(a)*.015,.285,sin(a)*.015],[cos(a)*.0165,.285-l*.5,sin(a)*.0165],[cos(a)*(l>.1?.026:.0165),.285-l,sin(a)*(l>.1?.026:.0165)]],t=>.0028*(1-.35*t),5)}m.pop();svecha(m,K,x,F+.770,-d,.12,.0105,{l:.32,c:x>5?0x7a1a26:0xefe6d2})}
 miska(m,K,3.25,F+1.097,-4.48,{ry:2.2,seed:12,c:0xd9c9a8});vedro(m,K,6.62,F+1.097,-4.05,{l:0});K.lapa(m,[3.05,F+1.104,-4.22],[-.20,.02,.08],{w:.7,iz:.014,droop:.05});
 // венок из пробок над неоновой вывеской
 wall(1,2.7,()=>{m.push().T(0,F+2.43,.03);const R=K.rng(77);for(let i=0;i<78;i++){const a=i/26*TAU+R()*.15,r=.17+(i/26|0)*.022-.018*(i%2),e=a+PI/2+(R()-.5)*.9;m.push().T(cos(a)*r,sin(a)*r,.010+(i/26|0)*.012).RZ(e).RX((R()-.5)*.5);m.set(K.M.LEATHER,[0xc9a06a,0xb98a54,0xd8b684][i%3]);m.cyl(0,-.021,0,.0105,.042,8);m.set(K.M.SMOOTH,i%2?0x6a1424:0xcaa878);m.push().T(0,.0212,0).lathe([[.0104,0],[0,.0002]],8),m.pop();m.pop()}for(let i=0;i<5;i++){const a=i/5*TAU+.6;K.lapa(m,[cos(a)*.17,sin(a)*.17,.05],[cos(a+1.5)*.11,sin(a+1.5)*.11,.03],{w:.7,iz:.013,up:[0,0,1],droop:0,seg:2});}m.set(K.M.LEATHER,0x6a1424);for(const s of[-1,1]){m.push().T(0,-.18,.06).RZ(s*.35).sphere(s*.034,0,0,.034,9,.016),m.pop();m.tube([[0,-.18,.06],[s*.03,-.25,.05],[s*.045,-.32,.04]],.008,5)}m.sphere(0,-.18,.066,.014,8);m.pop()})});

// ─── «Фаренгейт 451» ───
const f451=zal('f451',(m,K,{F,T,wall,solid})=>{// огни по верху шкафов, вата между книгами, голова в мишуре
 wall(1,5.6,()=>{const P=[];for(let i=0;i<=6;i++)P.push([-4.15+i*1.383,F+2.255,.295]);K.garland(m,P,{sag:.10,step:.12,r:.0078,g:.08,c:K.TEPLO,b:K.RITM.volna,l:.55,le:2.8,R:3.8,drop:.016,wr:.002})});
 wall(3,7.1,()=>{const P=[];for(let i=0;i<=4;i++)P.push([-2.85+i*1.425,F+2.255,.295]);K.garland(m,P,{sag:.10,step:.12,r:.0078,g:.08,c:K.TEPLO,b:K.RITM.volna,l:.55,le:2.8,R:3.8,drop:.016,wr:.002})});
 wall(0,3.6,()=>{K.hvoya(m,[[-2.4,F+2.30,.20],[-.8,F+2.30,.20],[.8,F+2.30,.20],[2.4,F+2.30,.20]],{r:.054,sag:.06,toys:1,lights:.8,tc:TX,l:.4})});
 okno(m,K,[.7,3.4,1.05,2.7],5,41);okno(m,K,[4.2,7.2,1.05,2.7],6,52);vata(m,K,.72,3.38,.702,-.43,-.24,.045,3);vata(m,K,4.22,7.18,.702,-.43,-.24,.045,5);
 for(const[x,k]of[[1.1,3],[1.9,2],[2.8,0],[4.7,1],[5.6,5],[6.6,4]]){m.set(K.M.SMOOTH,0xcfc6b0);m.tube([[x,2.75,-.33],[x,1.62,-.33]],.0007,3);igr(m,K,k,x,1.62,-.33,1.5,{ry:x})}
 // ёлка у окна, где светлее; под ней Дед Мороз из ваты
 K.elka(m,3.72,F,-1.05,1.62,{gus:.78,pot:'krest',toys:1.2,lights:.9,c:K.TEPLO,tc:[0xc4261c,0x2a5fb0,0xd9a62e,0x2f8a4a,0xd7dbe0],star:0xd8301c,seed:33,mish:4,l:1.2,wd:.33});solid(3.72,1.05,.36);dedik(m,K,4.12,F+.007,-1.42,.30,.5);
 // гипсовая голова: колпак и мишура
 sharf(m,K,4.74,F+1.085,-4.85,.245,.225,0xc9ccd2,.036,.20);kolpak(m,K,4.70,F+1.86,-4.86,2.35,0xb3171c,0xe9c15a,.14);
 miska(m,K,8.34,F+.781,-2.78,{ry:.4,seed:14,k:.9});podsv(m,K,7.62,F+.781,-2.84);svecha(m,K,7.62,F+.817,-2.84,.15,.0105,{l:.35});
 // стопка подарочных книг, перевязанных шпагатом
 {const R=K.rng(5);for(const[x,d,n]of[[5.72,7.55,3],[3.72,8.35,4]]){let y=F+.90;m.push().T(x,y,-d).RY(.3);for(let i=0;i<n;i++){m.set(K.M.LEATHER,[0xa58a62,0xb79a70,0x9a7f58][i%3]);m.push().RY((R()-.5)*.1);m.box(-.085,i*.036,-.115,.085,i*.036+.034,.115,'xXyYzZ',1);m.pop()}const h=n*.036+.001;m.set(K.M.LEATHER,0xb3201c);m.box(-.006,-.001,-.118,.006,h,.118,'xXYzZ',1);m.box(-.088,-.001,-.006,.088,h,.006,'xXYzZ',1);for(const s of[-1,1])m.tube([[0,h,0],[s*.03,h+.022,.012],[s*.048,h+.006,.016],[0,h+.002,0]],.004,5);K.lapa(m,[0,h+.006,0],[.09,.014,-.05],{w:.7,iz:.012,droop:.05});m.pop()}}});

// ─── парадная ───
const par=zal('par',(m,K,{F,T,wall,solid,v})=>{// камин в лапнике, ёлка, ватный Дед Мороз и чьи-то валенки
 wall(1,2.75,()=>{K.hvoya(m,[[-.98,F+1.10,.44],[-.96,F+1.27,.36],[-.32,F+1.27,.40],[.32,F+1.27,.40],[.96,F+1.27,.36],[.98,F+1.10,.44]],{r:.058,sag:.10,toys:1,lights:1,tc:TX,l:.7});for(const[x,h]of[[-.38,.20],[-.28,.15],[.30,.17],[.40,.22]]){podsv(m,K,x,F+1.255,.13);svecha(m,K,x,F+1.291,.13,h,.0115,{l:h===.22||h===.20?.4:0,R:3})}for(const[x,k]of[[-.10,3],[.02,2],[.14,0]])igr(m,K,k,x,F+1.255+.088,.14,1.45,{ry:.2-x});K.mishura(m,K.nit([[-.86,F+2.86,.05],[0,F+2.95,.05],[.86,F+2.86,.05]],.10,10),.046,0xf2f5ff)});
 K.elka(m,1.02,F,-4.92,2.45,{gus:1,pot:'krest',toys:1.25,lights:1,c:K.RAZNO,tc:[0xc4261c,0x2a5fb0,0xd9a62e,0xd7dbe0,0x2f8a4a,0xb0508a],star:0xd8301c,seed:18,mish:4,l:2.0,wd:.32});solid(1.02,4.92,.62);vata(m,K,.55,1.62,F+.003,-5.35,-4.45,.05,4);dedik(m,K,1.55,F+.035,-4.42,.34,.4);
 valenki(m,K,.50,F+.006,-1.42,.9);valenki(m,K,.62,F+.006,-4.02,1.3,0x3f3b38);
 // огни по перилам и вокруг лампы
 for(const s of[0,1]){const x=s?v.W-.24:.24,P=[];for(let i=0;i<=5;i++)P.push([x,F+2.72+.02*(i%2),-.9-i*.86]);K.garland(m,P,{sag:.13,step:.15,r:.0085,g:.09,c:K.TEPLO,b:K.RITM.volna,l:.5,le:2.6,R:4,drop:.02,wr:.0025})}
 for(const[x,d,y,r,s]of[[1.7,2.0,3.3,.17,2],[3.9,2.5,3.0,.14,4],[2.3,3.8,3.55,.19,3],[3.6,4.3,3.25,.15,7],[1.9,5.3,3.0,.14,5]])naNitke(m,K,x,F+4.6,F+y,-d,r,s,.5*sin(s*2))});

// ─── «Подписные издания» ───
const podp={zone:'podp',world:'m',build(m,K){const v=K.V.podp,R=v.rooms;const room=(id,f)=>{const r=R[id];K.begin(m,'праздник podp '+id,{zone:'podp',room:id});m.push().T(v.x0+r.x0,0,-11-v.dz-r.d0);f(r.fl,r.top,r.x1-r.x0,r.d1-r.d0,(x,d,q)=>{const[X,Z]=K.toW(v,r.x0+x,r.d0+d);K.solid?.(X,Z,q)});m.pop()};
 room('big',(F,T,W,D,solid)=>{// ёлка из книг посреди зала, флажки над прилавком
  knigi(m,K,7.5,F,-4.35,1.95);solid(7.5,4.35,.62);
  bukvy(m,K,'С НОВЫМ ГОДОМ',[2.3,F+2.62,-11.22],[12.6,F+2.62,-11.22],{h:.30,sag:.16});
  for(const z of[-2.4,-6.9,-9.15])K.garland(m,[[.35,T-.55,z],[W/2,T-.55,z],[W-.35,T-.55,z]],{sag:.42,step:.24,r:.011,g:.12,c:K.TEPLO,b:K.RITM.volna,l:.8,le:4.6,R:6,drop:.03,wr:.003});
  miska(m,K,7.55,F+1.081,-12.22,{ry:.3,seed:6});podsv(m,K,7.12,F+1.081,-12.12);svecha(m,K,7.12,F+1.117,-12.12,.17,.011,{l:.35});
  for(const[x,d,y,r,s]of[[3.1,3.2,3.5,.20,2],[11.6,3.0,3.3,.17,4],[4.2,5.6,3.7,.22,3],[10.8,6.0,3.45,.18,7],[2.6,8.2,3.3,.16,5],[12.4,8.4,3.6,.20,8]])naNitke(m,K,x,T-.3,F+y,-d,r,s,.6*sin(s))});
 room('old',(F,T,W,D)=>{// огни по верху стеллажей и вокруг круглой кассы
  for(const x of[4.35,8.3,12.0]){const a=x<5?3.3:7.5,b=x<5?9.3:13.9;for(const s of[-1,1])K.garland(m,[[x+s*.36,F+2.50,-a],[x+s*.36,F+2.50,-(a+b)/2],[x+s*.36,F+2.50,-b]],{sag:.05,step:.15,r:.0085,g:.085,b:K.RITM.sami,l:.45,le:3.4,R:3.6,drop:.012,wr:.0025})}
  {const P=[];for(let i=0;i<=26;i++){const a=lerp(-.30,TAU-1.30,i/26);P.push([9.6+cos(a)*1.50,F+.955-.045*abs(sin(i*PI/2)),-3.75+sin(a)*1.50])}K.hvoya(m,P,{r:.05,toys:1,lights:1,tc:TX,l:.45})}
  K.elka(m,6.25,F+.72,-5.2,1.15,{gus:.78,pot:0,toys:1.1,lights:1,tc:TX,seed:44,l:.9,wd:.33});
  naNitke(m,K,2.6,T-.4,F+3.0,-4.2,.18,3,.3);naNitke(m,K,10.4,T-.4,F+3.2,-6.6,.2,5,-.4)});
 room('stair',(F,T,W,D)=>{// хвоя вдоль перил первого марша, снежинки под шарами
  K.hvoya(m,[[1.93,F+4.18,-3.6],[4.5,F+4.18,-3.6],[7.07,F+4.18,-3.6]],{r:.058,sag:.10,toys:1,lights:1,tc:TX,l:.7});for(const[x,d,y,r,s]of[[3.4,4.8,5.4,.22,2],[5.7,5.9,5.0,.18,4],[4.4,6.8,5.8,.24,3]])naNitke(m,K,x,F+8,F+y,-d,r,s,.5*sin(s));K.wreath(m,W/2,F+2.98,-.60,.0001,{toys:0,bow:0})});
 room('hall2',(F,T,W,D)=>{for(const z of[-3,-7.5])K.garland(m,[[.5,F+4.2,z],[W/2,F+4.2,z],[W-.5,F+4.2,z]],{sag:.40,step:.26,r:.011,g:.12,b:K.RITM.volna,l:.7,le:4.8,R:6,drop:.03,wr:.003})});
 room('kids',(F,T,W,D)=>{for(const z of[-3.2,-7.4])K.garland(m,[[.4,F+3.6,z],[W/2,F+3.6,z],[W-.4,F+3.6,z]],{sag:.35,step:.30,r:.016,g:.14,c:K.RAZNO,b:K.RITM.sami,l:.7,le:4.8,R:6,drop:.04,wr:.003});for(const[x,d,y,r,s]of[[4,4.4,2.9,.18,2],[8.4,3.4,3.1,.2,4],[11.4,6.2,2.8,.17,3],[6.2,8.0,3.0,.2,7]])naNitke(m,K,x,F+4.4,F+y,-d,r,s,.5*sin(s))})}};

// ─── музей ОБЭРИУ: очень сдержанно ───
const AL=.0147,FL=12.1,MX=7000;// места стоят в мире со сдвигом MX, см. mesto_nav.js
const oberiu={zone:'p:oberiu',world:'p:oberiu',build(m,K){const in_=(id,f)=>{K.begin(m,'праздник '+id,{zone:'p:oberiu'});m.push().T(MX,0,0).RY(-AL);f();m.pop()};
 in_('gost',()=>{// на рояле — ничего; маленькая ёлка на полу у среднего окна, вата вместо снега
  K.elka(m,-14.28,FL,1.28,1.30,{gus:.78,pot:'krest',toys:0,lights:.35,c:K.TEPLO,star:0,seed:27,l:.55,wd:.34,b:K.RITM.svecha});vata(m,K,-14.62,-13.94,FL+.002,.98,1.58,.045,2);const R=K.rng(1927);for(let i=0;i<17;i++){const t=.10+i/17*.78,a=i*2.4,r=1.30*.34*pow(1-t,.86)*.95;const x=-14.28+cos(a)*r,z=1.28+sin(a)*r,y=FL+1.30*(.09+.91*t)-.03;igr(m,K,[0,5,2,4,3,1,5][i%7],x,y,z,1.05+.15*R(),{ry:R()*6,c:[0x3a5f96,0x9a4a3a,0x7f8f6a][i%3]})}busy(m,K,[[-14.62,FL+.62,1.55],[-14.28,FL+.70,1.66],[-13.98,FL+.78,1.48]],0xc9cdd2,.05);
  // звезда из фольги, чуть набок
  m.push().T(-14.27,FL+1.33,1.28).RZ(.14);K.zvezda(m,0,0,0,.052,{c:0xb9a26a,f:0});m.pop();dedik(m,K,-13.86,FL+.035,1.62,.24,.3)});
 in_('vved',()=>{// окно Введенского: вата между рамами, игрушки на нитках
  vata(m,K,-22.08,-21.08,FL+.742,.36,.51,.05,7);for(const[x,k,y]of[[-21.93,0,1.62],[-21.72,3,1.40],[-21.50,2,1.70],[-21.27,5,1.48]]){m.set(K.M.SMOOTH,0xd6cdb8);m.tube([[x,FL+2.98,.47],[x,FL+y,.47]],.0007,3);igr(m,K,k,x,FL+y,.47,1.15,{ry:x*3})}vetka(m,K,-21.24,FL+.742,.66,.36,{igr:[5,0],seed:4,ry:2.4})});
 in_('stol',()=>{vata(m,K,-19.68,-18.77,FL+.742,.36,.51,.045,9);vata(m,K,-18.04,-17.13,FL+.742,.36,.51,.045,11);for(const[x,k,y]of[[-19.45,5,1.5],[-19.05,4,1.72],[-17.80,1,1.66],[-17.38,0,1.44]]){m.set(K.M.SMOOTH,0xd6cdb8);m.tube([[x,FL+2.98,.47],[x,FL+y,.47]],.0007,3);igr(m,K,k,x,FL+y,.47,1.15,{ry:x*3})}})}};

// ─── «Полторы комнаты»: вата на подоконнике, старые игрушки и ветка в банке ───
const Y=5.2,Ps=(s,d)=>[82.2-.9972*s+.0752*d,-6.2+.0752*s+.9972*d];
const poltory={zone:'p:poltory',world:'p:poltory',build(m,K){const win=(id,s,f)=>{const d=-.4+.42,a=Ps(s+.55,d),b=Ps(s-.55,d);K.begin(m,'праздник '+id+s,{zone:'p:poltory'});m.push().T(MX+a[0],Y+.95,a[1]).RY(Math.atan2(-(b[1]-a[1]),b[0]-a[0]));f();m.pop()};
 win('bol',15.1,()=>{vata(m,K,.08,1.02,.002,.07,.20,.040,3);for(const[x,k]of[[.20,5],[.33,0],[.62,3],[.78,2]])igr(m,K,k,x,.098,.135,1.25,{ry:.3-x*.5});vetka(m,K,.92,.004,.15,.44,{igr:[5,0,1],seed:6,ry:2.7});busy(m,K,[[.14,.052,.19],[.5,.050,.205],[.8,.055,.19]],0xc9cdd2,.0)});
 win('pol',9.7,()=>{vata(m,K,.08,1.02,.002,.07,.20,.040,5);for(const[x,k]of[[.24,1],[.46,2],[.80,5]])igr(m,K,k,x,.098,.135,1.25,{ry:.3-x*.5});dedik(m,K,.63,.026,.135,.20,.1)})}};
export const parts=[hroniki,redrum,vino,f451,par,podp,oberiu,poltory];
export {svecha,snezh,miska};
