// ─── Дом у скверика на площади Белинского: по фотосфере. Низ в сером граните, во втором ярусе большие полукруглые окна,
// выше белые поля с парами окон, между ними персиковые выступы с балконами, на углу — круглая башня с нишей. Высоты: 4,3 / 6,7 / 13,3 / 16,9 м. ───
import {M,rng} from './mesh.js';import {wall,windowUnit,balcony} from './city.js';import {onWall,plate,disc} from './fontanka_kit.js';
const {sin,cos,PI,min,max,round}=Math,P=0xdab79a,W=0xeeeae1,G=0x827c75,D=0x55504c,AT=0xa3aaac;
export const DOMH=16.9;
// плоское кольцо арки
const ring=(m,cx,cy,r0,r1,z,d,n=12)=>{for(let i=0;i<n;i++){const g=PI*i/n,h=PI*(i+1)/n,s=m.n;for(const[a,q]of[[g,r0],[g,r1],[h,r1],[h,r0]])m.v(cx+cos(a)*q,cy+sin(a)*q,z+d,0,0,1,cos(a)*q,sin(a)*q);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3);if(d>.02)m.quad([cx+cos(h)*r1,cy+sin(h)*r1,z+d],[(cos(g)-cos(h))*r1,(sin(g)-sin(h))*r1,0],[0,0,-d],9)}};
export function dom(m,R,a,b,st={}){const L=onWall(m,a,b),corner=L<4,S=c=>({trim:W,frame:0xe2e4e2,wall:c,lit:.34});
 const box=(x0,y0,x1,y1,d,c=W,z=0,mt=M.PLASTER)=>{m.set(mt,c);m.box(x0,y0,z,x1,y1,z+d,'xXyYZ',3)};
 // большое полукруглое окно: белый архивольт, внутренняя дуга и лучи переплёта
 const big=(c,r,y,z)=>{const o={x0:c-r,x1:c+r,y0:y,y1:y+.2+r,arch:r};return{o,after:()=>{m.push().T(0,0,z);m.set(M.PLASTER,W);ring(m,c,y+.2,r+.02,r+.36,0,.09,14);for(const e of[-1,1])m.box(c+e*(r+.19)-.17,y-.05,0,c+e*(r+.19)+.17,y+.2,.09,'xXZ',9);m.set(M.GLOSS,0xe2e4e2);const Z=-.17;m.tube(Array.from({length:9},(_,i)=>[c+cos(i/8*PI)*r*.52,y+.2+sin(i/8*PI)*r*.52,Z]),.035,4);for(const g of[.25,.5,.75])m.tube([[c+cos(g*PI)*r*.52,y+.2+sin(g*PI)*r*.52,Z],[c+cos(g*PI)*r*.97,y+.2+sin(g*PI)*r*.97,Z]],.028,3);m.pop()}}};
 const sec=(x0,x1,t)=>{const z=t==='r'?.45:0,w=x1-x0,n=t==='w'?max(1,round(w/4.6)):1,bw=w/n,O=[],Af=[],wl=t==='w'?W:P;
  for(let i=0;i<n;i++){const c=x0+bw*(i+.5),r=min(1.85,bw/2-(corner?.32:.42));
   if(t==='d')O.push({x0:c-.95,x1:c+.95,y0:.14,y1:3.5,arch:.95,door:1});else O.push({x0:c-min(1.35,bw/2-.3),x1:c+min(1.35,bw/2-.3),y0:1.85,y1:3.7,c:G});
   const q=big(c,r,4.62,z);O.push(q.o);Af.push(q.after);
   if(t==='w'){const e=min(.92,bw/2-.75);for(const f of[-1,1]){for(const[y0,y1]of[[8,9.7],[11,12.7]])O.push({x0:c+f*e-.5,x1:c+f*e+.5,y0,y1,c:W});O.push({x0:c+f*e-.58,x1:c+f*e+.58,y0:14.05,y1:15.6,c:AT})}}
   else{const u=t==='r'?1.1:min(.72,bw/2-.4);O.push({x0:c-u,x1:c+u,y0:t==='r'?7.75:8,y1:9.85,c:P,arch:t==='c'?u:0},{x0:c-min(u,.9),x1:c+min(u,.9),y0:t==='r'?10.85:11.15,y1:12.8,c:P},{x0:c-min(u,.68),x1:c+min(u,.68),y0:13.75,y1:15.85,arch:min(u,.68),c:P})}}
  m.push().T(0,0,z);m.set(M.STONE,D);wall(m,x0,x1,-.3,1.2,O,.05,2);m.quad([x0,1.2,.05],[w,0,0],[0,0,-.05],6);m.set(M.STONE,G);wall(m,x0,x1,1.2,4.3,O,0,1.8);m.set(M.PLASTER,t==='w'?W:P);wall(m,x0,x1,4.3,6.95,O,0,2.2);
  if(t==='w'){m.set(M.PLASTER,P);wall(m,x0,x1,6.95,7.6,O,0,2.2);m.set(M.PLASTER,W);wall(m,x0,x1,7.6,13.2,O,0,2.2);m.set(M.PLASTER,AT);wall(m,x0,x1,13.2,DOMH,O,0,2.2)}else{m.set(M.PLASTER,P);wall(m,x0,x1,6.95,DOMH,O,0,2.2)}
  box(x0,4.3,x1,4.52,.14);
  for(const o of O){if(o.door){m.set(M.PLASTER,W);windowUnit(m,R,o,S(G),{lit:.7});m.set(M.WOOD,0x4a3222);m.box((o.x0+o.x1)/2-.06,.14,-.24,(o.x0+o.x1)/2+.06,2.5,-.1,'xXZ',9);ring(m,(o.x0+o.x1)/2,2.55,.97,1.3,0,.12);m.set(M.STONE,0xa49c92);m.box(o.x0-.5,-.1,0,o.x1+.5,.14,.7,'xXYZ',9);m.light((o.x0+o.x1)/2,2.8,.6,0xffd9a0,3.2,.12)}else windowUnit(m,R,o,S(o.c??wl),{})}
  m.pop();for(const f of Af)f();
  m.push().T(0,0,z);
  if(t==='w'){box(x0,7.55,x1,7.7,.07);box(x0,13.15,x1,13.42,.34);box(x0,13.42,x1,13.55,.42);for(let i=0;i<=n;i++){const x=min(max(x0+bw*i,x0+.28),x1-.28);box(x-.28,7.7,x+.28,13.15,.1);box(x-.2,13.55,x+.2,16.2,.12)}for(let i=0;i<n;i++){const c=x0+bw*(i+.5);box(c-.16,13.55,c+.16,16.2,.1);box(x0+bw*i+.28,10.15,x0+bw*(i+1)-.28,10.35,.05,P)}box(x0,16.2,x1,16.45,.3);box(x0,16.45,x1,DOMH,.46)}
  else{const c=(x0+x1)/2;for(const x of[x0+.2,x1-.2])box(x-.2,4.52,x+.2,16.2,.08);
   for(const o of O)if(o.y0>7){const e=.17;if(o.arch){const cx=(o.x0+o.x1)/2;m.set(M.PLASTER,W);ring(m,cx,o.y1-o.arch,o.arch+.01,o.arch+e+.05,0,.08,8);for(const s of[-1,1])m.box(cx+s*(o.arch+.11)-.1,o.y0-.1,0,cx+s*(o.arch+.11)+.1,o.y1-o.arch,.08,'xXZ',9);box(cx-.16,o.y1-.02,cx+.16,o.y1+.42,.15);box(o.x0-.22,o.y0-.28,o.x1+.22,o.y0-.08,.14)}else{for(const x of[o.x0-e,o.x1])box(x,o.y0-.05,x+e,o.y1+e,.07);box(o.x0,o.y1,o.x1,o.y1+e,.07);box(o.x0-e-.05,o.y0-.24,o.x1+e+.05,o.y0-.05,.12)}}
   if(t==='r'){for(const y of[7.55,10.65])balcony(m,c-1.75,c+1.75,y,.85);// выгнутый верх выступа
    const n=12,rs=1.05,f=i=>[x0+w*i/n,DOMH-.1+rs*sin(PI*i/n)];for(let i=0;i<n;i++){const A=f(i),B=f(i+1);m.set(M.PLASTER,P);m.quad([A[0],DOMH-.6,0],[B[0]-A[0],0,0],[0,.001,0],9);const s=m.n;for(const[X,Y]of[[A[0],DOMH-.05],[B[0],DOMH-.05],[B[0],B[1]],[A[0],A[1]]])m.v(X,Y,0,0,0,1,X,Y);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3);m.set(M.PLASTER,W);m.quad([A[0],A[1]-.45,.3],[B[0]-A[0],B[1]-A[1],0],[0,.5,0],3);m.quad([A[0],A[1]-.45,0],[B[0]-A[0],B[1]-A[1],0],[0,0,.3],3);m.set(M.TIN,0x7f878b);m.quad([A[0],A[1]+.05,.36],[B[0]-A[0],B[1]-A[1],0],[0,0,-2.6],2)}}
   else{box(x0-.02,16.2,x1+.02,16.45,.32);box(x0-.02,16.45,x1+.02,DOMH,.5)}}
  m.pop();if(z){m.set(M.PLASTER,P);for(const[x,ry]of[[x0,-PI/2],[x1,PI/2]]){m.push().T(x,0,0).RY(ry);ry<0?m.T(0,0,0):m.T(-z,0,0);m.set(M.STONE,G);wall(m,0,z,-.3,4.3,[],0,2);m.set(M.PLASTER,P);wall(m,0,z,4.3,DOMH,[],0,2);m.pop()}}};
 if(corner)sec(0,L,st.door?'d':'c');else if(L>30){const k=L/36;let x=0;for(const[w,t]of[[4.2,'w'],[5.6,'r'],[8.6,'w'],[6,'r'],[10.1,'w'],[1.5,'e']]){t==='e'?plain(x,L):sec(x,x+w*k,t);x+=w*k}}else if(L>14){plain(0,1.2);sec(1.2,10.4,'w');sec(10.4,16,'r');sec(16,L,'w');plate(m,.62,3,'МОХОВАЯ','УЛИЦА')}else sec(0,L,'w');
 // глухой простенок у башни
 function plain(x0,x1){m.set(M.STONE,G);wall(m,x0,x1,-.3,4.3,[],0,2);m.set(M.PLASTER,P);wall(m,x0,x1,4.3,DOMH,[],0,2);box(x0,4.3,x1,4.52,.14);box(x0,16.2,x1,16.45,.32);box(x0,16.45,x1,DOMH,.5)}
 if(st.balc)for(const y of[7.75,10.9])balcony(m,.05,L-.05,y,.95);
 m.pop()}
// верх башни: белый пояс и низкий выгнутый купол
export function crown(m,x,z,r){m.push().T(x,0,z);m.set(M.PLASTER,P);m.lathe([[r,DOMH-.4],[r,DOMH+.25],[r,DOMH+.7],[r,DOMH+1.1]],28);m.set(M.PLASTER,W);m.lathe([[r,DOMH+.95],[r+.28,DOMH+1.1],[r+.42,DOMH+1.3],[r+.42,DOMH+1.55],[r-.1,DOMH+1.6]],28);m.set(M.TIN,0x8d969b,.95);m.lathe([[r+.3,DOMH+1.55],[r+.05,DOMH+2.1],[r-.8,DOMH+2.8],[r-2.2,DOMH+3.35],[r-3.8,DOMH+3.65],[0,DOMH+3.75]],28);m.pop()}
