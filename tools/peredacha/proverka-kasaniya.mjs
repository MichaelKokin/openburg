// Прогон без браузера. Значок ещё движется, под теми же координатами уже другое место.
import assert from 'node:assert/strict';
import {Ruki} from '../../game/js/map_ruki.js';

const win=new Map(), listeners=()=>({
 events:new Map(),addEventListener(k,f){this.events.set(k,f)}
});
globalThis.addEventListener=(k,f)=>win.set(k,f);
globalThis.document={activeElement:null};
function fixture(){
 const sheet={...listeners(),scrollTop:0}, layer=listeners(), glass=listeners(), ground=listeners();
 const book={b:{},p:{id:'podp'}}, square={b:{},p:{id:'mayak'}}, picked=[];
 const icon={closest:()=>book.b}, blank={closest:()=>null};
 layer.contains=t=>t===icon||t===book.b||t===blank;
 ground.contains=()=>false;
 const map={J:{},M:[book,square],v:{x:0,y:0,s:1},cl(){},busy:()=>false,zoomTo(){},zoom(){},
  hit:()=>square,sel:p=>picked.push(p.id)};
 const input=new Ruki(map,sheet,glass,layer,ground);
 const finger=(x=18,id=1,target=icon)=>({target,clientX:x,clientY:45,identifier:id});
 const touch=(type,...touches)=>layer.events.get(type)({target:touches[0]?.target??icon,touches});
 return{input,map,picked,layer,finger,touch,blank}
}
for(const other of [true,false]){
 const {map,picked,touch,finger}=fixture();
 touch('touchstart',finger());
 if(!other)map.hit=()=>null;
 touch('touchend');
 assert.deepEqual(picked,['podp'],'нужен значок под пальцем при касании')
}
{
 const {map,picked,layer,finger}=fixture();
 layer.events.get('pointerdown')({...finger(),pointerId:5,pointerType:'mouse',button:0});
 map.hit=()=>null;
 win.get('pointerup')({pointerId:5});
 assert.deepEqual(picked,['podp'])
}
for(const kind of ['drag','cancel','pinch','long','inertia']){
 const {input,touch,finger,picked,blank}=fixture();
 if(kind==='inertia')input.fl={x:1,y:0};
 touch('touchstart',finger());
 if(kind==='drag')touch('touchmove',finger(48));
 if(kind==='pinch'){touch('touchstart',finger(),finger(80,2));touch('touchmove',finger(),finger(110,2));touch('touchend',finger())}
 if(kind==='long')input.G.t-=800;
 touch(kind==='cancel'?'touchcancel':'touchend');
 assert.deepEqual(picked,[],kind);
 input.fl=null;
 touch('touchstart',finger(12,2,blank));touch('touchend');
 assert.deepEqual(picked,['mayak'],'подписи и касания рядом обрабатываются по координатам')
}
console.log('OK · движущийся значок, мышь, перенос, отмена, щипок, удержание, инерция, область вокруг значка');
