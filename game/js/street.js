// Раскладка улицы Некрасова от Маяковского до Восстания (координаты — из открытой карты).
import {M,rng,hex,mixc,lerp} from './mesh.js';import {A} from './atlas.js';
import {farRow,corners,wall,car,tree,bench,fence,FZ,SW,windowUnit,drainpipe} from './city.js';import {house,lica} from './facades.js';
import {venueUnits,LX,V} from './venues.js';import {fligel,YARD2,plechi} from './yards.js';export {YARD2};
import {mayakMesh} from './mayak.js';import {skver,STOLB,U0,V0} from './skver.js';
export const S={ // отделка домов
 ochre:{wall:0xd9b26a,base:0xc09a58,trim:0xf0e6cf,ped:['tri','key','frame','none'],rust:1,belt:[1],corn:1.1,roof:0x6d7a72,dormer:1,lip:1},
 grey20:{wall:0xa9a7a0,base:0x8d8b86,trim:0xb9b6ae,mat:M.CONCRETE,trimMat:M.CONCRETE,gmat:M.STONE,ped:['flat','none','none','none','none'],rust:1,pil:true,belt:[1,4],corn:1.3,gh:4.8,fh:3.75,roof:0x565c60,erk:[{i0:1,i1:3,f0:2,f1:4,balc:1},{i0:8,i1:10,f0:2,f1:4,balc:1}],bay:3,frame:0x6b4a32},
 pink22:{wall:0xd3a08a,base:0xb9846e,trim:0xf2e8dc,ped:['seg','flat','frame'],rust:1,belt:[1],corn:1,dormer:1,lip:1,balc:[[3,1]],gh:4.7},
 green24:{wall:0x9db39a,base:0x7f977e,trim:0xf0eee2,ped:['flat','key','frame'],rust:1,belt:[1],corn:.95,lip:1,gh:4.6,roof:0x7a4a3c},
 modern26:{wall:0xc9b48e,base:0x8e877b,trim:0xded2b6,gmat:M.STONE,mat:M.PLASTER,ped:['none','none','none','none'],arch:[4],corn:1.2,gh:4.9,fh:3.85,ww:1.5,erk:[{i0:1,i1:3,f0:2,f1:4,balc:1,c:0xb9a274},{i0:9,i1:11,f0:2,f1:4,balc:1,c:0xb9a274}],balc:[[5,2],[6,2],[5,3],[6,3]],frame:0x5a4630,dormer:1,roof:0x4f6b5e,lip:1},
 ecl28:{wall:0xc7825a,base:0x8f8478,trim:0xe9dcc4,gmat:M.STONE,ped:['tri','seg','key','frame'],rust:1,pil:[0,4,6,10],belt:[1,3],corn:1.25,gh:4.8,balc:[[2,1],[7,1],[4,2]],roof:0x5d656a,lip:1},
 yel30:{wall:0xe3c581,base:0xc7a867,trim:0xf6efdd,ped:['key','frame','none'],rust:1,belt:[1],corn:.95,dormer:1,lip:1},
 blue32:{wall:0x9fb4bf,base:0x82969f,trim:0xf1f1ec,ped:['tri','frame','none','none'],rust:1,pil:[0,6],belt:[1],corn:1,lip:1,roof:0x6d7a72},
 brick34:{wall:0xa85c43,base:0x857d73,trim:0xe3d6bd,mat:M.BRICK,gmat:M.STONE,ped:['key','key','frame','none'],belt:[1,2],corn:1.1,arch:[3],lip:1,balc:[[2,1],[5,1]]},
 cream36:{wall:0xe6dcc3,base:0xb9ad92,trim:0xfaf6ea,ped:['seg','tri','frame','none'],rust:1,belt:[1],corn:1.1,dormer:1,lip:1,erk:[{i0:4,i1:6,f0:2,f1:3,balc:1}]},
 rose38:{wall:0xc98f86,base:0xa1968a,trim:0xf0e3d4,gmat:M.STONE,ped:['tri','key','frame','none'],rust:1,pil:true,belt:[1],corn:1.2,lip:1},
 beige15:{wall:0xd8c7a2,base:0xb3a78e,trim:0xf3ebd6,ped:['key','flat','frame','frame'],rust:1,belt:[1],corn:1.15,lip:1,pil:[0,5,11,17,22],balc:[[8,2],[14,2]],roof:0x6b7378},
 teal17:{wall:0x7fa098,base:0x8d857a,trim:0xeef0e6,gmat:M.STONE,ped:['seg','key','frame','none'],rust:1,belt:[1],corn:1.1,lip:1,balc:[[4,1],[4,2]],dormer:1},
 och21:{wall:0xe0b070,base:0xb98f58,trim:0xf5ead2,ped:['flat','tri','frame','none'],rust:1,belt:[1],corn:1.05,lip:1},
 lil23:{wall:0xb7a2b0,base:0x96838f,trim:0xf2ecee,ped:['key','frame','none'],rust:1,belt:[1],corn:1,lip:1},
 red25:{wall:0xb5533f,base:0x83796e,trim:0xefe2cd,gmat:M.STONE,ped:['tri','seg','key','frame'],rust:1,pil:[0,3,9,12],belt:[1,3],corn:1.25,lip:1,balc:[[1,1],[10,1],[6,2]],erk:[{i0:5,i1:7,f0:3,f1:4,c:0xe0cfb4}]},
 yel27:{wall:0xe2bd74,base:0xc4a05e,trim:0xf5eddb,ped:['tri','frame','none'],rust:1,belt:[1],corn:1,dormer:1,lip:1},
 taupe:{wall:0xa0948b,base:0xb3a598,trim:0xd6ccc0,ped:['seg','key','frame'],rust:1,belt:[1],corn:1.15,lip:1,roof:0x6b7378},
 plain:{wall:0xcdb994,base:0xa89a80,trim:0xe8dfca,ped:['frame','none','none','none'],belt:[1],corn:.9},
 plain2:{wall:0xb8a790,base:0x988a76,trim:0xe3d9c6,ped:['key','frame','none','none'],rust:1,belt:[1],corn:.95}};
export const B=[
 {name:'дом 14',side:'N',x0:-58,x1:-30,fl:4,st:S.plain2,seed:14,units:[{t:'door',x:-52,w:1.7},{t:'shop',x0:-47,x1:-41,sign:'antik',lc:0xffd9a0},{t:'shop',x0:-37,x1:-32,sign:'atelye'}]},
 {name:'дом 18',side:'N',x0:-30,x1:-10.9,fl:5,num:18,st:{...S.ochre,bays:7},seed:18,units:[{t:'door',x:-28,w:1.6},...venueUnits('f451')]},
 {name:'дом 20',side:'N',x0:12.3,x1:45.2,fl:6,num:20,st:{...S.grey20,bays:11},units:[{t:'shop',x0:14,x1:19.5,sign:'pyshki',li:2,lc:0xfff0c8},{t:'shop',x0:21,x1:26,sign:'apteka',lc:0xd8ffe6},{t:'arch',x:29,w:3.3},{t:'shop',x0:33,x1:38,sign:'bulka',lc:0xffd9a0},{t:'door',x:41,w:1.8,c:0x3d2a1e}]},
 {name:'дом 22',side:'N',x0:45.2,x1:66.6,fl:4,num:22,st:{...S.pink22,bays:7},units:[{t:'door',x:47.2,w:1.6},{t:'shop',x0:50.5,x1:55.5,sign:'antik',lc:0xffd9a0},{t:'shop',x0:57,x1:60.6,sign:'remont'},{t:'arch',x:63.6,w:3.1}]},
 {name:'дом 24',side:'N',x0:66.6,x1:86.5,fl:4,num:24,st:{...S.green24,bays:7},units:[{t:'shop',x0:68.2,x1:73.4,sign:'bulka',lc:0xffd9a0},{t:'shop',x0:74.8,x1:79.6,sign:'atelye'},...venueUnits('par')]},
 {name:'дом 26',side:'N',x0:86.5,x1:125.7,fl:5,num:26,st:{...S.modern26,bays:12},units:[...venueUnits('hroniki'),{t:'arch',x:103.2,w:3.6,h:4.1,open:1},...venueUnits('redrum'),{t:'door',x:122.4,w:1.9,c:0x3c2c1d}]},
 {name:'дом 28',side:'N',x0:125.7,x1:156.5,fl:5,num:28,st:{...S.ecl28,bays:10},units:[{t:'shop',x0:127.5,x1:132.5,sign:'prod',li:1.8,lc:0xf0fff4},{t:'arch',x:136.3,w:3.2},{t:'shop',x0:141,x1:146,sign:'kofe'},{t:'shop',x0:147.4,x1:152,sign:'cv24',lc:0xffe3ee},{t:'door',x:154.2,w:1.6}]},
 {name:'дом 30',side:'N',x0:156.5,x1:174.3,fl:4,num:30,st:{...S.yel30,bays:6},units:[{t:'shop',x0:158,x1:163,sign:'shaverma',lit:3,li:2.2,lc:0xffe2a0,awn:0xc3151b},{t:'door',x:166,w:1.6},{t:'shop',x0:168.6,x1:173,sign:'remont'}]},
 {name:'дом 32',side:'N',x0:174.3,x1:192.4,fl:5,num:32,st:{...S.blue32,bays:6},units:[{t:'door',x:183.3,w:2,c:0x2f3b47}]},
 {name:'дом 34',side:'N',x0:192.4,x1:217.2,fl:5,num:34,st:{...S.brick34,bays:8},units:[{t:'shop',x0:194,x1:199,sign:'vino',lc:0xffc890},{t:'shop',x0:200.5,x1:206,sign:'podval',lc:0xffb060},{t:'arch',x:210,w:3.2},{t:'door',x:214.6,w:1.6}]},
 {name:'дом 36',side:'N',x0:217.2,x1:245.5,fl:5,num:36,st:{...S.cream36,bays:10},units:[{t:'shop',x0:219,x1:224.5,sign:'cv24',lc:0xffe3ee},{t:'door',x:228,w:1.7},{t:'shop',x0:236,x1:242.5,sign:'stolov',lc:0xffe9c8}]},
 {name:'дом 38',side:'N',x0:245.5,x1:279.8,fl:5,num:38,st:{...S.rose38,bays:11},units:[{t:'shop',x0:248,x1:254,sign:'bulka',lc:0xffd9a0},{t:'arch',x:262,w:3.4,h:4},{t:'shop',x0:270,x1:277.5,sign:'prod',lc:0xf0fff4}]},
 {name:'дом 40',side:'N',x0:306.5,x1:356,fl:5,num:40,st:{...S.plain,bays:16},units:[{t:'shop',x0:309,x1:316,sign:'kofe'},{t:'arch',x:330,w:3.2}]},
 {name:'дом 13',side:'S',x0:-98.9,x1:-53.3,fl:3,st:{...S.plain,wall:0xd4a64f,bays:15},units:[{t:'door',x:-76,w:2.2}]},
 {name:'дом 15',side:'S',x0:12.5,x1:85.4,fl:5,num:15,st:{...S.beige15,bays:23},units:[{t:'shop',x0:14,x1:20,sign:'parik',li:.8},{t:'door',x:26,w:1.9},{t:'arch',x:36,w:3.3},{t:'door',x:49,w:2.4,c:0x46301f},{t:'shop',x0:60,x1:66,sign:'bank',lc:0xcfe4ff},{t:'arch',x:73,w:3.2},{t:'shop',x0:78,x1:83.5,sign:'cv24',lc:0xffe3ee}]},
 {name:'дом 17',side:'S',x0:85.4,x1:113.9,fl:5,num:17,st:{...S.teal17,bays:10},units:[{t:'door',x:88,w:1.7},{t:'shop',x0:91.4,x1:96.4,sign:'pyshki',li:1.6,lc:0xfff0c8},{t:'shop',x0:98.4,x1:104,sign:'parik',li:.8},{t:'arch',x:110,w:3.3}]},
 {name:'дом 19',side:'S',x0:113.9,x1:129.3,fl:4,num:19,st:{...S.plain2,wall:0xd9a77a,bays:5},units:[{t:'shop',x0:116,x1:121,sign:'atelye'},{t:'door',x:125.5,w:1.6}]},
 {name:'дом 21',side:'S',x0:158.3,x1:184.3,fl:5,num:21,st:{...S.och21,bays:9},units:[{t:'shop',x0:160.5,x1:166,sign:'pyshki'},{t:'door',x:170,w:1.7},{t:'arch',x:177,w:3.2}]},
 {name:'дом 23',side:'S',x0:184.3,x1:205.6,fl:4,num:23,st:{...S.lil23,bays:7},units:[{t:'arch',x:189,w:3.2,h:3.9},{t:'shop',x0:193.5,x1:199,sign:'vsesv',lc:0xffeecb},{t:'door',x:202.5,w:1.6}]},
 {name:'дом 25',side:'S',x0:205.6,x1:240.4,fl:5,num:25,st:{...S.red25,bays:12},units:[{t:'shop',x0:207.5,x1:213,sign:'antik',lc:0xffd9a0},{t:'door',x:218,w:1.7},{t:'shop',x0:223,x1:229,sign:'kofe'},{t:'arch',x:235.5,w:3.2}]},
 {name:'дом 27а',side:'S',x0:240.4,x1:257.5,fl:4,st:{...S.yel27,bays:6},units:[{t:'shop',x0:242.5,x1:247.5,sign:'razliv',lc:0xffd9a0},{t:'door',x:252,w:1.8}]},
 {name:'дом 27',side:'S',x0:257.5,x1:279.5,fl:4,num:27,st:{...S.taupe,bays:8},units:[{t:'door',x:260,w:1.7,c:0x7a241c},{t:'shop',x0:262,x1:266,sign:'dvd',li:.8,lc:0xcfe4ff},{t:'shop',x0:269.5,x1:277,sign:'prod',lc:0xf0fff4}]},
 {name:'дом 29',side:'S',x0:306.5,x1:356,fl:5,num:29,st:{...S.plain2,bays:16},units:[{t:'shop',x0:309,x1:315,sign:'cv24'},{t:'arch',x:330,w:3.2}]},
 // боковые улицы: Маяковского и Восстания
 {name:'М-СЗ',M:[-10.9,0,-FZ],R:Math.PI/2,x0:0,x1:62,fl:5,st:{...S.ochre,bays:20},units:[]},
 {name:'М-СВ',M:[12.3,0,-FZ-60],R:-Math.PI/2,x0:0,x1:60,fl:5,st:{...S.grey20,erk:[],bays:20},units:[]},
 {name:'М-ЮВ',M:[12.5,0,FZ],R:-Math.PI/2,x0:0,x1:62,fl:5,st:{...S.beige15,pil:[],balc:[],bays:20},units:[]},
 {name:'М-ЮЗ',M:[-12.1,0,FZ+42.5],R:Math.PI/2,x0:0,x1:20,d:5.9,lo:[0,99],fl:3,st:{...S.plain,bays:8},units:[{t:'door',x:4.4,w:1.6,c:0x5a4034},{t:'door',x:14.2,w:1.6,c:0x4a4c4e}]},
 {name:'М-ЮЗ2',M:[-12.1,0,FZ+58],R:Math.PI/2,x0:0,x1:15.5,fl:4,st:{...S.plain,bays:6},units:[]},
 {name:'В-СЗ',M:[279.8,0,-FZ],R:Math.PI/2,x0:0,x1:50,fl:5,st:{...S.rose38,pil:[],bays:16},units:[]},
 {name:'В-СВ',M:[306.5,0,-FZ-50],R:-Math.PI/2,x0:0,x1:50,fl:5,st:{...S.plain,bays:16},units:[]},
 // Восстания, 24: по панораме 2018 года — почта, открытая арка во двор, будка «Фото», фурнитура и ткани
 {name:'В-ЮЗ почта',M:[279.5,0,FZ+50],R:Math.PI/2,x0:0,x1:21.5,fl:4,st:{...S.taupe,base:0xcf9f95,bays:8},units:[{t:'shop',x0:6,x1:12,sign:'pochta',lc:0xe8f0ff},{t:'door',x:15.5,w:1.7,c:0xe4e0d6}]},
 {name:'В-ЮЗ',M:[279.5,0,FZ+28.5],R:Math.PI/2,x0:0,x1:28.5,fl:4,num:'V24',st:{...S.taupe,bays:10},units:[{t:'arch',x:3.6,w:3.4,h:3.9,open:1,gate:0,wc:0xb9a988},{t:'shop',x0:7.6,x1:10.6,sign:'foto',awn:0xdd6a1f},{t:'shop',x0:12.5,x1:17,sign:'furn'},{t:'shop',x0:19,x1:25,sign:'tkani',lc:0xffe9c8}]},
 {name:'В-ЮВ',M:[306.5,0,FZ],R:-Math.PI/2,x0:0,x1:50,fl:5,st:{...S.plain2,bays:16},units:[]},
 // глубина сквера и двор с площадкой
 {name:'сквер-запад',M:[-53.3,0,FZ+16.4],R:Math.PI/2,x0:0,x1:16.4,fl:3,st:{...S.plain,bays:6},units:[]},
 {name:'двор-юг',M:[158.3,0,FZ+30],R:Math.PI,x0:0,x1:29,fl:5,st:{...S.plain2,bays:9},units:[]},
 {name:'двор-запад',M:[129.3,0,FZ+30],R:Math.PI/2,x0:0,x1:30,fl:4,st:{...S.plain2,wall:0xd9a77a,ped:[],bays:9},units:[]},
 {name:'двор-восток',M:[158.3,0,FZ],R:-Math.PI/2,x0:0,x1:30,fl:5,st:{...S.och21,ped:[],bays:9},units:[]},
 // дальние кулисы
 {name:'З-С',side:'N',x0:-122,x1:-58,fl:4,st:{...S.blue32,pil:[],bays:20},units:[{t:'arch',x:-80,w:3.2}]},
 {name:'З-Ю',side:'S',x0:-122,x1:-98.9,fl:4,st:{...S.rose38,pil:[],bays:7},units:[]},
];
export const YARD={x0:96.5,x1:110,z0:-FZ-27.5,z1:-FZ-13.6};
// двор за аркой: четыре стены с окнами; back — проёмы в дальней стене на месте зала
function well(m,R,Y,ax,aw,ah,st,back){const n=o=>Math.round(o/2.7);
 for(const[ox,oz,ry,w,gap]of[[Y.x0,Y.z0,0,Y.x1-Y.x0],[Y.x1,Y.z1,Math.PI,Y.x1-Y.x0,[Y.x1-ax-aw/2,Y.x1-ax+aw/2]],[Y.x0,Y.z1,Math.PI/2,Y.z1-Y.z0],[Y.x1,Y.z0,-Math.PI/2,Y.z1-Y.z0]]){m.push().T(ox,0,oz).RY(ry);const k=n(w),ops=[],bk=ry===0&&back;for(let f=0;f<5;f++)for(let j=0;j<k;j++){const x=w/k*(j+.5),o={x0:x-.55,x1:x+.55,y0:1.5+f*3.7,y1:3.4+f*3.7};if(gap&&f===0&&x>gap[0]-.8&&x<gap[1]+.8)continue;if(!back&&f===0&&!gap&&j===1&&ry===0)continue;if(bk&&(f===1||back.some(q=>o.x1>q.x0-.35&&o.x0<q.x1+.35&&o.y1>q.y0-.2&&o.y0<q.y1+.2)))continue;ops.push(o)}
  const all=[...ops,...(gap?[{x0:gap[0],x1:gap[1],y0:-1,y1:ah+.14}]:[]),...(bk?back:[])];m.set(st.gmat??M.PLASTER,mixc(hex(st.wall),[.45,.36,.25],.25));wall(m,0,w,0,4.4,all,0,.6);if(gap)plechi(m,gap[0],aw,ah,ah+.14);m.set(st.mat??M.PLASTER,st.wall);wall(m,0,w,4.4,20,all,0,1);for(const o of ops)windowUnit(m,R,o,st,{ped:'none'});drainpipe(m,.4,20);m.pop()}
 m.set(M.ASPHALT,0x77746f);m.quad([Y.x0,SW,Y.z1],[Y.x1-Y.x0,0,0],[0,0,Y.z0-Y.z1],.4);for(let x=Y.x0+2;x<Y.x1-1;x+=3.5)for(let z=Y.z0+2;z<Y.z1;z+=3.5)m.probe(x,1.2,z)}
const bins=(m,x,z)=>{m.set(M.METAL,0x3f6b52);m.rbox(x,SW,z,x+1.7,1.35,z+1.1,.04,.5);m.set(M.METAL,0x2c4b3a);m.rbox(x-.05,1.35,z-.05,x+1.75,1.42,z+1.15,.02,.5)};
export function street(m){const R=rng(26);m.zone='street';beyond(m,rng(812));corners(lica(B)).forEach((b,i)=>house(m,b,i));
 // двор-колодец за аркой между «Хрониками» и Redrum
 m.begin('двор-колодец','street');const Y=YARD;well(m,R,Y,103.2,3.6,4.1,{...S.plain,wall:0xd9ad5a,trim:0xcfa659,lit:.55});
 m.set(M.WOOD,0x53382a);m.push().T(Y.x0,0,Y.z0);m.rbox(3,SW,.02,4.1,2.4,.1,.02,.6);m.set(M.METAL,0x5a5f63);m.box(2.7,2.7,0,4.4,2.76,1,'xXyYZ',1);m.set(M.EMIT,0xffc890,.8);m.sphere(3.55,2.55,.35,.08,8);m.pop();m.light(Y.x0+3.55,2.4,Y.z0+.5,0xffb870,5,.1);
 m.set(M.ATLAS,[1,1,1]);m.pic([Y.x1-.02,1.1,Y.z0+7.59],[0,0,1.5],[0,.9,0],A.graf0.r);m.pic([Y.x0+.02,1.1,Y.z0+6.27],[0,0,-1.42],[0,1.42,0],A.flyers.r);
 m.push().T(105.6,SW,Y.z0+.9);bench(m);m.pop();bins(m,98,Y.z0+.4);m.light(104,16,Y.z0+7,0xffc58a,14,.4,{s:0});m.end();
 fligel(m,R,bike);
 ground(m,R);wires(m,R);skver(m,R,{bike});yard2(m,R);furniture(m,R)}
export function slab(m,x0,z0,x1,z1,cb='nsew',c=0xa7a29a){m.set(M.PAVER,c);m.quad([x0,SW,z1],[x1-x0,0,0],[0,0,z0-z1],.42);m.set(M.STONE,0x9c9892);const k=.2,Y=SW+.005;
 if(cb.includes('n')){m.box(x0,0,z0-.02,x1,Y,z0+k,'zY',.8)}if(cb.includes('s'))m.box(x0,0,z1-k,x1,Y,z1+.02,'ZY',.8);if(cb.includes('w'))m.box(x0-.02,0,z0,x0+k,Y,z1,'xY',.8);if(cb.includes('e'))m.box(x1-k,0,z0,x1+.02,Y,z1,'XY',.8)}
export const RD=7.5,MX0=-7.3,MX1=8.8,VX0=283.6,VX1=302.8;
// что видно дальше того места, где кончается наша улица
function beyond(m,R){m.begin('дали','street');m.set(M.ASPHALT,0x77756f);for(const[x,z,w,d]of[[-340,-RD,218,2*RD],[356,-RD,250,2*RD],[MX0,-310,MX1-MX0,310-RD-56],[VX0,-310,VX1-VX0,310-RD-56],[MX0,RD+56,MX1-MX0,250],[VX0,RD+56,VX1-VX0,250]])m.quad([x,0,z+d],[w,0,0],[0,0,-d],12);
 m.set(M.PAVER,0x8f8a82);for(const s of[-1,1])for(const[a,b]of[[-340,-122],[356,606]])m.quad([a,SW,s<0?-RD:FZ],[b-a,0,0],[0,0,RD-FZ],12);for(const[a,b,z0,z1]of[[-10.9,MX0,-310,-71],[MX1,12.3,-310,-71],[279.8,VX0,-310,-61],[VX1,306.5,-310,-61],[-12.1,MX0,71,320],[MX1,12.5,71,320],[279.5,VX0,61,320],[VX1,306.5,61,320]])m.quad([a,SW,z1],[b-a,0,0],[0,0,z0-z1],14);
 m.set(M.ASPHALT,0x6c6a66);for(const[x,z,w,d]of[[-700,-700,1700,620],[-700,90,1700,620],[-700,-90,360,180],[606,-90,400,180]])m.quad([x,-.06,z+d],[w,0,0],[0,0,-d],90);
 for(const s of[-1,1])for(const[a,b]of[[-340,-122],[356,606]])farRow(m,R,[[a,s*FZ],[b,s*FZ]],{to:[(a+b)/2,0],lit:.3});
 for(const[x,z0,z1,t]of[[-10.9,-310,-73,0],[12.3,-310,-71,0],[279.8,-310,-61,292],[306.5,-310,-61,292],[-12.1,69,320,0],[12.5,73,320,0],[279.5,61,320,292],[306.5,61,320,292]])farRow(m,R,[[x,z0],[x,z1]],{to:[t,(z0+z1)/2],lit:.3});
 for(const z of[-318,328])for(const x of[1,293])farRow(m,R,[[x-30,z],[x+30,z]],{to:[x,0],h:19,lit:.3});farRow(m,R,[[-342,-30],[-342,30]],{to:[0,0],h:19});farRow(m,R,[[608,-34],[608,34]],{to:[0,0],h:20});m.end()}
function ground(m,R){const seg=[-122,-60,MX0,40,80,120,160,200,240,VX0,VX1,356];for(let i=0;i<seg.length-1;i++){m.begin('мостовая '+i,'street');const a=seg[i],b=seg[i+1];m.set(M.ASPHALT,0x7d7c7b);m.quad([a,0,RD],[b-a,0,0],[0,0,-2*RD],.42);
  m.set(M.SMOOTH,0xdedcd2,.4);for(let x=Math.ceil(a/4)*4;x<b;x+=4)if(!(x>MX0-9&&x<MX1+8||x>VX0-9&&x<VX1+8))m.quad([x,.006,.07],[1.6,0,0],[0,0,-.14],2);
  for(let x=a+7;x<b-3;x+=13+R()*8){m.set(M.ATLAS,[1,1,1]);const z=(R()-.5)*10;m.pic([x,.008,z+.33],[.66,0,0],[0,0,-.66],A.hatch.r)}m.end()}
 m.begin('тротуары С','street');for(const[a,b,c]of[[-122,MX0,'se'],[MX1,60,'sw'],[60,120,'s'],[120,180,'s'],[180,240,'s'],[240,VX0,'se'],[VX1,356,'sw']])slab(m,a,-FZ,b,-RD,c);slab(m,-10.9,-FZ-60,MX0,-FZ,'e');slab(m,MX1,-FZ-60,12.3,-FZ,'w');slab(m,279.8,-FZ-50,VX0,-FZ,'e');slab(m,VX1,-FZ-50,306.5,-FZ,'w');m.end();
 m.begin('тротуары Ю','street');for(const[a,b,c]of[[-122,-53.3,'n'],[-53.3,MX0,'ne'],[MX1,60,'nw'],[60,120,'n'],[120,180,'n'],[180,240,'n'],[240,VX0,'ne'],[VX1,356,'nw']])slab(m,a,RD,b,FZ,c);slab(m,-12.1,FZ,MX0,FZ+60,'e');slab(m,MX1,FZ,12.5,FZ+60,'w');slab(m,279.5,FZ,VX0,FZ+50,'e');slab(m,VX1,FZ,306.5,FZ+50,'w');m.end();
 m.begin('поперечные','street');for(const[a,b]of[[MX0,MX1],[VX0,VX1]])for(const s of[-1,1]){m.set(M.ASPHALT,0x7a7978);s<0?m.quad([a,0,-RD],[b-a,0,0],[0,0,-56],.8):m.quad([a,0,RD+56],[b-a,0,0],[0,0,-56],.8)}
 m.set(M.SMOOTH,0xe4e2d8,.5);const zeb=(x,z,dx)=>{if(dx)for(let i=0;i<14;i++)m.quad([x,.007,-RD+.5+i*1.05+.5],[3.2,0,0],[0,0,-.5],1);else for(let i=0;i<Math.round((z[1]-z[0])/1.05);i++)m.quad([z[0]+.3+i*1.05,.007,x],[.5,0,0],[0,0,-3.2],1)};zeb(MX0-4.2,0,1);zeb(MX1+1,0,1);zeb(-RD-1,[MX0,MX1]);zeb(RD+4.2,[MX0,MX1]);zeb(VX0-4.2,0,1);zeb(VX1+1,0,1);zeb(-RD-1,[VX0,VX1]);zeb(RD+4.2,[VX0,VX1]);m.end()}
export const LAMPS=[];for(let x=-92;x<350;x+=24.5)LAMPS.push(x);
function wires(m,R){m.begin('провода','street');for(const x of LAMPS){m.set(M.WIRE,0x15171a,.014/.05);const y=8.9,p=[];for(let i=0;i<=10;i++){const t=i/10;p.push([x,y+.9*(2*t-1)**2,lerp(-FZ,FZ,t)])}m.tube(p,.014,4);
  m.push().T(x,y-.05,0);m.set(M.METAL,0x5b6064);m.lathe([[0,.1],[.05,.08],[.09,-.05],[.34,-.16],[.35,-.2]].reverse(),14);m.set(M.EMIT,0xffb765,1);m.lathe([[0,-.27],[.2,-.25],[.3,-.19]],12);m.pop();m.light(x,y-.42,0,0xffa552,64,.22);
  const w=[];for(let i=0;i<=8;i++){const t=i/8;w.push([x+6,6.35+.7*(2*t-1)**2,lerp(-FZ,FZ,t)])}m.set(M.WIRE,0x15171a,.009/.05);m.tube(w,.009,3)}
 m.set(M.WIRE,0x15171a,.012/.05);
 for(const z of[-3.5,-2.9,2.9,3.5]){const p=[];for(let x=-122;x<=356;x+=12.25)p.push([x,6.02-.1*Math.abs(Math.sin(x*.128)),z]);m.tube(p,.012,3)}
 m.set(M.WIRE,0x15171a,.008/.05);for(let k=0;k<9;k++){const x=-20+k*36+R()*9,p=[];for(let i=0;i<=8;i++){const t=i/8;p.push([x+t*(R()*4),15.5-1.5*4*t*(1-t)+R()*.02,lerp(-FZ,FZ,t)])}m.tube(p,.008,3)}m.end()}

export function lampPost(m,x,z){m.push().T(x,SW,z);m.set(M.METAL,0x17191a);m.lathe([[.2,0],[.2,.08],[.12,.2],[.09,.7],[.05,.8],[.045,2.9],[.08,2.96],[.04,3.02],[.03,3.2]],10);m.set(M.EMIT,0xffd49a,.95);m.lathe([[.0,3.2],[.13,3.24],[.17,3.4],[.13,3.56],[0,3.6]],12);m.set(M.METAL,0x17191a);m.lathe([[.19,3.56],[.12,3.66],[.03,3.76],[0,3.86]],10);m.pop();m.light(x,SW+3.4,z,0xffc685,15,.17)}
function yard2(m,R){m.begin('площадка','street');const a=129.3,b=158.3,z0=FZ,z1=FZ+30;m.set(M.ASPHALT,0x84817b);m.quad([a,SW,z1],[b-a,0,0],[0,0,z0-z1],.7);m.set(M.GRASS,0x7d8a55);m.quad([a+1,SW+.03,z1-2],[8,0,0],[0,0,-20],.8);for(const[x,z,h]of[[133,20,9.5],[135,30,10],[153,32,9]])tree(m,R,x,z,h);
 fence(m,a+.2,z0+.4,141,z0+.4,1.5);fence(m,146,z0+.4,b-.2,z0+.4,1.5);m.set(M.METAL,0xc23b2e);m.tube([[146,SW,24],[146,2.2,24],[149,2.2,24],[149,SW,24]],.04,6);for(const x of[146.8,148.2]){m.set(M.METAL,0x9a9da0);m.tube([[x-.2,2.2,24],[x-.2,.6,24]],.008,3);m.tube([[x+.2,2.2,24],[x+.2,.6,24]],.008,3);m.set(M.WOOD,0x9a5f33);m.box(x-.24,.55,23.9,x+.24,.59,24.12)}
 lampPost(m,143.5,17);lampPost(m,151,28);m.push().T(139.6,SW,18).RY(-1.57);bench(m);m.pop();m.end()}
export const CARS=[];
// паркоматы и урны — у стены, как на панорамах улицы; по ним же обходят люди
export const PARK=[[61.3,-10.62],[243.9,-10.62]],URNY=[[30,-10.72],[89,-10.75],[119.8,-10.75],[90.5,10.75],[142,-10.75],[205,10.72],[-13.4,11.6],[232,-10.72]];
// тёмный столб с солнечной батареей: лицом к мостовой, на боках «Парковки Санкт-Петербурга»
function parkomat(m){const r=A.pmat.r,u=k=>r[0]+(r[2]-r[0])*k/198,D=0x2c3541;m.set(M.GLOSS,0x1d2126);m.box(-.16,0,-.15,.16,.022,.15,'xXYzZ',9);m.set(M.GLOSS,D);m.rbox(-.145,.02,-.135,.145,1.5,.135,.012,9);
 m.set(M.ATLAS,[1,1,1]);m.pic([-.134,.02,.1356],[.268,0,0],[0,1.48,0],[u(0),r[1],u(100),r[3]],9);m.pic([.1456,.02,.124],[0,0,-.248],[0,1.48,0],[u(102),r[1],u(198),r[3]],9);m.pic([-.1456,.02,-.124],[0,0,.248],[0,1.48,0],[u(102),r[1],u(198),r[3]],9);
 m.set(M.GLOSS,0x15191f);for(const s of[-1,1])m.box(s<0?-.127:.115,.868,.1356,s<0?-.115:.127,1.482,.152,'xXZ',9);m.box(-.127,1.482,.1356,.127,1.492,.166,'xXyYZ',9);m.box(-.127,.856,.1356,.127,.868,.152,'xXyYZ',9);m.box(-.108,1.163,.1356,.108,1.172,.158,'xXyYZ',9);
 m.set(M.GLOSS,0xb2cb22);m.box(-.149,1.51,-.139,.149,1.556,.139,'xXyYzZ',9);m.set(M.GLOSS,0x222930);m.box(-.14,1.556,-.13,.14,1.76,.13,'xXzZ',9);m.set(M.SMOOTH,0xd2cfc2);m.quad([-.118,1.576,.1312],[.236,0,0],[0,.082,0],9);m.set(M.SMOOTH,0x3c4046);for(const[y,w]of[[1.632,.19],[1.612,.16],[1.592,.12]])m.quad([-.1,y,.1318],[w,0,0],[0,.008,0],9);
 m.push().T(0,1.8,.02).RX(.59);m.set(M.GLOSS,0x2b3036);m.box(-.24,-.018,-.215,.24,.012,.215,'xXyYzZ',9);m.set(M.GLOSS,0x0b0f1a);m.quad([-.226,.0132,.201],[.452,0,0],[0,0,-.402],9);m.set(M.GLOSS,0x7d858e);for(const x of[-.076,.074])m.quad([x,.0138,.2],[.003,0,0],[0,0,-.4],9);m.pop()}
// бетонная урна: два шершавых куба один на другом, сверху железный вкладыш
function urna(m){m.set(M.CONCRETE,0x9a9c98);m.rbox(-.25,0,-.25,.25,.36,.25,.018,1.2);m.rbox(-.25,.385,-.25,.25,.63,.25,.018,1.2);m.set(M.CONCRETE,0x55585a);m.box(-.235,.36,-.235,.235,.385,.235,'xXzZ',1.2);m.set(M.METAL,0x2b2e30);for(const[a,b,c,d]of[[-.2,-.2,.2,-.165],[-.2,.165,.2,.2],[-.2,-.165,-.165,.165],[.165,-.165,.2,.165]])m.box(a,.63,b,c,.665,d,'xXYzZ',9);m.set(M.SMOOTH,0x0c0d0e);m.quad([-.165,.634,.165],[.33,0,0],[0,0,-.33],9)}
function furniture(m,R){m.begin('машины','street');const col=[0x1c1d20,0xd9dadb,0x8b1f1c,0x24364f,0x9da2a6,0xf2b705,0x5d6a5a,0xe8e6df,0x3a3d42,0x6b2f24];
 for(let x=20;x<276;x+=5.9){if(R()<.26||x>98&&x<108)continue;const k=R()*4|0;const c=col[R()*col.length|0];car(m,R,x,-6.35,R()<.8?0:Math.PI,c,c===0xf2b705?0:k===3?2:k);CARS.push([x,-6.35,...car.q])}
 for(let x=22;x<276;x+=6.1){if(R()<.3||x>90&&x<106||x>138&&x<150)continue;const c=col[R()*col.length|0];const k=R()*4|0;car(m,R,x,6.35,Math.PI,c,c===0xf2b705?0:k===3?2:k);CARS.push([x,6.35,...car.q])}
 for(const x of[-90,-82,-75,-50,-44,-34])if(R()<.8){car(m,R,x,-6.35,0,col[R()*col.length|0],R()*3|0);CARS.push([x,-6.35,...car.q])}m.end();
 m.begin('мелочи','street');const sign=(x,z,a,n,h=.6)=>{m.push().T(x,SW,z).RY(a);m.set(M.METAL,0x8c9094);m.tube([[0,0,0],[0,2.95,0]],.03,6);const r=A[n],w=h*r.w/r.h;m.set(M.ATLASLIT,[1,1,1],.16);m.pic([-w/2,2.95-h,.035],[w,0,0],[0,h,0],r.r);m.set(M.METAL,0x777b7e);m.quad([w/2,2.95-h,.03],[-w,0,0],[0,h,0],2);m.pop()};
 sign(48,-7.9,0,'gibdd',.9);sign(180,-7.9,0,'gibdd',.9);sign(56,7.9,Math.PI,'gibdd',.9);sign(-9.2,-8,.0,'zebraS',.62);sign(10.6,8,Math.PI,'zebraS',.62);sign(-26,8.1,Math.PI,'stopT',.86);sign(152,-8,0,'stopT',.86);
 for(const[x,z]of PARK){m.push().T(x,SW,z);parkomat(m);m.pop()}
 for(const[x,z]of URNY){m.push().T(x,SW,z);urna(m);m.pop()}
 // светофоры
 for(const[x,z,a]of[[-8,-8,0],[9.6,8,Math.PI],[9.6,-8,Math.PI/2],[-8,8.2,-Math.PI/2],[VX0-.7,-8,0],[VX1+.7,8,Math.PI]]){m.push().T(x,SW,z).RY(a);m.set(M.METAL,0x3a3e41);m.tube([[0,0,0],[0,3.5,0]],.05,8);m.set(M.METAL,0x141516);m.rbox(-.16,2.6,-.1,.16,3.5,.1,.03,1);const on=a%Math.PI===0?0:2;for(let i=0;i<3;i++){m.set(M.EMIT,[0xff3a2a,0xffb020,0x2bd67b][i],i===on?1:.03);m.push().T(0,3.32-i*.28,.1).RX(Math.PI/2);m.lathe([[.1,0],[.07,.03],[0,.045]],10);m.pop()}m.pop();m.light(x+Math.sin(a)*.4,SW+3.3-on*.28,z+Math.cos(a)*.4,on?0x2bd67b:0xff3a2a,.9,.1)}
 // велосипеды у стены
 for(const[x,z]of[[87.6,-10.72],[121,-10.7],[106.6,10.7]]){m.push().T(x,SW,z).RY(z>0?Math.PI:0);bike(m,R()<.5?0xc33a2b:0x2b6d74);m.pop()}
 // доски-штендеры
 for(const[x,z,n,ya]of[[101,-9.2,'mHr'],[107.4,-9.3,'p0'],[92,9.2,'p4'],[142.8,-9.2,'p3'],[50.8,-9.2,'p1'],[-20.6,-9.3,'p2'],[69.5,-9.3,'p5'],[281.0,38.6,'doim',1.2]]){const r=A[n];m.push().T(x,SW,z).RY(ya??(z>0?Math.PI:0)+.5);const h=.92,w=h*r.w/r.h;m.set(M.WOOD,0x4d3423);for(const s of[-1,1]){m.push().RY(s<0?Math.PI:0).T(0,0,.2).RX(-.2);m.box(-w/2-.04,.04,-.03,w/2+.04,h+.12,0,'xXyYzZ',.6);m.set(M.ATLAS,[1,1,1]);m.pic([-w/2,.1,.004],[w,0,0],[0,h-.02,0],r.r);m.set(M.WOOD,0x4d3423);m.pop()}m.pop()}
 // афиши на стенах
 const post=(x,side,n,y=1.25,h=.75)=>{const r=A[n],w=h*r.w/r.h,z=(FZ-.075);m.push();side<0?m.T(x,0,-z):m.T(x,0,z).RY(Math.PI);m.set(M.ATLAS,[.92,.9,.86]);m.pic([-w/2,y,0],[w,0,0],[0,h,0],r.r);m.pop()};
 for(const[x,s,n]of[[101,-1,'p1'],[105.3,-1,'p0'],[87.3,-1,'flyers'],[107,1,'p3'],[107.7,1,'p4'],[31.3,-1,'p5'],[134,-1,'flyers'],[138.6,-1,'p1'],[-26.4,-1,'p2'],[56,1,'flyers'],[57,1,'p0'],[187,1,'p5'],[208,-1,'p4'],[212.2,-1,'p3'],[56.25,-1,'p3'],[232,1,'p1'],[71,1,'p2']])post(x,s,n);
 // арка во двор: плакат, объявления, стрелка мелом
 for(const[x,z,ry,n,y,h]of[[276.6,37.69,Math.PI,'flyers',1,1],[271.4,37.69,Math.PI,'doim',1.4,.5],[273.6,34.31,0,'graf0',.95,1.25],[268.6,34.31,0,'p4',1.1,.8]]){const r=A[n],w=h*r.w/r.h;m.push().T(x,0,z).RY(ry);m.set(M.ATLAS,[.94,.92,.88]);m.pic([-w/2,y,0],[w,0,0],[0,h,0],r.r);m.pop()}
 m.set(M.ATLAS,[1,1,1]);m.pic([-29.3,SW+.012,8.75],[1.7,0,0],[0,0,-.5],A.chalk.r,.3);
 m.end();
 for(let x=-92;x<340;x+=4.9)for(const z of[-9.3,-4,4,9.3])m.probe(x,1.25,z);for(let x=-50;x<-12;x+=4.5)for(let z=13;z<28;z+=4.5)m.probe(x,1.25,z);for(let x=-50;x<-30;x+=4.5)for(let z=33;z<58;z+=5)m.probe(x,1.25,z);for(const x of[-9,0,10.5])for(let z=-45;z<48;z+=7)m.probe(x,1.25,z)}
// велосипед. Вилка идёт прямо в вынос руля, верхняя труба рамы сходится с ней; ручки руля отогнуты назад, к седлу. Руль, спицы и подседельный штырь — светлый алюминий: чистое зеркало без солнца чернеет. Число узлов прежнее, чтобы подходил свет
function bike(m,c){const AL=[M.GLOSS,0x8c9093],w=(x)=>{const k=[];for(let i=0;i<22;i++){const a=i/22*6.283;k.push([x+Math.cos(a)*.33,.34+Math.sin(a)*.33,0])}m.set(M.LEATHER,0x111213);m.tube(k,.017,5,true);m.set(...AL);for(let i=0;i<10;i++){const a=i/10*6.283;m.tube([[x,.34,0],[x+Math.cos(a)*.32,.34+Math.sin(a)*.32,0]],.0025,3)}};w(-.52);w(.52);m.set(M.CARPAINT,c,.5);m.tube([[-.52,.34,0],[-.1,.32,0],[.392,.85,0],[-.2,.84,0],[-.1,.32,0]],.016,6);m.tube([[-.2,.84,0],[-.52,.34,0]],.012,5);m.tube([[.52,.34,0],[.343,1.045,0]],.014,6);m.set(...AL);m.tube([[.2,1.055,.29],[.335,1.045,.15],[.335,1.045,-.15],[.2,1.055,-.29]],.0135,6);m.tube([[-.2,.84,0],[-.23,.96,0]],.012,5);m.set(M.LEATHER,0x3b2417);m.rbox(-.36,.95,-.07,-.12,1,.07,.02)}

// бюст кладём последним: его сетка считается с дробными числами
export function monument(m){m.zone='street';m.begin('бюст','street');m.push().T(U0,SW+.14+STOLB.h,V0).RY(Math.PI/2);mayakMesh(m);m.pop();m.end()}
