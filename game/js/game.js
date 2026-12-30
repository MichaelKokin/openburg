// «На берегах не вы» — прогулка: ходьба, бары, люди, предметы, компания
import {Boats,TROI,FON} from './boat.js';
import {Renderer,MODES,mixEnv} from './render.js';import {buildProps} from './props.js';import {drawAtlas,fonts,AH} from './atlas.js';import {BOOKS,NERD} from './atlas.js';
import {V,LX,toW,toL,seen} from './venues.js';import {CARS,YARD,YARD2,PARK,URNY} from './street.js';import {LBOX,LCIRC} from './liteyny.js';import {SCIRC,SBOX,MESTA,skvY} from './skver.js';import {BX} from './bridge.js';import {polS,mesto,put,glad,STOJ} from './plosh.js';import {CX,CW,SG,BAGS,CHAIRS,VL,stepY,onStair,sgW,sgL,room as crRoom,liftMap,Ground,PATHS,ROADS,NEVP,CANP,NEVR,VC,PEREH,YUGP} from './center_def.js';import {SCHET,PROV,STENA,TEL as TELEZH} from './nevskiy.js';import {animate,handPt,fingerPt,gripM,headM,figure,armsPose,eyeH,GR,NB} from './folk.js';import {look,randomPerson,named,HEADS,BODIES} from './cast.js';import {rng} from './mesh.js';
import {BARS,STAMPS,HANDS,POUR,POURSAY,COINSAY,SMELL,SOLO,HOUR} from './data.js';import {CHATS,DOORS,NOTES,REAL,pick as pickChat,VO} from './talk.js';import {Sound} from './audio.js';import {UI} from './ui.js';import {Net} from './net.js';
import {razvod} from './razvod.js';
import {fontanka} from './fontanka_game.js';// мост Белинского
import {mesta} from './mesta.js';// места, которые добавили люди
import {ruki} from './ruka.js';
import * as Y from './bayty.js';import {progrev,zaranee,calm as gpu} from './progrev.js';import {tel,lost,LOST,slova} from './tel.js';// телефон: память, части мира, защита от падений
const {sin,cos,min,max,abs,hypot,atan2,PI,random,floor}=Math;const SW=.14,clamp=(x,a,b)=>min(b,max(a,x)),ang=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('nevy.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('nevy.'+k,JSON.stringify(v))}catch{}}};
const G=window.G={t:0,p:{x:-9.9,y:SW,z:13.6,yaw:-2.26,pit:.16,vx:0,vz:0},zone:'street',inside:false,mode:store.get('mode',0),play:false,prom:0,hand:null,stamps:new Set(store.get('stamps',[])),keys:{},joy:null,sit:null,npc:[],props:[],peers:[],anim:null,panel:false};
// ── где можно ходить ──
const AREA={street:[[-94,345,-10.75,10.75],[-10.5,11.9,-60,0],[-11.7,12.1,0,60],[280.2,306.1,-58,0],[279.9,306.1,0,58],[-52.9,12,0,33.2],[-52.9,-24.3,0,46],[-53,-30.3,0,58.9],[129.7,157.9,0,40.7],[101.8,104.6,-26,0],[YARD.x0+.4,YARD.x1-.4,YARD.z0+.4,YARD.z1-.4],[264.9,280.6,YARD2.az-1.42,YARD2.az+1.42],[YARD2.x0+.35,YARD2.x1-.35,YARD2.z0+.35,YARD2.z1-.35]],lit:[[LX-140,LX+140,-10.75,10.75],[LX-3.1,LX+3.1,-13.9,-10],[LX-54,LX+21,-11.05,-10],[LX+36.95,LX+40.65,10,13.4],[LX-61,LX+41.5,12.05,55]],br:[[BX-300,BX+338,-11.22,11.22],[BX-324,BX-294.35,-18.1,18.1],[BX-324,BX-297.45,-21.15,21.15],[BX-324,BX-301.05,-41.3,41.3],[BX-326,BX-304.75,-75,-41],[BX-324.6,BX-302.15,41,75],[BX-399,BX-323,-38.5,38.5],[BX-430.6,BX-398,-37,38],[BX-430.6,BX-401,-75,-36],[BX-429,BX-397.9,37.5,75],[BX-446,BX-430,-8.6,7.8],[BX+297,BX+345,-40,40]]};
const zoneAt=x=>x<-600?'cen':x>2500?'br':x>600?'lit':'street',OUT=z=>z==='street'||z==='lit'||z==='br'||z==='cen';const WHERE={street:'Улица Некрасова',lit:'Литейный проспект',br:'Троицкий мост',cen:'Сенатская площадь'};let GR2=null;
const BOX=[...SBOX],CIRC=[...SCIRC];// сквер у памятника; остальное добавим ниже
const carBoxes=()=>{for(const[x,z]of CARS)BOX.push([x-2.25,z-1,x+2.25,z+1]);BOX.push(...LBOX);CIRC.push(...LCIRC)};
for(const[x,z,r]of[[101,-9.2,.45],[107.4,-9.3,.45],[92,9.2,.45],[142.8,-9.2,.45],[50.8,-9.2,.45],[-20.6,-9.3,.45],[69.5,-9.3,.45],[281,38.6,.42],[133,20,.3],[135,30,.3],[153,32,.3],[143.5,17,.2],[151,28,.2],...PARK.map(q=>[...q,.24]),...URNY.map(q=>[...q,.3])])CIRC.push([x,z,r]);
BOX.push([97.9,YARD.z0+.3,99.8,YARD.z0+1.6],[YARD2.x0,YARD2.z0,YARD2.x0+1.6,YARD2.z1-4.4],[YARD2.x0+4.4,YARD2.z0,YARD2.x0+19.85,YARD2.z0+2.6],[YARD2.x0+11.3,YARD2.z0+2.4,YARD2.x0+13.3,YARD2.z0+3.5],[YARD2.x0+10,YARD2.z1-1.2,YARD2.x0+12,YARD2.z1],[YARD2.x1-5.6,YARD2.z1-1.1,YARD2.x1-2.6,YARD2.z1],[YARD2.x1-15.7,YARD2.z1-.8,YARD2.x1-14.5,YARD2.z1],[YARD2.x0+3.8,YARD2.z0+2.8,YARD2.x0+4,YARD2.z0+3.6]);
// если оказался внутри чего-то твёрдого — ближайшее свободное место
function unstick(p,r=.26){if(free(p.x,p.z,r,p.y))return true;for(let d=.12;d<4;d+=.12)for(let i=0;i<20;i++){const a=i/20*6.283+d,x=p.x+cos(a)*d,z=p.z+sin(a)*d;if(free(x,z,r,p.y)){p.x=x;p.z=z;return true}}return false}
function doorAt(x,z,r=0){for(const id in V){const v=V[id];const[lx,d]=toL(v,x,z);if(abs(lx-v.door.x)<v.door.w/2-.16&&d>-.5-r&&d<.95)return id}return null}
function venueAt(x,z){for(const id in V){const v=V[id];const[lx,d]=toL(v,x,z);if(lx>0&&lx<v.W&&d<v.D&&(d>.02||v.rooms&&d>-1.98&&roomAt(v,lx,d,G.p.y)))return id}return null}
// в большом доме несколько залов: в каком мы (по плану и высоте)
function roomAt(v,lx,d,y){let b=null;for(const k in v.rooms){const r=v.rooms[k];if(lx>=r.x0-.2&&lx<=r.x1+.2&&d>=r.d0&&d<=r.d1&&y>r.fl-.6&&y<r.top&&(!b||r.fl>v.rooms[b].fl))b=k}return b}
const STEP=.46;
// высота пола под ногами; py — где стоим сейчас (на лестнице и под ней разные этажи)
function surf(v,lx,d,r,py){let best=null;if(v.multi){const up=py-v.fl,k=r*.8;for(const c of v.col)if((c[4]??1)>up+.35&&(c[5]??0)<up+1.7&&lx>c[0]-k&&lx<c[2]+k&&d>c[1]-k&&d<c[3]+k)return null;for(const q of v.lev)if(lx>=q[0]&&lx<=q[2]&&d>=q[1]&&d<=q[3]){const y=q[6]?q[4]+(q[5]-q[4])*(d-q[1])/(q[3]-q[1]):q[4];if(abs(y-py)<STEP&&(best===null||y>best))best=y}return best}const t=y=>{if(abs(y-py)<STEP&&(best===null||y>best))best=y};
 if(!v.nobase){let ok=!(lx<.15+r||lx>v.W-.15-r||d>v.D-r);const up=py-v.fl;if(ok)for(const c of v.col)if((c[4]??1)>up+.35&&lx>c[0]-r*.8&&lx<c[2]+r*.8&&d>c[1]-r*.8&&d<c[3]+r*.8){ok=false;break}if(ok){const q=v.ramp;t(q&&lx>q.x0-.2&&lx<q.x1+.2&&d<q.d1?(d<q.d0?SW:SW+(v.fl-SW)*clamp((d-q.d0)/(q.d1-q.d0),0,1)):v.fl)}}
 else if(v.col.some(c=>(c[4]??1)>py-v.fl+.35&&lx>c[0]-.1&&lx<c[2]+.1&&d>c[1]-.1&&d<c[3]+.1))return null;
 for(const q of v.lev??[])if(lx>=q[0]&&lx<=q[2]&&d>=q[1]&&d<=q[3])t(q[6]?q[4]+(q[5]-q[4])*(d-q[1])/(q[3]-q[1]):q[4]);return best}
function free(x,z,r=.26,py=G.p.y){if(x<-600)return GR2?GR2.free(x,z,r,py)&&(!(G.lf?.st)||x<CX+800||crRoom(x,z,py,r)?.[0]==='lift'):true;const id=venueAt(x,z);if(id){const v=V[id],[lx,d]=toL(v,x,z);if(d<(v.multi?.64:.8)&&py<SW+.5&&(!v.multi||abs(lx-v.door.x)<4))return abs(lx-v.door.x)<v.door.w/2-.2;return surf(v,lx,d,r,py)!==null}
 const door=doorAt(x,z);const Z=zoneAt(x);if(!door&&!AREA[Z].some(a=>x>a[0]&&x<a[1]&&z>a[2]&&z<a[3]))return false;for(const b of BOX)if(x>b[0]-r&&x<b[2]+r&&z>b[1]-r&&z<b[3]+r)return false;for(const c of CIRC)if(abs(x-c[0])<2&&hypot(x-c[0],z-c[1])<c[2]+r)return false;return true}
function floorY(x,z,py=G.p.y){if(x<-600)return GR2?GR2.floor(x,z,py):0;const id=venueAt(x,z);if(id){const v=V[id],[lx,d]=toL(v,x,z);if(d<.8&&py<SW+.5&&(!v.multi||abs(lx-v.door.x)<4))return SW;return surf(v,lx,d,.0,py)??(py<v.fl+.6?v.fl:py)}
 if(x>2500){const s=polS(x-BX,z);if(s!==undefined)return s;const a=abs(z);return abs(x-BX)>345?0:a<.7?.22:a<8.3?0:a<8.76?.66:abs(x-BX)>296&&a>12?.0:.16}
 if(x>600)return z<-7.5||z>7.5?(z>11.3?.07:z>7.5&&x>LX+60&&x<LX+74?0:SW):0;const side=(x>-7.3&&x<8.8)||(x>283.6&&x<302.8);if(abs(z)<7.5||side)return 0;return skvY(x,z)-.01}
// ── люди ──
const W2=(v,x,d,h)=>{const[X,Z]=toW(v,x,d);return{x:X,z:Z,yaw:h+(v.side==='S'?PI:0)}};
function add(o){const c=o.name?{...named(o.name)}:o.c??{h:o.h,b:o.b,q:look({h:o.h,b:o.b,...o.o},o.R??random),sc:HEADS[o.h].f?.95:1,glasses:o.o?.glasses};const n={ph:random()*20,k:'stand',y:SW,zone:'street',...c,...o,bones:new Float32Array(NB*12),amb:null};n.g=HEADS[n.h].f?'f':'m';n.k0=n.k;n.yaw0=n.yaw;if(n.out)dress(n);G.npc.push(n);return n}
// в ноябре и январе на улице одеты теплее
function dress(n){const w=G.mode===1||G.mode===2;n.b=w?n.bc:n.b0;n.q=w?n.qc:n.q0;const r=G.mode===1&&n.walk&&(n.ub??=random()<.62?1+(random()*4|0):0);if(r&&!n.hold){n.hold='umb'+(n.ub>0&&n.ub<5?n.ub:3);n.umo=1}else if(!r&&n.umo){n.hold=null;n.umo=0}}
const DRINK={hroniki:['shot','shotr','rocks','wine'],redrum:['pint','ipa','stout','ale'],vino:['wine','white','wine','flute'],podp:['coffee'],f451:['coffee'],par:['wine']};
function populate(){G.npc.length=0;for(const id in V){const v=V[id],R=rng(id.length*331+id.charCodeAt(1)*7),B=BARS[id],y=v.fl,z=id;const s=v.spots;
  if(s.bar)v.man=add({...W2(v,s.bar.x,s.bar.d,s.bar.h),y,zone:z,k:B.shop?'read':'bar',h:B.man.h,b:B.man.b,o:B.man.o,R,role:'bar',ph:1});
  if(s.desk)for(const q of s.desk){if(hypot(q.x-s.bar.x,q.d-s.bar.d)<.1)continue;add({...W2(v,q.x,q.d,q.h),y:q.fy,zone:z,k:'read',c:randomPerson(R),role:'bar',ph:R()*9})}
  if(s.dj){const w=W2(v,s.dj.x,s.dj.d,s.dj.h);v.djw=[w.x,y+1.3,w.z];const dj=id==='hroniki'?add({...w,y,zone:z,k:'dj',name:'yakovlev',role:'dj',bpm:B.bpm}):add({...w,y,zone:z,k:'dj',c:randomPerson(R),role:'dj',bpm:B.bpm,phones:1});dj.phones=1}
  const taken=[];const D=DRINK[id]??['coffee'];const pick=a=>a[R()*a.length|0];
  for(const g of v.stand){const k=['dance','read','smoke','phone'].includes(g.p)?g.p:R()<.55?'talk':'drink';add({...W2(v,g.x,g.d,g.h),y:y+(g.y??0),zone:z,k,c:randomPerson(R),bpm:B.bpm,hold:k==='read'?'book'+(R()*8|0):k==='dance'?(R()<.4?pick(D):null):k==='smoke'?'cig':k==='phone'?'phone':k==='drink'||R()<.7?pick(D):null,role:'guest'})}
  v.free=[];const full=B.house?0:B.shop?.45:.42;v.seats.forEach((q,i)=>{if(R()<full){const k=B.shop?'sitread':R()<.4?'sitdrink':R()<.75?'sittalk':'sit';add({...W2(v,q.x,q.d,q.h),y:q.fy??y,zone:z,k,c:randomPerson(R),h2:q.y,hold:k==='sitdrink'?pick(D):k==='sitread'?'book'+(R()*8|0):null,role:'guest'})}else v.free.push(q)});
  v.stools.forEach((q,i)=>{if(s.vip?.some(w=>hypot(w.x-q.x,w.d-q.d)<.3))return;const b=s.bar,h=v.stoolH?.(q)??atan2(b.x-q.x,-(b.d-q.d))*0+faceBar(v,q);const st={...q,h};if(R()<.32)add({...W2(v,q.x,q.d,h),y:q.fy??y,zone:z,k:R()<.6?'sitdrink':'sittalk',c:randomPerson(R),h2:.76,hold:pick(D),role:'guest'});else v.free.push(st)});
  if(s.vip){add({...W2(v,s.vip[0].x,s.vip[0].d,s.vip[0].h),y,zone:z,k:'sitdrink',h2:.76,name:'oxxxy',role:'vip',vip:'oxxxy',hold:'kash'});add({...W2(v,s.vip[1].x,s.vip[1].d,s.vip[1].h),y,zone:z,k:'sittalk',h2:.76,name:'fenichev',role:'vip',vip:'fenichev',hold:'kash'})}
  for(const q of v.sitst??[])add({...W2(v,q.x,q.d,q.h),y:y+q.y,zone:z,k:'curb',c:randomPerson(R,true),role:'guest'})}
 // памятник: читают книги
 const R=rng(1893);const read=(x,z,yaw,k='read',o={})=>add({x,z,yaw,k,c:randomPerson(R,true),hold:'book'+(R()*8|0),role:'read',...o});
 G.poets={m:add({x:-15.05,z:19.5,yaw:PI/2+.12,h:'m01',b:'m07',o:{hair:0x2a1a12,top:0x2b2d33},hold:'book5',role:'poet',ao:{vr:0}}),m2:add({x:-15.4,z:20.55,yaw:PI/2-.1,h:'m08',b:'m10',o:{top:0xb08a30},hold:'book3',role:'poet',ao:{vr:1}}),f:add({x:-15.35,z:18.4,yaw:PI/2+.3,h:'f05',b:'f09',o:{hair:0x14100e},hold:'book6',role:'poet',ao:{vr:2}}),f2:add({x:-15.2,z:21.6,yaw:PI/2-.35,h:'f15',b:'f14',o:{},hold:'book0',role:'poet',ao:{vr:3}})};G.brod=add({x:-14.6,z:25.6,yaw:1.1,k:'read',h:'m03',b:'m03',o:{},hold:'book7',role:'brod'});
 // поребрик
 for(const[x,z,k,h]of[[-19.4,7.62,'curb'],[-20.2,7.6,'curbread',1],[-28.3,7.62,'curb'],[-29.1,7.6,'curb'],[45.5,-7.62,'curb'],[88.2,7.62,'curb'],[89.0,7.6,'curb']])add({x,z,yaw:z>0?PI:0,k,c:randomPerson(R,true),y1:SW,hold:h?'book2':null,role:'curb'});read(-11.6,18.3,-1.2,'talk',{hold:null});read(-11.9,20.6,-1.75);read(-12.3,22.1,-2.1);read(-19.2,16.4,2.3);
 for(const[r,i,k]of[[1,0,2],[1,0,4],[0,1,1],[2,1,2]]){const q=MESTA.find(q=>q.row===r&&q.i===i&&q.k===k);read(q.x,q.z,q.a,'sitread',{h2:.44})}
 // курильщики, гитарист, парочки
 const R3=rng(77);for(const[x,z,a]of[[94.4,-9.5,1.1],[95.6,-9.2,-1.2],[95.1,-8.4,3.0]])add({x,z,yaw:a,k:'smoke',c:randomPerson(R3,true),hold:'cig',role:'smoke'});for(const[x,z,a]of[[111,-9.4,.8],[112,-9.1,-1.4],[104.4,9.2,2.6],[105.2,8.8,-2.4]])add({x,z,yaw:a,k:R3()<.5?'talk':'smoke',c:randomPerson(R3,true),role:'smoke',hold:null});for(const n of G.npc)if(n.k==='smoke')n.hold='cig';
 G.gtr=add({x:84.6,z:9.9,yaw:PI,k:'guitar',h:'m06',b:'dm01',o:{},hold:'guitar',role:'gtr'});
 G.streetScenes=streetScenes(G,add,ui,snd,poemList);
 if(G.patrol){const i=BOX.indexOf(G.patrol.box);if(i>=0)BOX.splice(i,1)}
 G.patrol=patrol(G,add,ui,CARS,BOX);
 add({x:103.6,z:YARD.z0+3.2,yaw:.6,k:'phone',c:randomPerson(R3,true),hold:'phone',role:'smoke'});
 for(let i=0;i<13;i++){const s=i%2?1:-1;add({x:-70+i*24+R3()*8,z:s*(8.55+R3()*.35),yaw:0,k:R3()<.14?'phone':'walk',walk:(R3()<.5?1:-1)*(1+R3()*.45),c:randomPerson(R3,true),role:'walk'})}for(const n of G.npc)if(n.walk&&n.k==='phone'){n.k='walk';n.hold=null}
 crowd(rng(5757));
 meet();tidy();for(const n of G.npc){n.y0=n.y;if(OUT(n.zone))n.y=n.y1??floorY(n.x,n.z,SW)}}
// Литейный и мост: людно, как в жизни
const TROPY=[[3,[[-262,-9.9],[-289,-9.9],[-291.8,-10.1],[-294.1,-10.9],[-296,-13.4],[-298.4,-17],[-302.5,-22],[-303,-34.5],[-305.9,-39.6],[-306.4,-43],[-306.5,-73]]],[3,[[-262,9.9],[-289,9.9],[-291.8,10.1],[-294.1,10.9],[-296,13.4],[-298.4,17],[-302.5,22],[-303.2,40],[-304.2,45],[-304.3,73]]],
 [5,[[-303,-19.2],[-306.5,-19.2],[-320,-19.3],[-322.9,-21.3],[-322.9,-24.8],[-323,-31.6],[-327,-35.3],[-338,-36.2],[-392,-35.6],[-399.6,-34.6],[-402.9,-37.3],[-403.4,-42],[-403.6,-73]]],[4,[[-303,20.9],[-306.3,21.2],[-319,21.8],[-321.4,22.6],[-322,25.4],[-322.2,31.2],[-323.6,34.1],[-327,35.9],[-338,36.6],[-356.6,36.7],[-390,35.6],[-397.4,34.8],[-399.7,37.8],[-399.9,42],[-400.2,73]]],
 [3,[[-403.6,-41],[-413.5,-41],[-415.2,-40.4],[-417.6,-41],[-425.4,-41],[-426.4,-38.6],[-427.9,-34],[-427.5,0],[-427.4,34],[-426.6,42],[-425.1,72]]],[3,[[-399.8,39],[-402.5,39.2],[-409.5,39.2],[-419.5,40.4],[-424.5,40.4],[-426.9,37.8],[-427.5,30],[-427.6,3],[-432,-.4],[-446,-.4],[-500,-.4]]]];
function crowd(R){const P=()=>randomPerson(R,true),W=(x,z,zone,o={})=>add({x,z,yaw:0,k:'walk',walk:(R()<.5?1:-1)*(.95+R()*.5),zone,c:P(),role:'walk',...o});
 for(let i=0;i<30;i++){const s=i%2?1:-1;W(LX-104+i*7+R()*4,s*(s<0?9.15+R()*1.1:8.95+R()*.75),'lit')}
 const S=(x,z,yaw,k,o={})=>add({x:LX+x,z,yaw,k,zone:'lit',c:P(),role:'stop',...o});
 S(-12.2,9.0,2.7,'stand',{stop:1});S(-11.1,8.85,-2.6,'talk',{stop:1});S(-7.3,8.9,2.2,'phone',{stop:1,hold:'phone'});S(-15.9,8.9,1.9,'stand',{stop:1});S(9.6,-8.5,.3,'stand',{stop:1});S(11.1,-8.6,-.5,'phone',{stop:1,hold:'phone'});
 S(-5.1,-10.1,.9,'smoke',{role:'smoke',hold:'cig'});S(-4.2,-9.8,-1.3,'smoke',{role:'smoke',hold:'cig'});S(6.4,-10.2,.2,'read',{role:'read',hold:'book4'});
 for(const[x,dx]of[[-44,.4],[-44,-.4],[-27,0],[-5,.35],[12,.4],[12,-.35],[26,0]])S(x+dx,17.22,PI,R()<.5?'sitread':'sittalk',{h2:.44,y1:.07,role:R()<.5?'read':'stop'});for(const n of G.npc)if(n.zone==='lit'&&n.k==='sitread')n.hold='book'+(R()*8|0);
 for(let i=0;i<5;i++)W(LX-46+i*17,FZG+R()*1.4,'lit',{gard:1,walk:(i%2?1:-1)*(.7+R()*.3)});
 for(let i=0;i<20;i++){const s=i%3===2?1:-1;W(BX-150+i*15+R()*8,s*(9.4+R()*1.3),'br',i===7?{walk:2.7}:{})}
 // площадь: с моста на набережные, через переходы к домам и к Марсову полю
 for(const[k,L]of TROPY){const w=put(glad(L.map(([x,z])=>[BX+x,z]),3,false,9));for(let i=0;i<k;i++){const s=w.L*((i+R()*.8)/k),q=w.at(s);add({x:q[0],z:q[1],yaw:0,k:'walk',walk:(R()<.5?1:-1)*(.85+R()*.5),path:w,s,of:(R()-.5)*1.3,zone:'br',c:P(),role:'walk'})}}
 const B=(x,z,yaw,k,o={})=>add({x:BX+x,z,yaw,k,zone:'br',c:P(),role:'rail',...o});for(const x of[-238,-141,-66,31,112,203]){B(x,-10.75,PI+.25,'stand');B(x+.75,-10.7,PI-.3,R()<.5?'talk':'stand')}B(-172,-10.6,PI,'phone',{hold:'phone'});B(74,-10.6,PI-.2,'phone',{hold:'phone'});B(-20,-10.7,PI,'smoke',{hold:'cig'});B(150,10.7,0,'read',{hold:'book5'});B(-255,10.7,.2,'talk');B(-254.2,10.6,-.5,'talk')}
const FZG=25;
// Солодников: курит у входа в «Подписные», иногда сидит в Redrum
const MEET=[['lit',LX+1.9,-12.75,-.5],['redrum',3.2,3.2,0]];
// никто не стоит в мебели и не сидит на чужих коленях
function tidy(){for(const n of G.npc){if(n.h2||n.walk||['bar','dj'].includes(n.role)||!V[n.zone])continue;const y=n.y??V[n.zone].fl;if(free(n.x,n.z,.18,y))continue;for(let d=.15,ok=0;d<2.4&&!ok;d+=.15)for(let i=0;i<16;i++){const a=i/16*6.283,x=n.x+cos(a)*d,z=n.z+sin(a)*d;if(venueAt(x,z)===n.zone&&free(x,z,.24,y)&&!G.npc.some(q=>q!==n&&hypot(q.x-x,q.z-z)<.55&&abs((q.y??0)-y)<1)){n.x=x;n.z=z;ok=1;break}}}
 G.npc=G.npc.filter((n,i)=>n.walk||n.vip||['bar','dj'].includes(n.role)||!G.npc.some((q,j)=>j<i&&q.zone===n.zone&&!q.walk&&abs((q.y??0)-(n.y??0))<1&&hypot(q.x-n.x,q.z-n.z)<.4))}
function meet(id){const q=MEET[['redrum','hroniki','nekr'].includes(id)&&random()<.5?1:0],v=V[q[0]];let o={zone:q[0],x:q[1],z:q[2],yaw:q[3]};if(v){const w=W2(v,q[1],q[2],q[3]);o={zone:q[0],...w,y:v.fl};const s={x:w.x,z:w.z,y:v.fl};if(!free(s.x,s.z,.3,v.fl)){for(let d=.2;d<4;d+=.2){let ok=0;for(let i=0;i<16&&!ok;i++){const a=i/16*6.283,x=s.x+cos(a)*d,z=s.z+sin(a)*d;if(free(x,z,.34,v.fl)&&!G.npc.some(n=>hypot(n.x-x,n.z-z)<.7)){o.x=x;o.z=z;ok=1}}if(ok)break}}}
 const old=G.solo;if(old){if(!G.npc.includes(old))G.npc.push(old);Object.assign(old,o,{yaw0:o.yaw,k:v?'drink':'smoke',k0:v?'drink':'smoke',hold:v?'rocks':'cig',amb:null,room:undefined});if(OUT(o.zone))old.y=floorY(old.x,old.z,SW);return}
 G.solo=add({...o,k:v?'drink':'smoke',hold:v?'rocks':'cig',name:'solodnikov',role:'vip',vip:'solodnikov'})}
function faceBar(v,q){const b=v.spots.bar;/* табурет смотрит на ближайшую стойку */let best=null;for(const c of v.col){if(c[4]!==undefined&&(c[4]<1||c[4]>1.45))continue;const px=clamp(q.x,c[0],c[2]),pd=clamp(q.d,c[1],c[3]),d=hypot(px-q.x,pd-q.d);if(d>.02&&d<1.1&&(!best||d<best[0]))best=[d,px-q.x,pd-q.d]}return best?atan2(best[1],-best[2]):atan2(b.x-q.x,-(b.d-q.d))}
// ── матрицы предметов ──
const m4=(x,y,z,yaw,rx=0,rz=0,s=1)=>{const cy=cos(yaw),sy=sin(yaw),cx=cos(rx),sx=sin(rx),cz=cos(rz),sz=sin(rz);const a=[cy*cz+sy*sx*sz,-cy*sz+sy*sx*cz,sy*cx,cx*sz,cx*cz,-sx,-sy*cz+cy*sx*sz,sy*sz+cy*sx*cz,cy*cx];return new Float32Array([a[0]*s,a[3]*s,a[6]*s,0,a[1]*s,a[4]*s,a[7]*s,0,a[2]*s,a[5]*s,a[8]*s,0,x,y,z,1])};
const toWorld=(n,p)=>{const k=.01*(n.sc??1),c=cos(n.yaw),s=sin(n.yaw),x=p[0]*k,y=p[1]*k,z=p[2]*k;return[n.x+x*c+z*s,n.y+y,n.z-x*s+z*c]};
const onHead=(n,k)=>{const{m,p}=headM(n.bones,n.g),s=(n.sc??1),c=cos(n.yaw),q=sin(n.yaw),w=toWorld(n,p),o=new Float32Array(16);for(let i=0;i<3;i++){const a=m[i],b=m[4+i],d=m[8+i];o[i*4]=(a*c+d*q)*s;o[i*4+1]=b*s;o[i*4+2]=(-a*q+d*c)*s}o[12]=w[0];o[13]=w[1];o[14]=w[2];o[15]=1;return{k,m:o,amb:n.amb,zone:n.zone}};
const THIN=/^(wine|white|flute|shot|umb|pysh|kash|ny:t_)/;
// своя вещь в каждой руке: [в кулаке правой, раскрытая книга на левой]
const inHand=(n,k,right,book)=>{const q=gripM(n.bones,n.g,right,book),c=cos(n.yaw),s=sin(n.yaw),T=a=>[a[0]*c+a[2]*s,a[1],a[2]*c-a[0]*s,0];return{k,m:new Float32Array([...T(q.x),...T(q.y),...T(q.z),...toWorld(n,q.p),1]),amb:n.amb,zone:n.zone,nr:1}};
function heldProp(n){if(n.two){const[a,b]=n.two;if(a)G.props.push(inHand(n,a,1,0));if(b)G.props.push(inHand(n,b,0,1))}const k=n.hold;if(!k)return;if(k.startsWith('book')){const q=n.ao?.kn??0;/* 2 — в двух руках, 1 — на левой ладони */G.props.push(inHand(n,k,q!==1,q===2?2:1));return}
 if(k.startsWith('umb')){const w=toWorld(n,handPt(n.bones,n.g,1,2.4));G.props.push({k,m:m4(...w,n.yaw,-.10,-.20),amb:n.amb,zone:n.zone});return}
 if(k==='guitar'){const w=toWorld(n,[-9,106,19.5]);G.props.push({k,m:m4(...w,n.yaw,0,PI+.42),amb:n.amb,zone:n.zone});return}
 if(k==='cig'){const w=toWorld(n,fingerPt(n.bones,n.g,1));G.props.push({k,m:m4(w[0],w[1]+.012,w[2],n.yaw,-.2),amb:n.amb,zone:n.zone,nr:1});n.tip=w;return}
 const w=toWorld(n,handPt(n.bones,n.g,1,k==='phone'?2.2:THIN.test(k)?2.4:4.1));if(k==='phone'){G.props.push({k,m:m4(w[0],w[1]+.02,w[2],n.yaw+PI,-.7),amb:n.amb,zone:n.zone,nr:1});return}
 const c=(G.t*.13+n.ph*.37)%1,c2=(G.t*.12+n.ph*.41)%1;const u=n.k==='drink'?(c<.12?ss(0,.06,c)*ss(.12,.08,c):0):n.k==='sitdrink'?(c2<.13?ss(0,.06,c2)*ss(.13,.08,c2):0):0;G.props.push({k,m:m4(...w,n.yaw,-u*.95),amb:n.amb,zone:n.zone})}
// ── загрузка ──
const ui=G.ui=new UI(G),snd=new Sound(),net=new Net(G);let R=null;
const load=async(u0,f,on)=>{let u=G.tel?.url(u0)??u0;let r=await(G.tel?G.tel.get(u):fetch(u));if(!r.ok&&u!==u0)r=await fetch(u=u0);if(!r.ok)throw new Error(u);const n=+r.headers.get('content-length')||0;if(!r.body||!on)return f==='json'?r.json():r.blob();const rd=r.body.getReader(),a=[];let g=0;for(;;){const{done,value}=await rd.read();if(done)break;a.push(value);g+=value.length;on(g,n)}const b=new Blob(a);return f==='json'?JSON.parse(await b.text()):b};
/* телефон раскрывает картинку сам и только когда пора */const bmp=b=>mob?b:Y.bitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'}),tick=()=>new Promise(r=>setTimeout(r,0));
// геометрия считается в отдельном потоке; если его нет — здесь же
function build(){const put=d=>{for(const k in d.V)Object.assign(V[k],d.V[k]);CARS.length=0;CARS.push(...d.CARS);LBOX.length=LCIRC.length=0;LBOX.push(...d.LBOX);LCIRC.push(...d.LCIRC);carBoxes();return d.m};if(TEL)return TEL.load('m',TEL.first[1]).then(put);const here=()=>import('./world.js').then(w=>{const m=w.buildWorld();carBoxes();return m});return new Promise(ok=>{let w;const no=()=>{w?.terminate();ok(here())};try{w=new Worker(new URL('./world_worker.js',import.meta.url),{type:'module'});w.onmessage=e=>ok(put(e.data));w.onerror=no}catch{no()}})}
const grab=()=>{const got={},prog=(k,g,w)=>{got[k]=min(1,g/w);ui.progress(.05+.3*(got.l??0)+.08*(got.p??0),'Включаем фонари')},files=Promise.all([TEL?.first[1]==='-'?null:load('assets/light.webp','blob',g=>prog('l',g,6.7e6)).then(bmp),load('assets/light.json','json'),load(Y.can?'assets/t/lyudi.bin':'assets/folk.webp','blob',g=>prog('p',g,3.8e6)).then(b=>Y.can?Y.whole(b):bmp(b)),load('assets/folk.json','json')]);files.catch(()=>{});return files};
// Компьютер: после выбора места даём карте дорисоваться перед включением видеокарты. В Сафари они мешали друг другу: вкладка замирала, и картинка пропадала ещё до входа
const mapFirst=()=>new Promise(ok=>{
 let n=0,p=0,id;
 const finish=()=>{clearTimeout(timer);cancelAnimationFrame(id);ok()};
 const f=t=>{n=document.body.classList.contains('maplive')&&t-p<70?n+1:0;p=t;
  if(n>20)finish();else id=requestAnimationFrame(f)};
 const timer=setTimeout(finish,6000);id=requestAnimationFrame(f)
});
// компьютер: картинка пропала — загружаемся заново и встаём на то же место. Второй раз за три минуты не пробуем: на экране слова и кнопка
const gone=()=>{const to=G.play?G.to??0:0,go=()=>{store.set('eshe',[to,Date.now()]);location.reload()},e=store.get('eshe',null);
 if(!e||Date.now()-e[1]>18e4){if(!document.hidden){go();return}document.addEventListener('visibilitychange',()=>{if(!document.hidden)go()})}
 lost(G,ui,...LOST,go)};
// компьютер: рисунки для видеокарты собираем по одному, пока человек читает карту (progrev.js). Раньше все собирались в первом же кадре, и прогулка начиналась с остановки на секунды.
// шаги в журнал: по ним видно, что собиралось и сколько
const shag=s=>{const a=store.get('sled',[])??[];a.push((performance.now()/1e3).toFixed(1)+' '+s);store.set('sled',a.slice(-30))};
// Весь набор рисунков разом, по пустому треугольнику на каждый (progrev.js, zaranee): у праздника набор свой, у каждого сглаживания тоже. Каждый набор собираем один раз на страницу. pod — бросить, если стало не до него; брошенный начнётся заново
const nabor={},risunki=(m,pod=()=>1)=>{const k=(G.ny?'+':'')+m;return nabor[k]??=(async()=>{let cel=1;await zaranee(R,()=>cel&&=!R.gl.isContextLost()&&!!pod(),{M:[m],say:shag,ny:G.ny?'+':''});if(!cel)delete nabor[k]})()};
// Нажали «Гулять» раньше — досматриваем под той же заставкой, что при переездах. Переехали или включили праздник (raz) — недостающий набор тоже собираем до первого настоящего кадра. Всё уже собрано — это четыре крошечных кадра, их не видно
let shtora=()=>{};
async function teplo(raz){if(G.hot){G.hot=2;return}const r=R,q=r.q,gl=r.gl,drip=G.drip??=progrev(shag),w0=ui.wait,w=(...a)=>w0.apply(ui,a),p=G.p,cv=r.cv.style,ok=()=>!gl.isContextLost(),pause=n=>new Promise(s=>setTimeout(s,n));let on=0,say=0;G.hot=1;
 ui.wait=(k,...a)=>{on=k;if(!k&&G.hot&&G.play)say=1;else w(k,...a)};
 if(!G.shtora){G.shtora=1;const st=G.start;G.start=(o,g)=>{if(G.hot)shtora(g);st(o,g)}}
 shtora=g=>{cv.visibility='hidden';setTimeout(()=>{if(G.hot&&!on&&!say){say=1;w(1,...slova(G,g??'mayak'))}},450)};if(raz)shtora(G.to);
 const draw=a=>{const y=p.yaw,k=q.scale;p.yaw=y+a*1.5708;q.scale=.25;try{G.frame(.001,G.play?undefined:{cam:{p:[-13.6,1.6,8.4],yaw:a*1.5708-2.42,pit:0,fov:1.1}})}finally{p.yaw=y;q.scale=k}},
  // на карте — по одному рисунку в кадре, чтобы она не замирала; под заставкой — просто оглядеться
  kadry=async f=>{if(!G.play)for(const a of[0,1,2,3])await drip.all(r,()=>!G.play&&ok(),[q.msaa],()=>draw(a),()=>gpu(gl),()=>pause(50),a?0:f);if(G.play)for(const a of[1,2,3,0]){if(!ok())return;draw(a);await gpu(gl)}};
 try{do{G.hot=1;if(!raz)for(let i=0;i<6&&!G.play;i++)await pause(100);
  await risunki(q.msaa);await kadry(1);if(raz)continue;
  // праздник вешает гирлянды в стороне: ждём их здесь
  for(let i=0;i<150&&ok()&&!G.play&&G.ny&&!r.nyBad&&!G.NY.ready();i++){draw(0);await gpu(gl);await pause(80)}
  // выкройки людей и рука доезжают чуть позже города
  for(let i=0;i<25&&!(G.play&&r.ft?.[G.body]?.s>0);i++)await pause(60);await kadry(1);
  // остальные ступени качества — только пока город не открыли
  for(const m of[4,2,0])if(m!==q.msaa&&!G.play&&ok())await risunki(m,()=>!G.play)}while(G.hot>1)}catch(e){console.warn('прогрев',e)}
 G.hot=0;G.snap=2;cv.visibility='';ui.wait=w0;if(say&&!on)w(0)}
async function boot(){let files,wp;if(!TEL){files=grab();wp=build();wp.catch(()=>{});if(!window.MANUAL)await mapFirst()}
 try{R=new Renderer(document.getElementById('c'))}catch(e){ui.fail('Браузер не дал включить 3D (WebGL 2). Попробуйте Chrome, Safari или Firefox поновее, на компьютере.');return}
 R.q=mob?{dpr:1.5,lod:5,px:1.1e6,mx:1.95e6}:{dpr:1.5,lod:9,px:4.2e6};gv.mem=store.get(mob?'lvt3':'lv2',mob?VH:0)|0;level(max(VH,min(LV.length-1,gv.mem)),1);if(TEL)TEL.fit(R);else if(Y.APPLE||!R.gl.getExtension('KHR_parallel_shader_compile'))R.single();else R.few(max(1,(navigator.hardwareConcurrency||4)-2));R.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!TEL){gone();return}if(TEL.lost()===true)return;lost(G,ui,...LOST,TEL.again)});if(window.TEST_Q)Object.assign(R.q,window.TEST_Q);
 try{files??=grab();
 R.compile();if(G.ny)R.nyInit(G.NY);/* компьютер: город ещё строится, а видеокарта свободна — рисунки собираем уже сейчас */if(!TEL)risunki(R.q.msaa);await tick();await R.linked('tex');await R.textures(TEL?.q.tex??1024);await tick();const world=await(wp??build());ui.progress(.45,'Строим улицу');await tick();await R.vnesti(world);await tick();R.as=TEL?.q.as??1;if(TEL)await TEL.sheet();else{let c=await Renderer.sheet('list');if(!c){await fonts();c=drawAtlas(document.createElement('canvas'),1)}await R.tiho(()=>R.atlas(c,AH))}await tick();
 const[li,lj,pi,pj]=await files;ui.progress(.8,'Зовём людей');await R.tiho();if(!await R.light(li,lj))console.warn('свет не совпал с геометрией');await R.tiho();await R.people(pi,pj);R.leaves().catch(e=>console.warn('листва',e));if(TEL)await TEL.props(buildProps);else{const o=buildProps();await R.tiho(()=>R.props(o))}await R.tiho(()=>R.fx());await tick();populate();for(const n of G.npc)if(n.name){R.face(n.tx??n.b,.1);R.face(n.tx??n.h,.1)}R.folkLoad();ui.progress(.92,'Протираем стаканы');await R.ready((k,s)=>{if(!TEL)ui.progress(.92+.07*k,s<9?'Протираем стаканы':'В первый раз это долго')});G.R=R;ui.ready();G.tex=R.photos('assets/tex/',[0,9,8,1,2,14,15,3,5,6,11,16],TEL?.q.tex??1024);G.tex.then(()=>{snd.talks();setTimeout(()=>{G.texOk=1},1500)});window.READY=true;if(!window.MANUAL){requestAnimationFrame(loop);if(!TEL)teplo()}if(!TEL){const e=store.get('eshe',null);if(e?.[0]&&Date.now()-e[1]<9e4){store.set('eshe',[0,e[1]]);ui.go=e[0];document.getElementById('go').onsubmit({preventDefault(){}})}}}catch(e){console.error(e);ui.fail('Улица не загрузилась: '+(e.message||e)+'. Обновите страницу.',e)}}
// ── действия ──
const say=(n,t,d=4.5)=>{n.say=t;n.sayT=G.t+d};
// ── разговор: человек поворачивается, говорит, ждёт ответа ──
G.seen=store.get('seen',{});G.hail=9;
const fem=n=>!!HEADS[n.h]?.f;
// виден ли человек на экране (по голове): на телефоне стоя обзор узкий, и сосед сбоку в кадр не попадает
const onS=n=>{const P=R?.VP;if(!P||!n)return false;const y=n.y+(n.h2||n.sit?1.35:1.6)*(n.sc??1),w=P[3]*n.x+P[7]*y+P[11]*n.z+P[15];if(w<.2)return false;const a=(P[0]*n.x+P[4]*y+P[8]*n.z+P[12])/w,b=(P[1]*n.x+P[5]*y+P[9]*n.z+P[13])/w;return abs(a)<.86&&b<.9&&b>-.5};
G.vid=onS;let sob=null,sobT=-9;// с кем говорим: его ответ должен быть на экране, даже если он стоит сбоку
function speak(n,clip,text){stopReading();if(G.streetScenes?.playing())G.streetScenes.leave();const v=snd.speak?.(clip,n),d=v?.d??max(1.9,text.length*.068);if(n){say(n,text,d+1.6);n.spT=G.t+d;n.fc=G.t+d+5;if(G.tk?.n===n||sob===n&&G.t-sobT<2)ui.said(n,text)}return d}
function where(n){const z=n.zone,v=V[z];if(v)return BARS[z].shop?['shop']:[z,'bar'];const o=z==='br'?'br':z;if(n.trm)return[n.cond?'cond':'tram'];const r=n.stop?'stop':n.role==='smoke'?'smoke':n.role==='curb'?'curb':n.role==='read'&&z==='street'?'read':o;return[r,o,'out']}
function chat(n,auto){if(G.tk&&G.tk.n===n&&G.tk.st<2)return;endTalk();if(n.vip||n.role==='dj'){real(n);return}const i=pickChat(n,{g:fem(n)?'f':'m',w:where(n),m:G.mode,seen:G.seen,v:n.vo});if(i===null)return;n.vo??=VO[i];n.lastChat=i;G.seen[i]=(G.seen[i]??0)+1;store.set('seen',G.seen);const q=CHATS[i];if(n.walk)n.stay=1;const d=speak(n,'c'+i,q.s);if(!onS(n))ui.line(n.cond?'Кондуктор':'Рядом',q.s,d);G.tk={n,st:0,till:G.t+d+(auto?9:22),a:q.a.map((r,j)=>[r[0],()=>answer('c'+i+'abc'[j+1],r[1])])};ui.replies(G.tk.a.map(r=>r[0]))}
function answer(clip,text){const k=G.tk;if(!k)return;k.st=1;k.at=G.t+.75;k.clip=clip;k.text=text;ui.replies(null)}
function deliver(r){ui.mine(r[0]);r[1]()}
G.reply=i=>{
 const k=G.tk;if(!k||k.st||k.picked||!k.a[i])return;
 // Можно ответить сразу. Выбор запоминаем, а вопрос остаётся на экране до конца записи.
 if(snd.speaking(k.n)){k.picked=k.a[i];ui.picked(i);return}
 deliver(k.a[i])
};
function endTalk(){const k=G.tk;if(!k)return;G.tk=null;ui.replies(null);if(k.n){sob=k.n;sobT=G.t;k.n.stay=0;k.n.fc=min(k.n.fc??0,G.t+1.4)}}
function talks(dt){hours(dt);if(G.hr&&!G.tk)return;const k=G.tk,p=G.p;if(k){const n=k.n;if(n)n.fc=max(n.fc??0,G.t+1);const far=n?hypot(n.x-p.x,n.z-p.z)>4.6||n.zone!==G.zone:hypot(k.x-p.x,k.z-p.z)>3;if(far||!G.play)endTalk();else if(k.st===0&&G.t>k.till)endTalk();else if(k.picked){if(!snd.speaking(n)){const r=k.picked;k.picked=null;deliver(r)}}else if(k.st===1&&G.t>k.at){k.st=2;const d=speak(n,k.clip,k.text);if(!n)ui.line(k.title,k.text,d);k.till=G.t+d+1.3}else if(k.st===2&&G.t>k.till)endTalk();return}
 // кто-нибудь заговорит с вами сам
 if(ui.open||G.fly||G.sit&&(G.sit.quiet||G.t<G.sit.t0)||G.po||snd.speaking())return;
 // к Солодникову достаточно подойти
 {const s=G.solo;if(s&&!s.met&&s.zone===G.zone&&abs(s.y-p.y)<1&&hypot(s.x-p.x,s.z-p.z)<2.7&&abs(ang(atan2(s.x-p.x,-(s.z-p.z))-p.yaw))<.7){s.met=1;real(s);return}}
 G.hail-=dt;if(G.hail>0)return;let b=null,bd=3.3;for(const n of G.npc){if(n.zone!==G.zone||n.quiet||n.hid||['bar','poet','brod','gtr','dj'].includes(n.role)||n.gv>G.t||(n.hl??0)>G.t||n.pause||n.k==='sitread'||n.k==='recite'||abs(n.y-p.y)>1)continue;const d=hypot(n.x-p.x,n.z-p.z);if(d<.8||d>bd||abs(ang(atan2(n.x-p.x,-(n.z-p.z))-p.yaw))>.95||!onS(n))continue;b=n;bd=d}
 // рядом дело (дверь, стойка, полка) — не перебиваем: ответы закрыли бы кнопку
 if(b&&G.near&&!(G.near.x===b.x&&G.near.z===b.z))b=null;
 if(!b){G.hail=.4;return}const shop=BARS[G.zone]?.shop;G.hail=(shop?26:15)+random()*10;b.hl=G.t+90;if(b.vip){real(b);return}const id=G.hand?.id??(glass(G.hand)?null:'none'),N=(NOTES[id]??[]).map((q,i)=>[...q,i]).filter(q=>q[0]===(fem(b)?'f':'m'));if(N.length&&G.noted!==id&&random()<.55){G.noted=id;if(b.walk)b.stay=G.t+3.2;speak(b,'n_'+id+N[0][2],N[0][1]);b.fc=G.t+3.4;return}chat(b,1)}
// настоящие люди: поворачиваются, действуют, а говорят только то, что правда говорили
function real(n){stopReading();endTalk();const id=n.vip??n.name,Q=REAL[id];if(!Q){n.fc=G.t+4;n.wave=G.t;return}const s=Q.s[(n.vi=(n.vi??-1)+1)%Q.s.length];say(n,s,7);n.fc=G.t+9;const pal=G.npc.filter(q=>q.vip&&q!==n&&q.zone===n.zone&&hypot(q.x-n.x,q.z-n.z)<3);for(const q of pal)q.fc=G.t+7;const a=[];const has=glass(G.hand),inr=!!V[n.zone];
 if(id==='solodnikov'){for(const[k,t]of SOLO)a.push([t,()=>hour(n,k)]);G.tk={n,st:0,till:G.t+30,a};ui.replies(a.map(r=>r[0]),Q.n);return}if(id!=='yakovlev')a.push([has?'Чокнуться':'Выпить с ними кашасы',()=>{endTalk();if(!has)give({k:'kash',n:'Кашаса с лаймом',a:.32});cheers(true)}]);
 a.push([id==='yakovlev'?'Послушать ещё':'Побыть ещё',()=>real(n)],['Кивнуть',()=>{n.nod=G.t;endTalk()}]);G.tk={n,st:0,till:G.t+26,a};ui.replies(a.map(r=>r[0]),Q.n)}
const toast2=n=>{n.k='cheers';n.srv=G.t;n.fc=G.t+4;G.anim={k:'cheers',t:0,d:2.4};setTimeout(()=>snd.clink(),800);setTimeout(()=>{n.k=n.k0},2300)};
// Солодников: выбрать можно что угодно, но это минимум на час
const clockB=()=>[23*60+30,20*60,0,12*60+30,21*60][G.mode];const clock=m=>{const b=(G.hr?G.hr.b+G.hr.add:clockB())+m;return String(floor(b/60)%24).padStart(2,'0')+':'+String(floor(b)%60).padStart(2,'0')};
function hourKit(n,k){n.hold=k==='whisky'?'rocks':k==='cry'?null:'cig';n.k=n.k0=k==='whisky'?'drink':k==='cry'?'cry':'smoke';if(k==='whisky'){give({k:'rocks',n:'Вискарик',a:.22});G.hand.left=6;snd.pour?.()}else if(k==='cry')take('none',1);else{take('cig',1);snd.noise(.09,{f:3200,v:.12});snd.noise(.4,{f:1400,q:.6,v:.05,dl:.12})}}
function hour(n,k){endTalk();const go=()=>{n.hug=0;n.say=null;G.hr={n,k,t:0,i:0,m:0,ph:0,ld:0,x:n.x,z:n.z,d0:hypot(G.p.x-n.x,G.p.z-n.z),out:0,b:clockB(),add:0};n.yaw=n.yaw0=atan2(G.p.x-n.x,G.p.z-n.z);hourKit(n,k);stamp('solo')};
 if(V[n.zone]&&k!=='whisky'&&k!=='cry'){const v=V[n.zone],[x,z]=toW(v,v.door.x+1.1,-1.5);ui.fade(()=>{n.zone=v.zone;n.x=x;n.z=z;n.y=SW;n.amb=null;const[a,b]=toW(v,v.door.x+.1,-2.3);Object.assign(G.p,{x:a,z:b,y:SW,vx:0,vz:0});unstick(G.p);G.inside=false;G.zone=v.zone;G.p.yaw=atan2(n.x-G.p.x,-(n.z-G.p.z));G.snap=2;go()})}else go()}
function hours(dt){const h=G.hr,p=G.p;G.tear=(G.tear??0)+((h&&h.wet?1:0)-(G.tear??0))*min(1,dt*.7);if(!h)return;const n=h.n;if(n.zone!==G.zone||hypot(n.x-p.x,n.z-p.z)>5||!G.play){hourEnd(0);return}h.t+=dt;n.fc=G.t+2;
 // минута игры — чуть больше секунды; первый час идёт до конца, дальше как получится
 h.m=h.t*.78;ui.clock(clock(h.m),h.m+h.add);const L=HOUR[h.k];while(h.i<L.length&&h.m>=L[h.i][0]){const q=L[h.i++];ui.line(clock(h.m),q[1]);if(q[2]==='pour'){give({k:'rocks',n:'Вискарик',a:.22});snd.pour?.();n.k=n.k0='drink'}if(q[2]==='clink')toast2(n);if(q[2]==='wet')h.wet=1;if(q[2]==='dry')h.wet=0;if(q[2]==='hug'){n.k=n.k0='cry';h.wet=1;n.hold=null}if(q[2]==='smoke'){n.k=n.k0='smoke';n.hold='cig';take('cig',1)}if(q[2]==='nod')n.nod=G.t}
 if((h.k==='smoke'||h.k==='both')&&n.k==='smoke'&&G.t>(h.pf??0)){h.pf=G.t+7.5+random()*3;if(G.hand?.id==='cig'){n.ph=((1-((G.t+.5)*.11)%1)%1)/.3;G.anim={k:'sip',t:0,d:1.9};setTimeout(()=>{G.puff=G.t},1150)}}
 // уйти неудобно: дальше двух метров не отпускает совесть. Начали издалека — сначала подходим
 const dx=p.x-n.x,dz=p.z-n.z,d=hypot(dx,dz),w=h.d0-h.t*.5,l=max(2.1,w);if(d>l){const f=l/d;p.x=n.x+dx*f;p.z=n.z+dz*f;if(w<2&&d>l+.004&&G.t>h.ld){h.ld=G.t+5;h.out++;ui.toast('Неудобно',h.m<60?['Он же ещё не закончил','Вы сделали вид, что разминали ногу','Часа ещё не прошло'][(h.out-1)%3]:'Попрощайтесь хотя бы')}}
 if(h.m>=61&&!h.ask){h.ask=1;ui.line(clock(h.m),'Час прошёл. Это был минимум.');G.setMode(NEXT[G.mode]??G.mode,1);const a=[['Мне правда пора',()=>hourEnd(1)],['Ещё часик',()=>{endTalk();h.add+=h.m;h.t=0;h.i=0;h.ask=0;h.wet=0;h.n2=(h.n2??1)+1;h.k=['smoke','whisky','both','cry'][(['smoke','whisky','both','cry'].indexOf(h.k)+1)%4];hourKit(n,h.k)}]];G.tk={n,st:0,till:G.t+1e6,a};ui.replies(a.map(r=>r[0]),'Николай Солодников')}}
function hourEnd(ok){const h=G.hr;if(!h)return;G.hr=null;const n=h.n;endTalk();ui.clock(null);n.k=n.k0=V[n.zone]?'drink':'smoke';n.hold=V[n.zone]?'rocks':'cig';if(ok){n.wave=G.t;const t=(h.n2??1);ui.toast('Отпустил',t>1?`Прошло часа ${t===2?'два':t===3?'три':'четыре, не меньше'}`:'А зашли на одну минуту',true)}}
// коммуналка: за дверью отвечают
function ringDoor(X,Z){endTalk();snd.bell();const i=G.bl=((G.bl??-1)+1)%DOORS.length,D=DOORS[i];stamp('bells');setTimeout(()=>{const d=speak(null,'d'+i,D.s);G.tk={n:null,x:X,z:Z,st:0,till:G.t+d+18,title:D.t,a:D.a.map((r,j)=>[r[0],()=>answer('d'+i+'abc'[j+1],r[1])])};ui.line(D.t,D.s,d);ui.replies(D.a.map(r=>r[0]))},900)}
function stamp(k){if(G.stamps.has(k))return;G.stamps.add(k);store.set('stamps',[...G.stamps]);snd.stamp();const s=STAMPS.find(q=>q[0]===k);ui.toast('Штамп в карту гуляки',s[1]);}
function setProm(a){G.prom=clamp(G.prom+a,0,2.4)}
// ── что в руке: стакан живёт отдельно, бокал из бара его временно сменяет ──
G.cup={k:'cup',id:'cup',n:'Гранёный стакан',left:0,a:0,in:0};G.coins=store.get('coins',0);G.debt=store.get('debt',0);G.still=0;G.alm=6;
const glass=h=>!!h&&h.left>0&&h.a!==undefined;const purse=d=>{G.coins=max(0,G.coins+d);store.set('coins',G.coins);if(d<0)G.cup.in=0;ui.purse()};
function mk(id){if(id==='cup')return G.cup;if(id==='nerd'){const i=G.nerd=((G.nerd??random()*4|0)+1)%NERD.length;return{k:'book'+(8+i),id,n:NERD[i][1],book:BOOKS.length+i}}if(id==='umb')return{k:MODES[G.mode].rain===1?'umb':'umbc',id,n:'Зонт'};if(id==='shaw')return{k:'shaw',id,n:'Шаверма в сырном',bites:5};if(id==='pysh')return{k:'pysh',id,n:'Пышка',bites:3};if(id==='kor')return{k:'kor',id,n:'Кулёк корюшки'};if(id==='cig')return{k:'cig',id,n:'Сигарета',bites:8};return null}
function take(id,quiet){G.pick=id;store.set('pick',id);if(id!=='cup')G.cup.in=0;G.hand=mk(id);G.up=0;G.umbT=0;ui.hand();if(!quiet&&id==='cup')ui.toast('Гранёный стакан',G.inside||G.mi?'На улице прохожие нальют или кинут мелочь':'Постойте на тротуаре: нальют или кинут мелочь');if(id==='nerd')snd.page()}
function drop(){G.hand=mk(G.pick);G.up=0;ui.hand()}
const cupK=()=>{const c=G.cup;c.k=c.left?c.lk:c.in?'cupc':'cup';c.n=c.left?c.what+' в стакане':c.in?'Стакан с мелочью':'Гранёный стакан'};
function sip(){if(G.ppRide)return;const h=G.hand;if(G.anim)return;if(!h){ui.hands();return}
 if(typeof h.use==='function'){h.use();return}
 if(h.book!==undefined){ui.book(h.book);return}
 if(h.id==='cig'){if(G.inside||G.mi){ui.toast('Здесь не курят','Выйдите на улицу. Компания там найдётся');return}G.anim={k:'sip',t:0,d:1.9};setTimeout(()=>{G.puff=G.t;if(--h.bites<=0){h.bites=8;ui.toast('Докурили','Урна у парадной, не у поребрика')}},1150);return}
 if(h.id==='umb'){if(h.k==='umbx'){h.k='umb';G.umbT=0;snd.noise(.2,{f:500,v:.14});ui.toast('Вправили обратно','До следующего порыва')}else if(h.k==='umb'){h.k='umbc';snd.noise(.16,{f:700,v:.1})}else{h.k='umb';G.umbT=0;snd.noise(.22,{f:900,f2:300,v:.14});if(G.inside||G.mi)ui.toast('Раскрыть зонт в помещении','Плохая примета, зато вас заметили')}ui.hand();return}
 if(h.id==='kor'){G.anim={k:'sip',t:0,d:1.8};setTimeout(()=>ui.toast('Корюшка',SMELL[G.sm=((G.sm??-1)+1)%SMELL.length]),900);return}
 if(h.bites){G.anim={k:'sip',t:0,d:1.5};snd.noise(.14,{f:900,v:.1,dl:.5});setTimeout(()=>{setProm(-.07);h.bites--;if(h.id==='shaw')stamp('shav');if(h.bites<=0){ui.toast(h.id==='shaw'?'Шаверма съедена':'Пышка съедена',h.id==='shaw'?'Соус на рукаве. Всё как надо':'Пудра на пальто. Так и надо');G.pick='none';store.set('pick','none');G.hand=null}ui.hand()},850);return}
 if(!h.left){if(h.id!=='cup')return;G.anim={k:'shake',t:0,d:.9};if(h.in)for(let i=0;i<4;i++)snd.coin(i*.16,.05);else snd.tone(1900,.2,{v:.03});ui.toast(h.in?`В стакане ${h.in} ₽`:'Стакан пуст',h.in?'Хватит на бар? Там принимают мелочь':'Постойте на тротуаре. Город не бросит');return}
 G.anim={k:'sip',t:0,d:1.5};snd.sip();setTimeout(()=>{setProm(h.a/(h.full??4));h.left--;if(h.left<=0){if(h.id==='cup'){cupK();ui.toast('Стакан снова пуст',h.in?`На дне осталось ${h.in} ₽`:'Можно подставлять')}else{ui.toast('Стакан пуст',G.prom>1.6?'Возьмите воды. Серьёзно.':'Можно повторить');G.hand=mk(G.pick)}}ui.hand()},900)}
function give(it){G.hand={k:it.k,n:it.n,a:it.a,left:4};G.up=0;ui.hand()}
function pay(p){if(!p)return'';if(G.coins>=p){purse(-p);snd.coin(0,.05);snd.coin(.12,.05);snd.coin(.27,.04);stamp('melo');return`Отсчитали мелочью ${p} ₽, осталось ${G.coins}`}G.debt+=p;store.set('debt',G.debt);return`Записали в тетрадку: за вами ${G.debt} ₽`}
function order(id,it){const v=V[id],m=v.man;ui.close();m.k='serve';m.srv=G.t;const s=it.s+(it.p?' '+pay(it.p)+'.':'');if(it.k==='food'){setTimeout(()=>{setProm(it.a);ui.toast(it.n,s);m.k=m.k0;snd.noise(.12,{f:900,v:.1})},1200)}else{snd.pour();ui.toast(it.n,s);setTimeout(()=>{give(it);snd.clink();m.k=m.k0},1900)}}
function repay(){const k=min(G.coins,G.debt);if(!k)return;G.debt-=k;store.set('debt',G.debt);purse(-k);snd.coin(0,.05);snd.coin(.15,.05);return G.debt?`«Принято. Осталось ${G.debt} ₽, не торопитесь».`:'«Всё, вычёркиваю. Теперь вы легенда этого бара».'}
// ── прохожие: подливают и кидают мелочь тому, кто стоит со стаканом ──
const COIN=[1,2,2,5,5,10,10,10,10,50,50,100];
function alms(dt){const p=G.p,h=G.hand;G.still=hypot(p.vx,p.vz)>.25?0:G.still+dt;
 if(G.fly){const f=G.fly;f.t+=dt;const n=f.n,w=toWorld(n,handPt(n.bones,n.g,1)),q=G.cupW??[p.x,p.y+1.35,p.z],u=clamp((f.t-.75)/.5,0,1);if(u>0&&u<1)G.props.push({k:'coin',m:m4(w[0]+(q[0]-w[0])*u,w[1]+(q[1]+.06-w[1])*u+sin(u*PI)*.22,w[2]+(q[2]-w[2])*u,f.t*9,f.t*13),amb:n.amb,zone:G.zone,nr:1});if(u>=1){G.fly=null;if(G.hand===G.cup){G.cup.in+=f.a;purse(f.a);snd.coin(0,.08);if(f.a>=10)snd.coin(.07,.05);cupK();ui.hand();ui.toast('+'+f.a+' ₽',G.cup.left?'Мелочь на дне, сверху '+G.cup.what.toLowerCase():'Всего мелочи '+G.coins+' ₽')}}}
 if(h!==G.cup||G.inside||G.mi||ui.open||G.ride)return;
 // ноябрьский дождь наливает сам
 if(MODES[G.mode].rain===1&&!h.left){G.wet=(G.wet??0)+dt;if(G.wet>45){G.wet=0;Object.assign(h,{what:'Дождь',lk:'cupr',a:-.06,left:2,full:2});cupK();ui.hand();ui.toast('Дождь налил полстакана','Петербург угощает')}}else G.wet=0;
 G.alm-=dt*(G.still>2?2.4:1);if(G.alm>0||G.fly||G.anim)return;let b=null,bd=4.4;
 for(const n of G.npc){if(n.zone!==G.zone||n.quiet||n.hid||n.gv>G.t||['bar','gtr','poet','brod'].includes(n.role)||n.k==='sitread')continue;const d=hypot(n.x-p.x,n.z-p.z);if(d<1.35||d>bd||abs(ang(atan2(n.x-p.x,-(n.z-p.z))-p.yaw))>1.05)continue;if(!n.walk&&(d>2.6||G.still<3))continue;b=n;bd=d}
 if(!b){G.alm=1;
  // стоит давно, а рядом никого: пусть кто-нибудь выйдет из-за угла
  if(G.still>5&&!(G.call>G.t)&&abs(abs(p.z)-9)<3){const n=G.npc.filter(q=>q.walk&&q.zone===G.zone&&q.z*p.z>0&&abs(q.x-p.x)>34).sort((x,y)=>(x.gv??0)-(y.gv??0))[0];if(n){const back=sin(p.yaw)>0?-1:1,s=abs(sin(p.yaw))>.5?back:1,D=abs(sin(p.yaw))>.5?11:24;n.x=p.x+s*D;n.walk=-s*abs(n.walk);n.gv=0;G.call=G.t+16}}return}
 G.alm=14+random()*9;b.gv=G.t+55;b.pause=G.t+2.9;b.srv=G.t+.1;b.lookT=G.t+4;const pr=!h.left&&!(random()<(h.in?.62:.5));G.anim={k:'hold',t:0,d:2.7};
 if(pr){const P0=POUR[G.mode]??POUR[0],w=P0[random()*P0.length|0];b.give='pour';b.h0??=b.hold;b.hold=w[1]==='cupt'?'flask':'bottle';say(b,POURSAY[random()*POURSAY.length|0]);setTimeout(()=>snd.pour(),650);setTimeout(()=>{if(G.hand===G.cup){Object.assign(G.cup,{what:w[0],lk:w[1],a:w[2],left:3,full:3});cupK();ui.hand();ui.toast(w[0],'Налили просто так. Есть такие люди')}},2100)}
 else{b.give='coin';const line=COINSAY[random()*COINSAY.length|0];say(b,Array.isArray(line)?line[+fem(b)]:line);G.fly={n:b,t:0,a:COIN[random()*COIN.length|0]}}}
function ask(id,text){const t=text.toLowerCase().replaceAll('ё','е'),B=BARS[id],q=t.replace(/[^а-яa-z0-9]+/g,' ').trim();
 // Уточнение цены и наличия не оформляет заказ. «Можно воды?» остаётся просьбой.
 if(/^(?:а )?(?:что (?:у вас )?(?:есть|в меню)|меню)$/.test(q))return{say:'«Сегодня у нас '+B.menu.map(it=>it.n.replace(/^[А-ЯЁ]/,s=>s.toLowerCase())).join(', ')+'».'};
 if(/^спасибо за /.test(q))return{say:'«Заходите ещё».'};
 const stock=/(?:^| )есть(?: |$)/.test(q)&&!/(?:хочу есть|есть хочу)/.test(q);
 const price=/(?:^| )(?:почем|стоит|стоят|цена|цену|стоимость)(?: |$)/.test(q),info=stock||price||q.includes('сколько');
 let best=null,bs=0;for(const it of B.menu){let s=0;for(const w of(it.w+' '+it.n.toLowerCase()).split(' '))if(w.length>2&&(!info||w!=='есть')&&t.includes(w.replaceAll('ё','е').slice(0,6)))s+=w.length;if(s>bs){bs=s;best=it}}
 if(best&&info)return{say:'«'+(stock?'Да, есть. ':'')+best.n+' — '+(best.p?best.p+' ₽':'бесплатно')+'».'};
 if(stock||price)return{say:'«Такого в меню нет».'};
 if(best)return{it:best};
 if(/удив|любо|на твой|на ваш|сам|посовет|что-нибудь|чего-нибудь/.test(t))return{it:B.menu[random()*Math.max(1,B.menu.length-2)|0]};if(/спасиб/.test(t))return{say:'«Заходите ещё».'};if(/привет|здравств|добр/.test(t))return{say:'«Привет! Что будете?»'};if(/музык|диджей|трек|играет/.test(t))return{say:B.dj?`«Сегодня играет ${B.dj}: ${B.set}».`:'«Просто пианино. Чтобы страницы было слышно».'};if(/сч[её]т|сколько/.test(t))return{say:G.debt?`«В тетрадке за вами ${G.debt} ₽. Можно мелочью, можно через год».`:'«Вы никому не должны. Подозрительно».'};return{say:'«Такого нет, зато есть всё, что в списке».'}}
function openBar(id){const B=BARS[id];const m=V[id].man;ui.bar(id,B,B.hi[random()*B.hi.length|0],{pick:it=>order(id,it),ask:t=>{const r=ask(id,t);if(r.it)order(id,r.it);return r.say},repay})}
function cheers(v){G.anim={k:'cheers',t:0,d:2.4};G.ch=(G.ch??0)+1;for(const n of G.npc)if((n.vip==='oxxxy'||n.vip==='fenichev')&&v){n.k='sitcheers';n.srv=G.t;n.fc=G.t+6;setTimeout(()=>{n.k=n.k0},2300)}setTimeout(()=>{snd.clink();if(v){ui.toast('За встречу','Три стакана, один лайм на всех');stamp('kash')}else ui.toast('Чок!','Нос к носу, стакан к стакану')},800)}
// ── люди и машины в центре ходят по настоящим дорожкам ──
const line=P=>{const c=[0];for(let i=1;i<P.length;i++)c.push(c[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return{L:c.at(-1),at(s){let i=1;while(i<c.length-1&&s>c[i])i++;const k=clamp((s-c[i-1])/(c[i]-c[i-1]),0,1),a=P[i-1],b=P[i],l=c[i]-c[i-1]||1;return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,(b[0]-a[0])/l,(b[1]-a[1])/l]}}};
const loc=P=>line(P.map(q=>[CX+q[0],q[1]])),uvl=P=>line(P.map(q=>sgW(...q)));let cars2=[];
function downtown(){const R=rng(1782),T=PATHS.map(loc),N=uvl(NEVP),K=uvl(CANP),P=()=>randomPerson(R,true);const W=(w,i,n,o={})=>{const s=w.L*((i+R()*.8)/n),q=w.at(s);add({x:q[0],z:q[1],yaw:0,k:'walk',walk:(R()<.5?1:-1)*(.8+R()*.5),path:w,s,of:(R()-.5)*1.5,zone:'cen',c:P(),role:'walk',...o})};
 [9,7,6,6,4,4].forEach((n,j)=>{for(let i=0;i<n;i++)W(T[j],i,n)});for(let i=0;i<13;i++)W(N,i,13);for(let i=0;i<7;i++)W(K,i,7);
 const S=(x,z,yaw,k,o={})=>{const n=add({x:CX+x,z,yaw,k,zone:'cen',c:P(),role:'rail',y:0,...o});n.y=n.y1??floorY(n.x,n.z,0);return n};
 // у парапета смотрят на воду
 const D=-2.58;for(const[x,z,k,h]of[[-76,-31.6,'stand'],[-75.2,-32.1,'talk'],[-62,-41.8,'phone','phone'],[2,-91.4,'stand'],[2.8,-92,'stand'],[23,-106.6,'smoke','cig'],[31,-112.2,'read','book6']])S(x,z,D,k,{hold:h??null,role:k==='smoke'?'smoke':k==='read'?'read':'rail'});
 // у памятника
 for(const[x,z,k,h]of[[-15,-31,'phone','phone'],[-16.2,-30.2,'talk'],[-5.5,-35,'stand'],[-4.6,-35.4,'talk'],[24.5,-13,'phone','phone'],[-27,-19.5,'stand'],[-27.8,-18.8,'phone','phone']])S(x,z,atan2(-x,-z),k,{hold:h??null});
 G.poetC=S(-19.5,-22.6,-2.75,'read',{h:'f12' in HEADS?'f12':'f05',b:'f07',c:undefined,o:{hair:0x3a2618,top:0x7a2f2a},hold:'book6',role:'poet3'});S(-22.6,-26.2,.72,'stand');S(-20.6,-27.4,.12,'read',{hold:'book2',role:'read'});S(-18.2,-27.2,-.35,'stand');
 for(const[x,z,a]of GR2.o.seats){if(R()<.42)continue;const two=R()<.45;for(const d of two?[-.38,.38]:[(R()-.5)*.6])add({x:x+cos(a)*d+sin(a)*.02,z:z-sin(a)*d+cos(a)*.02,yaw:a,k:R()<.5?'sitread':R()<.5?'sittalk':'sit',h2:.44,y:0,zone:'cen',c:P(),role:'stop'})}for(const n of G.npc)if(n.zone==='cen'&&n.k==='sitread')n.hold='book'+(R()*8|0);
 // у Казанского: южный тротуар, переход по светофору, продавцы у тележек
 {const U=uvl(YUGP),Q=uvl(PEREH);for(let i=0;i<9;i++)W(U,i,9);let a=0;while(sgL(...Q.at(a))[0]>-8.2)a+=.1;let b=a;while(sgL(...Q.at(b))[0]>-35.8)b+=.1;/* у бордюра ждут зелёного: стоят россыпью, на дорогу выходят в первые секунды */const zhdut=n=>{const g=sveto();if(g.p==='G'&&g.t<43.5)return false;const s=n.s;return n.walk>0?s>a-n.zg&&s<a+.3:s<b+n.zg&&s>b-.3};for(let i=0;i<10;i++)W(Q,i,10,{walk:(i&1?1:-1)*(1.42+R()*.2),of:(R()-.5)*2.2,zg:.2+R()*1.6,zhdut});for(const v of TELEZH){const p=sgW(STENA(v)-.62,v+.1);add({x:p[0],z:p[1],yaw:-.2,k:'stand',zone:'cen',c:P(),role:'rail',y:0})}}
 for(const n of G.npc)if(n.zone==='cen'){n.y0=n.y;n.k0=n.k;n.yaw0=n.yaw}
 const L=loc(ROADS[0]),L2=uvl(NEVR),car=(L,r)=>([d,o,v,k],i)=>({L,r,s:L.L*((i*.37)%1),d,o,v,sp:v,k,n:0,amb:null});cars2=[...[[1,3.1,9.5,'car0'],[1,3.1,8.4,'car1'],[1,6.4,11,'car2'],[-1,-3.1,9,'car2'],[-1,-6.4,10.4,'car0'],[-1,-3.1,8.8,'car1']].map(car(L,0)),...[[1,1.9,10,'car0'],[1,5.15,9,'car1'],[1,11.55,7.6,'troll'],[1,1.9,9.4,'car2'],[1,5.15,9.6,'car0'],[1,8.35,8.8,'car2'],[-1,-1.9,10,'car2'],[-1,-5.15,9,'car0'],[-1,-11.55,7.6,'troll'],[-1,-1.9,9.7,'car1'],[-1,-5.15,9.2,'car1'],[-1,-8.35,8.8,'car0']].map(car(L2,1))]}
// светофор у Казанского моста: круг 64 с. Машинам зелёный до 34-й секунды, жёлтый до 37-й; пешеходам зелёный с 39-й по 58-ю, в конце мигает. n — сколько секунд осталось до смены
function sveto(){const t=G.t%64,mg=t%1<.5;return{t,c:t<31?'g':t<34?mg?'g':'':t<37?'y':t<62?'r':'ry',p:t>=39&&t<58?t<54||mg?'G':'':'R',n:Math.ceil(t<39?39-t:t<58?58-t:103-t),z:t>=39&&t<58}}
const STOP=[176,146.7];/* s стоп-линий: на восток и на запад */function drive2(dt){if(G.zone!=='cen')return;const p=G.p,far=p.x>CX+800?1:0;let krasn=0;if(far){const g=sveto();krasn=g.c!=='g'&&!(g.t>=31&&g.t<34);for(const k of g.c+(g.p||''))G.props.push({k:'sv'+k,m:SVM,amb:SVA,zone:'cen'});if(G.play&&hypot(p.x-SCP[0],p.z-SCP[1])<60){const k=g.z?'G':'R',y=SCHET[g.z?3:2];g.n>9&&cifr(k+(g.n/10|0),-.075,y);cifr(k+g.n%10,g.n>9?.075:0,y)}}
 for(const q of cars2){if(q.r!==far)continue;const lg=q.k==='troll'?5.7:2.2;const a=q.L.at(q.s),X=a[0]-a[3]*q.o,Z=a[1]+a[2]*q.o,dx=(p.x-X)*a[2]*q.d+(p.z-Z)*a[3]*q.d,dy=abs((p.x-X)*-a[3]+(p.z-Z)*a[2]);let tg=q.v;if(dx>0&&dx<11&&dy<2.1)tg=0;for(const o of cars2)if(o!==q&&o.r===q.r&&o.d===q.d&&o.o===q.o){const g=(o.s-q.s)*q.d;const u=lg+(o.k==='troll'?5.7:2.2)+1.6;if(g>0&&g<u+9)tg=min(tg,g<u?0:o.sp*.9+(g-u)*.25)}if(krasn){const g=q.d<0?q.s-lg-STOP[0]:STOP[1]-lg-q.s;if(g>-1.2&&g<24)tg=min(tg,g<.5?0:Math.sqrt(g*5))}q.sp+=clamp(tg-q.sp,-9*dt,3*dt);q.s+=q.sp*q.d*dt;if(q.s>q.L.L)q.s=0;if(q.s<0)q.s=q.L.L;if(q.n++%6===0||!q.amb)q.amb=R.ambient([X,1.2,Z],'cen',q.amb??{});const yw=atan2(-a[3]*q.d,a[2]*q.d);G.props.push({k:q.k,m:m4(X,-.13,Z,yw),amb:q.amb,zone:'cen',sh:q.r&&lg>5?q.d*((q.o>0?PROV[2]+PROV[3]:PROV[0]+PROV[1])/2-q.o):0})}}
// огни светофора лежат в системе дома Зингера
const SVM=m4(CX+SG.o[0],0,SG.o[1],atan2(-SG.u[1],SG.u[0])),SVA={a:new Float32Array(24),dj:0},SCP=sgW(SCHET[0],SCHET[1]),SCY=atan2(-SG.u[1],SG.u[0])+SCHET[4],cifr=(k,x,y)=>G.props.push({k:'cf'+k,m:m4(SCP[0]+cos(SCY)*x+sin(SCY)*.285,y,SCP[1]-sin(SCY)*x+cos(SCY)*.285,SCY),amb:SVA,zone:'cen'});
// штанги: от крыши троллейбуса к проводам, пусть он и едет соседней полосой
function shtangi(){for(let i=G.props.length;i--;){const q=G.props[i];if(q.k!=='troll')continue;const m=q.m,s=clamp((q.sh??0)/5.4,-.8,.8),c=Math.sqrt(1-s*s),o=new Float32Array(16);o[15]=1;for(let k=0;k<3;k++){o[k]=m[k]*c-m[8+k]*s;o[4+k]=m[4+k];o[8+k]=m[k]*s+m[8+k]*c;o[12+k]=m[12+k]-m[k]+m[4+k]*3.15}G.props.push({k:'shtan',m:o,amb:q.amb,zone:q.zone})}}
// ── лифт в доме Зингера: кабины внизу и в куполе одинаковые, пока двери закрыты — меняем одну на другую ──
const LY=atan2(.98,.2),FL=['Первый','Второй. Книги','Третий. Тоже книги','Четвёртый. Свет горит, никого','Пятый. Кто-то до сих пор работает','Шестой. Пахнет крышей'];
function crCheck(q){const c=G.zone==='cen'&&G.p.x>CX+800?crRoom(G.p.x,G.p.z,G.p.y,0)?.[0]??null:null,w=G.cr;G.cr=c;if(q){G.lf={up:G.p.y>12?1:0,op:1,st:0,t:0};return}if(c===w)return;if(c==='dome'&&w==='st'){ui.toast('Купол Зингера','Над Невским. Выше только шар',true);stamp('zing')}if(c==='ball')ui.toast('В стеклянном шаре','Вообще-то сюда не пускают');if(c==='ter'&&w==='dome')ui.toast('Крыша','Напротив Казанский, внизу Невский и канал Грибоедова');if(c==='ves'&&w===null)ui.toast('Дом Зингера','Некуда идти, кроме как в лифт')}
// винтовая лестница из офиса в купол: кнопка ведёт сама, а если идти самому — взгляд поворачивается вместе со ступенями
const KAZ=()=>{const q=[CX+1243.76,243.39];return atan2(q[0]-G.p.x,-(q[1]-G.p.z))},vlP=(s,q)=>{const a=VL.a0-s*VL.da;return sgW(VL.c[0]+cos(a)*q,VL.c[1]-sin(a)*q)};
function climb(dt){const c=G.cl,p=G.p;if(G.zone!=='cen'||hypot(p.x-(c.X??p.x),p.z-(c.Z??p.z))>1){G.cl=null;return}const d=c.up?1:-1,A=c.up?-1.5:19,B=c.up?19:-1.5;c.t+=dt;const u=clamp((c.t-.5)/4.8,0,1),s=A+(B-A)*u,e=ss(0,.7,c.t-5.3),b=ss(0,.5,c.t),q=vlP(s,.62+1.13*e),n=e>0?vlP(s,3):vlP(s+d*.4,.62);p.x=c.X=c.x+(q[0]-c.x)*b;p.z=c.Z=c.z+(q[1]-c.z)*b;p.vx=p.vz=0;p.y+=(stepY(s)-p.y)*(1-Math.exp(-dt*11));p.yaw+=ang(atan2(n[0]-q[0],-(n[1]-q[1]))-p.yaw)*min(1,dt*6);p.pit+=((c.up?.12:-.3)*(1-e)-p.pit)*min(1,dt*3);G.walkA=.7;const k=floor(s);if(k!==c.k){c.k=k;if(u>0&&u<1)snd.step('stone')}if(c.t>6){G.cl=null;p.y=stepY(B)}}
const climbGo=up=>()=>{endTalk();G.cl={up,t:0,x:G.p.x,z:G.p.z}};
const vlY=a=>atan2(cos(a)*SG.u[0]-sin(a)*SG.v[0],-(cos(a)*SG.u[1]-sin(a)*SG.v[1]));
function stairT(dt){const p=G.p,mv=G.zone==='cen'&&!G.cl&&!G.sit&&p.y>12&&hypot(p.vx,p.vz)>.25,q=mv?onStair(...sgL(p.x,p.z),p.y):null;if(!q||q.q>VL.r+.1||abs(q.y-p.y)>1){G.sa=null;return}if(G.sa!=null){const d=ang(q.a-G.sa);if(abs(d)<.5)p.yaw+=d}G.sa=q.a;
 // у входа и у выхода поворачиваем вдоль ступеней или наружу, на самих ступенях держим середину
 const hd=atan2(p.vx,-p.vz),lo=q.s<0,out=vlY(q.a),al=vlY(q.a+(lo?-PI/2:PI/2));if(lo||q.s>=VL.n-1){if(abs(ang(hd-out))>1.9||abs(ang(hd-al))<.5)p.yaw+=ang(al-hd)*min(1,dt*5);else if(abs(ang(hd-al))>2)p.yaw+=ang(out-hd)*min(1,dt*5)}
 else{const m=vlP(q.s,q.q+(.62-q.q)*min(1,dt*2.5));p.x=m[0];p.z=m[1];for(const t of[al,al+PI])if(abs(ang(hd-t))<1.2)p.yaw+=ang(t-hd)*min(1,dt*2)}}
function liftGo(){const f=G.lf;if(!f||f.st)return;f.st=1;f.t=0;f.n=-1;endTalk();snd.tone(880,.25,{v:.05});snd.noise(.9,{f:260,q:1.4,v:.09,a:.1})}
function liftT(dt){const f=G.lf;if(G.zone!=='cen'||!f||G.p.x<CX+800)return;crCheck();stairT(dt);const near=['lift','ves','land','rnd','st'].includes(G.cr);if(f.st){f.t+=dt;const T=f.t;if(T<1.2)f.op=1-ss(0,1.1,T);else if(T<8.2){f.op=0;const u=(T-1.2)/7,k=f.up?1-u:u,n=min(5,floor(k*6));f.pos=k;if(n!==f.n){f.n=n;snd.noise(.07,{f:170,q:2,v:.1});ui.line('Лифт',FL[n])}if((f.h=(f.h??0)-dt)<0){f.h=.5;snd.tone(74,.7,{v:.035,a:.2,type:'triangle'});snd.noise(.7,{f:210,q:1,v:.03,a:.2})}if(T>4.6&&!f.sw){f.sw=1;const q=liftMap(G.p.x,G.p.z,G.p.yaw,!f.up);Object.assign(G.p,q,{y:f.up?SG.vfl:SG.ofl,vx:0,vz:0});G.ey=undefined;for(const n of G.npc)n.fc=0;G.snap=1}}else{if(!f.dn){f.dn=1;snd.tone(1320,.5,{v:.05});snd.tone(990,.6,{v:.045,dl:.18});snd.noise(.9,{f:260,q:1.4,v:.08,a:.1});f.up=f.up?0:1;ui.toast(f.up?'Офис под крышей':'Первый этаж',f.up?'Прямо, за столом, круглая комната: из неё лестница в купол':'Невский, 28')}f.op=ss(0,1.1,T-8.2);if(T>9.4){f.st=f.sw=f.dn=0;f.op=1}}}else f.pos=f.up;
 if(!near)return;const top=G.p.y>12,mid=.55,op=f.op*.53,ya=top?LY:LY-PI/2,fy=top?SG.ofl:SG.vfl,at=(lx,lz)=>top?sgW(SG.pl+lx,SG.land[3]-lz):sgW(SG.ves[1]-lz,VC-lx);const amb=G.lfa=R.ambient([...(t=>[t[0],fy+1.2,t[1]])(at(0,.5))],'cen',G.lfa??{});const a=at(-mid-op,-.15),b=at(mid+op,-.15);G.props.push({k:'ldoor',m:m4(a[0],fy,a[1],ya),amb,zone:'cen',nr:1},{k:'ldoor',m:m4(b[0],fy,b[1],ya+PI),amb,zone:'cen',nr:1});const c=at(0,.066);G.props.push({k:'larrow',m:m4(c[0],fy+2.4,c[1],ya,0,PI*(1-(f.pos??f.up))*.86+.07*PI-PI/2),amb,zone:'cen',nr:1})}
// ── центр: отдельный мир, грузится по требованию ──
const CEN={med:1,neva:1,zin:1,kupol:1};let cenP=null;
function center(){return cenP??=(async()=>{const li=load('assets/light_c.webp','blob').then(bmp).catch(()=>null),lj=load('assets/light_c.json','json').catch(()=>null);const o=await(TEL?.load('cen')??new Promise((ok,no)=>{const here=()=>import('./center.js').then(w=>{const m=w.buildCenter();ok({m,circ:w.CCIRC,road:w.ROAD,walk:w.WALK,seats:w.SEATS})}).catch(no);try{const w=new Worker(new URL('./center_worker.js',import.meta.url),{type:'module'});w.onmessage=e=>ok(e.data);w.onerror=e=>{e.preventDefault?.();w.terminate();here()}}catch{here()}}));await tick();await R.vnesti(o.m,'cen');o.m=null;const a=await li,b=await lj;await R.tiho();if(!await R.light(a,b,'cen'))console.warn('свет центра не совпал с геометрией');await tick();if(!GR2){const {district,garden}=await import('./kanal.js');GR2=new Ground(o);GR2.district=district();downtown();garden(GR2.district,{G,ui,snd,add,BOOKS,shoot:EG.shoot})}})().catch(e=>{cenP=null;throw e})}
// телефону хватает памяти на улицы и ещё одно место: приехали в новое — прежнее выгружаем, вернёмся — соберётся заново
function shed(){if(!mob&&!window.SHED||!R?.drop)return;if(R.wk!=='cen'&&R.wk!=='m'&&R.drop('cen'))cenP=null;if(R.wk!=='fon'&&R.wk!=='m')FN.shed();MS.shed()}
function travel(id,now){ui.close();G.sit=null;const jump=()=>{const p=G.p,uzko=innerWidth<innerHeight;G.go=null;p.pit=0;if(G.ride){G.ride=null;riders(0)}endTalk();stopReading();if(G.solo&&(G.solo.zone!==G.zone||G.solo.zone!=='lit'&&(id==='podp'||id==='stop')))meet(id);if(id==='nekr'||id==='patrul'||id==='gitary'){
 const at=id==='gitary'?byGuitars:id==='patrul'?G.patrol?.entrance():null;
 Object.assign(p,at??{x:42,z:-8.3,yaw:PI/2-.04});G.zone='street'
}else if(id==='mayak'){Object.assign(p,{x:-9.9,z:13.6,yaw:-2.26,pit:.16});G.zone='street'}else if(id==='well'){Object.assign(p,{x:103.2,z:-22,yaw:0});G.zone='street'}else if(id==='kerb'){Object.assign(p,{x:-24,z:9.2,yaw:.5});G.zone='street'}else if(id==='shav'){Object.assign(p,{x:159.25,z:-8.2,yaw:0});G.zone='street'}else if(id==='ogonek'&&G.ny){Object.assign(p,{x:247.74,z:33.6,yaw:-1.01,pit:-.206});G.zone='street'}else if(id==='vino'||id==='ogonek'){Object.assign(p,{x:282,z:YARD2.az+.4,yaw:-PI/2});G.zone='street'}else if(id==='troi'){/* до шлагбаума: дальше крыло, которое ночью поднимают. На узком экране крепость и щит с часами разводки вместе не помещаются: смотрим вдоль моста, щит виден целиком */Object.assign(p,uzko?{x:BX-283,z:-9.1,yaw:1.38,pit:.02}:{x:BX-281,z:-9.1,yaw:1.09});G.zone='br'}else if(id==='troin'){Object.assign(p,{x:BX+281,z:-10.3,yaw:-1.9});G.zone='br'}else if(id==='stop'){Object.assign(p,{x:LX-7.4,z:9.1,yaw:-.5});G.zone='lit'}else if(id==='podp'){Object.assign(p,{x:LX-1.5,z:-9.3,yaw:uzko?.6:.5});G.zone='lit'}else if(id==='med'){Object.assign(p,uzko?{x:CX-14.5,z:-21,yaw:2.45,pit:.07,y:0}:{x:CX-20,z:-27,yaw:2.45,y:0});G.zone='cen'}else if(id==='neva'){Object.assign(p,{x:CX-52,z:-47,yaw:.35,y:0});G.zone='cen'}else if(id==='zin'){const q=sgW(-6.4,VC-4.2);Object.assign(p,{x:q[0],z:q[1],yaw:-.36,pit:uzko?.2:.14,y:0});G.zone='cen'}else if(id==='kupol'){const q=sgW(3.4,11.6);Object.assign(p,{x:q[0],z:q[1],pit:-.095,y:SG.tfl});p.yaw=KAZ()-(uzko?Math.min(.245,.2+Math.max(0,.46-innerWidth/innerHeight)*.56):0);G.zone='cen'}else{const v=V[id],[x,z]=toW(v,v.door.x,-1.7);p.x=x;p.z=z;p.yaw=v.side==='S'?PI:0;G.zone=v.zone}G.inside=false;G.lf=G.cl=null;G.snap=2;if(G.zone!=='cen')p.y=SW;p.y=floorY(p.x,p.z,p.y);R?.use2?.(G.zone==='cen'?'cen':'m');shed();unstick(p);p.vx=p.vz=0;crCheck(1);if(!TEL&&!window.MANUAL&&G.play)teplo(1)};if(CEN[id]&&!(GR2&&R.WS.cen)){ui.wait?.(1);return center().then(()=>{ui.wait?.(0);now?jump():ui.fade(jump)}).catch(e=>{console.error(e);ui.wait?.(0);ui.toast('Не доехали','Сцена не загрузилась. Проверьте интернет и попробуйте ещё раз');if(now)travel('mayak',1);return false})}now?jump():ui.fade(jump)}
// ── сквер у Исаакия: вход, люди, плед, небо — всё в isaac_play.js, здесь только зацепки ──
import * as isa from './isaac_play.js';CEN.isa=1;isa.init({G,ui,snd,add,say,m4,free,floorY,unstick,randomPerson,loc,take,give,cars:()=>cars2,R:()=>R,stamp:k=>stamp(k),chat:n=>chat(n),speak:(n,c,t)=>speak(n,c,t),fem:n=>fem(n)});
{const t=travel,d=downtown,g=targets,v=drive2,c=camera,q=crCheck,w=where;travel=(id,now)=>{isa.to(id);return t(id==='isa'?'med':id,now)};crCheck=k=>{q(k);if(k===1)isa.land()};downtown=()=>{d();isa.people()};targets=()=>isa.targets(g());drive2=dt=>{isa.frame(dt);v(dt)};camera=()=>isa.camera(c());where=n=>n.isa==='lion'?['lion']:n.isa&&!n.vip?[n.isa,'isa','out']:w(n)}
G.travel=travel;G.w2=(id,x,d)=>W2(V[id],x,d,0);G.freeAt=(x,z,r,y)=>free(x,z,r,y);G.floorAt=(x,z,y)=>floorY(x,z,y);G.sip=sip;G.take=take;G.drop=drop;
G.act=()=>{const q=G.near;if(!q||ui.open)return;q.f()};
// коснулись человека, двери или вещи: рядом — сразу дело, подальше — сначала подойти (идёт сам, любое движение рукой отменяет)
G.tap=(sx,sy)=>{if(G.ppRide)return;const P=R?.VP,p=G.p;G.go=null;if(!P||ui.open||G.cl||G.sl||G.play!==true)return;const as=innerWidth/innerHeight,pr=(x,y,z)=>{const w=P[3]*x+P[7]*y+P[11]*z+P[15];return w<.15?null:[(P[0]*x+P[4]*y+P[8]*z+P[12])/w,(P[1]*x+P[5]*y+P[9]*z+P[13])/w]},T=targets();
 for(const q of G.pins())if(q.sc&&abs(sx-q.sc[0])<q.sc[2]&&abs(sy-q.sc[1])<q.sc[3]){const v=q.id&&V[q.id],W=v?[toW(v,v.door.x,-1.1),toW(v,v.door.x,1.7)]:[[q.x,q.z]];G.go={W,i:0,r:v?.7:1.3,t:0,T:6+q.d/1.3,x:q.x,z:q.z,far:q.d};return}
 let b=null,bs=1e9;for(const n of G.npc){if(n.zone!==G.zone||n.hid||n.role==='bar')continue;const a=pr(n.x,n.y+(n.h2||n.sit?1.45:1.8)*(n.sc??1),n.z),c=pr(n.x,n.y+.05,n.z);if(!a||!c)continue;const h=abs(a[1]-c[1]),w=max(h*.17/as,.07),d=hypot(n.x-p.x,n.z-p.z);if(d<16&&abs(sx-(a[0]+c[0])/2)<w&&sy<a[1]+.05&&sy>c[1]-.04&&d<bs){b=n;bs=d}}
 if(b){const q=T.find(q=>q.x===b.x&&q.z===b.z);if(q)q.f();else if(bs>2)G.go={n:b,r:1.75,t:0,T:6+bs/1.3,far:bs};return}
 let q=null,qs=.2;for(const t of T){if(t.x===undefined)continue;const y=p.y+1,a=pr(t.x,y,t.z);if(!a)continue;const s=hypot((sx-a[0])*as,(sy-a[1])*.6)*.5;if(s<qs){qs=s;q=t}}q?.f()};
// шаг к тому, на что нажали
function goTo(dt){const g=G.go,p=G.p,q=g.n?[g.n.x,g.n.z]:g.W[g.i],dx=q[0]-p.x,dz=q[1]-p.z,d=hypot(dx,dz);g.t+=dt;if(d<g.r){if(!g.n&&++g.i<g.W.length)return 0;G.go=null;const X=g.n?.x??g.x,Z=g.n?.z??g.z,t=targets().find(t=>abs(t.x-X)<.5&&abs(t.z-Z)<.5);t?.f();return 0}
 // упёрлись или слишком долго — стоим
 if(g.t>g.T||g.n&&g.n.zone!==G.zone){G.go=null;return 0}if(g.t>(g.c??1.2)){g.c=g.t+.9;if(g.px!==undefined&&hypot(p.x-g.px,p.z-g.pz)<.25){G.go=null;return 0}g.px=p.x;g.pz=p.z}
 const a=ang(atan2(dx,-dz)-p.yaw);p.yaw+=a*min(1,dt*4.5);p.pit+=(.02-p.pit)*min(1,dt*1.5);return abs(a)<1?1:0}
// трамвай на остановке: сесть, если стоит; иначе позвать
function tramT(d,x,z,A){const q=tramOf(G.zone,d);if(q.wait&&abs(q.s)<.2)A(q.x,z,9,'Сесть в трамвай',()=>board(q),2);else A(x,z,5,'Подождать трамвай',()=>{const a=(x-q.x)*d;if(a<0||a>75||q.done){q.x=x-d*62;q.done=0;q.wait=0;q.s=q.v}ui.toast('Едет','Звенит, но едет')},.1)}
// метки: куда можно войти
const PN=[];for(const id in V){const v=V[id];const[x,z]=toW(v,v.door.x,-.35);PN.push({id,n:BARS[id].house?'Парадная':v.n,z0:v.zone,x,z,y:id==='f451'?2.9:id==='podp'?3.6:(v.door.h??2.4)+.55,R:v.zone==='lit'?70:34,see:v.see})}
PN.push({n:'Двор-колодец',c:'yard',z0:'street',x:103.2,z:-11.3,y:3.5,R:30},{n:'Двор, Do Immigration',c:'yard',z0:'street',x:279.4,z:YARD2.az,y:3.6,R:30,out:1},{n:'Шаверма',z0:'street',x:159.25,z:-11,y:2.7,R:22},{n:'Стихи у памятника',c:'yard',z0:'street',x:-19.5,z:16,y:5.4,R:40},{n:'Сад',c:'yard',z0:'lit',x:LX+38.8,z:11.8,y:3.9,R:32},{n:'Трамвай к Троицкому мосту',c:'tr',z0:'lit',x:LX-9.2,z:9.2,y:3.1,R:46},{n:'Трамвай на Литейный',c:'tr',z0:'br',x:BX+282,z:-10.2,y:2.6,R:46},{n:'На Литейный',c:'tr',z0:'br',x:BX-286,z:-10.3,y:2.6,R:34},{n:'Дом Зингера',c:'yard',z0:'cen',x:sgW(-.6,VC)[0],z:sgW(-.6,VC)[1],y:3.9,R:60},{n:'Медный всадник',c:'yard',z0:'cen',x:CX,z:0,y:11.5,R:150},{n:'Стихи у памятника',c:'yard',z0:'cen',x:CX-19.5,z:-22.6,y:2.7,R:26});
PN.push({n:'На траву',c:'yard',z0:'cen',x:CX+288.6,z:394.6,y:2.4,R:70},{n:'Исаакиевский собор',c:'tr',z0:'cen',x:CX+238.5,z:283.2,y:6.2,R:120});
G.pins=()=>{if(G.inside||G.ride||G.ppRide||G.mi)return[];const p=G.p,o=[];for(const q of PN){if(q.z0!==G.zone)continue;const d=hypot(q.x-p.x,q.z-p.z);if(d>q.R||d<1.1||q.see&&!seen(V[q.id],p.x,p.z)||q.c==='yard'&&q.out&&p.x<q.x)continue;q.d=d;o.push(q)}o.sort((a,b)=>a.d-b.d);const pin=G.patrol?.marker();if(pin)o.unshift(pin);return o.slice(0,5)};
function targets(){if(G.ride){const o=[];for(const n of G.npc)if(n.trm&&G.tk?.n!==n&&hypot(n.x-G.p.x,n.z-G.p.z)<1.9&&abs(ang(atan2(n.x-G.p.x,-(n.z-G.p.z))-G.p.yaw))<.6){o.push({t:n.cond?'Поговорить с кондуктором':'Поговорить',f:()=>chat(n)});break}if(!G.ride.sw&&!G.ride.out)o.push({t:'Выйти',f:()=>{G.ride.out=1;alight()}});return o}const o=[],p=G.p,A=(x,z,r,t,f,pr=0)=>{const d=hypot(x-p.x,z-p.z);if(d>r)return;const a=abs(ang(atan2(x-p.x,-(z-p.z))-p.yaw));if(a>1.25&&d>.7&&!(d<4&&/трамвай/.test(t)))return;o.push({s:d+a*.8-pr,t,f,x,z})};
 if(G.sit){return[{t:'Встать',f:()=>{const s=G.sit;G.sit=null;p.x=s.ox;p.z=s.oz}}]}
 if(G.inside){const id=G.zone,v=V[id],B=BARS[id];if(v&&B.house){for(const[x,d,s]of v.spots.bell){const[X,Z]=toW(v,x,d);if(p.y>3)A(X,Z,1.7,'Позвонить в коммуналку',()=>ringDoor(X,Z),.4)}if(p.y>1.6&&p.y<3){const[X,Z]=toW(v,...v.spots.cat);A(X,Z,1.9,'Погладить кота Бродягу',()=>{snd.meow();ui.toast('Кот Бродяга','Живёт в парадной с позапрошлой зимы. Все кормят, никто не признаётся')},.3);for(const q of v.free){const[X,Z]=toW(v,q.x,q.d);A(X,Z,1.8,'Сесть на подоконник',()=>{G.sit={x:X,z:Z+.12,y:v.fl+q.y,ox:p.x,oz:p.z};p.yaw=PI},.1)}}}else if(v){const ord=B.shop?'Спросить продавца':'Заказать у бармена';for(const q of v.spots.desk??[{x:v.spots.bar.x,d:v.spots.bar.d,ox:v.spots.order[0],od:v.spots.order[1]}]){if(q.fy!==undefined&&abs(q.fy-p.y)>1)continue;const[bx,bz]=toW(v,q.ox,q.od),[mx,mz]=toW(v,q.x,q.d);A(bx,bz,2.6,ord,()=>openBar(id),1.1);A(mx,mz,2.4,ord,()=>openBar(id),1.1)}for(const[x,d,,sy]of v.spots.shelf??[]){if(sy!==undefined&&abs(sy-p.y)>1)continue;const[X,Z]=toW(v,x,d);A(X,Z,2,'Взять книгу с полки',()=>ui.shelf(floor(x*3+d*7),i=>{G.hand={k:'book'+(i%8),n:BOOKS[i][1],book:i,shelf:1};G.up=0;snd.page();ui.hand();ui.book(i)}),.2)}
   if(v.spots.slide&&!G.sl){const[q0]=v.spots.slide,[X,Z]=toW(v,q0[0]-.5,q0[1]);if(p.y>v.fl+6.4)A(X,Z,1.5,'Съехать с горки',()=>{G.sl={t:0};snd.noise(1.1,{f:900,f2:400,q:.6,v:.07,a:.2})},1)}
   if(v.spots.bk&&!(abs((v.spots.bk[3]??p.y)-p.y)>1)){const[X,Z]=toW(v,...v.spots.bk);A(X,Z,2,'Открыть синюю книгу',()=>ui.myBook(),.9)}for(const q of v.free){const fy=q.fy??v.fl;if(abs(p.y-fy)>.6)continue;const[X,Z]=toW(v,q.x,q.d);A(X,Z,1.15,q.d<0&&id==='podp'?'Сесть у окна':'Присесть',()=>{G.sit={x:X,z:Z,y:fy+q.y,ox:p.x,oz:p.z};const w=W2(v,q.x,q.d,q.h);p.yaw=PI-w.yaw},-.35)}}}
 else if(G.zone==='street'){A(159.25,-10.4,2.4,'Взять шаверму в окошке',()=>{take('shaw',1);snd.noise(.15,{f:900,v:.1});ui.toast('Шаверма в сырном','Не шаурма. '+pay(200))},.5);A(104.2,YARD.z0+2.1,1.9,'Погладить кота',()=>{snd.meow();ui.toast('Кот Реставратор','Мурчит на весь колодец');stamp('cat')},.8);A(-26,8.4,2.6,'Уехать на Литейный',()=>travel('podp'),.4);A(152,-8.4,2.6,'Уехать на Литейный',()=>travel('podp'),.4)}
 else if(G.zone==='lit'){tramT(1,LX-11,9.2,A);tramT(-1,LX+9.5,-9,A);A(LX+27,-9,2.6,'Вернуться на Некрасова',()=>travel('mayak'),0);A(LX-27,-9,2.6,'Вернуться на Некрасова',()=>travel('mayak'),0)}
 else if(G.zone==='br'){if(abs(p.x-BX)<60)stamp('troi');tramT(-1,BX+282,-10.2,A);tramT(1,BX+282,10.2,A);A(BX-286,-10.3,2.6,'Вернуться на Литейный',()=>travel('stop'),0);A(BX-286,10.3,2.6,'Вернуться на Литейный',()=>travel('stop'),0)}
 else if(G.zone==='cen'){if(p.x>CX+800){const c=G.cr,go=(u,v,y,yaw)=>ui.fade(()=>{const q=sgW(u,v);Object.assign(p,{x:q[0],z:q[1],y,yaw,vx:0,vz:0});G.ey=undefined;G.snap=2;crCheck();G.lf={up:y>12?1:0,op:1,st:0,t:0}});if(c==='lift'){if(!G.lf?.st)o.push({s:-2,t:G.lf?.up?'Вниз, на Невский':'Наверх, в офис под куполом',f:liftGo})}else if(c==='ves'){const q=sgW(.4,VC);A(q[0],q[1],2.2,'Выйти на Невский',()=>go(-3.4,VC,0,2.95),.3)}else if(!c){const q=sgW(-1.3,VC);A(q[0],q[1],3.2,'Войти, где был Ситибанк',()=>go(2.1,VC,SG.vfl,-.2),1)}else if(c==='ball')o.push({s:-1,t:'Спуститься под купол',f:()=>go(4.35,2.5,SG.fl,KAZ())});else{if(c==='rnd'){const q=vlP(-1.5,1);A(q[0],q[1],1.9,'Подняться в купол',climbGo(1),.3)}if(c==='dome'){{const q=vlP(19,1);A(q[0],q[1],1.5,'Спуститься в офис',climbGo(0),.1)}if(!G.sit)for(const[a,r,f]of BAGS){const u=SG.dome[0]+cos(a)*r,v=SG.dome[1]-sin(a)*r,q=sgW(u,v);A(q[0],q[1],1.55,'Плюхнуться в кресло',()=>{const F=[cos(f)*SG.u[0]-sin(f)*SG.v[0],cos(f)*SG.u[1]-sin(f)*SG.v[1]];G.sit={x:q[0],z:q[1],y:SG.fl+.30,ox:p.x,oz:p.z};p.yaw=atan2(F[0],-F[1]);snd.noise(.35,{f:420,q:.7,v:.08,a:.05})},.2)}const q=sgW(SG.dome[0]-.85,SG.dome[1]-3.2);A(q[0],q[1],1.5,'Залезть по ребру наверх, в шар',()=>go(...SG.dome,SG.fl+12.55,-1.1),.9)}for(const[u,v]of c==='ter'?CHAIRS:[]){const q=sgW(u,v);if(!G.npc.some(n=>n.h2&&hypot(n.x-q[0],n.z-q[1])<.5))A(q[0],q[1],1.5,'Присесть на крыше',()=>{p.yaw=KAZ();p.pit=0;G.sit={x:q[0],z:q[1],y:SG.tfl+.46,ox:p.x,oz:p.z}},.1)}}}
  else{const d=hypot(p.x-CX,p.z);if(d<34&&d>9)A(p.x+(CX-p.x)/d*2,p.z-p.z/d*2,2.2,'Прочитать надпись на камне',()=>{ui.toast(cos(atan2(p.x-CX,-p.z)-2.57)>0?'Петру Первому Екатерина Вторая':'Petro primo Catharina secunda',cos(atan2(p.x-CX,-p.z)-2.57)>0?'Лѣта 1782':'MDCCLXXXII');stamp('med')},-1.2);for(const[x,z,a]of GR2.o.seats)if(hypot(x-p.x,z-p.z)<1.8&&!G.npc.some(n=>n.h2&&hypot(n.x-x,n.z-z)<.75))A(x,z,1.7,'Присесть',()=>{G.sit={x,z,y:.44,ox:p.x,oz:p.z};p.yaw=PI-a},.1);if(G.poetC&&!G.po&&!G.tk&&!snd.speaking())A(G.poetC.x,G.poetC.z,2.8,'Попросить прочесть',()=>{G.pnext=0;recite(max(0,PO?.findIndex(q=>q.id==='petra')??0),G.poetC)},.5)}}
 if(G.zone==='cen'&&p.x>CX+800)GR2?.district?.targets(A);
 G.streetScenes?.targets(A);
 G.patrol?.targets(A);
 G.ne?.(A,o);// пасхалки у Невы
 for(const n of G.npc){if(n.zone!==G.zone||n.role==='bar'||n.hid||n.quiet>1||abs(n.x-p.x)>2.6||abs(n.z-p.z)>2.6)continue;const d=hypot(n.x-p.x,n.z-p.z);if(d>2.6||abs(n.y-p.y)>1.2)continue;if(G.tk&&(G.tk.n===n||G.tk.st<2))continue;if(G.hr&&G.hr.n===n)continue;if(n.role==='vip')A(n.x,n.z,2.3,REAL[n.vip].n,()=>real(n),1.4);else if(n.role==='dj')A(n.x,n.z,2.3,n.name==='yakovlev'?'Саша Яковлев':'Подойти к диджею',()=>{n.wave=G.t;n.fc=G.t+5;if(n.name==='yakovlev')real(n);else say(n,G.zone==='redrum'?'Делает скретч одной рукой. Второй держит пиво.':'Сводит два трека так, что шва не слышно. Подмигивает.')},.6);else if(n.role==='gtr')A(n.x,n.z,2.3,G.coins>=10?'Бросить гитаристу 10 ₽':'Похлопать гитаристу',()=>{if(G.coins>=10){purse(-10);snd.coin(0,.07);snd.coin(.08,.04);say(n,'Кивает, не сбиваясь с ритма.')}else{snd.clap();say(n,'Улыбается: «И на том спасибо».')}},.5);else if(n.role==='poet')A(n.x,n.z,2.6,'Выбрать стихи',poemList,.6);else if(n.role==='brod')A(n.x,n.z,2.2,'Спросить, что читает',brod,.5);else if(n.role==='curb')A(n.x,n.z,1.9,'Присесть рядом на поребрик',()=>{setTimeout(()=>chat(n),900);const sx=n.x+(free(n.x+.75,n.z+(n.z>0?.5:-.5))?.75:-.75);G.sit={t0:G.t+20,x:sx,z:n.z,y:SW,ox:sx,oz:n.z+(n.z>0?.7:-.7),low:1};p.yaw=n.z>0?0:PI;stamp('porebrik')},.4);else if(n.role==='smoke'&&G.hand?.id==='cig')A(n.x,n.z,1.8,'Попросить огонька',()=>{const S=['«Последняя спичка. Прикрывайте ладонью, Нева дует».','«Держи. Зажигалку верни, она с историей».','«От моей прикури, так вернее».'];say(n,S[random()*S.length|0]);G.anim={k:'sip',t:0,d:1.9};setTimeout(()=>{G.puff=G.t},1150)},.2);else A(n.x,n.z,n.walk?2:1.9,n.ask??(n.role==='read'?'Заговорить с читателем':'Поговорить'),()=>chat(n),n.pr0??(n.walk?-.5:0))}
 if(glass(G.hand))for(const q of G.peers)if(q.zone===G.zone)A(q.x,q.z,2.2,'Чокнуться: '+(q.nm||'гость'),()=>cheers(false),1);
 return o.sort((a,b)=>a.s-b.s)}
// ── стихи под памятником: голос, титры, рука чтеца ──
let PO=null,pi=0;fetch('assets/poems.json').then(q=>q.json()).then(q=>{PO=q}).catch(()=>{});
function recite(i,who){
 if(!PO||G.tk||snd.speaking())return;
 const P=PO[i%PO.length],n=who??G.poets[P.v];
 if(!n||n.zone!==G.zone)return;
 stopReading();G.quietPoems?.delete(G.zone);
 // В приостановленном Safari предыдущая реплика могла остаться в очереди.
 if(snd.sp)snd.hush();
 if(!who)pi=i%PO.length;
 const o=G.po={P,n,zone:G.zone,t:-.8,i:-1};
 n.k='recite';for(const q of Object.values(G.poets))if(q!==n)q.k='stand';
 o.voice=snd.voice('voice/'+P.id,()=>{if(G.po===o)o.go=1});ui.verse(P,null)
}
function poems(){
 const cz=G.zone==='cen'&&G.poetC,near=G.play&&cz?hypot(G.p.x-G.poetC.x,G.p.z-G.poetC.z):G.play&&G.zone==='street'?hypot(G.p.x+18.3,G.p.z-12.6):99,o=G.po;
 if(G.tk||snd.speaking()||!G.play){if(o)stopReading();return}
 if(o&&(G.zone!==o.zone||near>24)){stopReading();return}
 if(!o&&G.quietPoems?.has(G.zone))return;
 if(!o&&cz){if(near<8&&PO&&!(G.pnext>G.t)&&!ui.open)recite(max(0,PO.findIndex(q=>q.id==='petra')),G.poetC);return}if(!o){if(near<7&&PO&&!(G.pnext>G.t)&&!ui.open)recite(pi);return}
 const voice=o.voice;
 // без звука стихи идут по часам
 if(o.go||!snd.ctx||!voice?.ok||G.t-(o.w??=G.t)>6)o.t+=G.dt;if(voice?.pos)o.t=voice.pos();const c=o.P.c;let k=-1;for(let j=0;j<c.length;j++)if(o.t>=c[j][0]-.05)k=j;if(k!==o.i){o.i=k;if(k>=0)ui.verse(o.P,k)}
 const on=k>=0&&o.t<c[k][1];const e=on?(snd.level?.()??.5+.5*sin(G.t*19)*sin(G.t*7.3)):0;o.n.talk=(o.n.talk??0)*.6+.4*clamp(e,0,1);voice?.at?.(near,sin(atan2(o.n.x-G.p.x,-(o.n.z-G.p.z))-G.p.yaw));if(near<9)stamp(o.n===G.poetC?'med':'mayak');
 if(o.t>o.P.d+.2){o.n.k='stand';o.n.talk=0;for(const q of G.npc)if((q.role==='read'||q.role==='poet')&&q!==o.n&&q.k0!=='sitread'&&q.k0!=='talk'){q.k='clap';q.hold0??=q.hold;q.hold=null}snd.clap();ui.verse(null);G.po=null;voice?.stop?.();if(o.n===G.poetC){o.n.k='read';G.pnext=G.t+60;stamp('med')}else{pi=(pi+1)%PO.length;G.pnext=G.t+7}const end=G.t+3.4;G.clapT=end}}
// Если прервали чтение, в этом месте ждём новой просьбы. В других местах стихи по-прежнему начинаются сами.
function stopReading(){
 G.MS?.here()?.vs?.stop();
 const o=G.po;if(!o)return;
 G.po=null;(G.quietPoems??=new Set()).add(o.zone);
 o.voice?.stop?.();ui.verse(null);o.n.talk=0;o.n.k=o.n.k0??'stand'
}
function calm(){if(G.clapT&&G.t>G.clapT){G.clapT=0;for(const q of G.npc)if(q.k==='clap'){q.k=q.k0;q.hold=q.hold0??q.hold}}}
function poemList(){if(!PO)return;ui.talk('Стихи под Маяковским','Что послушаем? Можно просто стоять рядом: прочтут всё по кругу.',PO.map((P,i)=>[P.a.split(' ')[1]+'. '+P.t,()=>{ui.close();G.pnext=0;recite(i)}]).concat([['Иосиф Бродский. Про себя',()=>brod()]]))}
function brod(){stopReading();ui.close();const n=G.brod;say(n,'Закрывает томик Бродского на пальце: «Его я только про себя. Вслух не могу, начинаю уезжать».',6.5);n.lookT=G.t+6}
// ── пасхалки старых улиц живут в eggs.js: здесь только передаём туда инструменты ──
import {initEggs} from './eggs.js';
import {streetScenes} from './na-ulitse.js';
import {patrol,byGuitars} from './patrul.js';
const EG=initEggs({R:()=>R,V,snd,ui,store,add,say,speak,answer,endTalk,stamp,purse,pay,setProm,m4,toWorld,free,floorY,unstick,travel});
{const p=populate,t=targets,k=mk;populate=()=>{p();EG.people()};targets=()=>EG.targets(t());mk=id=>EG.make(id)??k(id)}
// ── ход времени ──
let last=0,stepD=0,bubT=0;
function move(dt){const p=G.p;const k=G.keys;if(G.cl){climb(dt);return}if(G.sl){const v=V.podp,s=G.sl,L=v.spots.slide;s.t+=dt;const u=clamp(s.t/1.35,0,1),e=u*u*(1.6-.6*u),a=e<.16?[L[0],L[1],e/.16]:[L[1],L[2],(e-.16)/.84],q=[0,1,2].map(i=>a[0][i]+(a[1][i]-a[0][i])*a[2]);const[X,Z]=toW(v,q[0],q[1]);const f=v.rooms?.kids?.fl??5.8;p.x=X;p.z=Z;p.y=q[2];p.vx=p.vz=0;p.yaw+=ang(PI/2-p.yaw)*min(1,dt*6);if(u>=1){G.sl=null;unstick(p);p.y=floorY(p.x,p.z,f)??f;ui.toast('Горка','Для детей до 80 килограммов. Никто не видел')}return}if(G.ride){if(k.ArrowLeft)p.yaw-=dt*1.9;if(k.ArrowRight)p.yaw+=dt*1.9;ride(dt);return}let f=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),s=(k.KeyD?1:0)-(k.KeyA?1:0);if(k.ArrowLeft)p.yaw-=dt*1.9;if(k.ArrowRight)p.yaw+=dt*1.9;if(G.joy){f+=-G.joy.y;s+=G.joy.x}if(ui.open)f=s=0;if(G.go){if(f||s||ui.open)G.go=null;else f=goTo(dt)}const l=hypot(f,s);if(l>1){f/=l;s/=l}if(G.sit){if(l>.4){const q=G.sit;G.sit=null;p.x=q.ox;p.z=q.oz}else return}
 const dr=clamp((G.prom-.35)/1.2,0,1),sp=(k.ShiftLeft||k.ShiftRight?3.7:G.fast&&!G.go?1.95*1.7:G.go?.far>14?2.7:1.95)*(G.inside||G.mi?.82:1);const yw=p.yaw+sin(G.t*.8)*.28*dr*min(1,l);const fx=sin(yw),fz=-cos(yw);const tx=(fx*f-fz*s)*sp,tz=(fz*f+fx*s)*sp;const a=1-Math.exp(-dt*9);p.vx+=(tx-p.vx)*a;p.vz+=(tz-p.vz)*a;let px=0,pz=0;for(const n of G.npc){if(n.zone!==G.zone||n.h2||n.trm||n.gh||n.hid||abs(n.x-p.x)>.7||abs(n.z-p.z)>.7||abs((n.y??0)-p.y)>1)continue;const dx=p.x-n.x,dz=p.z-n.z,d=hypot(dx,dz)||.01;if(d<.62){px+=dx/d*(.62-d)*3;pz+=dz/d*(.62-d)*3}}for(const q of G.peers??[]){if(q.zone!==G.zone||abs(q.y-p.y)>1)continue;const dx=p.x-q.x,dz=p.z-q.z,d=hypot(dx,dz);if(d>.75)continue;if(d<.05){const s=net.uid>q.uid?1:-1;px+=fz*s;pz-=fx*s}else{px+=dx/d*(.75-d)*2;pz+=dz/d*(.75-d)*2}}let nx=p.x+(p.vx+px)*dt,nz=p.z+(p.vz+pz)*dt;
 // Одна проба шага, одно помещение. Сначала отсечём всех, до кого не дотянуться.
 const hit=(x,z)=>{
  if(!free(x,z))return true;
  let venue;
  for(const n of G.npc){
   if(n.walk||n.gh||n.hid||abs(n.x-x)>.42||abs(n.z-z)>.42||abs(n.y-p.y)>1.1)continue;
   if(n.zone!==G.zone){
    if(venue===undefined)venue=venueAt(x,z);
    if(n.zone!==venue)continue
   }
   const d=hypot(n.x-x,n.z-z);
   if(d<(n.k==='curb'?.34:.42)&&d<hypot(n.x-p.x,n.z-p.z))return true
  }
  return false
 };
 if(!free(p.x,p.z)){const q={x:p.x,z:p.z,y:p.y};if(unstick(q)){p.x=q.x;p.z=q.z;return}}
 if(hit(nx,nz)){if(!hit(nx,p.z)){nz=p.z;p.vz=0}else if(!hit(p.x,nz)){nx=p.x;p.vx=0}else{let ok=false;for(const da of[.6,-.6,1.1,-1.1]){const c=cos(da),q=sin(da),vx=p.vx*c-p.vz*q,vz=p.vx*q+p.vz*c;if(!hit(p.x+vx*dt*.6,p.z+vz*dt*.6)){nx=p.x+vx*dt*.6;nz=p.z+vz*dt*.6;ok=true;break}}if(!ok){nx=p.x;nz=p.z;p.vx=p.vz=0}}}
 const d=hypot(nx-p.x,nz-p.z);p.x=nx;p.z=nz;if(l)stepD+=d;G.walkA=(G.walkA??0)+((l?min(1,d/dt/1.9):0)-(G.walkA??0))*min(1,dt*8);if(stepD>.74){stepD=0;const inn=venueAt(p.x,p.z)||G.mi;snd.step(inn?G.mi?.snd??'wood':MODES[G.mode].snow?'snow':MODES[G.mode].rain===1||floorY(p.x,p.z)<.05&&G.mode===0?'wet':'stone')}
 const y=floorY(p.x,p.z);p.y+=(y-p.y)*(1-Math.exp(-dt*11));const id=venueAt(p.x,p.z);const was=G.zone;if(id){const[,dp]=toL(V[id],p.x,p.z);if(dp>.45&&!G.inside){G.inside=true;G.zone=id;enter(id)}}else if(G.inside){G.inside=false;G.zone=V[was].zone;ui.toast(WHERE[G.zone],MODES[G.mode].n)}
 if(!G.inside&&G.zone==='street'&&p.x>97&&p.x<110&&p.z<YARD.z1)stamp('well')}
function enter(id){const v=V[id],B=BARS[id];ui.toast(v.n,B.dj?`${B.dj}: ${B.set}`:B.set,true);stamp(id);if(v.man)v.man.k=v.man.k0}
G.poet=0;
// ── кораблики под мостом: своё движение, камера и подсказки, пока вы на перилах, в полёте и на палубе ──
G.addBoats=Z=>{const BT=new Boats(G,{ui,snd,stamp,give,add,say,speak,endTalk,floorY,unstick,m4,toWorld,onHead,handPt,R:()=>R},Z),m0=move,t0=targets,c0=camera,v0=traffic,v1=drive2,p0=people,f0=G.pins;move=dt=>{if(!BT.move(dt))m0(dt)};targets=()=>BT.targets(t0);camera=()=>BT.cam(c0);traffic=dt=>{const h=BT.hide();v0(dt);h?.();BT.tick(dt)};drive2=dt=>{const h=BT.hide();v1(dt);h?.()};people=dt=>{BT.peers();return p0(dt)};G.pins=()=>BT.pins(f0);return BT};G.boats=G.addBoats(TROI);
PN.push(Boats.pin(TROI,130));
// ── мост Белинского: отдельный мир, всё своё — в fontanka_game.js ──
WHERE.fon='Мост Белинского';const FN=G.FN=fontanka({G,ui,snd,PN,load,bmp,tick,m4,line,add,stamp,unstick,R:()=>R,floorY:(x,z,y)=>floorY(x,z,y),travel:(a,b)=>travel(a,b),tel:()=>TEL,leave(){if(G.ride){G.ride=null;riders(0)}endTalk()},after(){shed();crCheck(1)}});
{const f=free,y=floorY,d=drive2,w=people,t=targets,v=travel;free=(x,z,r=.26,py=G.p.y)=>FN.at(x)?FN.free(x,z,r):f(x,z,r,py);floorY=(x,z,py=G.p.y)=>FN.at(x)?FN.floor(x,z):y(x,z,py);drive2=dt=>{d(dt);FN.drive(dt)};people=dt=>{const g=GR2;if(G.zone==='fon')GR2=FN.gr;try{return w(dt)}finally{GR2=g}};targets=()=>FN.targets(t());travel=(id,now)=>FN.go[id]?FN.travel(id,now):v(id,now);G.travel=travel}
// кораблики на Фонтанке: тот же модуль, другое место
G.boats2=G.addBoats(FON);PN.push(Boats.pin(FON,75));
// ── транспорт: зона, полоса, скорость; st — где трамвай стоит с открытыми дверями ──
const VZ={street:{c:120,s:330},lit:{c:LX,s:178},br:{c:BX-120.5,s:465.5}};// у моста путь длиннее: вокруг Суворова и на Садовую
const mst=(q,X)=>mesto(q.z,X)??[X,q.z],gde=q=>{const X=q.x-BX,d=Math.sign(q.v);if(q.zn!=='br'||X>-290){q.px=q.x;q.pz=q.z;q.hx=d;q.hz=0;return q}const b=q.k==='tram'?3.75:1.4,a=mst(q,X+b),c=mst(q,X-b),l=hypot(a[0]-c[0],a[1]-c[1])||1;q.px=BX+(a[0]+c[0])/2;q.pz=(a[1]+c[1])/2;q.hx=(a[0]-c[0])/l*d;q.hz=(a[1]-c[1])/l*d;return q};
const veh=[['troll',3.15,7.5,-160,62,6],['troll',-3.15,-7.5,260,71,6],['car0',2.7,9.5,-210,33,2.4],['car1',-2.7,-10,420,29,2.4],['car2',2.7,8.6,-330,47,2.4]].map(q=>['street',...q]).concat([['tram',1.6,7,LX-120,38,8,LX-11],['tram',-1.6,-7,LX+120,45,8,LX+9.5],['troll',4.25,7.2,LX-60,60,6],['car0',4.25,9.4,LX-150,24,2.4],['car1',4.25,8.8,LX+40,30,2.4],['car2',-4.25,-9.2,LX+90,26,2.4],['car0',-4.25,-8.6,LX-20,34,2.4],['troll',-4.25,-7,LX+160,70,6]].map(q=>['lit',...q]),[['tram',1.95,8,BX-240,30,8,BX+282],['tram',-1.95,-8,BX+300,30,8,BX+282],['car1',4.4,12,BX-300,40,2.4],['car2',6.9,13.5,BX-120,50,2.4],['car0',-4.4,-12.6,BX+200,46,2.4],['car1',-6.9,-13.5,BX+20,40,2.4],['troll',6.7,9,BX+80,120,6]].map(q=>['br',...q])).map(([zn,k,z,v,x,gap,L,st])=>({zn,k,z,v,x,gap,L,st,s:v,amb:null,n:0}));
G.veh=veh;const tramOf=(zn,d)=>veh.find(q=>q.zn===zn&&q.k==='tram'&&q.v*d>0);
function traffic(dt){const p=G.p,Z=G.ride?G.ride.q.zn:G.inside?V[G.zone].zone:G.zone;for(const q of veh){const on=q.zn===Z,dir=Math.sign(q.v),A=abs(q.v);if(!on){if(q.k!=='tram'){q.x+=q.v*dt;const w=VZ[q.zn];if((q.x-w.c)*dir>w.s)q.x-=dir*2*w.s}continue}
  let tg=A;gde(q);if(!G.ride&&!G.inside){if(q.zn==='br'&&q.x<BX-275){for(let e=1;e<q.L+8;e+=1.5){const m=mst(q,q.x-BX+dir*e);if((m[0]+BX-p.x)**2+(m[1]-p.z)**2<4.6){tg=0;break}}}else{const ah=(p.x-q.x)*dir;if(ah>0&&ah<q.L+7&&abs(p.z-q.z)<2.2)tg=0}}for(const o of veh)if(o!==q&&o.zn===q.zn&&abs(o.z-q.z)<1.4){const a=(o.x-q.x)*dir;if(a>0&&a<q.L+o.L+4)tg=min(tg,abs(o.s))}
  if(G.razv&&q.zn==='br')tg=G.razv.hold(q,dir,tg);// перед шлагбаумом разводного моста
  if(q.st!==undefined&&!q.done){const a=(q.st-q.x)*dir;if(a>-.4&&a<46)tg=min(tg,Math.sqrt(max(0,a-.05)*2.1));if(abs(a)<.35){tg=0;if(!q.wait){q.wait=G.t+11;if(hypot(p.x-q.x,p.z-q.z)<22&&!G.inside)snd.tram?.()}else if(G.t>q.wait&&!(G.ride?.q===q&&G.ride.end)){q.done=1;q.wait=0}}else q.wait=0}
  q.s+=clamp(tg*dir-q.s,-3.4*dt,3.4*dt);if(abs(q.s)>A)q.s=q.v;if(q.s*dir<0)q.s=0;q.x+=q.s*dt;const w=VZ[q.zn];if((q.x-w.c)*dir>w.s&&G.ride?.q!==q){q.x=w.c-dir*(w.s+random()*q.gap*2);q.done=0}
  gde(q);if(hypot(q.px-p.x,q.pz-p.z)>(Z==='br'?340:190))continue;if(G.ride?.q===q){/* свет в салоне меняется плавно, а не скачком от зонда к зонду */if(q.n++%5===0||!q.ab)q.ab=R.ambient([q.px,1.4,q.pz],Z,q.ab??{});const A=q.ab;if(!q.rd){q.rd=1;q.amb={a:A.a.slice(),dj:A.dj}}else for(let i=0;i<24;i++)q.amb.a[i]+=(A.a[i]-q.amb.a[i])*min(1,dt*3)}else{q.rd=0;if(q.n++%5===0||!q.amb)q.amb=R.ambient([q.px,1.4,q.pz],Z,q.amb??{})}G.props.push({k:q.k,m:m4(q.px,0,q.pz,atan2(-q.hz,q.hx)),amb:q.amb,zone:Z})}
 if(Z==='br'&&p.x<BX-20)for(const q of STOJ)G.props.push({k:q[0],m:q.m??=m4(BX+q[1],.06,q[2],q[3]),amb:(q.n=(q.n??0)+1)%5===1?(q.amb=R.ambient([BX+q[1],1.4,q[2]],'br',q.amb??{})):q.amb,zone:'br'});
 const near=veh.reduce((a,q)=>{if(q.zn!==Z)return a;const d=hypot(gde(q).px-p.x,q.pz-p.z);return d<a.d?{d,q}:a},{d:99});G.vh=(G.vh??0)+dt;if(snd.ctx&&near.q&&near.d<26&&!G.inside&&G.vh>.12){G.vh=0;const v=.045/(1+near.d*.18)*abs(near.q.s)/8;snd.noise(.3,{f:G.ride?150:near.q.k[0]==='t'?420:210,q:.8,v:G.ride?v*1.5:v,a:.1});if(near.q.k[0]==='t')snd.tone(170+abs(near.q.s)*26,.3,{v:v*(G.ride?.16:.35),a:.1,type:'triangle'})}}
// ── поездка: место у окна, вид на закат и крепость ──
const SEAT={x:-1.64,z:.6,y:.46};
function board(q){const go=()=>{G.ride={q,t:0,k:0};G.zone=q.zn;G.inside=false;const d=Math.sign(q.v);G.p.yaw=d*.82;G.p.pit=-.02;G.snap=2;q.done=1;q.wait=0;G.stp=0;riders(1);G.hail=26;endTalk()};ui.fade(go);setTimeout(()=>{ui.toast('Тройка',pay(40)+'. Место у окна');stamp('tram')},900)}
function alight(){const r=G.ride;if(!r)return;ui.fade(()=>{G.ride=null;riders(0);endTalk();const p=G.p,q=gde(r.q);p.vx=p.vz=0;p.z=q.zn==='br'?-10.1:q.v>0?9.2:-8.9;p.x=q.x+(q.v>0?1:-1)*2;if(q.zn==='br'&&q.x<BX-288){p.x=q.px-q.hz*2.7;p.z=q.pz+q.hx*2.7}p.y=.16;p.y=floorY(p.x,p.z,.16);unstick(p);G.snap=2;if(q.zn==='lit'&&G.solo&&G.solo.zone!=='lit')meet();ui.toast(WHERE[q.zn],q.zn==='br'?(p.x>BX+150?'Петроградская сторона':'Ветер, чайки, Петропавловка'):'Двери закрываются')})}
function ride(dt){const r=G.ride,q=r.q,p=G.p,d=Math.sign(q.v);r.t+=dt;gde(q);/* всегда окно на запад; на повороте взгляд едет вместе с вагоном */p.x=q.px+q.hx*SEAT.x+q.hz*d*SEAT.z;p.z=q.pz+q.hz*SEAT.x-q.hx*d*SEAT.z;p.y=SEAT.y;p.vx=p.vz=0;{const a=ang(atan2(-q.hz,q.hx)-(d>0?0:PI));p.yaw-=ang(a-(r.a??0));r.a=a}const far=(q.x-(q.zn==='br'?BX:VZ[q.zn].c))*d;
 // стык рельсов
 r.k+=abs(q.s)*dt;if(r.k>12.5){r.k=0;r.j=G.t;for(const t of[0,.11,.34,.45])snd.noise(.06,{f:190,q:2,v:.06,dl:t})}
 if(!r.sw&&(q.zn==='lit'&&(d>0?far>118:0)||q.zn==='br'&&d<0&&far>384)){r.sw=1;(TEL?f=>TEL.over(q.zn==='lit'?'br':'lit',f):f=>ui.fade(f))(()=>{const to=q.zn==='lit'?'br':'lit',n=tramOf(to,d);n.x=to==='br'?BX-384:LX+150;G.p.yaw+=r.a??0;n.done=0;n.wait=0;n.s=n.v;n.st=to==='br'?BX+282:LX+9.5;G.ride={q:n,t:0,k:0};G.zone=to;G.snap=3;ui.toast(WHERE[to],to==='br'?'Смотрите налево':'Следующая — «Подписные издания»')})}
 if(q.done===0&&q.wait&&!r.end){r.end=1;ui.toast(q.zn==='br'?'Конечная для прогулки':'Литейный, 57','Двери открыты')}
 if(r.end){r.et=(r.et??0)+dt;if(r.et>7&&!r.out){r.out=1;alight()}}}
// обойти столбик, фонарь или остановку
function steer(n,dir,dt){n.st0??=n.z;if((n.at??0)%5===0||n.av){const y=n.y;if(!free(n.x+dir*1.15,n.z,.27,y)){if(!n.av){for(const k of[.45,-.45,.9,-.9,1.4,-1.4])if(free(n.x+dir*1.15,n.z+k,.27,y)&&free(n.x,n.z+k*.5,.2,y)){n.av=k;n.av1=n.z+k;break}if(!n.av)n.walk=-n.walk}}else if(n.av&&free(n.x+dir*.6,n.st0,.3,y)&&free(n.x-dir*.2,n.st0,.3,y))n.av=0}const t=n.av?n.av1:n.st0;n.z+=clamp(t-n.z,-dt*.85,dt*.85)}
// попутчики в вагоне
function riders(on){G.npc=G.npc.filter(n=>!n.trm);if(!on)return;const R=rng(random()*1e6|0);for(const[x,z,k]of[[-.79,-.855,'sit'],[-3.34,.855,'sitread'],[1.76,.855,'sittalk'],[2.61,-.855,'sit'],[.91,-.855,'sittalk'],[4.31,.855,'sit']])if(R()<.85)add({x:0,z:0,zone:'lit',k,h2:.49,trm:[x,z],c:randomPerson(R,true),hold:k==='sitread'?'book3':null,role:'tram'});add({x:0,z:0,zone:'lit',k:'stand',trm:[3.6,0,-1.2],h:'f02',b:'f07',o:{top:0x24406e},role:'tram',cond:1})}
// кондуктор сам подходит к новому пассажиру, говорит и уходит на своё место у двери
function aisle(n,dt){const r=G.ride,T=n.trm,p=G.p;n.cw??=0;const go=n.cw===1?-.5:3.6,d=go-T[0];let w=n.cw===0||n.cw===4?-1.2:n.cw===2?ang(atan2(p.x-n.x,p.z-n.z)-atan2(r.q.hx,r.q.hz)):d<0?PI:0;
 if(n.cw===0){if(r.t>3.5&&!r.sw&&!r.out)n.cw=1}
 else if(n.cw===2){if(n.ct===undefined){if(!G.tk){n.ct=G.t+1;chat(n,1)}}else if(G.tk?.n!==n&&G.t>n.ct)n.cw=3}
 else if(n.cw!==4){T[0]+=clamp(d,-dt*.8,dt*.8);if(abs(d)<.02)n.cw++}
 n.k=n.cw===1||n.cw===3?'walk':'stand';n.v=.8;T[2]+=ang(w-T[2])*min(1,dt*5)}
// вас двое и разговор на час: прохожие заранее берут в сторону, а где не разойтись — поворачивают назад
function aside(n,q,dt){const p=G.p,h=G.hr.n;if(h.zone!==n.zone)return;const al=a=>(a.x-q[0])*q[2]+(a.z-q[1])*q[3],la=a=>(a.z-q[1])*q[2]-(a.x-q[0])*q[3],a1=al(p),a2=al(h);if(min(a1,a2)>3||max(a1,a2)<-3)return;const lo=min(la(p),la(h))-.85,hi=max(la(p),la(h))+.85;if(n.of<=lo||n.of>=hi)return;
 const ok=o=>abs(o)<2.8&&free(q[0]-q[3]*o,q[1]+q[2]*o,.25,n.y),L=[lo,hi].filter(ok).sort((a,b)=>abs(a-n.of)-abs(b-n.of));if(L.length)n.of+=clamp(L[0]-n.of,-dt*1.7,dt*1.7);else if((min(a1,a2)+max(a1,a2))/2*n.walk>0)n.walk=-n.walk}
function people(dt){const p=G.p,vis=[];const nz=G.inside?V[G.zone].zone:G.zone;for(const n of G.npc){const dx0=n.x-p.x,dz0=n.z-p.z,d2=dx0*dx0+dz0*dz0;const inr=V[n.zone];if(n.path){if(n.zone!==G.zone||n.hid)continue;const w=n.path,hold=n.stay===1||n.stay>G.t||n.pause>G.t;if(n.pause&&n.pause<=G.t){n.pause=0;if(n.give==='pour')n.hold=n.h0??null}let go=hold||n.zhdut?.(n)?0:n.walk;const ax=p.x-n.x,az=p.z-n.z,ah=sin(n.yaw)*ax+cos(n.yaw)*az,sd=cos(n.yaw)*ax-sin(n.yaw)*az;if(go&&ah>-.1&&ah<1.5&&abs(sd)<.72&&abs(n.y-p.y)<2){if(hypot(p.vx,p.vz)>.3)go=0;else n.of+=(sd>0?1:-1)*Math.sign(n.walk)*dt*.9}const lm=G.hr?2.8:n.zone==='br'?.9:1.3;n.of=clamp(n.of,-lm,lm);n.s+=go*dt;if(n.s<0||n.s>w.L){n.walk=-n.walk;n.s=clamp(n.s,0,w.L)}const q=w.at(n.s);if(G.hr&&go)aside(n,q,dt);const D=Math.sign(n.walk),k=min(1,dt*4);n.x+=(q[0]-q[3]*n.of-n.x)*k;n.z+=(q[1]+q[2]*n.of-n.z)*k;n.k=go?'walk':n.pause?'cheers':'stand';n.yaw+=ang((hold?atan2(ax,az):atan2(q[2]*D,q[3]*D))-n.yaw)*min(1,dt*5);n.at=(n.at??random()*30|0)+1;if(n.at%5===0)n.y=n.zone==='br'?floorY(n.x,n.z):GR2.floor(n.x,n.z,0,n.y);if(n.at%14===0)n.amb=R.ambient([n.x,n.mt0?n.y+1.2:1.2,n.z],n.zone,n.amb??{})}
  else if(n.walk){if(n.zone!==nz&&!n.trm)continue;const dir=Math.sign(n.walk);let go=n.walk;const a=(p.x-n.x)*dir;if(!G.inside&&n.zone===G.zone&&a>-.1&&a<1.5&&abs(p.z-n.z)<.72){if(n.pause||hypot(p.vx,p.vz)>.3)go=0;else{const s=p.z>n.z?-1:1;const z1=n.z+s*dt*.9;if(free(n.x,z1))n.z=z1;else go=0}}const hold=n.stay===1||n.stay>G.t;if(n.pause>G.t||hold)go=0;else if(n.pause){n.pause=0;if(n.give==='pour')n.hold=n.h0??null}if(go){steer(n,dir,dt)}n.x+=go*dt;n.k=go?'walk':n.pause?'cheers':'stand';n.yaw+=ang((n.pause||hold?atan2(p.x-n.x,p.z-n.z):dir>0?PI/2:-PI/2)-n.yaw)*min(1,dt*6);const c=n.zone==='lit'?clamp(p.x,LX-60,LX+60):n.zone==='br'?clamp(p.x,BX-217,BX+250):p.x;if(n.zone==='br'&&(n.x<BX-289&&dir<0||p.x<BX-217&&(n.x-c)*dir>72))n.walk=-n.walk;else if((n.x-c)*dir>72)n.x-=dir*142;n.y=floorY(n.x,n.z);n.at=(n.at??random()*30|0)+1;if(n.at%14===0)n.amb=R.ambient([n.x,1.2,n.z],n.zone,n.amb??{})}
  else if(n.pause){if(n.pause>G.t)n.k=n.h2||n.k0==='curb'?n.k0:'cheers';else{n.pause=0;n.k=n.k0;if(n.give==='pour')n.hold=n.h0??null}}
  // к собеседнику — лицом: стоящие и на барных табуретах разворачиваются целиком, сидящие — плечами и головой
  const fc=n.fc>G.t&&!n.trm,want=fc||d2<25?atan2(p.x-n.x,p.z-n.z):0,sw=!n.walk&&(!n.h2||n.h2>.7)&&!n.k0.startsWith('curb');if(sw&&n.role!=='bar'&&n.role!=='dj')n.yaw+=ang((fc?want:n.yaw0)-n.yaw)*min(1,dt*(fc?5:2.2));
  if(n.trm){const q=G.ride?.q;if(!q)continue;if(n.cond)aisle(n,dt);n.zone=q.zn;gde(q);/* сидят в вагоне и на повороте: место считаем от самого вагона, а не от прямой */const[l,w]=n.trm;n.x=q.px+q.hx*l-q.hz*w;n.z=q.pz+q.hz*l+q.hx*w;n.y=.36;n.yaw=atan2(q.hx,q.hz)+(n.trm[2]??0)}
  if(inr){if(inr.zone!==nz)continue;if(inr.multi){n.room??=roomAt(inr,...toL(inr,n.x,n.z),n.y);if(G.inside&&G.room&&!inr.pvs[G.room]?.includes(n.room))continue}if(G.inside?n.zone!==G.zone&&d2>14*14:d2>38*38)continue;if(!G.inside&&!seen(inr,p.x,p.z))continue}else{if(n.zone!==nz||n.hid)continue;if(d2>(G.inside?26*26:75*75))continue}
  n.amb??=R.ambient([n.x,n.y+1.2,n.z],n.zone,{});n.fr=(n.fr??0)+1;const lod=d2>22*22?4:d2>11*11?2:1;if(n.fr%lod===0||!n.done){const o=n.ao??={};o.g=n.g;o.sc=n.sc;o.bpm=n.bpm;o.h=n.h2;o.v=n.walk?abs(n.walk):n.v??1;o.hold=n.hold;o.far=d2>81;o.u=undefined;o.hug=n.hug;const wv=fc||n.role==='vip'||n.role==='bar'||n.role==='poet'||n.lookT>G.t,kk=min(1,dt*lod*6);if(d2<25&&(wv||d2<2.6*2.6)&&(fc||!['read','sitread','guitar','sitdrive'].includes(n.k))){const a=ang(want-n.yaw);n.lk=(n.lk??0)+(clamp(a,-1.15,1.15)*(abs(a)<2.2?1:0)-(n.lk??0))*kk;n.tw=(n.tw??0)+((fc&&!sw&&!n.walk?clamp(a*.6,-.75,.75):0)-(n.tw??0))*kk}else{n.lk=(n.lk??0)*(1-kk);n.tw=(n.tw??0)*(1-kk)}o.look=n.lk;o.tw=n.tw;const tkn=n.spT>G.t;n.tg=(n.tg??0)+((tkn?1:0)-(n.tg??0))*kk;o.tk=n.tg;n.upk=(n.upk??0)+((fc?1:0)-(n.upk??0))*kk;o.up=/read|phone/.test(n.k)?n.upk:0;if(n!==G.po?.n)n.talk=tkn?snd.lip?.(n)??clamp(.45+.5*sin(G.t*17+n.ph)*sin(G.t*6.1+n.ph),0,1):0;if(n.k==='serve'||n.k==='cheers'||n.k==='sitcheers'){const u=(G.t-n.srv)/(n.k==='serve'?1.9:n.pause?2.7:2.3);o.u=sin(clamp(u,0,1)*PI)}if(n.k==='sitmic')o.u=n.um=(n.um??0)+((n.rd?1:0)-(n.um??0))*min(1,dt*lod*2.6);o.ex=clamp((n.lk??0)*.25+(fc?0:sin(G.t*.31+n.ph)*.14),-.5,.5);o.ey=n.k==='sitmic'?-.20*n.um*(1-clamp((sin(G.t*.83+n.ph)-.62)/.28,0,1)):!fc&&['read','sitread','phone','dj','bar'].includes(n.k)?-.22:0;animate(n.k,G.t,n.ph,n.bones,o);if(n.bd)figure(n.bones,n.g,n.bd[0],n.bd.slice(1));n.done=1}
  const bl=(G.t*.27+n.ph*1.7)%1;n.blink=max(n.sq??0,bl<.02?ss(0,.007,bl)*ss(.02,.011,bl):0);const tv=n.talk??0;n.mo=[tv*(.55+.45*sin(G.t*13+n.ph)),tv*max(0,.35-.45*sin(G.t*9.1+n.ph*2))];n.smile=(n.smile??0)+((n.k==='cheers'||n.k==='sitcheers'||n.k==='dance'?.8:n.vip&&fc?(n.sm??.25):fc?.45:n.sm?n.sm*.8:.06)-(n.smile??0))*min(1,dt*3);vis.push(n);if(d2<30*30&&R.has(n)){heldProp(n);if(n.glasses&&d2<14*14)G.props.push(onHead(n,typeof n.glasses==='string'?n.glasses:'glasses'));if(n.phones)G.props.push(onHead(n,'phones'));if(n.role==='gtr'){G.caseA??=R.ambient([n.x,1.2,n.z-1.3],'street',{});G.props.push({k:'case',m:m4(n.x,SW,n.z-1.35,0),amb:G.caseA,zone:'street'})}}}
 for(const q of G.peers){if(!q.bones||q.zone!==G.zone&&V[q.zone]?.zone!==nz&&q.zone!==nz)continue;q.amb=R.ambient([q.x,q.y+1.2,q.z],q.zone,q.amb??{});animate(q.k,G.t,q.ph,q.bones,Object.assign(q.ao??={},{g:q.g,sc:q.sc,v:1.5,h:q.sh,u:q.u,hold:q.hold,bpm:BARS[q.zone]?.bpm}));q.blink=((G.t*.25+q.ph)%1)<.02?1:0;vis.push(q);if(R.has(q))heldProp(q)}
 return vis}
const arms=cam=>ruki(cam,{G,R,m4,toWorld});// рука игрока и вещь в ней — ruka.js
// На узком экране у кромок крыши оставляем место и для воды, и для креста.
function roofMargin(){
 if(G.zone!=='cen'||!(G.cr==='ter'||G.cr==='dome'||G.cr==='ball'))return 0;
 return min(.115,max(0,(.415-innerWidth/innerHeight)*1.5))
}
function camera(){const p=G.p,wa=G.walkA??0,dr=clamp((G.prom-.3)/1.3,0,1);G.stp=(G.stp??0)+hypot(p.vx,p.vz)*G.dt*4.2;const b=sin(G.stp)*.022*wa,b2=sin(G.stp*.5)*.012*wa;let y=p.y+1.64+b;let x=p.x,z=p.z;if(G.ride){y=p.y+1.17+sin(G.t*7.3)*.004*min(1,abs(G.ride.q.s)/4)+(G.t-(G.ride.j??-9)<.3?sin((G.t-G.ride.j)*30)*.006:0)}else if(G.sit){x=G.sit.x;z=G.sit.z;y=G.sit.y+(G.sit.low?.86:.74)}G.ey=G.ey===undefined||G.snap?y:G.ey+(y-G.ey)*min(1,G.dt*10);let pit=p.pit;/* в разговоре взгляд собирается на лице: так оно не искажается вблизи */const w=G.tk?.n,on=w&&!G.ride&&hypot(w.x-x,w.z-z)<3.2&&abs(ang(atan2(w.x-x,-(w.z-z))-p.yaw))<.6;G.zm=clamp((G.zm??0)+(on?1:-1)*G.dt*1.5,0,1);const A=G.anim;if(A?.k==='sip')pit+=.16*ss(0,.4,A.t/A.d)*ss(1,.6,A.t/A.d);return{p:[x+cos(p.yaw)*b2,G.ey,z+sin(p.yaw)*b2],yaw:p.yaw+sin(G.t*.53)*.035*dr,pit:clamp(pit+sin(G.t*.71)*.022*dr,-1.45,1.45),roll:sin(G.t*.6)*.05*dr+b2*.12,fov:G.fov??(G.play?1.13+roofMargin()-.27*ss(0,1,G.zm):.95)}}
function titleCam(){const t=G.t*.05;return{p:[-13.6+sin(t)*1.0,1.55+sin(t*.7)*.15,8.4],yaw:-2.42+sin(t*.9)*.05,pit:.14,fov:.98}}
G.frame=(dt,test)=>{G.dt=dt;G.t+=dt;G.props.length=0;/* в вагоне сначала едет трамвай, потом камера: иначе она на кадр позади и салон дёргается */const rd=G.ride;if(rd)traffic(dt);if(G.play&&!test){if(G.ppRide)G.ppRide.step(dt);else move(dt)}if(G.anim){G.anim.t+=dt;if(G.anim.t>G.anim.d)G.anim=null}setProm(-dt*.0022);calm();const cam=G.cam=test?.cam??G.ppRide?.view()??(G.play?camera():titleCam());const env=G.sky(dt);if(!rd)traffic(dt);drive2(dt);shtangi();liftT(dt);G.peers=net.peers(dt);const ppl=people(dt);if(G.play&&!G.ppRide){const a=arms(cam);if(a)ppl.push(a);if(!test)alms(dt);const h=G.hand;if(h?.k==='umb'&&!G.inside&&!G.mi&&MODES[G.mode].rain){G.umbT=(G.umbT??0)+dt;if(G.umbT>38){h.k='umbx';G.umbT=0;snd.noise(1.1,{f:300,f2:900,q:.7,v:.2,a:.3});ui.hand();ui.toast('Зонт вывернуло','Ветер с Невы. Добро пожаловать домой')}}}
 if(G.play)G.patrol?.frame(R,m4,G.zone==='street'||V[G.zone]?.zone==='street');
 if(G.zone==='par'){const v=V.par,[x,z]=toW(v,...v.spots.cat);G.cat2??=R.ambient([x,v.fl+3.2,z+.4],'par',{});G.props.push({k:'cat',m:m4(x,v.fl+2.98,z,.3+sin(G.t*.2)*.2),amb:G.cat2,zone:'par'})}
 if(!G.inside&&G.zone==='street'){G.catA??=R.ambient([104.2,.6,YARD.z0+2.1],'street',{});if(hypot(G.p.x-104,G.p.z-YARD.z0)<40)G.props.push({k:'cat',m:m4(104.2,SW,YARD.z0+2.1,.5+sin(G.t*.2)*.2),amb:G.catA,zone:'street'})}
 // бутылка кашасы на столике у компании
 {const v=V.hroniki,a=v.spots.vip;if(a&&(G.zone==='hroniki'||hypot(G.p.x-93,G.p.z+15)<30)){const s=G.npc.find(n=>n.vip==='oxxxy');const[x,z]=toW(v,(a[0].x+a[1].x)/2,(a[0].d+a[1].d)/2-.62);if(s?.amb&&v.vt)G.props.push({k:'kbottle',m:m4(v.vt[0],v.vt[1],v.vt[2],.4),amb:s.amb,zone:'hroniki'})}}
 const sh=[];for(const n of ppl){if(n.arms||n.gh)continue;const st=n.h2?.36:n.k[0]==='c'&&n.k[1]==='u'?.4:.42,y=n.y+.012;sh.push(n.x,y+(n.walk?.0:0),n.z,st*1.25,0,0,0,.5);if(!n.h2&&!n.k.startsWith('curb')){const c=cos(n.yaw),s=sin(n.yaw);for(const q of[-.105,.105])sh.push(n.x+q*c+.05*s,y+.004,n.z-q*s+.05*c,.17,0,0,0,.55)}}
 // Пять пятен на машину, как раньше. У потока крайние два смещены к осям.
 for(const q of G.props)if(q.k==='troll'||q.k==='tram'||q.k.startsWith('car')){
  const car=q.k.startsWith('car'),moving=car&&q.k.length===4;
  for(let i=-2;i<=2;i++){
   const axle=abs(i)===2&&(moving||q.k==='tram');
   sh.push(q.m[12]+i*(moving?.65:car?.8:2.4),.02,q.m[14],car?1.35:2.1,0,0,0,axle?.78:.4)
  }
 }
 const pins=G.framePins=G.pins();if(!G.inside&&!G.ride)for(const q of pins){if(q.d>26||q.c==='tr'||q.n==='Стихи у памятника')continue;const f=.5+.5*sin(G.t*2.4),z=q.z+(q.id?(V[q.id].side==='S'?-.55:.55):0);sh.push(q.x,floorY(q.x,z,.1)+.016,z,.95,1.5,.85,.22,(.16+.12*f)*min(1,(q.R-q.d)/8))}
 const sm=[];for(const n of ppl)if(n.k==='smoke'&&n.tip){for(let i=0;i<4;i++){const f=((G.t*.35+i*.25+n.ph)%1);sm.push(n.tip[0]+sin(f*5+n.ph+i)*.05*f,n.tip[1]+.06+f*.75,n.tip[2]+f*.12,.03+f*.16,0,0,.30*(1-f)*min(1,f*6),i*.21+n.ph%1)}}
 if(G.play&&G.tip){const q=G.tip;for(let i=0;i<5;i++){const f=(G.t*.42+i*.2)%1;sm.push(q[0]+sin(f*6+i)*.018*f,q[1]+f*.34,q[2]+cos(f*5+i*2)*.014*f,.006+f*.035,0,0,.2*(1-f)*min(1,f*7),i*.21)}const e=G.t-(G.puff??-9);if(e<2.4){const y=cam.yaw,c=cos(cam.pit);for(let i=0;i<7;i++){const f=clamp(e/2.4-i*.05,0,1);if(!f)continue;const d=.24+f*1.1;sm.push(cam.p[0]+sin(y)*c*d+sin(i*2.4)*.13*f,cam.p[1]-.11+sin(cam.pit)*d+f*.16+cos(i*1.7)*.07*f,cam.p[2]-cos(y)*c*d+cos(i*2.4)*.13*f,.03+f*.17,0,0,.3*(1-f),i*.17)}}}
 let near=null,nd=60;if(!G.inside)for(const id in V){const v=V[id];if(v.zone!==G.zone||v.see&&!seen(v,cam.p[0],cam.p[2]))continue;const d=hypot((v.x0+v.x1)/2-cam.p[0],(v.side==='S'?11+(v.dz??0):-11-(v.dz??0))-cam.p[2]);if(d<nd){nd=d;near=id}}
 {const v=V[G.zone];G.room=G.inside&&v?.multi?roomAt(v,...toL(v,G.p.x,G.p.z),G.p.y)??G.room:null}
 const st={t:G.t,dt,tear:G.tear??0,snap:!!G.snap,env,cam,ride:!!G.ride,salon:G.ride?[G.ride.q.x,G.ride.q.z,7.3,1.27]:null,inside:G.inside||!!G.mi||['ves','lift','land','rnd'].includes(G.cr)||G.cr==='st'&&G.p.y<SG.fl-.9,zone:G.zone,near,ms:MS.view(),room:G.mi?.id??G.room,floor:G.mi?G.mi.y:G.cr?(G.p.y>12?SG.ofl:SG.vfl):G.room?V[G.zone].rooms[G.room].fl:V[G.zone]?.fl??0,venues:V,people:ppl,props:G.props,shadows:sh.length>220*8?sh.slice(0,220*8):sh,smokeC:MS.smoke(sm,ppl),smoke:sm.length>5120?sm.slice(0,5120):sm,beat:z=>snd.beat(z),drunk:clamp((G.prom-.4)/1.1,0,1.4),fade:ui.fadeV};if(!G.dry){R.frame(st);if(G.snap)G.snap--}
 return ppl};
// ── скорость: держим 60 кадров. Ступени качества вниз и обратно вверх, ступень помним до следующего захода ──
const mob=matchMedia('(pointer:coarse)').matches,LV=(mob?[[1.6,4,1,1,0],[1.33,4,1,1,0],[1.33,0,1,1,0],[1.33,0,1,0,0],[1.15,0,1,0,0],[1,0,1,0,0]]:[[1,4,1,1,1],[.86,4,1,1,1],[.8,2,1,1,1],[.72,2,1,0,.5],[.62,0,1,0,0],[.5,0,0,0,0],[.42,0,0,0,0]]).map(q=>({scale:q[0],msaa:q[1],refl:q[2],ao:q[3],rel:q[4]}));
const gv={ms:[],bad:0,good:0,from:0,base:0,bt:0,up:-99,mem:0,ot:0,key:'',R:{},W:{}};// mem — до какой ступени дошли в прошлый раз; R и W — для каждого места: до какой секунды не трогаем ступень и какие кадры были, когда так решили
// ниже этой ступени не опускаемся никогда: лучше реже кадр, чем мыло вместо города
// телефон входит со ступени 3, а сглаживание и тени в углах (0–2) включаем уже на прогулке, по ступеньке: так и память, и кадры видно заранее
const DNO=mob?5:0,VH=mob?3:0;
const level=(i,first)=>{i=max(min(i,DNO),TEL?.top()??0);const was=G.lv;if(TEL&&i<2&&!(was<2))TEL.sled('чётко');G.lv=i;Object.assign(R.q,LV[i]);gv.ms.length=gv.bad=gv.good=0;if(!first)store.set(mob?'lvt3':'lv2',i)};
// Не переносить удачные замеры через паузу или серию зависаний.
// Один длинный кадр не меняет качество. Второй обнуляет старое окно,
// но не портит картинку и не записывает временную перегрузку в настройки.
function resetWindow(){gv.ms.length=gv.good=gv.bad=gv.stalls=0}
let resumed=true;
document.addEventListener('visibilitychange',()=>{resumed=true;resetWindow()});
function govern(raw){
 if(window.TEST_Q||!G.texOk&&!mob||!(raw>0)||G.t<gv.ot)return;
 if(raw>=400){
  if(gv.stalls)resetWindow();
  gv.stalls=1;
  return
 }
 gv.stalls=0;
 // другое место или праздник — другая картинка: выводы о ступенях у каждого места свои
 const key=G.zone+(G.NY?.k?'+':'');if(key!==gv.key){gv.key=key;gv.base=0;resetWindow()}
 gv.ms.push(raw);const N=mob?30:48;if(gv.ms.length<N)return;const a=gv.ms.sort((x,y)=>x-y),ms=a[N*.625|0],sr=a.slice(0,N*.9|0).reduce((x,y)=>x+y)/(N*.9|0);gv.ms=[];// ms — обычный кадр, sr — среднее без редких рывков: им и меряем, стало ли легче
 // ступени 0–2 — сверх нормы. Глаз видит не среднее, а опоздавшие кадры: оставляем красоту, только пока кадры идут ровно, и зовём её, только если опоздал не больше чем один из тридцати
 const pz=mob?a.filter(x=>x>25).length:0;
 // экономия заряда: Сафари сам держит ровно 30 кадров, сколько ни убавляй. Картинка тут ни при чём, поэтому ступени идут вверх как обычно
 const rov=mob&&a[N*.1|0]>30&&a[N*.9|0]<37;gv.fs=max(0,min(90,(gv.fs??0)+a.filter(x=>x<25).length-rov));/* недавно были быстрые кадры: экран ни при чём, это тяжёлая картинка */if(G.lv>2)gv.lk=rov&&!gv.fs;const sam=rov&&gv.lk;
 if(G.t<(gv.R[key]??0)){if(!(sr>34&&sr>gv.W[key]*(G.t-gv.bt<6?1.12:1.25)))return;gv.R[key]=gv.base=0}// решили не трогать, но стало заметно хуже, чем тогда: решаем заново
 // телефон на ступенях 4 и 5 рисует размыто. Наверх зовём уже с 42 кадров: следующая ступень тяжелее не больше чем на треть и 30 удержит
 const mut=mob&&G.lv>3;
 if((mut?sr>24:ms>19.5||sr>34||G.lv<2&&sr>21||G.lv<3&&pz>3)&&!sam){gv.good=0;if(++gv.bad<2&&sr<34)return;
  if(G.t-gv.bt>6)gv.base=0;// сравниваем только с тем, что было только что: за шесть секунд человек успевает повернуться к другой улице
  // две ступени вниз не помогли: значит, кадры ограничивает сам экран или процессор. Возвращаем красоту
  if(gv.base&&G.lv>=gv.from+2&&sr>gv.base*.93){level(gv.from);gv.base=0;gv.bt=G.t;gv.W[key]=sr;gv.R[key]=G.t+(gv.n=(gv.n??0)*3+300);return}
  // телефон: чёткость (ступени 4 и 5) отдаём, только если меньше 30 кадров. При 45–55 оставляем её: мыло заметнее, чем пара кадров
  if(mob&&G.lv>=3&&(sr<=34||G.lv===DNO))return;
  if(!gv.base){gv.base=sr;gv.from=G.lv}gv.bt=G.t;
  if(mob&&G.lv>=3){if(G.t-gv.up<8)gv.fs=90;if(G.lv===3||G.t-gv.up<8)gv.pau=min(240,(gv.pau??8)*2);gv.low=G.t+gv.pau;level(G.lv+1);return}
  if(G.t-gv.up<16)gv.hold=G.t+240;if(G.lv<DNO)level(sr>34&&G.lv?3:G.lv+1)}
 else{gv.bad=gv.base=0;if((mut||sam||ms<17.8&&pz<2)&&G.lv>(TEL?.top()??0)&&++gv.good>=(mob?G.lv>gv.mem?2:6:26)&&!((mut?gv.low:gv.hold)>G.t)){gv.up=G.t;level(G.lv-1)}}}
// телефон: новый кадр не ставим, пока видеокарта не разобралась с позапрошлым. Иначе очередь растёт, а с ней встаёт весь айфон
const FQ=[],late=t=>{const g=R.gl;while(FQ.length){const[f,a]=FQ[0];if(g.clientWaitSync(f,0,0)===g.TIMEOUT_EXPIRED&&t-a<3000)break;g.deleteSync(f);FQ.shift()}return FQ.length>1};
function loop(ts){requestAnimationFrame(loop);const off=document.hidden||!G.play||TEL?.busy||G.hot||G.edem;if(TEL&&!off&&late(ts))return;const dt=min(.05,(ts-last)/1000||.016);const raw=ts-last;last=ts;
 if(off){if(!resumed)resetWindow();resumed=true;return}
 if(resumed&&mob)gv.ot=G.t+2.5;/* сразу после заставки город ещё доезжает: по этим кадрам не судим */const sample=resumed?0:raw;resumed=false;step(dt,sample);if(TEL){TEL.n++;const g=R.gl,f=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);if(f){FQ.push([f,ts]);g.flush()}}}
const step=G.step=(dt,raw=0)=>{const ppl=G.frame(dt);
 govern(raw);
 if(G.play){if(!G.ppRide)talks(dt);const T=G.ppRide?[{t:'Доехать сразу',f:G.ppRide.skip}]:targets();G.near=T[0]??null;ui.prompt(ui.open?null:G.near?.t)}ui.tick(ppl,G.framePins);
 bubT+=dt;if(bubT>.1){bubT=0;G.streetScenes?.frame();const g=G.gtr,dg=hypot(g.x-G.p.x,g.z-G.p.z);const out=G.npc.reduce((a,n)=>a+(n.role==='smoke'&&hypot(n.x-G.p.x,n.z-G.p.z)<9?1:0),0);if(G.zone==='br'&&G.mode===3&&G.play&&!G.gunned&&(G.gn=(G.gn??50)-.1)<0){G.gunned=1;snd.gun();G.boom=G.t;ui.toast('Полдень','Пушка Петропавловской крепости. Вздрогнули все, даже чайки');for(const t of[500,900,1500,2200])setTimeout(()=>snd.gull(),t)}snd.mix({dt:.1,ride:!!G.ride,x:G.p.x,z:G.p.z,yaw:G.p.yaw,zone:G.zone,high:G.p.y>12,inside:G.inside,room:!!G.mi,sea:!!MS.view()?.wy,env:MODES[G.mode],crowd:min(1,out/4),gtr:!G.inside&&G.zone==='street'&&dg<30&&!G.streetScenes?.playing()?[.55/(1+(dg/3.5)**1.6),sin(atan2(g.x-G.p.x,-(g.z-G.p.z))-G.p.yaw)*.8]:null});net.send()}
 // чтец сам начинает, если подойти
 poems()};
// летом время идёт само: день → золотой час → белая ночь → день
const NEXT={3:4,4:0,0:3};G.env0=null;G.mk=1;G.modeT=0;
G.sky=dt=>{const b=MODES[G.mode];G.mk=min(1,G.mk+dt/(G.mkd??3));G.modeT+=dt;if(G.play&&NEXT[G.mode]!==undefined&&G.modeT>270&&!G.still0){G.setMode(NEXT[G.mode],1)}const k=G.mk;return G.envN=k>=1||!G.env0?b:mixEnv(G.env0,b,k*k*(3-2*k))};
G.setMode=(m,soft,temporary=false)=>{const cw=G.mode===1||G.mode===2;G.env0=G.envN??MODES[G.mode];G.mode=m;for(const n of G.npc)if(n.out)dress(n);G.mk=0;G.mkd=soft?45:3.2;G.modeT=0;if(!temporary)store.set('mode',m);const v=MODES[m];ui.when?.();if(!soft)ui.toast(v.n,v.when[0].toUpperCase()+v.when.slice(1))};
G.start=(o,go)=>{snd.start();const first=!G.play;G.play=true;G.snap=2;G.name=o.name;store.set('me',o);G.body=o.b;const r=rng(o.seed||7);G.h=o.h;G.q=look({h:o.h,b:o.b,top:o.c},r);net.start();const tr=travel(go??'mayak',1);take(o.hand??G.pick??'cup',1);ui.purse();const N={patrul:['У патруля','Можно спросить дорогу'],gitary:['У гитаристов','Попросите сыграть вдвоём'],nekr:['Улица Некрасова','Идите вперёд, двери открыты'],mayak:['Стихи у Маяковского','Встаньте рядом, сейчас прочтут'],kerb:['Поребрик','Не бордюр'],par:['Дом 24','Дверь парадной открыта'],podp:['Подписные издания','Литейный, 57. Солодников справа от входа'],troi:['Троицкий мост','Слева Петропавловка, впереди Петроградская'],f451:['Фаренгейт 451','Вниз по ступенькам'],well:['Двор-колодец','Поднимите голову'],shav:['Шаверма','Окошко прямо перед вами'],stop:['Литейный проспект','Трамвай идёт к Троицкому мосту'],troin:['Троицкий мост','С петроградской стороны'],med:['Медный всадник','Сенатская площадь, за ним Нева'],neva:['Набережная Невы','Напротив Васильевский остров'],zin:['Дом Зингера','Вход с Невского, внутри лифт'],kupol:['Крыша дома Зингера','Напротив Казанский собор'],isa:['Сквер у Исаакия','Садитесь прямо на траву. Купол никуда не денется']}[go]??[V[go]?.n??'Петербург',V[go]?'Заходите':''];if(!MS.go[go]&&!FN.go[go])Promise.resolve(tr).then(v=>{if(v!==false)setTimeout(()=>ui.toast(N[0],N[1],true),500)})};
G.snd=snd;G.net=net;G.store=store;G.all=()=>targets();G.modes=MODES;G.cheers=cheers;G.openBar=openBar;G.VEN=V;G.BARS=BARS;G.populate=populate;
import {nevaEggs} from './nevaeggs.js';nevaEggs({G,PN,add,say,speak,stamp,give,take,pay,purse,endTalk,m4,toWorld,onHead,floorY,ui,snd});
// ── разводка Троицкого моста: всё в razvod.js ──
G.razv=razvod({G,R:()=>R,ui,snd,add,say,speak,endTalk,answer,stamp,m4,toWorld,unstick,BOX,AREA,PN,veh});
{const f=floorY,t=targets,p=people,c=chat;chat=(n,a)=>G.razv.chat(n,a)||c(n,a);floorY=(x,z,py)=>G.razv.floor(x,z)??f(x,z,py);targets=()=>G.razv.targets(t());people=dt=>{const v=p(dt);G.razv.frame(dt,v);return v}}
// ── места, которые добавили люди: свои папки в places/, всё общее — в mesta.js ──
const MS=G.MS=mesta({G,ui,snd,PN,load,bmp,tick,m4,line,add,stamp,store,say,speak,endTalk,give,drop,take,pay,purse,unstick,toWorld,R:()=>R,mob:()=>mob,tel:()=>TEL,travel:(a,b)=>travel(a,b),leave(){if(G.ride){G.ride=null;riders(0)}endTalk()},after(){shed();crCheck(1)}});
{const f=free,y=floorY,w=people,t=targets,v=travel,c=chat;free=(x,z,r=.26,py=G.p.y)=>MS.at(x)?MS.free(x,z,r,py):f(x,z,r,py);floorY=(x,z,py=G.p.y)=>MS.at(x)?MS.floor(x,z,py):y(x,z,py);people=dt=>{MS.frame(dt);const g=GR2;if(MS.here())GR2=MS.gr;try{return w(dt)}finally{GR2=g}};targets=()=>MS.targets(t());chat=(n,a)=>MS.chat(n,a)||c(n,a);travel=(id,now)=>MS.go[id]?MS.travel(id,now):v(id,now);G.travel=travel}
const TEL=mob?tel({G,ui,snd,store,load,bmp,R:()=>R,shed:()=>shed(),center:()=>center()}):null;G.tel=TEL;
if(TEL)travel=G.travel=TEL.travel(travel);else{const v=travel;/* место ещё строится, а на экране заставка: город за ней не рисуем, слабому компьютеру силы нужнее на стройку */travel=G.travel=(id,now)=>{G.to=id;const r=v(id,now);if(r?.finally){G.edem=(G.edem|0)+1;r.finally(()=>G.edem--).catch(()=>{})}return r}}
// На телефоне загрузка места может занять время. Прерываем чтение уже при выборе на карте.
{const go=travel;travel=G.travel=(id,now)=>{stopReading();G.streetScenes?.leave();G.patrol?.leave();G.lastEntry=id;return go(id,now)}}
// ── Новый год: праздничный город по кнопке, всё в ny.js ──
import {initNY} from './ny.js';import {nyKnopka} from './ny_ui.js';
const NY=initNY({G,PN,shoot:EG.shoot,ui,snd,add,say,speak,answer,endTalk,chat:(n,a)=>chat(n,a),take,pay,travel,m4,toWorld,onHead,floorY:(x,z,y)=>floorY(x,z,y),free:(x,z,r,y)=>free(x,z,r,y),unstick,give,stamp,purse,store,R:()=>R,mob:()=>mob,teplo:()=>{if(!TEL&&!window.MANUAL)teplo(G.play)},label:()=>ui.when()});
{const p=people,t=targets,c=chat,k=G.sky,f=free;free=(x,z,r=.26,py=G.p.y)=>NY.free(x,z,r)&&f(x,z,r,py);people=dt=>{const v=p(dt);NY.frame(dt,v);return v};targets=()=>NY.targets(t());chat=(n,a)=>NY.chat(n,a)||c(n,a);G.sky=dt=>NY.sky(k(dt))}nyKnopka(G,ui);
if(TEL){G.start=TEL.start(G.start);TEL.run(boot)}else{
 // На карте и в манифесте не строим мир, не качаем свет и не занимаем видеокарту.
 // Ссылка и выбор на карте открывают одну и ту же карточку. Повторный выбор делит первую загрузку.
 const again=store.get('eshe',null);
 if(window.MANUAL||again?.[0]&&Date.now()-again[1]<9e4)boot();
 else{
  const open=ui.map2.pick;
  ui.map2.pick=p=>{
   open(p);
   if(!p||p.soon)return;
   ui.map2.pick=open;
   boot()
  }
 }
 /* вернулись сами, без нажатия: звук ждёт первого касания */for(const e of['pointerdown','keydown'])addEventListener(e,()=>{const c=snd.ctx;if(c?.state==='suspended')c.resume().catch(()=>{})},{passive:true})}
