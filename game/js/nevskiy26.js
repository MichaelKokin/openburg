// ─── Невский, 26: белый дом рядом с Домом Зингера. Размеры и лепнина сняты с панорам Гугла 2018 и 2025 годов ───
// Стена строится в своих осях, метры: x вдоль стены слева направо, если стоять перед домом, y вверх, z на улицу
import {M,lerp,rng} from './mesh.js';import {bukvy,list} from './zinger_niz.js';import {kont,lic,bok,pole,ugly,tyaga,ramka,veer,zav,gir,steklo,rama} from './fasady.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,hyp=Math.hypot,abs=Math.abs,max=Math.max,min=Math.min;
const WL=0xcac2ae,TR=0xe0dccf,NZ=0x95928a,BR=0x352b24,DR=0x614831,SL=0x5a5250,GL=-.2;
// точка на выпрямленном снимке стены (40 точек на метр) → метры от её середины
const X=p=>p/40-14.35;
const LOW=[[87,165],[230,363],[418,552],[612,690],[752,877],[937,1065]].map(a=>a.map(X)),UP=[128,256,348,440,527,650,772,863,953,1045].map(X),
 PIL=[[-13.4,-12.56],[-9.68,-9.05],[-.42,.45],[3.08,3.97],[12.92,13.6]],KR=[288,380,471,818,912,1008].map(X);
// ── окна ──
// третий этаж: прямой наличник, резной фриз, карниз на двух консолях
function okno3(m,x,R){const r=.58,a=r+.26,y0=10.62,y1=12.9;steklo(m,x,r,y0,y1,GL,R);rama(m,x,r,y0,y1,BR);m.set(M.PLASTER,TR);const A=kont(x,r,y0,y1),B=kont(x,a,y0,y1+.26);lic(m,A,B,.07);bok(m,A,.07,GL);bok(m,B,.07,0,-1);ramka(m,x-a+.07,y0,x+a-.07,y1+.19,.05,.1);m.box(x-a-.06,10.48,0,x+a+.06,y0,.17,'xXyYZ',9);
 for(const e of[-1,1]){m.box(x+e*.75-.1,13.18,0,x+e*.75+.1,13.72,.17,'xXyZ',9);zav(m,x+e*.2,13.42,.03,.12,e>0?1:0,e*-1.7,1,.028)}veer(m,x,13.3,0,.12,.88,5,.03,.3,.07,.08);veer(m,x,10.28,0,0,1,4,.04,.42,.07,.05)}
// четвёртый: арка с жгутом, гирлянда по дуге и разорванный сандрик с завитками
function okno4(m,x,R,y0=14.98,balk){const r=.575,b=.86,yc=16.5;steklo(m,x,r,y0,yc+r,GL,R);const c=balk?DR:BR;m.set(M.SMOOTH,c);lic(m,kont(x,r-.065,y0,yc,r-.065),kont(x,r,y0,yc,r),GL+.06);bok(m,kont(x,r-.065,y0,yc,r-.065),GL+.06,GL);m.box(x-.04,y0,GL,x+.04,yc+r-.05,GL+.06,'xXZ',9);m.box(x-r+.06,yc-.05,GL,x+r-.06,yc+.02,GL+.055,'yYZ',9);
 m.set(M.PLASTER,TR);const A=kont(x,r,y0,yc,r),B=kont(x,b,y0,yc,b);lic(m,A,B,.06);bok(m,A,.06,GL);bok(m,B,.06,0,-1);m.tube(kont(x,.76,y0,yc,.76,9).map(p=>[...p,.065]),.045,4);
 if(!balk){m.box(x-b-.04,y0-.1,0,x+b+.04,y0,.15,'xXyYZ',9);ramka(m,x-b+.04,14.48,x+b-.04,14.86,.06,.07);veer(m,x,14.6,0,0,1,4,.04,.44,.07,.05)}
 veer(m,x,yc,0,.95,.05,13,.87,.25,.085,.09);for(const e of[-1,1]){gir(m,[[x+e*1.0,16.95,.04],[x+e*1.03,16.6,.05],[x+e*1.0,16.15,.03]],.06,4)}
 // сандрик; над балконной дверью его нет, там плита верхнего балкона
 if(balk)return;const y=17.98;for(const e of[-1,1]){m.box(x+e*.74-.27,y,0,x+e*.74+.27,y+.11,.19,'xXyYZ',9);m.push().T(x+e*1.0,y+.11,0).RZ(e>0?PI-.42:.42);m.box(0,e>0?-.1:0,0,.62,e>0?0:.1,.19,'xXyYZ',9);m.pop();zav(m,x+e*.15,y+.36,.07,.13,e>0?.9:.1,e*1.8,1,.032);veer(m,x+e*.62,y-.12,0,e>0?1.7:1.3,e>0?1.35:1.65,3,.02,.27,.07,.08)}
 {const P=kont(x,.40,y+.34,y+.36,.27,6),Q=kont(x,.52,y+.34,y+.36,.39,6);lic(m,P,Q,.19);bok(m,P,.19,0);bok(m,Q,.19,0,-1)}}
// пятый: пологая арка с ушами, раковина с ветками, подоконник на двух консолях
function okno5(m,x,R,y0=19.15,balk){const r=.55,a=.79,yc=20.8,ry=.2;steklo(m,x,r,y0,yc+ry,GL,R);m.set(M.SMOOTH,balk?DR:BR);lic(m,kont(x,r-.06,y0,yc,ry-.03),kont(x,r,y0,yc,ry+.03),GL+.06);bok(m,kont(x,r-.06,y0,yc,ry-.03),GL+.06,GL);m.box(x-.04,y0,GL,x+.04,yc+ry,GL+.06,'xXZ',9);
 m.set(M.PLASTER,TR);const A=kont(x,r,y0,yc,ry),B=kont(x,a,y0,yc+.02,ry+.04);lic(m,A,B,.07);bok(m,A,.07,GL);bok(m,B,.07,0,-1);
 if(!balk){m.box(x-a-.1,y0-.15,0,x+a+.1,y0,.19,'xXyYZ',9);for(const e of[-1,1])m.box(x+e*.72-.1,y0-.42,0,x+e*.72+.1,y0-.15,.13,'xXyZ',9)}
 veer(m,x,21.16,.03,.08,.92,5,.04,.36,.095,.13);m.sphere(x,21.2,.08,.09,6);for(const e of[-1,1]){m.push().T(x+e*.28,21.24,0);for(let i=0;i<4;i++){m.push().T(e*.15*i,-.035*i*i*.5,0);list(m,(e>0?.16-.12*i:.84+.12*i)*PI,.0,.30-.02*i,.07,.01,.08,.03);m.pop()}m.pop();gir(m,[[x+e*.93,20.75,.04],[x+e*.94,20.3,.04],[x+e*.93,19.7,.02]],.052,3)}}
// ── лепнина ──
function kartush(m,x,y,s=1){m.push().T(x,y,.03).S(s);m.set(M.PLASTER,TR);m.push().S(.25,.36,.075);m.sphere(0,0,.3,1,9);m.pop();m.tube(Array.from({length:12},(_,i)=>{const a=i/12*2*PI;return[cos(a)*.31,sin(a)*.42,.05]}),.055,4,true);
 for(const e of[-1,1]){zav(m,e*.27,.50,.08,.17,e>0?1.1:-.1,e*-1.9,1,.045);zav(m,e*.27,-.44,.06,.14,e>0?.9:.1,e*1.8,1,.038);m.push().T(e*.33,.1,0);for(let i=0;i<4;i++)list(m,(e>0?.42-.3*i:.58+.3*i)*PI,.03,.27,.075,.01,.1,.03);m.pop()}
 veer(m,0,.52,.06,.18,.82,5,.03,.36,.09,.13);veer(m,0,-.42,.02,1.28,1.72,3,.02,.40,.09,.08);m.pop()}
function feston(m,x,w=1){m.set(M.PLASTER,TR);m.box(x-.52*w,4.70,0,x+.52*w,4.86,.13,'xXyZ',9);veer(m,x,4.68,.05,1.06,1.94,7,.04,.50*w,.095,.10);for(const e of[-1,1]){gir(m,[[x+e*.05,4.64,.10],[x+e*.27*w,4.36,.12],[x+e*.48*w,4.62,.1]],.05,4);gir(m,[[x+e*.50*w,4.62,.08],[x+e*.51*w,4.3,.07],[x+e*.50*w,3.86,.04]],.05,3)}}
// кронштейн под карнизом
function kron(m,x,w){const P=[[.05,21.02],[.13,21.0],[.2,21.12],[.2,21.38],[.3,21.62],[.52,21.76],[.7,21.86],[.7,22.04]];m.set(M.PLASTER,TR);tyaga(m,x-w/2,x+w/2,P,{c0:1,c1:1,t:9});veer(m,x,21.06,.03,1.25,1.75,3,.0,.3,.08,.07);if(w>.5)for(const e of[-1,1])zav(m,x+e*w*.26,21.6,.33,.12,.5,e*-1.7,1,.035);else zav(m,x,21.58,.3,.1,.5,1.7,1,.03)}
// женская фигура под балконом: руки за головой, вниз уходит гирлянда
function germa(m,x){m.set(M.PLASTER,TR);m.box(x-.32,10.46,0,x+.32,10.86,.24,'xXYZ',9);m.push().T(x,0,.13);m.push().S(1,1,.7);m.lathe([[.13,10.86],[.16,11.3],[.21,11.9],[.225,12.2],[.19,12.42],[.22,12.62],[.25,12.8],[.18,12.94],[.075,13.0],[.07,13.1]],9);m.pop();for(const e of[-1,1]){m.sphere(e*.095,12.72,.13,.078,6);m.tube([[e*.2,12.88,.03],[e*.37,13.08,.06],[e*.33,13.3,.04],[e*.1,13.34,-.02]],t=>.058-.016*t,6)}
 m.sphere(0,13.2,.07,.105,8,.135);m.push().T(0,13.24,.02);m.sphere(0,0,0,.14,7,.13);m.pop();gir(m,[[.0,12.36,.15],[.05,11.9,.18],[-.03,11.4,.16],[.0,10.95,.12]],.075,6);m.pop();m.box(x-.36,13.4,0,x+.36,13.72,.42,'xXyZ',9)}
// рустованная лопатка: камни через шов
function rust(m,x0,x1,y0,y1,z=.12){const n=Math.round((y1-y0)/.46),h=(y1-y0)/n,P=[];for(let i=0;i<n;i++){const y=y0+h*i;P.push([z-.05,y],[z,y+.05],[z,y+h-.02],[z-.05,y+h])}m.set(M.PLASTER,TR);tyaga(m,x0,x1,P,{t:9});m.quad([x0,y0,0],[0,0,z-.02],[0,y1-y0,0],3);m.quad([x1,y0,z-.02],[0,0,.02-z],[0,y1-y0,0],3)}
// балкон: плита, балясины, перила
function balkon(m,x0,x1,y,w,h=.86,k=0){m.set(M.PLASTER,TR);tyaga(m,x0,x1,[[0,y-.34],[w*.5,y-.3],[w*.8,y-.2],[w,y-.16],[w,y]],{c0:1,c1:1,k0:k,k1:k});m.box(x0-k*w,y-.01,0,x1+k*w,y,w,'Y',2);const n=Math.round((x1-x0+2*k*w)/.235),pr=[[.045,0],[.03,.07],[.066,.24],[.032,.44],[.045,.58]],b=(x,z)=>{m.push().T(x,y+.08,z);m.lathe(pr,5);m.pop()};
 m.box(x0-k*w,y,w-.2,x1+k*w,y+.08,w-.04,'xXzYZ',3);m.box(x0-k*w-.03,y+.66,w-.23,x1+k*w+.03,y+h-.06,w-.01,'xXyYzZ',3);for(let i=0;i<=n;i++){const x=lerp(x0-k*w+.1,x1+k*w-.1,i/n);if(i===0||i===n)m.box(x-.1,y,w-.22,x+.1,y+.68,w-.02,'xXzZ',9);else b(x,w-.12)}
 if(!k)for(const e of[0,1]){const x=e?x1-.12:x0+.12,q=Math.round((w-.25)/.24);m.box(x-.08,y,0,x+.08,y+.08,w-.2,'xXY',9);m.box(x-.11,y+.66,0,x+.11,y+h-.06,w-.2,'xXyY',9);for(let i=0;i<q;i++)b(x,.1+i*.24)}}
// ── низ ──
const RUS=(()=>{const P=[];for(let i=0;i<5;i++){const y=1.1+i*.55;P.push([.03,y],[.06,y+.035],[.06,y+.53],[.03,y+.55])}return P})();
// доска вывески со срезанными углами
function vyveska(m,x0,x1,t,h=.34,c=0x26211d){const y0=3.84,y1=4.82,d=.09,k=.26,O=[[x0,y0],[x0,y1],[x0,y1],[x1,y1],[x1,y1],[x1,y0],[x1,y0],[x0,y0],[x0,y0]],I=[[x0+d,y0+d+k],[x0+d,y1-d-k],[x0+d+k,y1-d],[x1-d-k,y1-d],[x1-d,y1-d-k],[x1-d,y0+d+k],[x1-d-k,y0+d],[x0+d+k,y0+d],[x0+d,y0+d+k]];m.set(M.PLASTER,TR);lic(m,I,O,.1);bok(m,I,.1,.04);bok(m,O,.1,0,-1);m.set(M.SMOOTH,0xe9e6de);const s=m.n,cx=(x0+x1)/2,cy=(y0+y1)/2;m.v(cx,cy,.045,0,0,1,0,0);for(const[x,y]of I)m.v(x,y,.045,0,0,1,x-cx,y-cy);for(let i=0;i<I.length-1;i++)m.tri(s,s+2+i,s+1+i);
 if(t){m.set(M.SMOOTH,c);bukvy(m,t,cx,cy-h/2,h,.075,.2,.66)}}
// витрина: светлая деревянная рама, стекло, за ним лавка; dv: 1 — дверь справа, −1 слева
function vitrina(m,x0,x1,R,dv=0,c=DR){const y0=.62,y1=3.78,z=-.26,f=.1;m.set(M.PLASTER,TR);bok(m,[[x0,y0-.72],[x0,y1],[x1,y1],[x1,y0-.72]],.06,z);
 let a=x0,b=x1;if(dv){const d0=dv>0?x1-.98:x0,d1=dv>0?x1:x0+.98,xc=(d0+d1)/2;dv>0?b=d0:a=d1;steklo(m,xc,.49,.05,2.62,z,R,1);steklo(m,xc,.49,2.7,y1,z,R,1);rama(m,xc,.49,.02,2.66,c,z,.13,0);rama(m,xc,.49,2.62,y1,c,z,.09,0);m.box(d0+.1,.05,z,d1-.1,.62,z+.05,'YZ',9);m.set(M.CHROME,0xb9a06a);m.tube([[xc+dv*.3,1.0,z+.1],[xc+dv*.3,1.45,z+.1]],.014,5)}
 const xc=(a+b)/2,r=(b-a)/2;steklo(m,xc,r,y0,y1,z,R,1);rama(m,xc,r,y0,y1,c,z,f,0);m.set(M.SMOOTH,c);m.box(a,y0-.1,z,b,y0+.02,.1,'xXyYZ',9);m.set(M.STONE,NZ);m.box(a,-.12,z,b,y0-.1,.08,'xXYZ',1.6)}
// окна второго этажа: тёмная широкая рама, посередине столб с капителью
function kontora(m,x0,x1,R){const y0=5.42,y1=8.46,z=-.22,w=x1-x0,xc=(x0+x1)/2;m.set(M.PLASTER,TR);bok(m,kont(xc,w/2,y0,y1),.05,z);m.set(M.STONE,NZ);m.box(x0,y0-.1,z,x1,y0,.12,'YZ',9);const two=w>2.4,P=two?[[x0+.2,xc-.2],[xc+.2,x1-.2]]:[[x0+.2,x1-.2]];for(const[a,b]of P)steklo(m,(a+b)/2,(b-a)/2,y0+.12,y1-.28,z,R);
 m.set(M.WOOD,BR);m.box(x0,y0,z,x0+.2,y1,z+.12,'XZ',3);m.box(x1-.2,y0,z,x1,y1,z+.12,'xZ',3);m.box(x0+.2,y1-.28,z,x1-.2,y1,z+.12,'yZ',3);m.box(x0+.2,y0,z,x1-.2,y0+.12,z+.12,'YZ',3);if(two){m.box(xc-.2,y0+.12,z,xc+.2,y1-.28,z+.14,'xXZ',3);m.box(xc-.24,y1-.5,z,xc+.24,y1-.4,z+.19,'xXyYZ',9);m.box(xc-.24,y0+.12,z,xc+.24,y0+.4,z+.18,'xXYZ',9)}}
// дверь на лестницу: песчаник с портретом на щите, кованые створки
function podezd(m,x0,x1){const xc=(x0+x1)/2,z=-.42,r=(x1-x0)/2-.06;m.set(M.STONE,SL);bok(m,[[x0,-.1],[x0,3.0],[x1,3.0],[x1,-.1]],.06,z);m.box(x0-.02,3.0,0,x1+.02,4.9,.09,'xXyYZ',1.2);ramka(m,x0+.1,3.12,x1-.1,3.68,.05,.12);ramka(m,xc-.46,3.86,xc+.46,4.78,.05,.13);
 m.push().T(xc,4.3,.09);m.push().S(.30,.36,.07);m.sphere(0,0,.2,1,10);m.pop();m.sphere(0,.13,.1,.105,8,.13);m.push().S(1,.62,.45);m.sphere(0,-.22,.2,.22,8);m.pop();m.pop();for(const e of[-1,1])zav(m,xc+e*.72,4.55,.1,.16,e>0?.9:.1,e*1.8,1,.04);m.set(M.PLASTER,TR);veer(m,xc,4.9,.12,.1,.9,5,.04,.3,.09,.12);for(const e of[-1,1])zav(m,xc+e*.24,4.98,.13,.12,e>0?1.1:-.1,e*-1.8,1,.035);
 m.set(M.STONE,NZ);m.box(x0,-.12,z-.1,x1,.13,.2,'xXYZ',1.5);
 for(const e of[-1,1]){const c=xc+e*r/2;m.set(M.WIN,[.4,.3,.2],.2);m.quad([c-r/2,.13,z],[r,0,0],[0,2.87,0],9,[-r/2,0]);rama(m,c,r/2,.13,2.98,0x231b18,z,.1,0);m.set(M.SMOOTH,0x231b18);m.box(c-r/2+.08,.2,z,c+r/2-.08,.95,z+.05,'YZ',9);m.set(M.METAL,0x15130f);for(const q of[-.26,-.13,.13,.26])m.tube([[c+q,.95,z+.09],[c+q,2.86,z+.09]],.011,4);for(const y of[1.25,2.45])for(const g of[-1,1])zav(m,c+g*.1,y,z+.09,.11,.5,g*1.7,1,.013);m.tube(Array.from({length:12},(_,i)=>[c+cos(i/6*PI)*.12,1.86+sin(i/6*PI)*.26,z+.09]),.012,4,true)}}
// часы на углу: чёрный обод, белый циферблат на две стороны, кованый кронштейн
function chasy(m,x){m.push().T(x,4.42,.98);m.set(M.METAL,0x15161a);m.push().RZ(PI/2);m.lathe([[.36,-.1],[.43,-.11],[.45,-.05],[.45,.05],[.43,.11],[.36,.1]],18);m.pop();for(const e of[-1,1]){m.push().RY(e*PI/2).T(0,0,.085);m.set(M.SMOOTH,0xf1eee4);const s=m.n;m.v(0,0,0,0,0,1,0,0);for(let i=0;i<=18;i++)m.v(cos(i/9*PI)*.37,sin(i/9*PI)*.37,0,0,0,1,cos(i/9*PI),sin(i/9*PI));for(let i=0;i<18;i++)m.tri(s,s+1+i,s+2+i);m.set(M.SMOOTH,0x15161a);for(let i=0;i<12;i++){m.push().RZ(i/6*PI);m.quad([-.012-(i%3?0:.008),.255,.004],[.024+(i%3?0:.016),0,0],[0,.08,0],9);m.pop()}for(const[a,l,w]of[[-55,.2,.03],[-300,.29,.022]]){m.push().RZ(a*PI/180);m.quad([-w/2,-.05,.008],[w,0,0],[0,l+.05,0],9);m.pop()}m.pop()}
 m.set(M.METAL,0x15161a);m.pop();m.tube([[x,5.02,.02],[x,5.02,1.0],[x,4.86,1.0]],.022,5);for(const[y,z,r,a,k]of[[4.86,.3,.17,.5,1.8],[4.78,.62,.12,.4,-1.8],[5.2,.35,.15,-.5,-1.8],[5.16,.7,.11,1.5,1.7]]){m.push().T(x,y,z).RY(-PI/2);zav(m,0,0,0,r,a,k,1,.016);m.pop()}}
// ── вся стена ──
const POYAS=[[.05,4.86],[.12,4.88],[.12,4.96],[.2,5.03],[.28,5.09],[.28,5.2],[.0,5.32]],KAR=[[0,9.42],[.05,9.42],[.05,9.53],[.1,9.58],[.2,9.65],[.36,9.71],[.36,9.83],[.42,9.89],[.42,9.96],[.03,10.06],[.03,10.12]],POLKA=[[0,13.72],[.06,13.74],[.06,13.88],[.16,14.0],[.28,14.06],[.28,14.19],[.0,14.4]],
 VERH=[[0,21.96],[.08,21.96],[.08,22.04],[1.2,22.08],[1.2,22.2],[1.27,22.25],[1.27,22.36],[1.34,22.4],[1.34,22.47],[.1,22.72]];
const sdv=(P,d)=>P.map(([z,y])=>[z+d,y]);
function verhi(m,x0,x1,cols,pil,R,balk){const V=q=>cols.map(q),L=pil.map(([a,b])=>[a,b,0,99]);m.set(M.PLASTER,WL);
 pole(m,x0,x1,10.12,13.74,[...V(x=>[x-.84,x+.84,10.62,13.16]),...L]);pole(m,x0,x1,14.38,18.2,[...V(x=>[x-.86,x+.86,x===balk?14.3:14.98,17.36]),...L]);pole(m,x0,x1,18.2,22.0,[...V(x=>[x-.79,x+.79,x===balk?18.0:19.15,21.04]),...L]);for(const x of cols){ugly(m,x,.86,16.5,.86);ugly(m,x,.79,20.82,.24)}
 for(const x of cols){okno3(m,x,R);okno4(m,x,R,x===balk?14.32:14.98,x===balk);okno5(m,x,R,x===balk?18.0:19.15,x===balk)}}
export function dom26(m,osi){const R=rng(2626);m.begin('Невский 26','cen');
 // стена между двумя точками в осях Зингера [u, v]: левой и правой, если смотреть с улицы
 const stena=(l,r)=>{const dx=r[0]-l[0],dz=l[1]-r[1];m.push();osi(m);m.T((l[0]+r[0])/2,0,-(l[1]+r[1])/2).RY(Math.atan2(-dz,dx));return hyp(dx,dz)/2};
 // Невский
 {const h=stena([1.5,56.8],[.4,29.5]),k=.42,kr={k0:k,c1:1},LO=[-h,...LOW.flat(),h];
  m.set(M.STONE,NZ);for(let i=0;i<LO.length;i+=2)m.box(LO[i],-.12,0,LO[i+1],1.1,.1,'xXYZ',1.6);m.set(M.PLASTER,TR);for(let i=0;i<LO.length;i+=2)tyaga(m,LO[i],LO[i+1],RUS,{t:1.4});
  m.set(M.PLASTER,WL);pole(m,-h,h,3.85,4.9,[...LOW.map(([a,b])=>[a-.06,b+.06,3.8,4.86])]);pole(m,-h,h,5.3,9.44,LOW.map(([a,b])=>[a,b,5.42,8.46]));m.set(M.PLASTER,TR);tyaga(m,-h,h,POYAS,kr);tyaga(m,-h,h,KAR,kr);tyaga(m,-h,h,POLKA,kr);
  const T=['ОТКРЫТИЕ','STARBUCKS','КОФЕ',,'КОМПОЗИТОР','НОТЫ'];LOW.forEach(([a,b],i)=>{if(i===3)podezd(m,a,b);else{vitrina(m,a,b,R,i===4?1:i===5?-1:0);vyveska(m,a-.06,b+.06,T[i],i?.34:.2,i?0x26211d:0x1d5fa8)}kontora(m,a,b,R);m.set(M.PLASTER,TR);ramka(m,a-.02,8.6,b+.02,9.34,.06,.05)});
  for(let i=0;i<LO.length;i+=2){const x=(max(-13.4,LO[i])+min(13.6,LO[i+1]))/2,w=LO[i+1]-LO[i];kartush(m,x,8.8,1);feston(m,x,min(1,w/1.35));m.set(M.PLASTER,TR);ramka(m,x-min(.52,w/2-.16),5.75,x+min(.52,w/2-.16),7.8,.07,.05)}
  verhi(m,-h,h,UP,PIL,R,UP[5]);m.set(M.PLASTER,TR);for(const x of UP)if(x!==UP[5])tyaga(m,x-1.02,x+1.02,sdv(POLKA.slice(1),.1),{c0:1,c1:1,t:9});
  PIL.forEach(([a,b],i)=>{const mid=i===2||i===3;if(mid){m.set(M.PLASTER,TR);m.box(a,10.12,0,b,13.74,.06,'xXZ',1.6);germa(m,(a+b)/2)}else rust(m,a,b,10.12,13.74);rust(m,a,b,14.38,21.1);m.set(M.PLASTER,TR);m.box(a,21.1,0,b,21.98,.1,'xXyZ',2);kron(m,(a+b)/2,(b-a)*.86)});for(const x of KR)kron(m,x,.36);
  balkon(m,-.62,4.0,14.36,.92);balkon(m,.82,2.98,18.0,.7);m.set(M.PLASTER,TR);veer(m,1.9,17.3,.04,.05,.95,7,.06,.42,.12,.12);
  tyaga(m,-h,h,VERH,kr);
  // парапет: тумбы с масками, решётка, щит посередине
  const tum=(x,w=.38,y=24.35)=>{m.set(M.PLASTER,TR);m.box(x-w,22.55,.12,x+w,y,.62,'xXzZ',2);const P=kont(x,w,y,y,w*1.25,6),s=m.n;for(const z of[.62,.12]){const f=z>.5?1:-1,q=m.n;m.v(x,y,z,0,0,f,x,y);for(const p of P)m.v(p[0],p[1],z,0,0,f,p[0],p[1]);for(let i=0;i<P.length-1;i++)f>0?m.tri(q,q+2+i,q+1+i):m.tri(q,q+1+i,q+2+i)}bok(m,P,.62,.12,-1);if(w<.5){m.sphere(x,y+.05,.64,.15,7,.2);veer(m,x,y+.1,.62,.1,.9,5,.12,.22,.07,.07)}};
  for(const x of KR)tum(x);m.set(M.PLASTER,TR);const at=1.9;m.box(at-2.05,22.55,.05,at+2.05,25.3,.75,'xXzZ',2);m.box(at-2.2,25.3,-.02,at+2.2,25.48,.86,'xXyYzZ',3);{const P=kont(at,1.7,25.48,25.48,1.05,12);for(const z of[.72,.08]){const f=z>.5?1:-1,q=m.n;m.v(at,25.48,z,0,0,f,at,25.48);for(const p of P)m.v(p[0],p[1],z,0,0,f,p[0],p[1]);for(let i=0;i<P.length-1;i++)f>0?m.tri(q,q+2+i,q+1+i):m.tri(q,q+1+i,q+2+i)}bok(m,P,.72,.08,-1);lic(m,kont(at,1.45,25.6,25.6,.82,12),P,.8)}kartush(m,at,24.0,1.5);
  for(const[a,b,y]of[[KR[2]+.3,at-2.05,24.2],[at+2.05,KR[3]-.3,24.2],[-h,-9.3,24.4]]){m.set(M.PLASTER,TR);m.box(a,22.55,.2,b,y,.5,'xXYzZ',2.4);ramka(m,a+.15,23.0,b-.15,y-.18,.06,.54)}
  for(const[a,b]of[[-9.3,KR[0]],[KR[0],KR[1]],[KR[1],KR[2]],[KR[3],KR[4]],[KR[4],KR[5]],[KR[5],h]]){m.set(M.METAL,0x33363c);const n=Math.round((b-a)/.16);for(const y of[22.95,23.9])m.box(a,y,.34,b,y+.04,.38,'YZz',9);m.set(M.GRATE,0x33363c,5.5/255);for(const e of[1,-1])m.quad([e>0?a:b,22.95,.36],[e*(b-a),0,0],[0,.95,0],9)}
  // водосточные трубы, доски у дверей, фонарь
  m.set(M.SMOOTH,0xd4d3cc);for(const x of[-9.86,12.62]){m.tube([[x,.22,.36],[x,.42,.22],[x,20.7,.22],[x,21.3,.45],[x,22.05,1.05]],.075,7);for(const y of[2.2,4.6,7.4,11.6,15.4,18.9])m.cyl(x,y,.22,.095,.05,7,.095,false)}
  m.set(M.SMOOTH,0xb7b3a9);m.box(-.25,1.42,.05,.35,2.32,.1,'xXyYZ',9);m.set(M.SMOOTH,0x1f5a3c);m.box(7.86,1.62,.05,8.8,2.3,.09,'xXyYZ',9);
  m.set(M.METAL,0x15130f);m.tube([[8.33,3.1,.06],[8.33,3.12,.3],[8.33,3.3,.36]],.03,5);m.sphere(8.33,3.3,.1,.09,6,.2);for(const e of[-1,1])m.tube([[8.33,3.2,.3],[8.33+e*.16,3.22,.36],[8.33+e*.18,3.36,.36]],.018,4);m.set(M.EMIT,0xfff0da,.42);for(const e of[-1,1])m.sphere(8.33+e*.18,3.48,.36,.1,8);
  m.set(M.PLASTER,TR);m.quad([h,-.1,.1],[0,0,-1.3],[0,22.2,0],2.6);
  chasy(m,-13.1);for(const i of[1,2,4,5])m.light((LOW[i][0]+LOW[i][1])/2,3.0,.9,0xffd9a6,6.5,.3);m.pop()}
 // срезанный угол: вход, над ним балкон с фигурами
 {const h=stena([4.6,59.6],[1.5,56.8]),kr={k0:.394,k1:.42},a=-1.02,b=1.02;m.set(M.STONE,NZ);for(const[p,q]of[[-h,a],[b,h]])m.box(p,-.12,0,q,1.1,.1,'xXYZ',1.6);m.set(M.PLASTER,TR);for(const[p,q]of[[-h,a],[b,h]])tyaga(m,p,q,RUS,{t:1.4});m.set(M.PLASTER,WL);pole(m,-h,h,3.85,4.9,[[a-.3,b+.3,3.8,4.86]]);pole(m,-h,h,5.3,9.44,[[a,b,5.42,8.46]]);m.set(M.PLASTER,TR);for(const P of[POYAS,KAR,POLKA,VERH])tyaga(m,-h,h,P,kr);
  vyveska(m,a-.3,b+.3,'ОТКРЫТИЕ',.24,0x1d5fa8);m.set(M.STONE,TR);bok(m,[[a,-.1],[a,3.8],[b,3.8],[b,-.1]],.06,-.5);for(const e of[-1,1])steklo(m,e*.51,.49,.1,2.7,-.5,R,1);steklo(m,0,1.0,2.78,3.8,-.5,R,1);for(const e of[-1,1])rama(m,e*.51,.51,.06,2.74,0x1d1b1c,-.5,.09,0);rama(m,0,1.02,2.72,3.8,0x1d1b1c,-.5,.07);m.set(M.STONE,NZ);m.box(a,-.12,-.5,b,.1,.12,'xXYZ',1.5);
  kontora(m,a,b,R);m.set(M.PLASTER,TR);ramka(m,a,8.6,b,9.34,.06,.05);for(const e of[-1,1]){kartush(m,e*1.55,8.8,.9);feston(m,e*1.68,.55);ramka(m,e*1.56-.3,5.75,e*1.56+.3,7.8,.06,.05)}
  verhi(m,-h,h,[0],[[-h,-1.2],[1.2,h]],R);for(const e of[-1,1]){const p=e<0?-h:1.2,q=e<0?-1.2:h;rust(m,p,q,10.12,13.74);rust(m,p,q,14.38,21.1);m.set(M.PLASTER,TR);m.box(p,21.1,0,q,21.98,.1,'xXyZ',2);kron(m,(p+q)/2,.6)}
  balkon(m,-1.55,1.55,10.1,.62,.86,.4);m.set(M.PLASTER,TR);m.box(-h,22.55,.2,h,24.4,.5,'xXYzZ',2.4);m.pop()}
 m.end()}
