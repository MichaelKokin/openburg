// ─── Храм Спаса на Крови ───
// Места, радиусы и высоты глав посчитаны по девяти панорамам Гугла, шатёр снят с фото без лесов. Оси храма, метры: x на восток, z на юг, y вверх
import {M,lerp} from './mesh.js';import {kont,lic,bok,pole,ugly} from './fasady.js';
const PI=Math.PI,cos=Math.cos,sin=Math.sin,hyp=Math.hypot,min=Math.min,max=Math.max;
const BR=0xa27d62,BT=0x84634f,WT=0xcdc4b0,GR=0xa5a092,KR=0x6a7163,TM=0x1e252a,ZL=0xf0b64a,BZ=0x3fa39d,BL=0xdde1da,OL=0x97a13e,ZH=0xc4a03c,ZE=0x3d7450,SI=0x58798c;
// гранёный пояс по профилю [радиус до угла, высота] снизу вверх
const grani=(m,P,n,c,mat=M.PLASTER)=>{m.set(mat,c);const h=PI/n;for(let k=0;k<P.length-1;k++){const[R0,y0]=P[k],[R1,y1]=P[k+1],d0=R0*cos(h),d1=R1*cos(h),w0=R0*sin(h),w1=R1*sin(h),l=hyp(y1-y0,d0-d1)||1,a=(d0-d1)/l,b=(y1-y0)/l;for(let i=0;i<n;i++){m.push().RY(i*2*h);const s=m.n;m.v(-w0,y0,d0,0,a,b,-w0,y0);m.v(w0,y0,d0,0,a,b,w0,y0);m.v(w1,y1,d1,0,a,b,w1,y1);m.v(-w1,y1,d1,0,a,b,-w1,y1);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3);m.pop()}}};
// закрыть контур арки плоской заливкой
const zal=(m,A,y,z)=>{const s=m.n;m.v(0,y,z,0,0,1,0,y);for(const p of A)m.v(...p,z,0,0,1,...p);for(let i=0;i<A.length-1;i++)m.tri(s,s+2+i,s+1+i);m.tri(s,s+1,s+A.length)};
// храм виден только с юга, от Зингера и с канала: то, что смотрит на север, не строим
const yug=a=>cos(a)>-.3;
// кокошник: белый борт, кирпич, цветная середина
const kok=(m,w,y,z,c,d=.7,b=0xb7977a)=>{const K=(k)=>kont(0,w*k,y,y+.01,w*k,6),A=K(1),B=K(.8),C=K(.58);m.set(M.PLASTER,b);lic(m,B,A,z);m.set(M.PLASTER,BR);lic(m,C,B,z-.06);m.set(M.SMOOTH,c);zal(m,C,y+w*.2,z-.14);m.set(M.PLASTER,KR);bok(m,A,z,z-d,-1)};
const kolco=(m,r,y,n,w,C,a0=0,d)=>{for(let i=0;i<n;i++){if(!yug((i+a0)*2*PI/n))continue;m.push().RY((i+a0)*2*PI/n);kok(m,w,y,r,C[i%C.length],d);m.pop()}};
// луковица с шаром и крестом; k: 0 золото, иначе узор [цвета, рядов, долей, закрутка]
const LUK=[[0,1],[.14,.975],[.28,.885],[.42,.73],[.56,.53],[.70,.335],[.84,.175],[1,.075]];
function glava(m,y0,r0,yw,R,yt,yb,yk,k){const P=[[r0,y0],[lerp(r0,R,.62),lerp(y0,yw,.3)],[lerp(r0,R,.93),lerp(y0,yw,.68)],...LUK.map(([f,g])=>[R*g,lerp(yw,yt,f)])];
 if(!k){m.set(M.GOLD,ZL);m.lathe(P,22)}else{const[C,rows,n,tw]=k,D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const at=f=>{const d=f*D[D.length-1];let i=1;while(i<P.length-1&&D[i]<d)i++;const q=(d-D[i-1])/(D[i]-D[i-1]),l=D[i]-D[i-1];return[lerp(P[i-1][0],P[i][0],q),lerp(P[i-1][1],P[i][1],q),(P[i][1]-P[i-1][1])/l,(P[i-1][0]-P[i][0])/l]};
  for(let i=0;i<rows;i++){const p=at(i/rows),q=at((i+1)/rows);for(let j=0;j<n;j++){m.set(M.SMOOTH,C(i,j));const u=j+tw*i,V=[[p,u],[p,u+1],[q,u+1+tw],[q,u+tw]],s=m.n;for(const[g,e]of V){const f=-e/n*2*PI;m.v(cos(f)*g[0],g[1],sin(f)*g[0],cos(f)*g[2],g[3],sin(f)*g[2],e,g[1])}m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)}}}
 const h=yk-yb,q=h*.024+.03;m.set(M.GOLD,ZL);m.cyl(0,yt-.3,0,R*.07,yb-yt+.3,6,R*.05,false);m.sphere(0,yb,0,R*.115,8);m.box(-q,yb,-q,q,yk,q,'xXzZY',9);for(const[f,w]of[[.8,.17],[.9,.09],[.55,.1]])m.box(-h*w,yb+h*f-q,-q,h*w,yb+h*f+q,q,'xXyYzZ',9)}
// круглый барабан с аркадой: n окон, между ними белые колонки
function baraban(m,r,y0,y1,n){m.set(M.PLASTER,BR);m.lathe([[r,y0],[r,y1]],22);const w=PI*r/n*.56,yc=y1-.45-w;for(let i=0;i<n;i++){if(!yug(i*2*PI/n))continue;m.push().RY(i*2*PI/n);const A=kont(0,w,y0+.35,yc,w,5);m.set(M.SMOOTH,i%2?BT:TM);zal(m,A,yc,r+.03);m.set(M.PLASTER,WT);lic(m,A,kont(0,w*1.5,y0+.35,yc,w*1.5,5),r+.1);m.pop();m.push().RY((i+.5)*2*PI/n);m.box(-w*.42,y0+.1,r-.1,w*.42,yc+.1,r+.24,'xXZY',9);m.pop()}m.set(M.PLASTER,WT);m.lathe([[r,y0-.25],[r+.28,y0-.2],[r+.28,y0+.12],[r,y0+.2]],22)}
const venec=(m,r,y0,y1,c=WT)=>{m.set(M.PLASTER,c);const h=y1-y0;m.lathe([[r-.3,y0-.2],[r-.08,y0],[r-.08,y0+h*.3],[r+.12,y0+h*.42],[r+.12,y0+h*.62],[r+.3,y0+h*.76],[r+.3,y1],[r-.3,y1+.12]],22)};
// пояс-карниз прямой стены: зубцы белым по кирпичу, сверху кровля
const poyas=(m,x0,x1,y0,y1,z,o=.8)=>{const h=y1-y0;m.set(M.PLASTER,WT);m.box(x0,y0,z-.1,x1,y0+h*.12,z+o*.3,'xXyYZ',9);m.box(x0,y0+h*.46,z-.1,x1,y0+h*.54,z+o*.55,'xXyYZ',9);m.box(x0,y0+h*.8,z-.1,x1,y0+h*.93,z+o,'xXyYZ',9);m.set(M.TIN,KR);m.box(x0,y0+h*.93,z-.1,x1,y1,z+o+.12,'xXyYZ',9);m.set(M.PLASTER,BT);m.box(x0,y0-.1,z-.4,x1,y0+h*.93,z+o*.12,'xXZ',4);m.set(M.PLASTER,0xb39c84);const n=Math.round((x1-x0)/1.05);for(let i=0;i<n;i++){const x=lerp(x0,x1,(i+.5)/n);m.box(x-.2,y0+h*.12,z,x+.2,y0+h*.44,z+o*.32,'xXZ',9);m.box(x-.24,y0+h*.56,z,x+.24,y0+h*.8,z+o*.7,'xXZ',9)}};
// окно с белым узорчатым наличником; g — высота острого очелья над ним
const okno=(m,x,y0,y1,w,z,g)=>{m.push().T(x,0,0);const A=kont(0,w,y0,y1-w,w,5),B=kont(0,w+.24,y0-.3,y1-w,w+.24,5);m.set(M.PLASTER,WT);lic(m,A,B,z+.12);for(const e of[-1,1])m.box(e*(w+.42)-.17,y0-.5,z,e*(w+.42)+.17,y1-.2,z+.32,'xXZY',9);m.box(-w-.8,y0-.95,z,w+.8,y0-.55,z+.34,'xXyYZ',9);m.set(M.SMOOTH,TM);zal(m,A,y1-w,z+.05);if(g){const s=w+.62,Q=[[-s,y1+.1],[-s,y1+g*.28],[-s*.62,y1+g*.62],[0,y1+g],[s*.62,y1+g*.62],[s,y1+g*.28],[s,y1+.1]],I=Q.map(([a,b])=>[a*.6,y1+.1+(b-y1-.1)*.62]);m.set(M.PLASTER,WT);lic(m,I,Q,z+.24);m.set(M.PLASTER,BT);zal(m,I,y1+g*.2,z+.14)}m.pop()};
// столб с квадратными ширинками
const stolb=(m,x,w,y0,y1,z)=>{m.set(M.PLASTER,BR);m.box(x-w/2,y0,z-.1,x+w/2,y1,z+.5,'xXZ',3);const n=Math.round((y1-y0)/2.35),h=(y1-y0)/n;for(let i=0;i<n;i++){const y=y0+h*(i+.5),a=min(w*.36,h*.34);m.set(M.PLASTER,WT);m.quad([x-a,y-a,z+.56],[2*a,0,0],[0,2*a,0],9);m.set(M.PLASTER,BT);m.quad([x-a*.66,y-a*.66,z+.6],[a*1.32,0,0],[0,a*1.32,0],9);m.set(M.SMOOTH,i%2?SI:BL);m.quad([x-a*.3,y-a*.3,z+.63],[a*.6,0,0],[0,a*.6,0],9);m.set(M.PLASTER,WT);m.box(x-w/2-.06,y0+h*(i+1)-.16,z,x+w/2+.06,y0+h*(i+1),z+.6,'xXyYZ',9)}};
// большая стена храма: гранитный низ с арками, два ряда окон, карниз, щипец с мозаикой
function bok30(m,vid){const z=15,X0=-15.4,X1=15.2;m.set(M.PLASTER,GR);m.box(X0,-.4,z-.5,X1,5.5,z+.35,'xXZ',3);if(vid)for(let i=0;i<7;i++){m.push().T(lerp(-12.6,12.4,i/6),0,0);const A=kont(0,1.25,1.2,3.3,1.25,6);m.set(M.PLASTER,WT);lic(m,A,kont(0,1.6,1.2,3.3,1.6,6),z+.46);m.set(M.PLASTER,i%2?0x6f5548:0x7d776b);zal(m,A,3.3,z+.4);m.pop()}m.set(M.PLASTER,WT);m.box(X0-.1,5.4,z-.5,X1+.1,5.95,z+.62,'xXyYZ',4);
 m.set(M.PLASTER,BR);m.quad([X0,5.9,z],[X1-X0,0,0],[0,14.2,0],3);if(vid)for(const[x,w]of[[-14.1,2.4],[-6,1.9],[5.9,1.9],[14,2.3]])stolb(m,x,w,5.95,20,z);
 if(vid)for(const x of[-10.1,9.8]){okno(m,x,7.8,11,.62,z,3.2);okno(m,x,15.3,18,.55,z,1.5)}if(vid)for(const x of[-2.85,0,2.85]){okno(m,x,7.8,11,.62,z,3.2);okno(m,x,15.2,17.8,.55,z,1.5)}
 m.set(M.PLASTER,WT);for(const[p,q]of[[-12.8,-7.1],[-4.9,4.8],[7,12.8]])m.box(p,14.35,z,q,14.6,z+.16,'yYZ',9);poyas(m,X0-.2,X1+.2,19.9,22.9,z,1);
 // щипец
 const Q=[[-7.2,22.9],[-6.9,24.6],[-5.7,26.6],[-3.6,28.5],[-1.6,29.6],[0,30.3],[1.6,29.6],[3.6,28.5],[5.7,26.6],[6.9,24.6],[7.2,22.9]],K=k=>Q.map(([a,b])=>[a*k,22.9+(b-22.9)*k]),A=K(.92),B=K(.76),C=K(.71),f=z+.5;m.set(M.PLASTER,WT);lic(m,A,Q,f+.3);m.set(M.PLASTER,BR);lic(m,B,A,f+.1);m.set(M.PLASTER,WT);lic(m,C,B,f+.18);m.set(M.SMOOTH,0xb39d86);zal(m,C,23.6,f);
 m.set(M.SMOOTH,0xcdb88c);m.quad([-.9,24.6,f+.03],[1.8,0,0],[0,2.7,0],9);m.set(M.SMOOTH,0xd6cdbd);m.quad([-.5,23.3,f+.05],[1,0,0],[0,3.3,0],9);m.set(M.SMOOTH,0x9c918c);for(const e of[-1,1])m.quad([e*2.4-.9,23.1,f+.04],[1.8,0,0],[0,1.6,0],9);m.set(M.TIN,KR);bok(m,Q,f+.3,4,-1);m.set(M.PLASTER,WT);for(let i=1;i<10;i++)for(const u of[0,.5]){const p=Q[i-1],q=Q[i],x=lerp(p[0],q[0],u)*.89,y=22.9+(lerp(p[1],q[1],u)-22.9)*.89;m.box(x-.2,y-.2,f+.28,x+.2,y+.2,f+.42,'xXyYZ',9)}}
// угловая глава: два яруса кокошников, барабан, луковица
function ugol(m,x,z,k){m.push().T(x,0,z);grani(m,[[4.5,22.6],[4.4,25.4],[3.6,26.2],[3.5,28.2],[2.9,28.9]],8,BT);kolco(m,4.3,23.3,8,1.55,[SI,0x7f8f86],0,1);kolco(m,3.5,26,8,1.25,[0x7f8f86,SI],.5,.8);baraban(m,2.5,28.8,33.2,10);venec(m,2.68,33.2,34.5);glava(m,34.5,2.75,37.25,3.75,41.6,43.1,47.9,k);m.pop()}
// ── колокольня над каналом ──
function kolokol(m){m.push().T(-19.14,0,0);const H=8.3;m.set(M.PLASTER,GR);m.box(-H-.4,-.4,-H-.4,H,5.4,H+.4,'xXzZ',3);m.set(M.PLASTER,WT);m.box(-H-.55,5.4,-H-.55,H,5.9,H+.55,'xXyYzZ',5);m.set(M.PLASTER,BR);m.box(-H,5.9,-H,H,19.4,H,'xXzZ',3);
 for(const a of[0,-PI/2,PI]){m.push().RY(a);for(const e of[-1,1])stolb(m,e*(H-1.1),2.1,5.95,19.3,H);// гербы городов: мозаичные квадраты в кирпичной сетке
  const s=a===-PI/2;if(a<1)for(let i=0;i<8;i++)for(let j=0;j<8;j++){if(s&&i>1&&i<6&&j<6||!s&&i>4&&j<4)continue;const x=-5.6+i*1.6,y=7.2+j*1.5;m.set(M.PLASTER,BT);m.quad([x-.62,y-.55,H+.04],[1.24,0,0],[0,1.1,0],9);m.set(M.SMOOTH,[0x9a8050,0x64757a,0xa79a85,0x7a5848,0x77754f][(i*3+j*2)%5]);m.quad([x-.36,y-.34,H+.08],[.72,0,0],[0,.68,0],9)}
  if(s){const A=kont(0,2.1,6.4,13.4,2.1,8),B=kont(0,3.1,6.4,13.4,3.1,8);m.set(M.PLASTER,WT);lic(m,A,B,H+.2);bok(m,B,H+.2,H,-1);m.set(M.SMOOTH,TM);zal(m,A,13.4,H+.1)}
  poyas(m,-H-.2,H+.2,19.3,21.6,H,.9);
  // три яруса кокошников, каждый отступает
  for(const[h,y,n,w]of[[H-.5,21.6,5,1.5],[H-1.35,23.7,4,1.6],[H-2.1,25.9,4,1.4]])for(let i=0;i<n;i++){m.push().T((i-(n-1)/2)*w*2.03,0,0);kok(m,w,y,h,i%2?SI:0x8c9486,1.1);m.pop()}m.pop()}
 m.set(M.PLASTER,BT);for(const[h,y0,y1]of[[H-.9,21.5,23.7],[H-1.7,23.7,25.9],[H-2.5,25.9,28.2]])m.box(-h,y0,-h,h,y1,h,'xXYzZ',5);
 grani(m,[[6.3,27.6],[6.3,30.5]],8,BR);for(let i=0;i<8;i++){m.push().RY(i*PI/4);const d=6.3*cos(PI/8)+.05,V=(k,z,c)=>{m.set(M.PLASTER,c);const s=m.n;for(const p of[[-2*k,27.9],[2*k,27.9],[0,27.9+2.5*k]])m.v(...p,z,0,0,1,...p);m.tri(s,s+1,s+2)};V(1,d,0xb7977a);V(.72,d+.04,0x64705f);m.pop()}grani(m,[[6.3,30.5],[6.65,30.55],[6.65,30.95],[5,31]],8,WT);
 // звон: восемь арок на пучках колонн, внутри темно и видны колокола
 for(let i=0;i<8;i++){m.push().RY(i*PI/4);const R=6.25,d=R*cos(PI/8),w=R*sin(PI/8),q=1.42;m.set(M.PLASTER,BR);pole(m,-w,w,30.9,38.7,[[-q,q,30.9,36.9]],d,3);m.push().T(0,0,d);ugly(m,0,q,35.4,q,0,7);bok(m,kont(0,q,30.9,35.4,q,7),0,-1);m.set(M.PLASTER,WT);lic(m,kont(0,q,35.2,35.4,q,7),kont(0,q+.62,35.2,35.4,q+.95,7),.18);m.pop();m.pop();
  m.push().RY((i+.5)*PI/4);m.set(M.PLASTER,BR);for(const e of[-1,0,1])m.cyl(e*.62,30.9,R-.15-abs1(e)*.12,.4,4.2,7,.4,false);m.set(M.PLASTER,WT);m.box(-1.15,34.7,R-1.1,1.15,35.4,R+.42,'xXyYZ',9);m.box(-1.1,30.9,R-1,1.1,31.5,R+.38,'xXYZ',9);m.box(-1.02,32.9,R-1,1.02,33.2,R+.32,'xXyYZ',9);m.pop()}
 m.set(M.SMOOTH,0x15110e);m.cyl(0,30.9,0,2.3,7.4,10);m.lathe([[0,38.2],[5.9,38.2]],8,PI/8,2*PI+PI/8);m.set(M.METAL,0x4b4234);m.lathe([[1.9,33.4],[1.5,34.2],[1.1,35.6],[.5,36.2]],12);
 grani(m,[[6.3,38.6],[6.6,38.7],[6.6,39.1],[5,39.2]],8,WT);grani(m,[[5.1,39.1],[4.6,40.6],[3.9,40.7]],8,BT);kolco(m,4.75,39.15,16,.88,[0x8c7a62,SI],.5,.6);baraban(m,3.95,40.6,44.3,16);venec(m,4.15,44.3,46);glava(m,46,3.9,48.4,4.42,53.4,55.2,61.3);
 // золотая сень над местом у канала
 m.set(M.GOLD,ZL);m.push().T(-H-1.6,0,0).RY(-PI/2);bok(m,kont(0,2.6,3.4,3.8,2.4,8),1.6,-1.4,-1);m.pop();m.pop()}
const abs1=v=>v<0?-v:v;
// ── шатёр посередине ──
function shater(m){grani(m,[[6.6,26],[6.3,29.5],[5.95,30],[5.95,34.9],[6.5,35.2],[6.5,35.6]],8,BR);const R=6.55,h=PI/8,d=R*cos(h),w=R*sin(h);grani(m,[[R,35.5],[R,45.6]],8,BR);grani(m,[[R+.02,35.5],[R+.3,35.55],[R+.3,35.95],[R,36]],8,WT);
 for(let i=0;i<8;i++){if(!yug(i*2*h))continue;m.push().RY(i*2*h);const q=1.02,A=kont(0,q,36.1,41.3,q,7);m.set(M.SMOOTH,TM);zal(m,A,41.3,d+.03);m.set(M.PLASTER,WT);lic(m,A,kont(0,q+.22,36.1,41.3,q+.22,7),d+.12);// стрельчатая арка в ребристом обводе
   const Q=k=>[[-2.05*k,41.2],[-2.0*k,42.2],[-1.55*k,43.3],[-.8*k,44.1],[0,41.2+4*k],[.8*k,44.1],[1.55*k,43.3],[2.0*k,42.2],[2.05*k,41.2]].map(([a,b])=>[a,lerp(41.2,b,k)]);lic(m,Q(.84),Q(1),d+.42);m.set(M.PLASTER,BR);lic(m,Q(.66),Q(.84),d+.3);bok(m,Q(1),d+.42,d,-1);m.pop();
  m.push().RY((i+.5)*2*h);m.set(M.PLASTER,BR);m.box(-.95,35.6,R-.7,.95,41,R+.22,'xXZ',3);m.set(M.PLASTER,WT);for(const e of[-1,1])m.box(e*.78-.17,36,R-.4,e*.78+.17,41,R+.42,'xXZ',9);m.box(-1.15,40.8,R-.8,1.15,41.4,R+.55,'xXyYZ',9);for(let j=0;j<4;j++)m.quad([-.2,36.6+j*1.05,R+.24],[.4,0,0],[0,.4,0],9);m.pop()}
 grani(m,[[R,45.3],[R+.25,45.5],[R+.25,45.8],[R+.6,46.2],[R+.6,46.95],[5.4,47.1]],8,WT);grani(m,[[R+.62,46.2],[R+.75,46.6],[R+.62,47]],8,BR);grani(m,[[5.6,47],[4.9,49.2]],8,BT);kolco(m,5.75,47,16,1.05,[ZE,0x8c4c3c,SI,OL],.5,.8);
 // восемь слуховых окон вокруг шатра
 for(let i=0;i<8;i++){if(!yug(i*2*h))continue;m.push().RY(i*2*h);const f=4.75,q=.62;m.set(M.PLASTER,BR);m.box(-1.35,49,2.4,1.35,52.1,f,'xXZ',3);const A=kont(0,q,49.6,51.9,q,6);m.set(M.SMOOTH,TM);zal(m,A,51.9,f+.03);m.set(M.PLASTER,WT);const W=kont(0,1.35,52.0,52.1,1.35,7);lic(m,kont(0,.78,49.4,52.1,.78,7),kont(0,1.35,49.4,52.1,1.35,7),f+.14);for(const e of[-1,1])m.box(e*1.12-.2,49,f-.1,e*1.12+.2,52,f+.35,'xXZY',9);m.set(M.TIN,0x7f877a);bok(m,W,f+.14,1.6,-1);m.pop()}
 grani(m,[[4.5,49],[1.78,57]],8,0x9aa193,M.TIN);for(let i=0;i<8;i++){m.push().RY((i+.5)*2*h);m.set(M.PLASTER,i%2?ZH:BL);const s=m.n,g=.16;for(const p of[[-g,49,4.56],[g,49,4.56],[g,57,1.84],[-g,57,1.84]])m.v(...p,0,.32,.95,p[0],p[1]);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3);m.pop()}
 grani(m,[[1.75,56.9],[2.15,57.2],[2.3,57.6],[2.3,58],[1.75,58.2]],8,WT);kolco(m,1.8,58.1,8,.68,[0x7a4a3a],0,.5);grani(m,[[1.6,58],[1.55,61.8]],8,BR);for(let i=0;i<8;i++){m.push().RY(i*2*h);m.set(M.SMOOTH,TM);zal(m,kont(0,.27,59.5,61.1,.27,4),61,1.47);m.pop();m.push().RY((i+.5)*2*h);m.set(M.PLASTER,WT);m.box(-.17,59.2,1.4,.17,61.6,1.68,'xXZ',9);m.pop()}venec(m,1.72,61.7,63);
 glava(m,63,1.5,65.1,2.64,67.7,70.1,75.8,[(i,j)=>[BL,BZ,OL][(j>>1)%3],12,18,.75])}
// ── восток: большая апсида и две малые ──
function vostok(m){m.set(M.PLASTER,GR);m.push().T(18.5,0,0);m.lathe([[12.4,-.4],[12.4,5.4],[12.7,5.5],[12.7,5.9]],20,-PI/2,PI/2);m.set(M.TIN,KR);m.lathe([[12.7,5.9],[7,7.6]],20,-PI/2,PI/2);m.pop();m.set(M.PLASTER,GR);m.box(15,-.4,-12.4,18.6,5.9,12.4,'zZY',4);
 const aps=(x,z,r,y0,y1,n,yk,rk)=>{m.push().T(x,0,z);m.set(M.PLASTER,BR);m.lathe([[r,y0],[r,y1]],20);for(let i=0;i<n;i++){m.push().RY(PI/2+(i-(n-1)/2)*PI*.86/n);okno(m,0,y0+2.2,y1-1.4,r*.12+.1,r,1.1);m.pop()}venec(m,r+.1,y1-.4,y1+.9);kolco(m,r-.1,y1+.9,Math.round(r*2.6),r*.4>1.6?1.15:.8,[SI,0x8c9486],0,.7);m.set(M.TIN,KR);m.lathe([[r-.4,y1+1],[rk,yk]],20);m.pop()};
 aps(21.43,0,7.1,7,20.4,5,27.4,1.4);m.set(M.PLASTER,BR);m.box(15,5.9,-6.8,21.4,20.4,6.8,'zZ',4);m.set(M.TIN,KR);m.box(15,20.4,-7.2,21.4,21.6,7.2,'zZY',4);m.push().T(21.43,0,0);baraban(m,1.35,27,30.7,8);venec(m,1.5,30.7,31.6);glava(m,31.6,1.4,33.83,2.1,37.2,38,42.3);m.pop();for(const e of[-1,1]){aps(17.8,e*10.06,4.1,6,12.4,3,17.2,.9);m.push().T(17.8,0,e*10.06);m.set(M.PLASTER,BR);m.cyl(0,17,0,.85,2.7,10);venec(m,.95,19.3,20);glava(m,20,.9,21.46,1.33,23.7,24.2,27.4);m.pop()}}
// ── крыльца по сторонам колокольни ──
function kryltso(m){for(const e of[1]){m.push().RY(e>0?0:PI);const s=e>0?1:-1,x=v=>s*v;const B=(a,b,y0,z0,y1,z1,f,t)=>m.box(min(x(a),x(b)),y0,z0,max(x(a),x(b)),y1,z1,f,t);m.set(M.PLASTER,GR);B(-22,-13.4,-.3,8,5.2,16.4,'xXZz',3);m.set(M.PLASTER,BR);B(-22,-13.4,5.2,8,8.4,16.4,'xXZz',3);
  m.push().T(x(-17.7),0,16.4);const A=kont(0,1.75,.2,3.1,1.75,7);m.set(M.PLASTER,WT);lic(m,A,kont(0,2.35,.2,3.1,2.35,7),.2);m.set(M.SMOOTH,0x1a1613);zal(m,A,3.1,.05);// щипец с золотым краем
  m.set(M.PLASTER,BR);{const s=m.n;for(const p of[[-4.2,8.3],[4.2,8.3],[0,12.2]])m.v(...p,.1,0,0,1,...p);m.tri(s,s+1,s+2)}m.set(M.SMOOTH,0x8d8fa0);zal(m,kont(0,1.3,8.5,9.2,1.3,6),9.2,.2);m.set(M.TIN,0x7d8565);for(const g of[-1,1]){const o=[g>0?0:-4.7,g>0?12.5:7.9,.6],u=[4.7,g>0?-4.6:4.6,0];m.quad(o,u,[0,0,-9],4)}m.set(M.GOLD,ZL);for(const g of[-1,1])m.tube([[g*4.75,7.9,.6],[0,12.55,.6]],.24,4);m.pop();
  // малый шатёр с орлом
  m.push().T(x(-18.7),0,12.2);grani(m,[[3.2,10],[3.0,13.2]],8,BR);kolco(m,2.75,12.6,8,1.02,[SI,0x7f8f86],0,.8);grani(m,[[2.2,13.6],[.22,20.4]],8,0x8d9a98,M.TIN);m.set(M.GOLD,ZL);m.sphere(0,20.6,0,.3,6);m.box(-.5,20.8,-.1,.5,21.9,.1,'xXYzZ',9);m.pop();
  // пристройка к каналу: чешуйчатая крыша с гребнем
  m.set(M.PLASTER,GR);B(-28,-22,-.3,7,5,13.6,'xXZz',3);m.set(M.TIN,0x73806a);{const a=min(x(-28.4),x(-21.8)),l=6.6;m.quad([a,4.9,14.2],[l,0,0],[0,4.7,-3.6],4)}m.set(M.GOLD,ZL);B(-28.4,-21.8,9.5,10.4,10,10.7,'xXYZz',4);m.pop()}}
export function spas(m,CX){m.begin('Спас','cen');m.push().T(CX+1480.25,0,-407.88).RY(-.2);
 for(const a of[0,PI]){m.push().RY(a);bok30(m,!a);m.pop()}m.set(M.PLASTER,BR);for(const e of[-1,1]){m.push().RY(e*PI/2);m.quad([-15.2,-.3,15.1],[30.4,0,0],[0,20.3,0],3);for(const x of[-13.6,13.6])stolb(m,x,2.3,5.95,20,15.1);poyas(m,-15.4,15.4,19.9,22.9,15.1,.9);m.pop()}
 // кровля от карниза к шатру
 m.set(M.TIN,KR);for(let i=0;i<4;i++){m.push().RY(i*PI/2);const s=m.n;for(const p of[[-15.6,22.8,15.6],[15.6,22.8,15.6],[5.2,28.6,5.2],[-5.2,28.6,5.2]])m.v(...p,0,.87,.49,p[0],p[2]);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3);m.pop()}
 ugol(m,-9.83,9.71,[(i,j)=>[BZ,BZ,BL,OL][(i+j)%4],13,20,.18]);ugol(m,9.83,9.71,[(i,j)=>(i+j)%2?BL:i%2?OL:(j%4?ZH:BZ),13,22,0]);ugol(m,-9.83,-9.71,[(i,j)=>[BZ,ZE,OL,ZE][j%4],12,16,.5]);ugol(m,9.83,-9.71,[(i,j)=>(i+j)%2?ZE:i%3?OL:BL,12,20,.1]);
 kolokol(m);shater(m);vostok(m);kryltso(m);m.pop();m.end()}
