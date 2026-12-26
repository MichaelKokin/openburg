// Улица: фасады по реальным контурам домов, мостовая, провода, сквер, двор-колодец.
import {M,rng,hex,mixc,lerp,arc} from './mesh.js';
import {A} from './atlas.js';
export const FZ=11.1;           // линия фасадов: север z=-FZ, юг z=+FZ
export const SW=.14;            // высота тротуара
// стена с проёмами
export function wall(m,x0,x1,y0,y1,ops,z=0,t=.9){const xs=new Set([x0,x1]),ys=new Set([y0,y1]);for(const o of ops){for(const x of[o.x0,o.x1])if(x>x0&&x<x1)xs.add(x);for(const y of[o.y0,o.y1])if(y>y0&&y<y1)ys.add(y)}
 const X=[...xs].sort((a,b)=>a-b),Y=[...ys].sort((a,b)=>a-b);
 for(let j=0;j<Y.length-1;j++){let s=-1;const cy=(Y[j]+Y[j+1])/2;for(let i=0;i<X.length;i++){const solid=i<X.length-1&&!ops.some(o=>{const cx=(X[i]+X[i+1])/2;return cx>o.x0&&cx<o.x1&&cy>o.y0&&cy<o.y1});if(solid&&s<0)s=i;if(!solid&&s>=0){m.quad([X[s],Y[j],z],[X[i]-X[s],0,0],[0,Y[j+1]-Y[j],0],t);s=-1}}}}
export function reveal(m,o,z,d,t=.6){const w=o.x1-o.x0,h=o.y1-o.y0;m.quad([o.x0,o.y0,z],[0,0,-d],[0,h,0],t);m.quad([o.x1,o.y0,z-d],[0,0,d],[0,h,0],t);m.quad([o.x0,o.y1,z],[0,0,-d],[w,0,0],t);m.quad([o.x0,o.y0,z-d],[0,0,d],[w,0,0],t)}
// заполнение углов арочного верха
export function archTop(m,o,z,r,d,face){const bm=m.mat,bc=m.c;const cx=(o.x0+o.x1)/2,w=(o.x1-o.x0)/2,n=10,cy=o.y1-r;for(let i=0;i<n;i++){const a=Math.PI*i/n,b=Math.PI*(i+1)/n,p=[cx+Math.cos(a)*w,cy+Math.sin(a)*r],q=[cx+Math.cos(b)*w,cy+Math.sin(b)*r];
  if(face)m.set(...face);const s=m.n;for(const v of[[p[0],p[1]],[p[0],o.y1],[q[0],o.y1],[q[0],q[1]]])m.v(v[0],v[1],z,0,0,1,v[0],v[1]);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3);if(face)m.set(bm,bc);
  m.quad([p[0],p[1],z],[q[0]-p[0],q[1]-p[1],0],[0,0,-d],Math.min(2,.7+d*.05))}}
// окно: рама, переплёт, подоконник, наличник, сандрик
export function windowUnit(m,R,o,st,opt={}){const w=o.x1-o.x0,h=o.y1-o.y0,cx=(o.x0+o.x1)/2,D=.24,fc=st.frame??0xe9e6df;
 m.set(M.PLASTER,mixc(hex(st.wall),[1,1,1],.12));reveal(m,o,0,D,2);
 if(o.arch)archTop(m,o,0,o.arch,D);
 // комната за стеклом (рисует шейдер): цвет = случайные числа, uv — метры от центра
 {const c=[R(),R(),R()],l=opt.lit??(R()<(st.lit??.42)?.5+R()*.3:R()*.3);if(opt.real){m.glass=true;m.set(M.GLASS,0xdfe9ea,.12);m.quad([o.x0,o.y0,-D+.03],[w,0,0],[0,h,0],9);m.glass=false}else{m.set(M.WIN,c,l);m.quad([o.x0,o.y0,-D],[w,0,0],[0,h,0],9,[-w/2,0])}}
 m.set(M.GLOSS,fc);const f=.065,z0=-D,z1=-D+.07;
 m.box(o.x0,o.y0,z0,o.x0+f,o.y1,z1,'XZ',9);m.box(o.x1-f,o.y0,z0,o.x1,o.y1,z1,'xZ',9);m.box(o.x0,o.y0,z0,o.x1,o.y0+f,z1,'YZ',9);m.box(o.x0,o.y1-f,z0,o.x1,o.y1,z1,'yZ',9);
 const tr=o.y0+h*.7;m.box(o.x0+f,tr,z0,o.x1-f,tr+.06,z1,'YyZ',9);m.box(cx-.035,o.y0+f,z0,cx+.035,tr,z1,'xXZ',9);if(w>1.5)m.box(cx-.03,tr+.06,z0,cx+.03,o.y1-f,z1,'xXZ',9);
 m.set(M.METAL,0x8d9296);m.box(o.x0-.05,o.y0-.05,-.1,o.x1+.05,o.y0-.01,.11,'YyZxX',9);
 const tm=st.trimMat??M.PLASTER;m.set(tm,st.trim);const p=opt.ped;
 if(p&&p!=='none'){const b=.16,e=.06;m.box(o.x0-b,o.y0,0,o.x0,o.y1+b,e,'xXZ',9);m.box(o.x1,o.y0,0,o.x1+b,o.y1+b,e,'xXZ',9);m.box(o.x0,o.y1,0,o.x1,o.y1+b,e,'yYZ',9);
  if(p!=='frame'){const y=o.y1+b+.16;m.box(o.x0-b-.08,y,0,o.x1+b+.08,y+.12,.24,'xXyYZ',9);for(const s of[o.x0-b,o.x1]){m.box(s+.01,o.y1+b-.12,e,s+b-.01,y,.18,'xXyZ',9)}
   if(p==='tri'||p==='seg'){const a=o.x0-b-.08,c=o.x1+b+.08,H=.52,T=.11;const pts=p==='tri'?[[a,y+.12],[cx,y+.12+H],[c,y+.12]]:arc(cx,y+.12-.5,Math.hypot((c-a)/2,.5),Math.PI-Math.atan2(.5,(c-a)/2),Math.atan2(.5,(c-a)/2),8);
    for(let i=0;i<pts.length-1;i++){const A0=pts[i],B0=pts[i+1],dx=B0[0]-A0[0],dy=B0[1]-A0[1];m.quad([A0[0],A0[1],.24],[dx,dy,0],[0,T,0],9);m.quad([A0[0],A0[1]+T,.24],[dx,dy,0],[0,0,-.24],9);m.quad([A0[0],A0[1],.0],[dx,dy,0],[0,0,.24],9)}
    m.fan(p==='tri'?[[a,y+.12],[c,y+.12],[cx,y+.12+H]]:[[a,y+.12],[c,y+.12],...pts.slice(1,-1).reverse()],.05)}
   if(p==='key'){m.box(cx-.14,o.y1-.02,0,cx+.14,o.y1+b+.17,.16,'xXyZ',9)}}}
 if(opt.lip){m.set(tm,st.trim);m.box(o.x0-.2,o.y0-.2,0,o.x1+.2,o.y0-.05,.12,'xXyYZ',9)}}
// балкон с кованой решёткой
export function balcony(m,x0,x1,y,d=.95,open=false){m.set(M.CONCRETE,0x9b958a);m.box(x0,y-.16,0,x1,y,d,'xXyYZ',.6);m.set(M.PLASTER,0xb9b2a4);for(const x of[x0+.25,x1-.4]){m.box(x,y-.5,0,x+.15,y-.16,.35,'xXyZ',9);m.box(x,y-.32,.35,x+.15,y-.16,.68,'xXyZ',9)}
 m.set(M.METAL,0x1d1f20);const h=.98,rail=(a,b,c,e)=>{const L=Math.hypot(b-a,e-c),n=Math.max(2,Math.round(L/.13));m.tube([[a,y+h,c],[b,y+h,e]],.02,5);m.tube([[a,y+.09,c],[b,y+.09,e]],.012,4);m.tube([[a,y+.78,c],[b,y+.78,e]],.01,4);
  for(let i=0;i<=n;i++){const t=i/n,x=lerp(a,b,t),z=lerp(c,e,t);m.tube([[x,y,z],[x,y+h,z]],.008,3);if(i<n&&i%2===0){const x2=lerp(a,b,(i+.5)/n),z2=lerp(c,e,(i+.5)/n),k=[];for(let j=0;j<8;j++){const g=j/8*Math.PI*2;k.push([x2+(b-a)/L*Math.cos(g)*.055,y+.44+Math.sin(g)*.13,z2+(e-c)/L*Math.cos(g)*.055])}m.tube(k,.007,3,true)}}};
 rail(x0+.04,x1-.04,d-.04,d-.04);rail(x0+.04,x0+.04,0,d-.04);rail(x1-.04,x1-.04,0,d-.04)}
export function drainpipe(m,x,H,z=.13){m.set(M.METAL,0x8f959a);const p=[[x,H-.35,z+.35],[x,H-.75,z+.05],[x,H-1.3,z]];for(let y=H-3;y>1;y-=2.4)p.push([x,y,z]);p.push([x,.75,z],[x,.5,z+.04],[x,.36,z+.22]);m.tube(p,.068,7);m.push().T(x,H-.4,z+.35).lathe([[.07,-.02],[.13,.18],[.15,.34],[.12,.34]],8);m.pop();for(let y=2.2;y<H-1.5;y+=2.4){m.push().T(x,y,z).lathe([[.07,-.03],[.085,-.03],[.085,.03],[.07,.03]],7);m.pop();m.box(x-.015,y-.015,0,x+.015,y+.015,z-.05,'xXyY',9)}}
function cornice(m,x0,x1,y,s,c,mat){m.set(mat,c);const L=[[0,.16,.1],[.16,.34,.2],[.34,.46,.42*s],[.46,.62,.6*s]];for(const[a,b,d]of L)m.box(x0,y+a,0,x1,y+b,d,'yYZxX',1.5);if(s>=1)for(let x=x0+.3;x<x1-.2;x+=.62)m.box(x,y+.16,.2,x+.2,y+.34,.44*s,'xXyZ',9)}
function roof(m,R,w,H,st,D){const top=H+.62,rise=st.rise??2.6,dp=6.5;m.set(M.ROOF,st.roof??0x6b7378);m.quad([-.1,top,.45],[w+.2,0,0],[0,rise,-dp],1.5);m.quad([-.1,top+rise,-dp+.45],[w+.2,0,0],[0,0,-(D-dp)],3);m.set(M.PLASTER,mixc(hex(st.wall),[0,0,0],.15));for(const s of[0,1]){const x=s*w;const a=m.n;m.v(x,top,.4,s?1:-1,0,0,0,0);m.v(x,top+rise,-dp+.4,s?1:-1,0,0,0,0);m.v(x,top,-dp+.4,s?1:-1,0,0,0,0);s?m.tri(a,a+2,a+1):m.tri(a,a+1,a+2)}
 m.set(M.METAL,0x3b3f42);m.tube([[0,top+.62,.32],[w,top+.62,.32]],.016,4);m.tube([[0,top+.34,.34],[w,top+.34,.34]],.012,4);for(let x=.2;x<w;x+=1.9)m.tube([[x,top,.34],[x,top+.64,.32]],.014,4);
 for(let x=3+R()*3;x<w-2;x+=6+R()*6){const z=-3-R()*3,b=top+(-z+.45)/dp*rise;m.set(M.BRICK,0xa4604a);m.box(x,b-.4,z,x+.9+R()*.8,b+1.5+R()*.8,z+.7,'xXyYzZ',2);m.set(M.METAL,0x6d7276);m.box(x-.06,b+2.3,z-.06,x+1.7,b+2.36,z+.76,'xXyYzZ',9)}
 if(st.dormer)for(let x=4;x<w-3;x+=8.2){const z=-1.7;m.push().T(x,top+.75,z);m.set(M.ROOF,0x5f676c);m.box(-.75,-.2,-1.6,.75,1.25,.0,'xX',2);m.set(M.PLASTER,mixc(hex(st.wall),[1,1,1],.1));m.quad([-.75,-.2,0],[1.5,0,0],[0,1.45,0],2);m.set(M.WIN,[R(),R(),R()],R()<.5?.7:.1);m.quad([-.4,.1,.02],[.8,0,0],[0,.95,0],9,[-.4,0]);m.set(M.ROOF,0x5f676c);m.quad([-.9,1.05,.15],[.9,.5,0],[0,0,-2],2);m.quad([0,1.55,.15],[.9,-.5,0],[0,0,-2],2);m.pop()}
 for(let i=0;i<w/14;i++){const x=2+R()*(w-4),z=-4-R()*2,b=top+rise*.8;m.set(M.METAL,0x4a4e50);m.tube([[x,b-.5,z],[x,b+2.6,z]],.018,4);for(let k=0;k<4;k++)m.tube([[x-.5+k*.06,b+1.7+k*.24,z],[x+.5-k*.06,b+1.7+k*.24,z]],.009,3);if(R()<.4){m.push().T(x+.5,b+.6,z).RX(1.1);m.set(M.METAL,0xb9bcbe);m.lathe([[0,-.05],[.25,0],[.38,.09]],10);m.lathe([[.38,.09],[.25,.01],[0,-.04]],10);m.pop()}}}
// витрина магазина, куда не заходим
function shopfront(m,R,o,u,st){const w=o.x1-o.x0,cx=(o.x0+o.x1)/2,D=.3,dw=1.05,dx=u.doorL?o.x0+.1:o.x1-.1-dw;m.set(M.STONE,mixc(hex(st.base),[1,1,1],.1));reveal(m,o,0,D,2);
 m.set(M.WIN,[R(),R(),R()],u.dark?.08:1);m.quad([o.x0,o.y0,-D],[w,0,0],[0,o.y1-o.y0,0],9,[-w/2,0]);m.set(M.GLOSS,u.fr??0x24272a);const f=.07,a=-D,b=-D+.09;
 for(const x of[o.x0,o.x1-f])m.box(x,o.y0,a,x+f,o.y1,b,'xXZ',9);m.box(o.x0,o.y1-f,a,o.x1,o.y1,b,'yZ',9);m.box(o.x0,2.55,a,o.x1,2.62,b,'yYZ',9);
 const wx0=u.doorL?dx+dw:o.x0,wx1=u.doorL?o.x1:dx;m.set(M.STONE,st.base);m.box(wx0,o.y0,a,wx1,o.y0+.55,b+.06,'xXYZ',1);m.set(M.GLOSS,u.fr??0x24272a);for(let x=wx0;x<=wx1+.01;x+=(wx1-wx0)/Math.max(1,Math.round((wx1-wx0)/1.5)))m.box(x-.03,o.y0+.55,a,x+.03,2.55,b,'xXZ',9);
 m.box(dx,o.y0,a,dx+.1,2.55,b+.02,'xXZ',9);m.box(dx+dw-.1,o.y0,a,dx+dw,2.55,b+.02,'xXZ',9);m.box(dx,o.y0,a,dx+dw,o.y0+.28,b+.02,'YZ',9);m.set(M.CHROME,0xc9c9c9);m.tube([[dx+(u.doorL?dw-.18:.18),1,b+.08],[dx+(u.doorL?dw-.18:.18),1.5,b+.08]],.014,6);
 if(u.sign){const r=A[u.sign],sw=Math.min(w,(o.x1-o.x0)*.94),sh=sw*(r.h/r.w),H=Math.min(sh,.95),W=H*r.w/r.h,y=o.y1+.12;m.set(M.METAL,0x17181a);m.box(cx-W/2-.04,y-.04,.02,cx+W/2+.04,y+H+.04,.13,'xXyYZ',9);m.set(M.ATLASLIT,[1,1,1],u.glow??.75);m.pic([cx-W/2,y,.135],[W,0,0],[0,H,0],r.r);m.light(cx,y+H/2,.75,u.lc??0xfff0d8,u.li??1.1,.25)}
 if(u.awn){m.set(M.LEATHER,u.awn);const y=o.y1+.05;m.quad([o.x0-.1,y-.7,1.3],[w+.2,0,0],[0,.7,-1.28],1);m.quad([o.x1+.1,y-.72,1.3],[-w-.2,0,0],[0,.7,-1.28],1);m.quad([o.x0-.1,y-.95,1.3],[w+.2,0,0],[0,.25,0],1)}
 if(!u.dark)for(const x of[lerp(o.x0,o.x1,.28),lerp(o.x0,o.x1,.72)])m.light(x,2.2,.25,u.lc??0xffdca8,1.8,.35);
}
function entrance(m,R,o,u,st){const w=o.x1-o.x0,cx=(o.x0+o.x1)/2,D=.35;m.set(M.STONE,mixc(hex(st.base),[1,1,1],.08));reveal(m,o,0,D,2);const c=u.c??0x5a3a26;m.set(M.WOOD,c);m.quad([o.x0,o.y0,-D],[w,0,0],[0,o.y1-o.y0,0],1);const n=2,pw=w/2;for(let i=0;i<n;i++)for(const[a,b]of[[.12,.78],[.9,1.25],[1.36,2.15]]){m.set(M.WOOD,mixc(hex(c),[1,1,1],.1));m.rbox(o.x0+i*pw+.1,o.y0+a,-D,o.x0+(i+1)*pw-.1,o.y0+b,-D+.05,.025,9)}m.box(cx-.03,o.y0,-D,cx+.03,o.y0+2.3,-D+.08,'xXZ',9);m.set(M.WIN,[R(),R(),R()],.7);m.quad([o.x0+.1,o.y0+2.38,-D+.02],[w-.2,0,0],[0,Math.max(.2,o.y1-o.y0-2.48),0],9,[-w/2,0]);
 m.set(M.CHROME,0xd9c08a);m.sphere(cx+.12,o.y0+1.08,-D+.1,.035,8);m.set(M.METAL,0x6e7377);m.box(o.x1+.12,1.35,0,o.x1+.24,1.62,.05,'xXyYZ',9);
 m.set(M.STONE,0x8c8680);m.box(o.x0-.1,0,0,o.x1+.1,.2,.36,'xXYZ',1);m.set(M.METAL,0x222426);m.push().T(cx,o.y1+.42,.0);m.box(-.06,-.05,0,.06,.05,.22,'xXyYZ',9);m.set(M.EMIT,0xffd9a0,.8);m.sphere(0,-.09,.24,.09,8);m.pop();m.light(cx,o.y1+.25,.45,0xffce90,2.2,.12)}
// подворотня
function gateway(m,R,o,u,st){const w=o.x1-o.x0,L=u.len??13.6,h=o.y1-o.y0,cx=(o.x0+o.x1)/2,r=w*.36;m.set(M.PLASTER,u.wc??mixc(hex(st.wall),[.3,.25,.15],.25));archTop(m,o,st.rust?.05:0,r,L,[st.gmat??st.mat??M.PLASTER,st.base]);const hs=h-r;m.quad([o.x0,o.y0,0],[0,0,-L],[0,hs,0],.5);m.quad([o.x1,o.y0,-L],[0,0,L],[0,hs,0],.5);m.set(M.ASPHALT,0x6f6d6a);m.quad([o.x0,o.y0,0],[w,0,0],[0,0,-L],.5);
 m.set(M.METAL,0x1b1d1f);const leaf=(x0,s,a)=>{m.push().T(x0,o.y0,-.5).RY(a);const W=w/2;for(let i=0;i<=8;i++){const x=s*i*W/8;const H=hs-.15+Math.sqrt(Math.max(0,1-((i*W/8-W)/W)**2))*r*.86;m.tube([[x,.08,0],[x,H,0]],.014,4);m.push().T(x,H,0).lathe([[.024,0],[.0,.1]],4);m.pop()}for(const y of[.12,1.05,1.2,hs-.2])m.tube([[0,y,0],[s*W,y,0]],.018,4);m.pop()};
 if(u.gate!==0){leaf(o.x0,1,u.open?-1.45:0);leaf(o.x1,-1,u.open?1.45:0)}
 m.set(M.EMIT,0xffb766,.9);m.sphere(cx,h+o.y0-.5,-L*.45,.1,8);m.light(cx,h+o.y0-.65,-L*.45,0xffa95a,5,.12);m.set(M.STONE,0x7d7771);for(const x of[o.x0,o.x1]){m.push().T(x,o.y0,.02).lathe([[.17,0],[.15,.35],[0,.48]],8);m.pop()}
 if(!u.open){m.set(M.PLASTER,0xc9a45c);m.push().T(cx,0,-L-9);wall(m,-7,7,0,14,[],0,2);for(let f=0;f<4;f++)for(let i=-2;i<=2;i++){m.set(M.WIN,[R(),R(),R()],R()<.5?.7:.1);m.quad([i*2.4-.6,2+f*3.4,.03],[1.2,0,0],[0,1.9,0],9,[-.6,0])}m.pop();m.set(M.ASPHALT,0x6f6d6a);m.quad([cx-7,o.y0,-L],[14,0,0],[0,0,-9],1)}}
// один дом. b={side,x0,x1,fl,st,units}
// узкая горизонтальная полка вдоль стены, с разрывами на проёмах; up: 1 — верхняя грань, 0 — нижняя
function shelfStrip(m,w,y,z0,z1,ops,up,t=3){let seg=[[0,w]];for(const o of ops)if(o.y0<y-.001&&o.y1>y+.001)seg=seg.flatMap(([a,c])=>o.x1<=a||o.x0>=c?[[a,c]]:[[a,o.x0],[o.x1,c]].filter(([p,q])=>q-p>.01));for(const[a,c]of seg)up?m.quad([a,y,z1],[c-a,0,0],[0,0,z0-z1],t):m.quad([a,y,z0],[c-a,0,0],[0,0,z1-z0],t)}
// угловые дома: торец одного не должен закрывать окна другого. b.e — с какой высоты торец вообще нужен
export function corners(B){const F=B.map(b=>{const w=b.x1-b.x0,H=(b.st.gh??4.5)+(b.fl-1)*(b.st.fh??3.7)+1,o=b.M?[b.M[0],b.M[2]]:b.side==='N'?[b.x0,-FZ]:[b.x1,FZ],r=b.M?b.R||0:b.side==='N'?0:Math.PI;return{b,w,H,d:b.d??14,o,t:[Math.cos(r),-Math.sin(r)],n:[Math.sin(r),Math.cos(r)]}});
 for(const f of F)f.b.e=[0,1].map(k=>{const p=[f.o[0]+f.t[0]*f.w*k,f.o[1]+f.t[1]*f.w*k],n=f.t.map(v=>k?v:-v);let e=0;for(const g of F){if(g===f||g.n[0]*n[0]+g.n[1]*n[1]<.99)continue;const q=[p[0]-g.o[0],p[1]-g.o[1]];if(Math.abs(q[0]*n[0]+q[1]*n[1])>.35)continue;const a=q[0]*g.t[0]+q[1]*g.t[1],c=a-(f.n[0]*g.t[0]+f.n[1]*g.t[1])*f.d;if(Math.min(Math.max(a,c),g.w)-Math.max(Math.min(a,c),0)>1)e=Math.max(e,g.H)}return e});return B}
export function building(m,b,i){const R=rng(b.seed??(b.x0*7.3+1000)),st=b.st,w=b.x1-b.x0,gh=st.gh??4.5,fh=st.fh??3.7,H=gh+(b.fl-1)*fh+.5;m.begin(b.name??('дом '+i),b.zone??'street');m.push();const L=x=>b.side==='S'?b.x1-x:x-b.x0;
 if(b.M)m.T(...b.M).RY(b.R||0);else if(b.side==='N')m.T(b.x0,0,-FZ);else m.T(b.x1,0,FZ).RY(Math.PI);
 const ops=[],G=[];const units=(b.units??[]).map(u=>{let a=u.x0,c=u.x1;if(a===undefined){a=u.x-u.w/2;c=u.x+u.w/2}if(!u.local&&!b.M){const p=L(a),q=L(c);a=Math.min(p,q);c=Math.max(p,q)}return{...u,s0:a,s1:c}}).sort((a,b)=>a.s0-b.s0);
 for(const u of units){const o=u.t==='venue'?null:{x0:u.s0,x1:u.s1,y0:u.t==='shop'?.14:.14,y1:u.t==='arch'?(u.h??3.9):u.t==='door'?3.1:u.h??3.05,u};if(o)G.push(o);else for(const v of u.ops(u,L))G.push({...v,venue:u})}
 // рядовые окна первого этажа — в свободных местах
 const bay=st.bay??2.9;let free=[[0,w]];for(const u of units){free=free.flatMap(([a,c])=>u.s1<=a||u.s0>=c?[[a,c]]:[[a,u.s0],[u.s1,c]].filter(([p,q])=>q-p>1.9))}
 for(const[a,c]of free){const n=Math.max(1,Math.floor((c-a)/bay)),k=(c-a)/n,ww=Math.min(1.25,k*.5);if(c-a<1.9)continue;for(let j=0;j<n;j++){const x=a+k*(j+.5);G.push({x0:x-ww/2,x1:x+ww/2,y0:1.35,y1:3.35,plain:1})}}
 // верхние этажи
 const N=st.bays??Math.max(2,Math.round(w/bay)),step=w/N,ww=st.ww??1.22;const erk=(st.erk??[]).map(e=>({...e,x0:e.i0*step+.15,x1:e.i1*step-.15}));
 for(let f=1;f<b.fl;f++)for(let j=0;j<N;j++){const x=step*(j+.5),y=gh+(f-1)*fh+.95,h=f===b.fl-1&&st.low?1.55:(f===1?2.2:2.05),e=erk.find(e=>x>e.x0&&x<e.x1&&f>=e.f0&&f<=e.f1);if(e)continue;const blind=st.blind&&R()<.05;ops.push({x0:x-ww/2,x1:x+ww/2,y0:y,y1:y+h,f,j,arch:st.arch?.includes(f)?ww/2:0,blind})}
 const mat=st.mat??M.PLASTER,gm=st.gmat??mat;
 // первый этаж: цоколь, руст, стена. Они вынесены вперёд: торцы закрываем, на углу тянем до соседнего фасада
 const kray=(z,y0,y1)=>{for(const s of[0,1]){const c=(b.e?.[s]??0)>0?z:0,i=c?.002:0;if(c)m.quad([s?w:-c,y0,z],[c,0,0],[0,y1-y0,0],2);s?m.quad([w+c-i,y0,z],[0,0,-z],[0,y1-y0,0],2):m.quad([i-c,y0,0],[0,0,z],[0,y1-y0,0],2)}};
 m.set(M.STONE,st.plinth??0x7c756d);const lowG=G.map(o=>({...o}));wall(m,0,w,0,.62,lowG,.09,.7);kray(.09,0,.62);shelfStrip(m,w,.62,0,.09,G,1,1.2);
 for(const o of G)if(o.y0<.62){m.quad([o.x0,Math.max(0,o.y0),.09],[0,0,-.09],[0,.62-Math.max(0,o.y0),0],2);m.quad([o.x1,Math.max(0,o.y0),0],[0,0,.09],[0,.62-Math.max(0,o.y0),0],2)}
 m.set(gm,st.base);if(st.rust){kray(.06,.62,gh-.35);const n=Math.round((gh-.35-.62)/.42),k=(gh-.35-.62)/n;for(let r=0;r<n;r++){const y=.62+r*k;wall(m,0,w,y+.035,y+k,G,.06,.9);wall(m,0,w,y,y+.035,G,.02,3);shelfStrip(m,w,y,.01,.06,G,1);shelfStrip(m,w,y+.035,.02,.06,G,0)}for(const o of G){const z=.06,D=o.y1-Math.max(.62,o.y0);m.quad([o.x0,Math.max(.62,o.y0),.06],[0,0,-.06],[0,D,0],3);m.quad([o.x1,Math.max(.62,o.y0),0],[0,0,.06],[0,D,0],3);m.quad([o.x0,o.y1,0],[o.x1-o.x0,0,0],[0,0,.06],3)}}else wall(m,0,w,.62,gh-.35,G,0,.8);
 m.set(st.trimMat??M.PLASTER,st.trim);m.box(0,gh-.35,0,w,gh-.12,.14,'yYZxX',1.2);m.box(0,gh-.12,0,w,gh,.22,'yYZxX',1.2);
 m.set(mat,st.wall);wall(m,0,w,gh,H,[...ops,...erk.map(e=>({x0:e.x0,x1:e.x1,y0:gh+(e.f0-1)*fh+.2,y1:gh+e.f1*fh+.1}))],0,1.1);
 for(const o of ops){if(o.blind){m.set(mat,st.wall);m.quad([o.x0,o.y0,-.12],[o.x1-o.x0,0,0],[0,o.y1-o.y0,0],2);reveal(m,o,0,.12,3);continue}windowUnit(m,R,o,st,{ped:(st.ped??[])[o.f-1]??'none',lip:st.lip})}
 for(const o of G){const u=o.u;if(o.venue)continue;if(o.plain)windowUnit(m,R,o,{...st,wall:st.base},{ped:'none'});else if(u.t==='shop')shopfront(m,R,o,u,st);else if(u.t==='door')entrance(m,R,o,u,st);else if(u.t==='arch')gateway(m,R,o,u,st)}
 // эркеры
 for(const e of erk){const y0=gh+(e.f0-1)*fh+.2,y1=gh+e.f1*fh+.1,d=.95,W=e.x1-e.x0,n=Math.max(1,Math.round(W/2.1));m.push().T(e.x0,0,0);const eo=[],so=[];for(let f=e.f0;f<=e.f1;f++)for(let j=0;j<n;j++){const x=W/n*(j+.5),y=gh+(f-1)*fh+.95;eo.push({x0:x-.62,x1:x+.62,y0:y,y1:y+2.05})}
  m.set(e.mat??mat,e.c??st.trim);m.push().T(0,0,d);wall(m,0,W,y0,y1,eo,0,1);for(const o of eo)windowUnit(m,R,o,st,{ped:'none',lip:1});m.pop();
  m.set(e.mat??mat,e.c??st.trim);m.quad([0,y0,0],[0,0,d],[0,y1-y0,0],1);m.quad([W,y0,d],[0,0,-d],[0,y1-y0,0],1);m.box(-.06,y1,0,W+.06,y1+.2,d+.08,'xXyYZ',1);m.set(st.trimMat??M.PLASTER,st.trim);m.box(-.05,y0-.18,0,W+.05,y0,d+.06,'xXyYZ',1);
  for(let k=1;k<=4;k++){const t=k/4;m.box(W*.09*k,y0-.18-.22*k,0,W-W*.09*k,y0-.18-.22*(k-1),d*(1-t*.8),'xXyZ',2)}
  if(e.balc)balcony(m,0,W,y1+.2,d,true);m.pop()}
 for(const c of st.balc??[]){const x=step*(c[0]+.5);balcony(m,x-1.05,x+1.05,gh+(c[1]-1)*fh+.72)}
 if(st.pil){m.set(st.trimMat??M.PLASTER,st.trim);for(let j=0;j<=N;j++){if(!(st.pil===true||st.pil.includes(j)))continue;const x=Math.min(w-.36,Math.max(.36,step*j));if(erk.some(e=>x>e.x0-.4&&x<e.x1+.4))continue;m.box(x-.3,gh,0,x+.3,H-.1,.13,'xXZ',1.4);m.box(x-.38,H-.75,0,x+.38,H-.1,.22,'xXyYZ',2);m.box(x-.38,gh,0,x+.38,gh+.4,.2,'xXYZ',2)}}
 for(const f of st.belt??[]){m.set(st.trimMat??M.PLASTER,st.trim);m.box(0,gh+f*fh,0,w,gh+f*fh+.2,.15,'yYZxX',1.6)}
 cornice(m,0,w,H,st.corn??1,st.trim,st.trimMat??M.PLASTER);roof(m,R,w,H,st,b.d??14);
 // торцы
 m.set(mat,mixc(hex(st.wall),[0,0,0],.12));const sd=b.d??14;const[e0,e1]=b.e??[0,0];if(e0<H)m.quad([0,e0,-sd],[0,0,sd],[0,H+.5-e0,0],2);if(e1<H)m.quad([w,e1,0],[0,0,-sd],[0,H+.5-e1,0],2);
 drainpipe(m,.35,H+.5);if(w>22)drainpipe(m,w-.35,H+.5);
 // синяя табличка с номером
 if(b.num){const r=A['num'+b.num];if(r){const s=b.side==='S'?1.1:w-1.1-.62;m.set(M.ATLASLIT,[1,1,1],.35);m.pic([s,3.55,.1],[.62,0,0],[0,.62*r.h/r.w,0],r.r)}}
 if(b.extra)b.extra(m,R,{w,H,gh,fh,step,L});m.pop();m.end()}
// машина: кузова, диски и мелочи — в cars.js
export {car} from './cars.js';
export function tree(m,R,x,z,h=7){m.push().T(x,0,z);m.set(M.WOOD,0xa89a88,.5);const top=[R()*.5-.25,h*.5,R()*.5-.25],mid=[R()*.16,h*.24,R()*.16];m.tube([[0,-.05,0],[0,.12,0],[mid[0]*.5,h*.1,mid[2]*.5],mid,top],t=>.15-t*.07+.12*Math.pow(1-t,14),9);const ends=[],T2=[top[0]*1.4,h*.80,top[2]*1.4];m.tube([top,T2],t=>.08-t*.05,6);ends.push([T2,top]);
 for(let i=0;i<9;i++){const a=i/9*6.28+R()*.5,r=h*(.10+R()*.15),y=h*(.58+R()*.36),s=.35+R()*.6,b=[lerp(mid[0],top[0],s),lerp(mid[1],top[1],s),lerp(mid[2],top[2],s)],p=[top[0]+Math.cos(a)*r,y,top[2]+Math.sin(a)*r],k=[lerp(b[0],p[0],.5)+(R()-.5)*.2,lerp(b[1],p[1],.58),lerp(b[2],p[2],.5)+(R()-.5)*.2];m.tube([b,k,p],t=>.06-t*.042,5);ends.push([p,k]);for(let j=0;j<3;j++){const f=.35+R()*.6,o=[lerp(k[0],p[0],f),lerp(k[1],p[1],f),lerp(k[2],p[2],f)],q=[o[0]+(R()-.5)*h*.18,o[1]+(R()-.15)*h*.13,o[2]+(R()-.5)*h*.18];m.tube([o,q],t=>.022-t*.014,4);ends.push([q,o])}}
 m.crown(R,ends,[top[0],h*.72,top[2]],{n:5,s:h*.165,rx:h*.30,ry:h*.30,g:.48+R()*.05});m.pop()}
export function bench(m){m.set(M.METAL,0x202325);for(const x of[-.8,.8]){m.tube([[x,0,.22],[x,.42,.22],[x,.44,-.2],[x,.9,-.36]],.024,6);m.tube([[x,0,-.3],[x,.44,-.2]],.024,6);m.tube([[x,.64,-.27],[x,.66,.2],[x,.42,.22]],.018,6)}m.set(M.WOOD,0x8a5a34);for(let i=0;i<5;i++)m.rbox(-1,.44,-.18+i*.085,1,.475,-.11+i*.085,.008,.5);for(let i=0;i<4;i++){const t=i/4,y=.54+i*.095,z=-.25-t*.14;m.rbox(-1,y,z-.015,1,y+.075,z+.015,.008,.5)}}
// чугунная решётка
export function fence(m,x0,z0,x1,z1,h=1.1){const L=Math.hypot(x1-x0,z1-z0);m.push().T(x0,0,z0).RY(-Math.atan2(z1-z0,x1-x0));m.set(M.METAL,0x191b1c);m.tube([[0,h-.12,0],[L,h-.12,0]],.016,4);m.tube([[0,.16,0],[L,.16,0]],.016,4);for(let x=0;x<=L;x+=.15){m.tube([[x,0,0],[x,h,0]],.009,3)}for(let x=0;x<=L+.01;x+=L/Math.max(1,Math.round(L/2.4)))m.push().T(x,0,0).lathe([[.05,0],[.04,.1],[.03,h],[.055,h+.05],[.03,h+.12],[0,h+.17]],6),m.pop();m.pop()}
// ряд домов на дальнем плане: простые окна, карниз, крыша; всегда лицом к точке o.to
export function farRow(m,R,P,o={}){const to=o.to??[0,0],D=o.D??16;for(let s=0;s<P.length-1;s++){let[ax,az]=P[s],[bx,bz]=P[s+1];const L=Math.hypot(bx-ax,bz-az);if(-(bz-az)*(to[0]-(ax+bx)/2)+(bx-ax)*(to[1]-(az+bz)/2)<0){[ax,az,bx,bz]=[bx,bz,ax,az]}
 let t=0;while(t<L-6){let w=Math.min(L-t,(o.w??24)+R()*22);if(L-t-w<9)w=L-t;const h=(o.h??16)+R()*(o.dh??5),f=o.fl??Math.max(2,Math.round(h/3.9)),c=(o.c??[0xd8bf8a,0xcfb7a2,0xc9a07a,0xd9cda8,0xb9b2a6,0xcf9d86,0xc7c0ae,0xaeb6b0,0xdcc27a])[R()*(o.c?.length??9)|0],n=Math.max(3,Math.round(w/(o.bay??3.3))),W=mixc(hex(c),[1,1,1],.45);
  m.push().T(ax+(bx-ax)*t/L,o.y??0,az+(bz-az)*t/L).RY(-Math.atan2(bz-az,bx-ax));m.set(M.PLASTER,c);
  // стена: углы сетки обходят лопатки, цоколь, пояс и карниз — под ними готовый свет чёрный и расплывался по стене провалами
  const pl=R()<.4,k=Math.max(1,Math.round(w/14)),X=pl?[0,.34]:[0];for(let i=1;i<k;i++)X.push(pl?w*(Math.floor(n*i/k/2)*2+1)/n:w*i/k);if(pl&&n%2===0)X.push(w-.34);X.push(w);{const Y=[1,Math.min(h*.6,h/f+.6),h-1.2,h],s=m.n,q=X.length;for(const y of Y)for(const x of X)m.v(x,y,0,0,0,1,x,y);for(let j=0;j<3;j++)for(let i=0;i<q-1;i++){const a=s+j*q+i;m.tri(a,a+1,a+q+1);m.tri(a,a+q+1,a+q)}}
  m.quad([w,0,0],[0,0,-D],[0,h,0],16);m.quad([0,0,-D],[0,0,D],[0,h,0],16);m.set(M.STONE,mixc(hex(c),[.2,.18,.16],.5));m.box(0,0,0,w,1,.14,'YZ',20);m.set(M.PLASTER,W);m.box(-.15,h,-.5,w+.15,h+.7,.6,'xXyZ',20);m.box(0,h/f*.98,0,w,h/f*.98+.35,.22,'yYZ',20);if(pl)for(let i=0;i<=n;i+=2){const x=w*i/n;m.box(Math.max(0,x-.3),h/f,0,Math.min(w,x+.3),h,.16,'xXZ',20)}
  m.set(M.ROOF,[0x5d676c,0x6f5145,0x5b6f63,0x7a5a48][R()*4|0]);const rh=2.6+R()*1.8;m.quad([-.15,h+.7,.6],[w+.3,0,0],[0,rh,-6.5],14);m.quad([-.15,h+.7+rh,-5.9],[w+.3,0,0],[0,0,-(D-6)],14);
  for(let j=0;j<f;j++)for(let i=0;i<n;i++){const k=R(),x=w*(i+.5)/n,y=h*(j+.26)/f,l=k<(o.lit??.24),hh=Math.min(2.1,h/f*.56);if(o.near){m.set(M.PLASTER,W);m.box(x-.74,y-.14,0,x+.74,y,.14,'yYZ',9);m.box(x-.74,y+hh,0,x+.74,y+hh+.2,.12,'yYZ',9)}m.set(l?M.EMIT:M.GLOSS,l?[1,.72+R()*.14,.42+R()*.2]:0x20262d,l?.16+R()*.2:1);m.quad([x-.58,y,.05],[1.16,0,0],[0,hh,0],20);if(o.near||w<60){m.set(M.SMOOTH,0xd9d6cd);m.box(x-.035,y,.05,x+.035,y+hh,.08,'Z',9);m.box(x-.58,y+hh*.68,.05,x+.58,y+hh*.68+.06,.08,'Z',9)}}
  for(let q=0;q<w/11;q++){m.set(M.BRICK,0x9a5a46);const x=1+R()*(w-3),z=-3-R()*3;m.box(x,h+1.5,z,x+1,h+4.2+R()*1.2,z+.8,'xXYzZ',20)}m.pop();t+=w+(R()<(o.gap??.06)?4:0)}}}
