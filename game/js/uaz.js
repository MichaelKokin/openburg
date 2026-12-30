// УАЗы у сквера. Размеры в метрах, нос по +X. Ширина без зеркал, высота без балки.
// https://www.uaz.ru/data/uaz/assets/man-sgr2018.pdf#page=6
// https://wroom.ru/cars/uaz/469/spec/1
// https://uazbuka.ru/lib/approval/TC_RU_E-RU.%D0%9C%D0%A202.E03460.pdf#page=2
// Проекции семейства 469 https://s1.avtoclassika.com/uploads/docs/car/23/docs/uaz-469-hanter-doc.pdf#page=13
// Референсы формы: https://commons.wikimedia.org/wiki/File:UAZ-469B_(3151)_file_01.jpg
// https://commons.wikimedia.org/wiki/File:UAZ-469_(front).jpg
// https://commons.wikimedia.org/wiki/File:UAZ-3909.jpg
// https://commons.wikimedia.org/wiki/File:UAZ-452.jpg
// Осмотрены только для пропорций. Сетки, полосы и оптика построены здесь.
// Догадка: окраска, световая балка, число окон и решётки конкретных машин ППС.
// Для 469 с узким стальным бампером передний свес оценён по профилю семейства.
import {Mesh,M} from './mesh.js';
export const models=[
 {key:'car3741',name:'буханки',length:4.390,width:1.940,height:2.064,base:2.30,track:1.465,front:1.173},
 {key:'car3151',name:'бобика',length:4.025,width:1.785,height:2.015,base:2.38,track:1.445,front:1.346}
];
const {sin,cos,PI}=Math;
const PAINT=0xe6e9e7,BLUE=0x125ab0,RUBBER=0x171a1e,TRIM=0x30363c,STEEL=0x919ca1;

// Горизонтальные сечения с закруглёнными углами. По высоте меняются
// оба свеса, наклон бортов и радиус сопряжения крыши со стойками.
function shell(m,rows,color=PAINT){
 const rings=rows.map(([y,back,nose,w,r])=>{
  const ring=[];
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){
   const a=(j+i/4)*PI/2,x=cos(a),z=sin(a);
   ring.push([(j===0||j===3?nose-r:back+r)+x*r,y,(j<2?w-r:r-w)+z*r,x,z])
  }
  return ring
 });
 m.set(M.CARPAINT,color);
 const n=rings[0].length,first=m.n;
 for(let j=0;j<rings.length;j++){
  const row=rings[j],lo=rings[j-1]??row,hi=rings[j+1]??row;
  for(let i=0;i<n;i++){
   const [x,y,z,nx,nz]=row[i],a=lo[i],b=hi[i];
   const ny=-((b[0]-a[0])*nx+(b[2]-a[2])*nz)/(b[1]-a[1]);
   m.v(x,y,z,nx,ny,nz,x+z,y);
   if(j){
    const l=first+(j-1)*n,u=l+i,v=l+(i+1)%n;
    m.tri(u,u+n,v);m.tri(v,u+n,v+n)
   }
  }
 }
 for(const d of [-1,1]){
  const row=d>0?rings.at(-1):rings[0],start=m.n;
  for(const [x,y,z] of row)m.v(x,y,z,0,d,0,x,z);
  for(let i=1;i<n-1;i++)d>0?m.tri(start,start+i+1,start+i):m.tri(start,start+i,start+i+1)
 }
}

// Плоские детали в плоскости борта или ветрового стекла.
function face(m,points,out){
 const a=points[0],b=points[1],c=points.at(-1),start=m.n;
 const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
 const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
 const rev=n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0;
 if(rev)for(let k=0;k<3;k++)n[k]*=-1;
 for(const [x,y,z] of points)m.v(x,y,z,...n,x+z,y);
 for(let i=1;i<points.length-1;i++)rev?m.tri(start,start+i+1,start+i):m.tri(start,start+i,start+i+1)
}
function pane(m,at,out,l,r,b,t,cut=0){
 function layer(p,d){
  const a=l+p,x=r-p,y=b+p,h=t-p,k=x-cut,e=.045;
  face(m,[[a+e,y],[x-e,y],[x,y+e],[k,h-e],[k-e,h],[a+e,h],[a,h-e],[a,y+e]]
   .map(([u,v])=>at(u,v,d)),out)
 }
 m.set(M.SMOOTH,RUBBER);layer(0,.004);
 m.set(M.GLOSS,0x273b4a);layer(.023,.007);
 m.glass=true;m.set(M.GLASS,0x89b4c6,.49);layer(.023,.011);m.glass=false
}

// Штампованный диск, буртик шины, пять отверстий вокруг ступицы.
function wheel(m,spare=false){
 const n=24;
 m.set(M.LEATHER,0x181a1b);
 m.lathe([[.20,-.111],[.332,-.111],[.37,-.082],[.37,.082],[.346,.108],[.283,.114],[.218,.111],[.195,.089]],n);
 m.set(M.METAL,0xbec5c8);m.lathe([[.218,.104],[.21,.114],[.19,.078],[.139,.058],[.108,.087],[.04,.091],[0,.09]],n);
 m.set(M.SMOOTH,TRIM);m.cyl(0,.087,0,.063,spare?.025:.043,10);
 for(let j=0;j<5;j++){
  const a=j*2*PI/5;
  m.set(M.SMOOTH,RUBBER);m.cyl(cos(a)*.147,.065,sin(a)*.147,.025,.007,7);
  m.set(M.METAL,0xb5b7b9);m.cyl(cos(a)*.085,.087,sin(a)*.085,.011,.014,6)
 }
}

// Колёсные арки прорезаны в бортовой панели. Между шиной и кромкой видна ниша.
function chassis(m,s,back,front,w,van){
 const ax=[s.front-s.base,s.front],bottom=van?.455:.548,top=van?.862:1.015;
 m.set(M.SMOOTH,0x24272b);m.box(back+.1,.355,-.55,front-.1,top,.55);
 for(const x of ax){
  m.set(M.METAL,TRIM);m.push().T(x,.37,-.69).RX(PI/2);m.cyl(0,0,0,.081,1.38,8);m.pop();
  m.set(M.SMOOTH,RUBBER);m.sphere(x,.37,0,.15,8)
 }
 const lo=back+.08,hi=front-(van?.196:.107);
 // Арка у бескапотного кузова почти прямая сверху, у 469-го широкое отдельное крыло.
 const arch=van?[[-.475,0],[-.406,.277],[-.363,.328],[-.291,.35],[.291,.35],[.362,.33],[.4,.285],[.467,0]]:
  [[-.561,0],[-.403,.244],[-.346,.296],[-.26,.322],[.274,.322],[.338,.307],[.401,.249],[.491,0]];
 for(const d of [-1,1]){
  const pos=(x,y,z=w)=>[x,y,z*d],out=[0,0,d];
  const wall=(a,b)=>face(m,[pos(...a),pos(...b),pos(b[0],top),pos(a[0],top)],out);
  let prev=[lo,bottom];
  for(const x of ax){
   const edge=[];
   for(let j=0;j<arch.length;j++){
    const [dx,dy]=arch[j],q=[x+dx,bottom+dy];
    m.set(M.CARPAINT,PAINT);wall(prev,q);
    if(j){
     m.set(M.SMOOTH,0x222327);
     face(m,[pos(...prev),pos(...q),pos(...q,.55),pos(...prev,.55)],[x-prev[0],bottom-prev[1]-.08,0])
    }
    edge.push(pos(...q,w+.004));prev=q
   }
   m.set(M.CARPAINT,van?0xa9aeb1:0xc2cbcd);m.tube(edge,van?.012:.018,6);
   if(!van){
    // Наплыв крыла гаснет у двери. Отдельная выштамповка вокруг колёсной ниши.
    const rib=arch.map(([a,b])=>pos(x+a*1.04,bottom+b+.056,w+.006));
    m.set(M.CARPAINT,0xe1e4e6);m.tube(rib,.023,7)
   }
   m.push().T(x,.37,d*s.track/2).RX(d*PI/2);wheel(m);m.pop();
   m.set(M.SMOOTH,RUBBER);m.box(x-.464,.208,d*s.track/2-.117,x-.443,.46,d*s.track/2+.117)
  }
  m.set(M.CARPAINT,PAINT);wall(prev,[hi,bottom]);
  const step=d*(s.width/2-.057);
  m.set(M.METAL,TRIM);m.box(ax[0]+.48,bottom-.044,step-.057,ax[1]-.48,bottom-.005,step+.057)
 }
 // Короткие скруглённые торцы отдельно от арок.
 const n=van?.195:.106;
 shell(m,[[bottom,hi-n,front,w,n],[top,hi-n,front,w,n]]);
 shell(m,[[bottom,back,lo+.08,w,.079],[top-.003,back,lo+.08,w,.079]]);
 const x=s.length/2,tail=van?-x:back-.093,by=van?.534:.484;
 m.set(M.METAL,van?0x464a4d:0x252a30);
 m.rbox(x-.163,by,-w+.014,x-.017,by+.132,w-.014,.019);
 m.rbox(tail+.008,.435,-w,back+.049,.56,w,.017);
 for(const d of [-1,1]){
  const z=d*(van?.56:.69);
  m.set(M.SMOOTH,RUBBER);m.rbox(x-.073,by-.008,z-.046,x-.001,by+.16,z+.046,.012);
  m.set(M.METAL,0x868787);m.box(x-.029,by+.013,d*(w-.094)-.033,x-.012,by+.032,d*(w-.094)+.033)
 }
 m.set(M.SMOOTH,0x14477a);m.box(x-.019,by+.011,-.245,x-.001,by+.116,.245);
 m.set(M.SMOOTH,0xe3e8ec);m.box(tail,.445,-.24,tail+.009,.539,.24)
}
// Синяя полоса по борту. Надпись собрана из штрихов, без внешнего атласа.
function stripe(m,d,w,l,r,center,van){
 const low=van?.998:1.092;
 m.set(M.CARPAINT,BLUE);
 m.quad([d>0?l:r,low,d*(w+.004)],[(r-l)*d,0,0],[0,.167,0]);
 m.set(M.SMOOTH,0xf5f7f8);
 // П О Л И Ц И Я. Отдельные штрихи для хвостика Ц и ножки Я.
 const glyphs=[
  [[0,0,0,1,1,1,1,0]],
  [[0,0,0,1,1,1,1,0,0,0]],
  [[-.06,0,.24,1,1,1,1,0]],
  [[0,1,0,0,1,1,1,0]],
  [[0,1,0,0,1.14,0,1.14,-.24],[1,1,1,0]],
  [[0,1,0,0,1,1,1,0]],
  [[1,0,1,1,.16,1,0,.89,0,.63,.16,.51,1,.51],[.56,.51,0,0]]
 ];
 for(let i=0;i<glyphs.length;i++){
  const x=center+d*((i-3)*.103-.036);
  for(const path of glyphs[i])for(let j=2;j<path.length;j+=2){
   const u=d*.072*(path[j]-path[j-2]),v=.106*(path[j+1]-path[j-1]);
   const t=d*.008/Math.hypot(u,v);
   m.quad([x+d*.072*path[j-2]+v*t,low+.031+.106*path[j-1]-u*t,d*(w+.009)],
    [u,v,0],[-2*v*t,2*u*t,0])
  }
 }
}


// Отдельные элементы оптики. В центре стекло с бликом, за ним тёмный обод и полированное кольцо.
function lamp(m,x,y,z,r,amber=false){
 m.push().T(x,y,z).RZ(-PI/2);
 m.set(M.SMOOTH,amber?0x4c4844:0x151b20);m.cyl(0,-.013,0,r+.015,.039,18);
 m.set(M.METAL,0xbcc3ca);m.lathe([[r+.006,.021],[r+.003,.032],[r-.006,.034]],20);
 m.set(M.GLOSS,amber?0xf37918:0xe6e5d7);
 m.lathe([[r-.006,.033],[r*.60,.043],[0,.044]],20);
 if(!amber){
  m.set(M.CHROME,0xd3dce2);
  for(let i=-2;i<=2;i++){
   const h=Math.sqrt(r*r-.0009*i*i)*.79;
   m.box(-h,.043,i*.03-.002,h,.045,i*.03+.002,'Y')
  }
  m.set(M.EMIT,0xfffaeb,.91);m.sphere(-.031,.045,.02,.016,7,.003)
 }
 m.pop()
}

function badge(m,x,y){
 m.set(M.METAL,0xd6d9db);
 for(const d of [-1,1])m.tube([[x,y+.027,d*.116],[x+.007,y-.005,d*.034],[x+.011,y-.029,0]],.008,6);
 m.push().T(x,y,0).RZ(-PI/2);
 m.set(M.CHROME,STEEL);m.lathe([[.045,0],[.045,.007],[.036,.01]],14);m.pop()
}

function vanFace(m){
 // 3741: верхний воздухозаборник, под ним расширяющаяся книзу сетка.
 const x=2.081;
 m.set(M.SMOOTH,0x151a21);
 m.rbox(x-.015,.936,-.234,x+.006,1.052,.234,.016);
 m.set(M.METAL,0x677076);
 for(const y of [.971,1.006])m.box(x+.004,y,-.211,x+.011,y+.007,.211);
 const grille=[[.679,.424],[.902,.29],[.902,-.29],[.679,-.424]].map(([y,z])=>[x+.015,y,z]);
 m.set(M.SMOOTH,0x151a1e);face(m,grille,[1,0,0]);
 m.set(M.METAL,0x333a40);m.tube([...grille,grille[0]],.016,6);
 // Два ряда диагоналей с точным отсечением по границе решётки.
 m.set(M.METAL,0x879096);
 for(let d of [-1,1])for(let i=-12;i<=8;i++){
  const z=i*.05,b=Math.max(0,(-.421-z)/.41),t=Math.min(.219,(.421-z)/1.59);
  if(t-b>.012){
   const a=[x+.020,.681+b,d*(z+b)],h=t-b;
   m.quad(a,[0,h,d*h],[0,0,.006])
  }
 }
 for(const d of [-1,1]){
  // На фургоне подфарник именно под фарой, с небольшим сдвигом к борту.
  lamp(m,2.079,1.00,d*.54,.112);
  lamp(m,2.085,.787,d*.635,.052,true)
 }
 badge(m,2.064,1.218)
}

function jeepFace(m){
 // Решётка 469-го: две узкие чёрные прорези в окрашенном щите. Фары внутри щита.
 const x=1.899;
 for(const [y,w] of [[.887,.357],[1.087,.316]]){
  m.set(M.CARPAINT,0xb5c0c5);m.rbox(x-.03,y-.07,-w-.012,x+.004,y+.07,w+.012,.022);
  m.set(M.SMOOTH,0x11151a);m.rbox(x-.016,y-.054,-w,x+.011,y+.054,w,.021);
  m.set(M.METAL,0x41494b);
  for(let i=-8;i<=8;i++)m.box(x+.012,y-.044,i*.035-.003,x+.014,y+.044,i*.035+.003,'X')
 }
 badge(m,x+.022,1.078);
 for(const d of [-1,1]){
  lamp(m,x-.007,1.004,d*.552,.108);
  lamp(m,x-.002,.782,d*.621,.051,true);
  // Плечо крыла ниже капота, короткая его часть выступает по обе стороны щита.
  m.push().T(0,0,.703*d);
  shell(m,[[.996,.724,1.88,.172,.051],[1.059,.764,1.838,.17,.065],[1.095,.836,1.793,.128,.081]]);
  m.pop();
  m.set(M.CARPAINT,0xbac2c5);m.tube([[.76,1.036,d*.866],[1.64,1.036,d*.866],[1.794,1.008,d*.844]],.012,5);
  m.set(M.SMOOTH,0xc6580d);m.rbox(.898,1.123,d*.79-.016,.982,1.173,d*.79+.016,.015);
  // Жабры по бокам и стык откидного капота.
  m.set(M.SMOOTH,0x3e4748);
  for(let i=0;i<6;i++)m.box(1.026+i*.029,1.137,d*.775-.008,1.038+i*.029,1.235,d*.775+.008);
  m.tube([[.714,1.284,d*.753],[1.6,1.244,d*.741],[1.792,1.211,d*.679],[1.878,1.192,d*.549],[1.887,1.19,0]],.009,6)
 }
}

// Общая фурнитура. У фургона широкая рубка над передней осью, у 469-го
// стойка уходит за моторный щит, перед ней самостоятельный покатый капот.
function cabin(m,s,van,back,w){
 const bottom=van?1.31:1.324,top=van?1.855:1.832;
 const a=van?1.776:.422,b=van?-2.01:-1.715,w1=van?.876:.789,nose=van?2.011:.737;
 const lerp=(p,q,y)=>p+(q-p)*(y-bottom)/(top-bottom);
 const fore=(z,y,t)=>[lerp(nose,a,y)+t,y,z],aft=(z,y,t)=>[lerp(back,b,y)-t,y,z];
 if(van){
  shell(m,[[.862,back,2.081,w,.195],[1.045,back,2.081,w,.19],[1.197,back,2.064,w,.174],
   [1.275,back,2.045,w,.166],[bottom,back,nose,w,.145],[top,b,a,w1,.106]]);
 }else{
  shell(m,[[1.015,back,nose,w,.116],[bottom,back,nose,w,.113],[top,b,a,w1,.093]]);
  // Характерный нависающий округлый верх переднего щита и наклон от стекла к решётке.
  shell(m,[[.633,.645,1.886,.782,.088],[1.041,.639,1.887,.783,.09],
   [1.178,.58,1.878,.767,.112],[1.223,.575,1.86,.755,.14],[1.269,.568,1.722,.718,.158],
   [1.327,.569,.902,.679,.097]]);
  m.set(M.CARPAINT,PAINT);
  for(const d of [-1,1])m.tube([[.796,1.329,d*.587],[1.21,1.31,d*.556],[1.591,1.281,d*.486],[1.77,1.26,d*.388]],.009,6)
 }
 // Низкая кромка водостока и округлые скаты. На фургоне видны поперечные рёбра.
 shell(m,[[top-.012,b-.027,a+.026,w1+.023,.113],[top+.015,b-.027,a+.026,w1+.023,.114],
  [top+.02,b,a,w1,.113],[s.height-.069,b+.049,a-.051,w1-.058,.149],
  [s.height-.021,b+.128,a-.139,w1-.127,.171],[s.height,b+.255,a-.241,w1-.242,.186]],van?PAINT:0x505c60);
 if(van)for(const x of [-1.66,-1.01,-.36,.29,.94]){
  m.set(M.CARPAINT,0xd3d9db);m.tube([[x,1.885,-.87],[x,1.992,-.827],[x,2.047,-.751],[x,2.07,-.63],[x,2.07,.63],[x,2.047,.751],[x,1.992,.827],[x,1.885,.87]],.012,6)
 }
 // Один ветровой проём. Форточки стоят в дверях.
 const gh=van?.785:.701;
 pane(m,fore,[1,0,0],-gh,gh,bottom+.013,top-.039);
 for(const d of [-1,1]){
  m.set(M.SMOOTH,RUBBER);
  m.tube([fore(d*.532,bottom-.012,.032),fore(d*.31,bottom+.097,.032)],.009,5);
  m.tube([fore(d*.069,bottom+.041,.037),fore(d*.507,bottom+.139,.037)],.012,5);
  const side=(x,y,t)=>[x,y,d*(lerp(w,w1,Math.max(y,bottom))+t)];
  stripe(m,d,w,back+.128,nose-.128,van?1.078:-.014,van);
  const panes=van?[[-1.88,-1.315],[-1.26,-.467],[-.402,.333],[.612,1.824,.218]]:
   [[-1.6,-.949],[-.863,-.21],[-.136,.613,.276]];
  const base=van?1.339:1.363;
  for(const [l,r,cut] of panes){
   pane(m,side,[0,0,d],l,r,base,top-.049,cut);
   if(l<-1)for(let x=l+.12;x<r-.057;x+=.115){
    m.set(M.METAL,TRIM);m.tube([side(x,base+.009,.024),side(x,top-.06,.024)],.009,5)
   }
   if(van&&l===-1.26){
    m.set(M.SMOOTH,TRIM);m.tube([side(-.77,base,.018),side(-.77,top-.055,.018)],.012,5)
   }
  }
  m.set(M.SMOOTH,TRIM);
  const vent=van?1.412:.168;
  m.tube([side(vent,base,.017),side(vent,top-.051,.017)],.013,5);
  for(const x of (van?[-1.286,.508]:[-.892,-.174])){
   const edge=van?.935:x<-.3?.91:.58;
   m.set(M.SMOOTH,0x535e64);m.tube([side(x+.012,edge,.008),side(x,bottom,.009),side(x,top-.017,.009)],.0055,5);
   const y=van?1.229:1.294;
   m.set(M.SMOOTH,TRIM);m.rbox(x+.049,y-.015,d*(w+.021)-.014,x+.204,y+.015,d*(w+.021)+.014,.009);
   m.set(M.METAL,0xb7bdbe);m.box(x+.056,y+.005,d*(w+.03)-.011,x+.188,y+.012,d*(w+.03)+.011)
  }
  if(van){
   m.set(M.SMOOTH,0x374450);m.tube([side(.508,.935,.011),side(.54,.518,.011),side(.638,.515,.011),side(.781,.861,.011),side(1.59,.861,.011),side(1.61,1.206,.011)],.006,5);
   m.set(M.METAL,TRIM);
   for(let j=0;j<5;j++)m.box(.362,1.18+.026*j,d*w-.008,.488,1.194+.026*j,d*w+.008);
   for(const x of [1.706,-1.951])for(const y of [.916,1.259])m.rbox(x-.046,y,d*w-.022,x+.046,y+.037,d*w+.022,.01)
  }else{
   m.set(M.CARPAINT,0xbac2c5);m.tube([side(-1.61,1.008,.011),side(-.711,1.008,.011),side(-.552,.993,.011)],.016,6)
  }
  const z=d*(van?1.05:.983),x=nose-.249;
  m.set(M.METAL,TRIM);
  m.tube([side(x,1.301,0),[x-.02,1.36,z],[x-.04,1.465,z]],.013,6);
  m.rbox(x-.07,1.394,z-.065,x-.021,1.614,z+.065,.019);
  m.set(M.CHROME,0xbcc4cc);m.box(x-.074,1.404,z-.055,x-.069,1.601,z+.055,'x');
  if(van)pane(m,aft,[-1,0,0],d>0?.052:-.709,d>0?.709:-.052,1.342,1.79);
  const lamp=d*(w-.139);
  m.set(M.SMOOTH,TRIM);m.rbox(back-.036,.607,lamp-.062,back+.035,.865,lamp+.062,.01);
  m.set(M.EMIT,0xad261c,.17);m.box(back-.046,.625,lamp-.05,back-.032,.774,lamp+.05);
  m.set(M.GLOSS,0xf89b13);m.box(back-.046,.781,lamp-.05,back-.032,.852,lamp+.05)
 }
 if(van){
  m.set(M.SMOOTH,TRIM);
  m.tube([[back-.006,.55,0],[back-.006,bottom,0],aft(0,top-.013,.006)],.007,5);
  m.rbox(back-.041,1.039,.058,back-.002,1.07,.21,.01)
 }else{
  pane(m,aft,[-1,0,0],-.636,.636,1.366,1.769);
  m.set(M.METAL,TRIM);m.box(-1.915,.845,.083,-1.729,1.124,.277);
  m.push().T(-s.length/2+.114,1.04,.18).RZ(PI/2);wheel(m,true);m.pop()
 }
 const x=van?1.024:-.235,y=s.height;
 m.set(M.METAL,TRIM);m.rbox(x-.135,y-.032,-.565,x+.135,y+.044,.565,.016);
 for(const d of [-1,1]){
  const z=.367*d;
  m.set(M.GLOSS,d>0?0x165bd3:0xc52c26);m.rbox(x-.122,y+.043,z-.182,x+.122,y+.127,z+.182,.032)
 }
}

export function patrolCar(type){
 const s=models[type],van=type===0,m=new Mesh();
 const back=van?-2.09:-1.77,frontX=van?2.081:1.886,w=van?.949:.859;
 m.begin(s.key,'p');m.t=10;
 chassis(m,s,back,frontX,w,van);
 cabin(m,s,van,back,w);
 if(van)vanFace(m);else jeepFace(m);
 m.end();return m
}
// Вид из правого окна в задней части машины. Внешняя сетка непрозрачная.
// В салоне рисуем стойки и решётку в метрах относительно глаза пассажира.
export function cabWindow(type){
 const m=new Mesh(),w=type?.28:.397;
 m.begin('ppsWindow'+type,'p');m.t=10;
 m.set(M.SMOOTH,0x444e51);
 m.box(-2,.35,.42,2,1.255,.48);
 m.box(-2,1.78,.42,2,2.1,.48);
 m.box(-2,1.255,.42,-w,1.78,.48);
 m.box(w,1.255,.42,2,1.78,.48);
 m.set(M.LEATHER,0x22262a);
 m.rbox(-1.5,1.219,.352,1.5,1.27,.46,.015);
 m.rbox(-1.5,1.76,.385,1.5,1.812,.46,.013);
 for(const d of [-1,1])m.rbox(d*w-.017,1.25,.38,d*w+.017,1.79,.45,.012);
 m.set(M.METAL,0x272d32);
 for(let i=0;i<3;i++)for(const d of [-1,1]){
  const x=d*(i+.5)*.117;
  if(x<w-.02)m.tube([[x,1.256,.392],[x,1.786,.392]],.006,8)
 }
 m.set(M.METAL,0x6c767a);
 m.rbox(-.12,1.196,.34,.12,1.235,.376,.01);
 for(const x of [-.094,.094])m.sphere(x,1.213,.338,.007,6);
 m.end();return m
}
