// Действующие лица: голова и одежда берутся отдельно и перекрашиваются. Настоящие люди здесь — условные шаржи: чужое лицо, их приметы.
const T=(f,l)=>Object.fromEntries(l.split(' ').map(s=>{const[k,...a]=s.split(':');return[k,{f,...Object.fromEntries((a[0]??'').split('').map(c=>[c,1]))}]}));
// головы. h — волосы можно красить, w — уже в шапке, o — старше, r — реже
export const HEADS={...T(0,'m01:h m02:h m03:o m05:or m06:h m07:h m08 m09:hr m10:hr m11 m13:o m14:o m16 m17:wr m20:h bm01:h bm02:hr bm04:or bm07:or dm01:wr'),...T(1,'f01 f02:ho f04 f05:h f07:h f08 f09:h f11:hr f12:h f13 f14:h f15 f17 bf03:hr fp02:hr')};
// одежда. c — и в холод, s — только летом, u — костюм (реже), d — юбка, b — под бармена, n — не красить верх
export const BODIES={...T(0,'m01:s m02:cb m03:cu m05:cr m06:b m07:c m08:b m09:b m10:cr m11:b m13:u m14:bu m16:s m17:c m20:c bm01:ur bm02:cur bm04:bu bm07:ur dm01:cb'),...T(1,'f01:b f02:du f04:c f05:cn f07:c f08:b f09:cn f11:d f12:sr f13:b f14:c f15:cd f17:s bf03:cdu fp02:sd')};
const lin=x=>{const f=v=>Math.pow(v/255,2.2);return[f(x>>16&255),f(x>>8&255),f(x&255)]};
const TOP=[0x23252a,0x2f3a52,0x6e2f2c,0xb6a88c,0x47563f,0x7d8084,0xc9c4b8,0x5c4535,0xa87f3f,0x76404c,0x3b5e66,0x4c5160,0x8a5a3c,0x354a3e,0x9a9fa8,0xd0c9bd],COLD=[0x23252a,0x2b3346,0x4a3a30,0x3f4a3c,0x5a5d63,0x6a5a48,0x57323a,0x2f4048],BOT=[0x23272f,0x2f3c55,0x4b5768,0x4a4238,0x2a2623,0x5f6368],HR=[0x1c1614,0x2c211b,0x443226,0x5a4636,0x756049,0x99805c,0x52382b,0x3a3230,0x8f8a84],SKIN=[[1.08,1.05,1.04],[1,1,1],[1.04,1.0,.97],[.94,.92,.9],[1.1,1.06,1.05]];
// оформление: перекраска верха, низа, волос; поправка кожи; щетина/борода/стрижка/татуировка
export function look(o,R=Math.random){const p=a=>a[R()*a.length|0],c=(v,a)=>[...lin(v),a],H=HEADS[o.h]??{},B=BODIES[o.b]??{};const cs=o.cold;const dyeT=o.raw?null:o.top??(B.n||R()<.34?null:p(cs?COLD:TOP)),dyeB=o.raw?null:o.bot??(B.n||R()<.55?null:p(BOT)),dyeH=o.raw?null:o.hair??(H.h&&R()<.72?p(H.o?[0x8f8a84,0x5a5048,0x3a3230]:HR):null);
 return{top:dyeT==null?[0,0,0,0]:c(dyeT,o.ta??.86),bot:dyeB==null?[0,0,0,0]:c(dyeB,.86),hr:dyeH==null||!(H.h||o.hf)?[0,0,0,0]:c(dyeH,.88),sk:o.sk??(H.w&&!o.keep?[1.3,1.2,1.14]:p(SKIN)),fx:[o.stub??(H.f||R()<.5?0:.25+R()*.55),o.beard??0,o.buzz??0,o.tat??0],hb:lin(o.hb??dyeH??0x2e2018),sh:o.sh??[0,0,0,0],vo:o.vo??[0,0,0]}}
const MH=Object.keys(HEADS).filter(k=>!HEADS[k].f),FH=Object.keys(HEADS).filter(k=>HEADS[k].f),MB=Object.keys(BODIES).filter(k=>!BODIES[k].f),FB=Object.keys(BODIES).filter(k=>BODIES[k].f);
const choose=(R,L,ok,last)=>{for(let i=0;i<24;i++){const k=L[R()*L.length|0],w=ok(k);if(w>0&&(w>=1||R()<w)&&(i>14||!last.includes(k))){last.push(k);if(last.length>9)last.shift();return k}}return L[0]};
// случайный прохожий: bc и qc — во что одет в холод
export function randomPerson(R,out=false,o={}){const L=R.last??={h:[],b:[]},f=o.f??R()<.5,W=k=>({...(HEADS[k]??{})}.r?.35:1);const h=o.h??choose(R,f?FH:MH,W,L.h),wB=(k,cold)=>{const b=BODIES[k];if(cold&&!b.c)return 0;if(o.bar)return b.b?1:0;return(b.r?.3:1)*(b.u?.4:1)*(b.d?.5:1)};const b=o.b??choose(R,f?FB:MB,k=>wB(k),L.b),bc=BODIES[b].c?b:choose(R,f?FB:MB,k=>wB(k,1),L.b);const q=look({h,b,...o},R),qc={...q,top:look({h,b:bc,cold:1},R).top};return{h,b,q,b0:b,q0:q,bc,qc,out,sc:(f?.93:.97)+R()*.075,glasses:R()<.13?1:0,hat:0}}
// tx — своя роспись лица и одежды (tools/src/folk_named.py), модель при этом общая
export const TX={sol:'m14',oxy:'m11',fen:'m13',yak:'m08',sap:'bm07'};export const HAIR={sol:1,fen:1,yak:1,sap:'hair_sap'};   // у этих волосы настоящими прядями: hair.json или свой файл
HEADS.sol={f:0};HEADS.sap={f:0};   // вылепленная голова (sculpt.js); в список прохожих MH не попадает
export const NAMED={
 solodnikov:{h:'sol',b:'solb',tx:'sol',raw:1,hb:0x6b523c,stub:0,sk:[1.0,1.0,1.0],bd:[1.13,1.03,1.0,1.0],sq:.06,sm:.45,sc:1.02},   // голова лепится в sculpt.js
 saprykin:{h:'sap',b:'sapb',tx:'sap',raw:1,hb:0xc2beb9,stub:0,sk:[.89,.90,.91],bd:[1.17,1,1,1],sq:.07,sm:.06,sc:1.0},   // то же; роспись — tools/src/folk_sap.py
 oxxxy:{h:'m11',b:'m10',tx:'oxy',raw:1,hb:0x3a2c25,stub:0,tat:1,sk:[1.03,1.03,1.04],sh:[.75,.12,-.18,.35],sq:.12,sm:.12,sc:.98},
 fenichev:{h:'m13',b:'m10',tx:'fen',raw:1,hb:0x7a5c3e,stub:0,sk:[1.03,1.02,1.03],sh:[.10,.02,.22,.10],vo:[.12,0,1.45],bd:[.82,.985,.96,.98],sq:.30,sm:.55,sc:1.065},
 yakovlev:{h:'m08',b:'m20',tx:'yak',raw:1,hb:0x2c211b,stub:0,sk:[1.04,1.03,1.03],sh:[.34,.16,-.26,.42],vo:[.12,.15,0],bd:[.82,.95,.985,.97],sq:.14,sm:.10,phones:1,sc:1.0}};
export function named(k){const o=NAMED[k];return{h:o.h,b:o.b,tx:o.tx,sq:o.sq,sm:o.sm,bd:o.bd,q:look({...o,keep:1},()=>.3),sc:o.sc,glasses:o.glasses,phones:o.phones}}
