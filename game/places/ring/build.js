// Вымышленный подвал на Васильевском. Догадка — планировка, отделка и инвентарь.
// С улицей Репина совпадает только подложка. Координаты и вход остаются прежними.
export default function build(K){
 const {M}=K,X=87.5,Z=-61,Y=-3.2,P=(x,z)=>[X+x,Z+z];
 // Сетка света в телефоне и в браузере должна совпадать до вершины.
 let seed=341;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 K.room({id:'club',n:'Зал',x0:X-5.77,x1:X+5.77,z0:Z-6.25,z1:Z+6.25,y:Y,h:3.09,
  wall:{m:M.CONCRETE,c:0xc2bca8,low:{h:1.55,c:0x52766d,m:M.CONCRETE},base:0x3a3930},
  floor:{m:M.CONCRETE,c:0x625448},ceil:{m:M.CONCRETE,c:0x837f74},snd:'hall'});
 K.in('club',m=>{
  m.push().T(X,Y,Z);
  const box=(c,x,y,z,w,h,d,k=M.METAL)=>m.set(k,c).box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,'xXyYzZ',.48);
  const cord=(a,b,r,c,mat=M.METAL)=>m.set(mat,c).tube([a,b],r,7);
  const pad=(c,x,y,z,w,h,d,r)=>m.set(M.LEATHER,c).rbox(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,r);
  // Сколы краски, влажные пятна и кирпич под штукатуркой. Неровный край и общий рисунок кладки.
  function scar(x,y,z,w,h,mat,c,n){
   m.set(mat,c);
   const v=(a,b)=>m.v(a,b,z,0,0,1,a,b),mid=v(x,y);
   for(let j=0;j<n;j++){
    const a=6.283*j/n,l=.57+.49*rnd();
    v(x+w*l*Math.cos(a),y+h*l*Math.sin(a));
    m.tri(mid,mid+1+j,mid+1+(j+1)%n)
   }
  }
  for(const [x,z,r,L] of [[0,-6.25,0,11.54],[0,6.25,Math.PI,11.54],[-5.77,0,Math.PI/2,12.5],[5.77,0,-Math.PI/2,12.5]]){
   m.push().T(x,0,z).RY(r);
   box(0x2d514c,0,1.52,.003,L,.045,.009,M.PLASTER);
   for(let i=0;i<39;i++){
    const u=(rnd()-.5)*(L-1.08),v=i<10?.17+rnd()*.31:i<23?.72+rnd()*1.7:2.9-rnd()*.27;
    const w=.04+rnd()**2*.46,h=.025+rnd()**2*.22;
    scar(u,v,.013,w,h,M.CONCRETE,v<1.53?0x405e56:0xa69f8c,23);
    if(i%3===0)scar(u,v,.018,w*.77,h*.71,i%6===0?M.BRICK:M.PLASTER,i%6===0?0x986551:0xb1a692,21);
    for(let j=0;j<4;j++)scar(u+(rnd()-.5)*w*2,v+(rnd()-.5)*h*2,.021,.013+rnd()*.025,.006+rnd()*.013,M.PLASTER,v<1.55?0x9c9982:0x8e8475,6)
   }
   for(const u of [-4.6,-2.14,3.8]){
    let a=u,b=3.08;
    for(let i=0;i<11;i++){
     const v=a+.145*(rnd()-.5),t=b-.055-rnd()*.075;
     m.set(M.SMOOTH,0x645f52).quad([a,b,.026],[v-a,t-b,0],[.008,0,0]);a=v;b=t
    }
   }
   m.pop()
  }
  // Длинные половицы, перетёртая суриковая краска. Матовая поверхность.
  for(let i=0;i<62;i++){
   const z=-6.25+(i+.5)*12.5/62;
   const joint=(rnd()-.5)*6.7;
   for(const [a,b] of [[-5.76,joint],[joint+.008,5.76]]){
    const c=[0x76513f,0x805a46,0x845d49,0x795442,0x795140][Math.floor(rnd()*5)];
    m.set(M.CONCRETE,c).quad([a,.006,z+.098],[b-a,0,0],[0,0,-.196],.68);
    for(let j=0;j<5;j++)m.set(M.WOOD,j%2?0x926d52:0x674737).quad([a+rnd()*(b-a-.58),.009,z+.075-.14*rnd()],[.05+.5*rnd(),0,0],[0,0,-.003-.012*rnd()])
   }
  }
  // Низкий ринг. Дощатый борт, вытертый брезент, заплаты, просевшие канаты.
  box(0x463a32,0,0,-2.61,5.75,.185,5.8,M.WOOD);
  box(0x556869,0,.183,-2.61,5.7,.031,5.75,M.CONCRETE);
  box(0x313d39,0,.051,.292,5.74,.148,.014,M.LEATHER);
  for(let i=0;i<19;i++)box(0x988874,-2.76+i*.304,.156,.302,.017,.017,.011);
  m.push().T(0,.217,-2.61).RX(-Math.PI/2);
  for(let i=0;i<78;i++){
   const x=(rnd()-.5)*4.65,z=(rnd()-.5)*4.7;
   scar(x,z,.001+.00027*(i%9),.025+rnd()*.26,.03+rnd()*.16,M.CONCRETE,i%2?0x606f6b:0x4d605f,17)
  }
  for(let i=0;i<133;i++){
   const x=(rnd()-.5)*4.74,y=(rnd()-.5)*4.7;
   m.set(M.CONCRETE,i%2?0x859184:0x374b4c).quad([x,y,.006],[.03+rnd()*.113,(rnd()-.5)*.24,0],[0,.008,0])
  }
  for(const [x,y] of [[1.63,-1.47],[-.81,1.7],[-2.25,-2.13]]){
   m.set(M.LEATHER,0x7d8072).quad([x,y,.008],[.34,0,0],[0,.21,0]);
   for(let i=0;i<12;i++)for(const e of [0,.205])m.set(M.WOOD,0x403f34).quad([x+i*.028,y+e,.011],[.015,0,0],[0,.006,0])
  }
  m.pop();
  const levels=[.62,.935,1.245,1.53];
  for(const s of [-1,1]){
   for(const z of [-5.2,.02]){
    const c=(z<0)===(s<0)?0x843328:0x374d68;
    cord([s*2.58,.2,z],[s*2.58,1.75,z],.068,0x343936);
    pad(c,s*2.58,.46,z,.298,1.18,.295,.061);
    for(const y of [.51,1.45])box(0xc0ad8e,s*2.58,y,z,.306,.054,.299,M.LEATHER)
   }
  }
  for(const [j,c] of [0x395571,0xaaa18a,0xcac0a6,0x9a3c30].entries()){
   const y=levels[j];
   function rope(x,z,X,Z){
    const p=t=>[x+(X-x)*t,y-.066*(1-Math.abs(2*t-1)),z+(Z-z)*t];
    m.set(M.LEATHER,c).tube([p(0),p(.5),p(1)],.024,8);
    for(const t of [.064,.287,.726,.93])cord(p(t),p(t+.019),.0275,0xa7a289,M.LEATHER)
   }
   for(const s of [-1,1])rope(s*2.58,-5.24,s*2.58,.04);
   rope(-2.58,-5.2,2.58,-5.2);rope(-2.58,.02,1.37,.02)
  }
  for(const x of [-1.52,.52,1.37])cord([x,.57,.02],[x,1.53,.02],.021,0xb7af97,M.LEATHER);
  // Балки со старой проводкой. Одна из люминесцентных трубок погасла.
  for(const z of [-4.35,-1.73,2.31,4.87]){
   box(0x696656,0,2.81,z,11.52,.27,.25,M.CONCRETE);
   cord([-5.72,2.912,z+.144],[5.72,2.912,z+.144],.016,0x3d3a33);
   const x=z<-3?1.45:z<0?-.63:z<3?-.46:2.65;
   box(0x565849,x,2.704,z,1.73,.11,.265);
   for(const off of [-.079,.079]){
    const dead=z<-3&&off<0;
    cord([x-.78,2.676,z+off],[x+.78,2.676,z+off],.028,dead?0x908d80:0xfff6d5,dead?M.SMOOTH:M.EMIT)
   }
   m.light(x,2.54,z,z<0?0xeaf0df:0xffd5a5,z<-3?3.5:z<0?7.2:5.7,.2)
  }
  // Отопление и закрашенные подвальные рамы.
  for(const x of [-5.47,-5.2,4.99]){
   cord([x,2.677,-6.22],[x,2.677,6.22],.073,0x764b39);
   for(const z of [-4.1,-.8,2.6,4.47])cord([x,2.677,z],[x,2.677,z+.07],.09,0x494435)
  }
  for(const x of [-4.38,4.94]){
   cord([x,.1,-6.081],[x,3.066,-6.081],.055,0x56564c);
   for(const y of [.46,1.53,2.72])cord([x,y,-6.081],[x,y+.065,-6.081],.074,0x453e30)
  }
  for(const z of [-3.23,.32,3.75]){
   const x=-5.66;
   box(0x323736,x,1.98,z,.138,.651,2.01,M.WOOD);
   box(0xb3cad1,x+.069,2.04,z,.028,.495,1.86,M.EMIT);
   for(let i=-4;i<=4;i++)box(0x303433,x+.101,2,z+.211*i,.038,.594,.021);
   box(0x282e29,x+.09,2.269,z,.05,.024,1.898);
   box(0x928979,x+.085,1.949,z,.29,.058,2.12,M.CONCRETE);
   m.light(x+.66,2.26,z,0xa5ccff,4.65,.24);
   for(let i=-6;i<=6;i++)box(0xb2a58b,x+.12,.29,z+.102*i,.161,.64,.079,M.PLASTER);
   for(const y of [.32,.853])cord([x+.12,y,z-.8],[x+.12,y,z+.8],.032,0x807861)
  }
  // Шведские стенки, неровные крючки и длинные лавки на сварных ножках.
  for(const a of [-4.1,-2.87,-1.64]){
   for(const s of [-1,1])box(0x79543b,5.61,.12,a+s*.565,.157,2.48,.074,M.WOOD);
   for(let i=0;i<11;i++)cord([5.56,.33+i*.206,a-.57],[5.56,.33+i*.206,a+.57],.023,0xb08359,M.WOOD)
  }
  for(const x of [-4.48,4.49]){
   for(const z of [-3,-1.1,.42]){
    for(const u of [-.154,.154])box(0x383934,x+u,0,z,.037,.396,.043);
    box(0x383934,x,.386,z,.41,.026,.037)
   }
   for(const s of [-1,1])box(s<0?0x896042:0x976749,x+s*.108,.412,-1.29,.201,.052,3.94,M.WOOD)
  }
  for(let i=0;i<6;i++){
   const x=-4.85+i*.48;
   box(0x343f39,x,.079,5.89,.478,1.77,.59);
   box(i===1?0x745d4d:i%2?0x55625a:0x617067,x,.15,5.574,.456,1.665,.052);
   for(const y of [1.56,1.61,1.66,.28,.33])box(0x262925,x,y,5.54,.28,.013,.022);
   box(0x6a5a46,x-.151,.87,5.519,.041,.108,.055)
  }
  // Перчатки и скакалка на лавке у тренера.
  for(const x of [-2.64,-1.46])for(const z of [3.04,3.31])box(0x353934,x,0,z,.05,.465,.05);
  for(let i=0;i<3;i++)box(0x91694d,-2.04,.46,3+i*.16,1.84,.05,.15,M.WOOD);
  const line=[];
  for(let i=0;i<38;i++)line.push([-2.56+.255*Math.sin(i*.286),.525+.002*i,3.184+.142*Math.cos(i*.286)]);
  m.set(M.LEATHER,0x312c29).tube(line,.009,5);
  for(const a of [line[0],line.at(-1)])cord(a,[a[0]+.095,a[1]+.025,a[2]-.069],.021,0x953328,M.WOOD);
  // Настенные часы, механический гонг и дверь на лестницу.
  m.push().T(2.16,0,0);
  m.push().T(.14,2.213,-6.122).RX(Math.PI/2);
  m.set(M.METAL,0x282b27).lathe([[.3,0],[.3,.061],[0,.061]],26);
  m.set(M.SMOOTH,0xd7cfb1).lathe([[.265,.062],[.265,.07],[0,.07]],26);m.pop();
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;box(0x272721,.14+.226*Math.sin(a),2.186+.225*Math.cos(a),-6.038,.017,.047,.016)
  }
  cord([.14,2.213,-6.015],[.28,2.324,-6.015],.014,0x261f20);
  cord([.14,2.213,-6.005],[-.072,2.169,-6.005],.009,0x822d23);
  m.pop();
  m.push().T(1.11,1.87,5.99).RX(-Math.PI/2);m.set(M.COPPER,0x8a603e).lathe([[.18,0],[.16,.045],[.07,.103],[0,.103]],21);m.pop();
  box(0x384943,0,0,6.135,1.55,2.13,.09,M.PLANK);
  box(0x734937,.5,.92,6.05,.23,.047,.09,M.COPPER);
  box(0x1c4934,0,2.24,6.07,1.1,.29,.069);
  m.pop()
 });
 K.text('БОКС',P(-2.56,-6.19),1.85,.54,{c:0x863124,flat:1,dz:.035});
 K.text('ВЫХОД',P(0,6.17),2.27,.21,{c:0xd9e6c6,lit:.6,dz:.266});
 for(const x of [0,2.24,3.85])K.block(X+x-.26,Z+2.05,X+x+.26,Z+2.57,Y,Y+1.93);
}
