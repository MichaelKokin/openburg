// Ось площади от колонны к арке по контурам OSM. Вдоль фасада Зимнего идёт местная ось u.
// Рабочая дистанция до фасадов 55–210 м. Декор и разбивка окон по фотографиям, приближённо.
const {sin,cos,PI,atan2,hypot}=Math, angle=atan2(.6,.8);
export default function build(K){
 const {M,rng}=K,R=rng(1829);
 const part=(name,f)=>K.part(name,m=>{m.push().RY(angle);f(m);m.pop()});
 const band=(m,x,y,w,h,z,d,c,mat=M.STONE,a=1)=>m.set(mat,c,a).box(x-w/2,y,z-d,x+w/2,y+h,z,'xXYZ',8);
 part('Брусчатка',m=>{
  m.set(M.SETTS,0x928982).box(-196,-.36,-134,190,0,158,'Y',3.3);
  // Гранитный рисунок на брусчатке. Плоскости только сверху.
  const stripe=(x,z,w,d)=>m.set(M.STONE,0xc0a79b).box(x-w/2,.002,z-d/2,x+w/2,.007,z+d/2,'Y',3);
  for(let i=-5;i<=5;i++){
   for(const a of [-.65,.65]){stripe(i*30+a,10,.48,230);stripe(0,i*30+a,295,.48)}
  }
 });
 function openings(m,x,y,h,w,z,round,trim){
  const c=R()<.33?0xd4a15b:0x26373e,lit=c!==0x26373e;
  band(m,x,y-.24,w+.55,h+.53,z+.12,.22,trim);
  band(m,x,y,w,h,z+.19,.12,c,lit?M.EMIT:M.GLOSS,lit?.53:.4);
  for(const a of [-.22,.22])band(m,x+w*a,y,.077,h,z+.21,.06,0x413830);
  band(m,x,y+h*.62,w,.107,z+.23,.07,0x453533);
  if(round){
   const line=[];for(let i=0;i<9;i++)line.push([x+(w*.5+.22)*cos(PI*i/8),y+h+.19+.61*sin(PI*i/8),z+.23]);
   m.set(M.STONE,trim).tube(line,.16,4);
  }
 }
 // Ризалиты, парные колонны, аркады, скульптуры на парапете.
 for(const [x,z,L,n,port] of [[-101,-108,23,6,1],[-70,-105.6,40,11,0],[-43.7,-109.6,13.3,4,0],[1,-101.5,76.8,20,1],[45.5,-109.2,12.4,4,0],[71.4,-104.5,40.5,11,0],[103,-108.3,24,6,1]]){
  part('Зимний дворец '+x,m=>{
   m.push().T(x,0,z);
   band(m,0,0,L+.5,21.8,0,13,0x7cb6a9,M.PLASTER);
   const bone=0xfff1cf;
   for(const y of [0,5.4,6.1,14.4,19.5,20.45,21.45]){
    band(m,0,y,L+1,y===0?.8:.36,.61,1,bone);
    if(y===5.4||y===19.5)band(m,0,y+.34,L+1,.105,.63,.24,0xffe6b1,M.EMIT,1.3);
   }
   for(let j=0;j<n;j++){
    const u=L*((j+.5)/n-.5),front=port&&Math.abs(u)<6.5;
    openings(m,u,front?.12:1,front?4.8:3.3,front?3.12:1.75,0,1,bone);
    openings(m,u,7.44,4.87,2.12,0,j%2,bone);
    openings(m,u,15.2,2.7,1.81,0,0,bone);
    const a=u+L/n*.5;
    if(port||j%3===0){
     for(const dx of (j%3===1?[0]:[-.33,.33])){
      m.push().T(a+dx,5.88,.41);
      m.set(M.STONE,bone).lathe([[.48,0],[.47,.74],[.33,.9],[.285,12.55],[.56,12.94],[.56,13.5]],7);m.pop();
     }
     m.push().T(a,21.74,.07);
     m.set(M.STONE,0x848475).lathe([[.49,0],[.45,.37],[.36,.5],[.23,1.56],[.44,1.94],[.18,2.18],[.27,2.56],[0,2.75]],6);m.pop();
    }
   }
   if(x===1){
    for(let i=0;i<5;i++)band(m,0,21.5+i*.53,23-i*4,.6,.8,4,bone);
    m.set(M.GOLD,0xf2bb43).sphere(0,22.9,1,1.23,8,1.44);
    m.set(M.METAL,0x474036).box(-.09,24,0,.09,32,.2);
    for(const [i,c] of [0xfff5dc,0x34659b,0xc04432].entries())band(m,1.8,31.29-i*.71,3.54,.71,.18,.09,c,M.SMOOTH);
   }
   m.pop();
  })
 }
 function wing(x,z,X,Z,n,columns=false){
  const w=hypot(X-x,Z-z);
  part('Фасад '+x+','+z,m=>{
   m.push().T(x,0,z).RY(atan2(z-Z,X-x));
   band(m,w/2,0,w+.55,21.7,0,18,0xedc281,M.PLASTER);
   for(const y of [.15,5.7,13.9,19.8,20.8]){
    band(m,w/2,y,w+.44,.43,.52,.9,0xf9e7ca);
    if(y===19.8)band(m,w/2,y+.46,w,.13,.56,.27,0xffd18a,M.EMIT,1.05);
   }
   for(let i=0;i<n;i++){
    const u=w*(i+.5)/n;
    for(const [y,h] of [[1.1,3.2],[7.25,4.25],[15.4,2.9]])openings(m,u,y,h,1.67,0,columns&&y===7.25,0xf3dcba);
    if(columns){m.push().T(u-w/n*.5,6.1,.69);m.set(M.STONE,0xf7ebdb).lathe([[.61,0],[.62,.65],[.42,.84],[.36,12.72],[.64,13.12],[.64,13.56]],6);m.pop()}
   }
   m.pop()
  })
 }
 const wings=[[[-139,48],[-92,69],[-61,108],[-43,121],[-22,129],[-10.6,130.3]],[[10.6,130.5],[32.7,125.9],[51.2,115.3],[58.6,108.6],[82.6,77.2],[105.6,47.5],[181.5,46.9]]];
 for(const row of wings)for(let i=1;i<row.length;i++){
  const [x,z]=row[i-1],[X,Z]=row[i];wing(X,Z,x,z,Math.round(hypot(X-x,Z-z)/3.48),Math.abs(x)<60)
 }
 wing(124,-108,124,39,36,true);wing(-161,41,-161,-95,35);
 part('Арка Главного штаба',m=>{
  m.push().T(0,0,130.4).RY(PI);
  for(const a of [-1,1])band(m,a*9.15,0,3.95,21,0,10,0xefd2a1);
  band(m,0,16.9,22,6.6,0,10,0xdbae79);
  for(let j=-14;j<=14;j++){
   const x=j*.5,y=10+Math.sqrt(51-x*x);band(m,x,y,.53,17.4-y,.02,10,0xecc88a)
  }
  for(const d of [0,2,4,6,8,10]){
   const line=[];for(let i=0;i<=24;i++)line.push([7.24*cos(PI*i/24),10+7.24*sin(PI*i/24),.32-d]);
   m.set(M.STONE,0xffe6c6).tube(line,.42,6);
  }
  for(const y of [19.9,21,22.8])band(m,0,y,22.6,.59,.78,11,0xffe6c6);
  for(let i=-5;i<=5;i+=2){
   m.push().T(i*1.35,23.5,-1.7);
   m.set(M.METAL,0x3c453a).sphere(0,1.4,0,.82,8,1.12);
   m.tube([[0,1.52,0],[0,2.75,.39],[.1,2.68,1]],.41,6);
   for(const s of [-1,1])m.tube([[s*.52,0,-.8],[s*.45,1.5,0],[s*.5,1.43,1.13]],.15,4);
   m.pop()
  }
  m.set(M.METAL,0x39443e).lathe([[1.1,23.4],[.72,26],[.34,27],[.77,27.7],[.3,28.2],[.38,29],[0,29.3]],8);
  for(const s of [-1,1])m.tube([[0,27,0],[1.2*s,28,-1],[2.5*s,29,-1.5]],.34,6);
  m.pop();
 });
 part('Александровская колонна',m=>{
  for(const [y,h,w,c] of [[0,1,10.2,0x705349],[1,1.5,8.5,0x5b463e],[2.5,5.2,7.2,0x473e31],[7.7,.74,8.1,0x826455],[8.44,1.32,6.8,0x584738]]){
   m.set(M.STONE,c).box(-w/2,y,-w/2,w/2,y+h,w/2,'xXZzY',2)
  }
  m.set(M.METAL,0x5b5546).lathe([[2.61,9.76],[2.65,10.1],[2.08,11],[1.94,11.38]],16);
  m.set(M.STONE,0xb46a51).lathe([[1.84,11.26],[1.75,22],[1.59,36.75]],24);
  m.set(M.METAL,0x534c3e).lathe([[1.72,36.7],[1.97,37.7],[2.52,38.2],[2.52,38.8],[1.55,39],[1.45,40.6],[0,41]],16);
  m.sphere(0,41.27,0,1.08,12);
  m.lathe([[.8,41.75],[.69,43],[.37,44.5],[.54,45],[.22,45.21],[.33,45.81],[0,46]],9);
  for(const s of [-1,1])m.tube([[0,44.2,-.25],[s*.58,45,-.66],[s*1.07,45.7,-1.33]],.29,5);
  m.tube([[.81,42.4,.11],[1.36,47.5,.1]],.095,7);m.tube([[.25,46.31,.1],[2.2,46.07,.1]],.096,7);
  for(const a of [0,PI/2,PI,PI*1.5]){
   m.push().RY(a);m.set(M.METAL,0x403a37);
   for(let i=-20;i<=20;i++)m.box(i*.4-.04,0,8,i*.4+.04,1.55,8.08);
   band(m,0,1.32,16,.12,8.1,.12,0x534438,M.METAL);m.pop();
  }
 });
 part('Фонари',m=>{
  m.push().RY(-angle);
  for(const [x,z] of K.topo.lamps){
   if(hypot(x,z)>147)continue;
   m.push().T(x,0,z);
   m.set(M.METAL,0x302d28).lathe([[.46,0],[.44,.36],[.24,.7],[.16,1.1],[.08,6.3],[.22,6.55],[0,6.7]],8);
   for(const dx of [-.92,0,.92]){
    const h=dx?6.48:7.25;
    m.set(M.METAL,0x383a35).tube([[0,5.76,0],[dx,6.07,0],[dx,h,0]],.069,5);
    m.push().T(dx,h,0);
    m.set(M.EMIT,0xffdea2,3).lathe([[.16,0],[.32,.68],[.14,.86]],6);
    m.set(M.METAL,0x383a35).lathe([[.38,.68],[.12,.92],[0,1.1]],6);m.pop()
   }
   m.light(0,6.4,0,0xffc486,9,.31);m.pop();
  }
  m.pop()
 });
}
