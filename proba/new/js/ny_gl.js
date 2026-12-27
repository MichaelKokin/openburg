// ─── Праздничный город: рисовальщик. Свои варианты шейдеров собираются при первом включении; ───
// пока праздник выключен, ни один из них не работает и обычный кадр не меняется.
import {Renderer,OD} from './render.js';import * as SH from './shaders.js';import {PV,PF} from './shaders_people.js';import {seen} from './venues.js';import {four} from './astc.js';
const {min,max,hypot,sqrt,abs}=Math,RP=Renderer.prototype,NL=10;
// мигание: целая часть фазы — рисунок (RITM в ny_kit.js), дробная — место в волне. Всё медленно и мягко
const BLINK=`float nyB(float ph,float t){float k=floor(ph+.0005),f=fract(ph+.0005);if(k<.5)return 1.;if(k<1.5){float s=.5+.5*sin(6.28318*(t*.13-f));return .42+.68*s*s*(3.-2.*s);}if(k<2.5)return .5+.6*pow(.5+.5*sin(t*(.55+f*.8)+f*97.),1.6);if(k<3.5){float s=smoothstep(-.35,.35,sin(t*.8));return .28+.85*(f<.5?s:1.-s);}if(k<4.5)return .82+.16*sin(t*9.+f*50.)*sin(t*5.3+f*31.)+.06*sin(t*23.+f*9.);if(k<5.5)return .3+1.1*fract(sin(floor(t*24.)*12.99+f*78.2)*43758.5);float d=fract(t*.32-f);return .18+1.5*exp(-d*7.);}
`;
const LIGHT=BLINK+`uniform vec4 uNP[${NL}];uniform vec4 uNC[${NL}];uniform int uNN;
vec3 nyO(vec4 P,vec4 C,vec3 p,vec3 n){vec3 l=P.xyz-p;float d2=dot(l,l),R=P.w;if(d2>R*R)return vec3(0.);float w=1.-d2/(R*R),d=sqrt(d2);return C.rgb*(w*w)*(.42+.58*dot(n,l)/(d+.05))/(d2*.55+.55);}
vec3 nyL(vec3 p,vec3 n){vec3 s=vec3(0.);${SH.kazh(NL,'uNN',i=>`s+=nyO(uNP[${i}],uNC[${i}],p,n);`)}return max(s,0.);}
`;
// новые материалы (номера — N в ny_kit.js)
const MATS=`else if(M==90){// хвоя: лапа с боковыми веточками, иголки рисуются по месту
 float ns=step(2.,vU.y),nl=vC.a*.2+.01,ax=abs(vU.x),sd=vU.x>0.?1.:0.,dy=.105,v0=vU.y-ns*4.;float y0=v0-ax*.78+sd*dy*.5,k=floor(y0/dy+.5),di=(y0-k*dy)*.79,s=ax*1.27,yk=(k-sd*.5)*dy;float lm=mix(.50,.07,clamp(yk,0.,1.))*(.72+.5*h21(vec2(k,sd*7.+vC.r*90.)))*smoothstep(-.12,.10,yk);
 float np=nl*.20,q1=(s-abs(di)*1.15)/np,q2=(v0-ax*1.15)/np,fw=max(fwidth(q1),fwidth(q2))*.5+.001,ln=smoothstep(.30,1.1,fw);float a1=step(s,lm+nl*.6)*step(abs(di),nl*(1.-.55*smoothstep(lm*.6,lm+nl,s)))*step(.0,yk+.03)*step(yk,.97),a2=step(ax,nl*(1.-.4*v0))*step(v0,.99);
 float n1=mix(smoothstep(.70,.34,abs(fract(q1)-.5)*2.),.80,ln),n2=mix(smoothstep(.70,.34,abs(fract(q2)-.5)*2.),.80,ln);float tw=max(step(ax,.008*(1.2-v0)+.002),step(abs(di),.005)*step(s,lm));leafA=max(max(a1*n1,a2*n2),tw);
#ifdef CHEAP
 if(leafA<.4)discard;leafA=1.;
#else
 if(uA2<.5?leafA<.5:leafA<.05)discard;
#endif
 float tp=smoothstep(.55,1.,max(v0,s/max(lm,.02)*.9));col*=(.62+.75*h21(floor(vec2(q1,k*3.+sd)))*(1.-ln)+.37*ln)*mix(1.,1.45,tp);col=mix(col,vec3(.10,.055,.03),tw*.8*(1.-ln));rough=.62;
 float op=smoothstep(.05,.22,sk)*uSnow*(1.-uIn)*(1.-ns);if(op>.01){float z=fbm(vP.xz*3.1+vP.y*2.3)+.30*(vn(vP.xz*23.+vP.y*9.)-.5);float sn=smoothstep(.52,.68,z+.24*(Ng.y-.5)-.24*tp-.04)*op;col=mix(col,vec3(.60,.65,.73),sn*.85);}trans=col*vec3(.5,.6,.35)*.4;}
else if(M==91||M==97){vec2 q=abs(Ng.y)>.45?vP.xz:vec2(vP.x+vP.z,vP.y);if(M==97){float e=length(vec2((vU.x-.5)*2.1,(vU.y-.5)*2.05)*vec2(1.+.18*step(.55,vU.y),1.));leafA=smoothstep(1.,.62,e)*vC.a;
#ifdef CHEAP
  discard;
#endif
  if(uA2<.5?leafA<h21(gl_FragCoord.xy)*.9+.05:leafA<.04)discard;}
 float a=vn(q*7.),b=vn(q*31.+5.);col*=.90+.09*a+.05*b;
#ifndef CHEAP
 if(dist<26.){float e=.03;vec2 g=vec2(vn(q*7.+vec2(e*7.,0.))-a,vn(q*7.+vec2(0.,e*7.))-a)*2.2+vec2(vn(q*31.+vec2(.4,5.))-b,vn(q*31.+vec2(0.,5.4))-b)*.55;N=normalize(N-(abs(Ng.y)>.45?vec3(g.x,0.,g.y):vec3(g.x*.7,g.y,g.x*.7))*.5);}
 if(dist<14.){vec2 c=q*150.;float g=h21(floor(c)+floor(V.xz*23.)*.37),f=length(fract(c)-.5);emD=(art*1.3+uSkyA*sk*.4)*step(.9965,g)*smoothstep(.5,.1,f)*smoothstep(11.,3.,dist)*2.6;}
#endif
 rough=.82;trans=col*vec3(.16,.19,.24);}
else if(M==92){float v=vU.y*260.,id=floor(v),r=h11(id*.731+3.),fw=fwidth(v);float ln=smoothstep(.35,1.2,fw);float a=mix(step(abs(fract(v)-.5),.27),.5,ln)*step(abs(vU.x),mix(.45+.55*r,.8,ln));a=max(a,step(abs(vU.x),.06));leafA=a;if(a<.35)discard;N=normalize(N+(vec3(r,h11(id+9.),h11(id+21.))-.5)*1.5);met=1.;rough=.24;float g=h11(id+floor(dot(V,vec3(31.,17.,23.)))*7.);emD=(art*2.+vec3(.01))*col*step(.90,g)*2.2*(1.-ln*.6);}
else if(M==94){emD=col*vU.y*nyB(vU.x,uT);col*=.25;rough=.15;coat=.4;}
else if(M==95){rough=.06;coat=1.;N=normalize(N+(vec3(vn(vP.xy*40.),vn(vP.yz*40.+7.),vn(vP.xz*40.+3.))-.5)*.5);float nv=1.-abs(dot(N,V));trans=col*(.6+1.6*nv);emD=col*(art*.55+uSkyA*sk*.5)*(.35+1.3*nv*nv);col*=.45+.3*nv;}
else if(M==96){// ёлочный шар: зеркало с огоньками гирлянды
 met=1.;rough=.11;if(vC.a<.75){float b=step(abs(fract(vU.y*9.)-.5),.2);col=mix(col,vec3(.85,.82,.74),b);rough=mix(rough,.4,b);}
#ifndef CHEAP
 vec3 R=reflect(-V,N);vec2 g=vec2(atan(R.z,R.x)*3.2,R.y*5.),gi=floor(g),gf=fract(g)-.5;float r=h21(gi+floor(vC.r*40.));gf-=(vec2(h21(gi+3.),h21(gi+8.))-.5)*.5;float s=smoothstep(.20,.03,length(gf))*step(.55,r);emD=(vec3(1.,.72,.38)*.5+col*.5)*s*(.35+.65*nyB(2.+r*.99,uT))*.85*mix(1.,.25,smoothstep(.0,1.2,uSunC.r))+col*art*.25;
#endif
}
`;
// окна квартир: гирлянды по раме, ёлки за стеклом, горит чаще обычного. p — метры от середины низа окна, w,h — проём, q — клетка
const OKNA=`
vec3 nyRG(float i){i=mod(i,5.);return i<1.?vec3(1.,.10,.04):i<2.?vec3(1.,.62,.14):i<3.?vec3(.12,.85,.22):i<4.?vec3(.12,.30,1.):vec3(1.,.55,.15);}
float nyTri(vec2 p,float h,float w){float y=p.y/h;if(y<0.||y>1.)return 0.;float e=w*(1.-y)*(.74+.26*(1.-fract(y*4.2)))+.012;return smoothstep(.012,-.012,abs(p.x)-e);}
vec3 nyWin(vec3 r,vec2 p,float w,float h,float s,float lit,float t){float a=h11(s*91.7+.3);if(a>.52)return r;vec3 g=vec3(0.);
 if(a<.24){// ёлка в глубине комнаты
  vec2 q=p-vec2((h11(s*13.)-.5)*w*.42,.02);float H=min(h*.80,1.75),k=nyTri(q,H,H*.36);r=mix(r,vec3(.012,.028,.012)+r*.10,k*.94);if(k>.01){vec2 c=q/vec2(.105,.115);c.x+=.5*mod(floor(c.y),2.);vec2 i=floor(c),f=fract(c)-.5;float u=h21(i+s*7.);f-=(vec2(h21(i+2.),h21(i+5.))-.5)*.4;g+=nyRG(floor(u*37.))*smoothstep(.24,.0,length(f))*step(.34,u)*(.3+.9*nyB(2.+u*.99,t))*k;}float st=length((q-vec2(0.,H+.03))*vec2(1.,1.));g+=vec3(1.,.55,.2)*smoothstep(.07,.0,st)*1.3;}
 else if(a<.40){// гирлянда по раме
  float dx=w*.5-abs(p.x)-.07,dy=min(p.y-.07,h-.09-p.y),d=min(dx,dy),L=dx<dy?p.y:p.x;float c=L/.12,i=floor(c);float e=length(vec2((fract(c)-.5)*.12,d));g+=(a<.32?vec3(1.,.66,.28):nyRG(i+floor(s*9.)))*(smoothstep(.030,.004,e)*1.7+.10*exp(-e*e*160.))*(.3+.8*nyB(1.+fract(i*.09)*.99,t));}
 else if(a<.47){// занавес из огоньков
  vec2 c=vec2(p.x/.17,(h-p.y)/.105);vec2 i=floor(c),f=(fract(c)-.5)*vec2(.17,.105);float n=floor(h/.105*(.55+.4*h21(vec2(i.x,s*5.))));g+=vec3(1.,.70,.36)*smoothstep(.022,.003,length(f))*step(i.y,n)*1.5*(.3+.8*nyB(6.+fract(i.y/14.+h11(i.x+s))*.99,t));}
 else{// бумажная снежинка на стекле
  vec2 q=p-vec2((h11(s*17.)-.5)*w*.3,h*.62);float l=length(q)/.16,an=atan(q.y,q.x);float k=step(l,1.)*step(.32,abs(sin(an*6.)*.7+.35*sin(l*17.)))*step(.12,l);r=mix(r,vec3(.80,.82,.86)*(.10+lit*.35)+r*.2,k*.8);}
 return r+g*1.15;}
`;
const rep=(f,a,b,q)=>{if(!f.includes(a)){console.warn('праздник: в шейдере не нашлось '+q);return f}return f.replace(a,b)};
function world(f){f=rep(f,'vec3 fog(vec3 c,vec3 p){',LIGHT+'vec3 fog(vec3 c,vec3 p){','дымка');f=rep(f,'else if(M==34){',MATS+'else if(M==34){','металл');f=rep(f,'vec3 E=art*md;','vec3 E=art*md+nyL(vP,N);','свет');f=rep(f,'if(uSnow>.01&&Ng.y>.45&&sk>.05&&M!=19','if(uSnow>.01&&Ng.y>.45&&sk>.002&&M<90&&M!=19','снег');f=rep(f,'if(uWet>.01&&up>.85','if(uWet>.01&&M<90&&up>.85','лужи');
 // зимой на деревьях одни ветки: в глубине кроны листья тоже опали
 f=rep(f,'vec3 tint=lin(vC.rgb)*4.6;','if(uSnow>.5&&uIn<.5&&(gr>.05||vU.y>1.))discard;vec3 tint=lin(vC.rgb)*4.6;','листва');
 // во дворах-колодцах неба мало, а снег лежит; лицо Маяковского чистое: снег только на темени и плечах
 f=rep(f,'float sn=smoothstep(.45,.75,Ng.y)*open*uSnow;','float dvor=(step(96.4,vP.x)*step(vP.x,110.1)*step(-38.7,vP.z)*step(vP.z,-24.6)+step(243.2,vP.x)*step(vP.x,266.)*step(30.3,vP.z)*step(vP.z,40.3))*step(-.1,vP.y)*(1.-uIn);float sn=smoothstep(.45,.75,Ng.y)*max(open,dvor*smoothstep(.002,.02,sk))*uSnow;if(vP.y>4.55&&vP.y<5.46&&distance(vP.xz,vec2(-17.,19.6))<.85)sn=0.;','дворы');
 // снега больше: у домов и на крышах лежит плотно, на проезжей части — колеи
 f=rep(f,'sn*=trod;','trod=max(trod,(vP.y<.3?mix(.62,.34*smoothstep(.30,.62,nz+.12*sin(vP.z*2.6)),road):1.)*max(smoothstep(.02,.14,sk),dvor));sn*=trod;','следы');
 f=rep(f,'// комнаты за окнами',OKNA+'// комнаты за окнами','окна');
 if(f.includes('r*=.78+.22*smoothstep(0.,.10,q0);}'))f=f.replace('r*=.78+.22*smoothstep(0.,.10,q0);}','r=nyWin(r,p+o*.12,w,h,s.z*3.7+s.x,lit,uT);r*=.78+.22*smoothstep(0.,.10,q0);}');
 f=f.replace(' em=r;col=vec3(.01);rough=.05;coat=1.;',' if(shop<.5)r=nyWin(r,vU,1.15,1.9,fract(s.x*3.1+s.y*7.7+s.z),lit,uT);em=r;col=vec3(.01);rough=.05;coat=1.;');
 return f}
const people=f=>rep(rep(f,'vec3 fog(vec3 c,vec3 p){',LIGHT+'vec3 fog(vec3 c,vec3 p){','дымка людей'),'+uDj2*(','+nyL(vP,N)*1.05+uDj2*(','свет людей');
const GV=SH.HEAD+BLINK+`layout(location=0)in vec4 aA;layout(location=1)in vec4 aB;uniform mat4 uVP;uniform vec3 uCam,uRt,uUp;uniform float uT,uPx,uFog,uFar;out vec2 vU;out vec3 vC;out float vK;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vU=q;float d=distance(aA.xyz,uCam),r=aA.w,R=max(r,d*uPx*2.6);vK=clamp((R-r)/r,0.,1.);vC=aB.rgb*(uFar>.5?1.:nyB(aB.a,uT))*pow(r/R,1.35)*exp(-d*uFog*.8)*smoothstep(.12,.7,d);vec3 p=aA.xyz+normalize(uCam-aA.xyz)*min(.05,d*.2)+(uRt*q.x+uUp*q.y)*R;gl_Position=uVP*vec4(p-uCam,1.);if(uFar>.5)gl_Position.z=min(gl_Position.z,gl_Position.w*.99999);}`;
const GF=SH.HEAD+`in vec2 vU;in vec3 vC;in float vK;out vec4 o;void main(){float r=length(vU);if(r>1.)discard;float g=(exp(-r*r*5.5)-.0041)*.17+exp(-r*r*46.)*.9;float f=(exp(-r*r*7.)-.0009)*1.1;o=vec4(vC*mix(g,f,vK),0.);}`;
// снег хлопьями: у фонарей и гирлянд каждая снежинка светлее
const SV=SH.HEAD+`layout(location=0)in vec4 aA;uniform mat4 uVP;uniform vec3 uCam,uRt,uUp,uAm;uniform vec4 uBx,uSal;uniform float uT,uSy;uniform vec4 uLP[10];uniform vec3 uLC[10];uniform int uLN;uniform vec4 uNP[${NL}];uniform vec4 uNC[${NL}];uniform int uNN;out vec2 vU;out vec4 vC;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 b=uBx.xyz;float s=aA.w;vec3 w=aA.xyz*b;w.y-=uT*(.55+.55*s);w.xz+=vec2(sin(uT*(.5+.4*s)+s*40.),cos(uT*(.45+.3*s)+s*31.))*(.22+.25*s)+uT*vec2(.16,.07);vec3 p=uCam+mod(w-uCam+b*.5,b)-b*.5;float d=distance(p,uCam);float r=(.008+.017*fract(s*7.31))*uBx.w;p+=(uRt*q.x+uUp*q.y)*r;vec3 l=uAm;${SH.kazh(10,'uLN',i=>`{vec3 e=uLP[${i}].xyz-p;l+=uLC[${i}]*.05/(dot(e,e)*.5+1.6);}`)}${SH.kazh(NL,'uNN',i=>`{vec3 e=uNP[${i}].xyz-p;l+=uNC[${i}].rgb*.22/(dot(e,e)*.6+.7);}`)}vU=q;vC=vec4(min(l,vec3(1.6)),smoothstep(.35,1.5,d)*smoothstep(b.x*.5,b.x*.36,d)*(d<1.4?.75:1.));if(abs(p.x-uSal.x)<uSal.z&&abs(p.z-uSal.y)<uSal.w&&p.y<uSy)vC.a=0.;gl_Position=uVP*vec4(p-uCam,1.);}`;
const SF=SH.HEAD+`in vec2 vU;in vec4 vC;out vec4 o;void main(){float r=length(vU);float a=smoothstep(1.,.12,r)*vC.a*.92;o=vec4(vC.rgb*a,a*.85);}`;
// ── включение ──
RP.nyInit=function(ny){this.ny=ny;if(this.nyP)return;this.nyP=1;const S=SH;if(this.lite){const w=(d,k)=>S.only(world(S.WF(d,4)),k);if(NAMES[1]!=='lf+')NAMES.splice(0,6,'st+','lf+','sg+','dy+','dg+','pp+');for(const[n,k]of[['st+',2],['lf+',3],['sg+',5]])this.prog(n,S.WV(0),w(0,k));this.prog('dy+',S.WV(1),w(1,7));this.prog('dg+',S.WV(1),w(1,5));this.prog('pp+',PV,people(PF(1)));this.prog('nyg',GV,GF);this.prog('nys',SV,SF);Object.assign(this.progs,{'stc+':this.progs['st+'],'dyc+':this.progs['dy+'],'ppc+':this.progs['pp+']});return}this.main('st',0,'+',world);this.prog('stc+',S.WV(0),world(S.WF(0,1)));this.main('dy',1,'+',world);this.prog('dyc+',S.WV(1),world(S.WF(1,1)));this.prog('pp+',PV,people(PF(0)));this.prog('ppc+',PV,people(PF(1)));this.prog('nyg',GV,GF);this.prog('nys',SV,SF);if(this.gr)NAMES.splice(0,NAMES.length,...Object.keys(this.progs).filter(n=>/^ny|\+$/.test(n)))};
const NAMES=['st+','stc+','dy+','dyc+','pp+','ppc+','nyg','nys'];
RP.nyReady=function(){if(this.nyOk)return true;if(!this.nyP)return false;const gl=this.gl,e=gl.getExtension('KHR_parallel_shader_compile');if(!NAMES.every(n=>{const p=this.progs[n].p;return p&&(!e||this.mute||gl.getProgramParameter(p,e.COMPLETION_STATUS_KHR))}))return false;try{for(const n of NAMES)use0.call(this,n)}catch(x){console.error(x);this.nyBad=1;return false}return this.nyOk=true};
const use0=RP.use;RP.use=function(n){return use0.call(this,this.nyA&&this.progs[n+'+']?n+'+':n)};
const env0=RP.env;RP.env=function(u,L){env0.call(this,u,L);if(this.nyA&&u.uNP!==undefined)lights(this,u)};
const lights=(r,u)=>{const gl=r.gl,q=r.nyL;gl.uniform4fv(u.uNP,q.P);gl.uniform4fv(u.uNC,q.C);gl.uniform1i(u.uNN,q.n)};
// телефон: в каждом куске сначала сплошное, потом вырезное (хвоя, мишура, следы, решётки, провода). Сплошное рисуется
// шейдером без вырезов, и видеочип не раскрашивает то, что закрыто; общим шейдером он раскрашивал каждый слой
const CUT={22:1,39:1,40:1,41:1,90:1,92:1,97:1},delit=m=>{for(const c of m.chunks){const I=m.idx.slice(c.i0,c.i1);let j=c.i0;for(const k of[0,1]){if(k)c.io=j;for(let i=0;i<I.length;i+=3)if((CUT[m.nrm[I[i]*4+3]]|0)===k){m.idx[j++]=I[i];m.idx[j++]=I[i+1];m.idx[j++]=I[i+2]}}}};
// мир украшений: сетка, свет по зондам, ореолы
RP.nyWorld=function(m){
 // свет в каждой вершине берём из тех же зондов, что и предметы, и кладём так же, как посчитанный заранее
 const H=max(1,Math.ceil(m.n/2048)),px=new Uint8Array(2048*H*2*3),C=new Map(),o={},enc=(v)=>max(0,min(255,Math.round(Math.pow(max(0,v)/8,1/2.2)*255)));
 for(const c of m.chunks){const out=!!OD[c.zone]&&!c.room,g=out?1.6:.8,yl=m.led?.[c.zone]??-99,sv=c.sv??[0,0,0];for(let i=c.v0;i<c.v1;i++){const x=m.pos[i*3],y=m.pos[i*3+1],z=m.pos[i*3+2];/* на льду: зонды стоят на мосту и набережной, под фонарями, и снег внизу светился розовым. Там одно небо */if(y<yl){px[(i+2048*H)*3]=255;continue}const k=c.zone+(c.room??'')+Math.round(x/g)+','+Math.round(min(y,out?9:99)/g/1.5)+','+Math.round(z/g);let a=C.get(k);if(!a){o.a=null;delete o.a;this.ambient([x,min(y,out?9:99),z],c.zone,o);a=o.a.slice();a[24]=0;C.set(k,a)}
  let nx=m.nrm[i*4]/127,ny=m.nrm[i*4+1]/127,nz=m.nrm[i*4+2]/127;const X=nx*nx,Y=ny*ny,Z=nz*nz,s=X+Y+Z||1,fx=nx>0?0:4,fy=ny>0?8:12,fz=nz>0?16:20,q=e=>(X*a[fx+e]+Y*a[fy+e]+Z*a[fz+e])/s,j=i*3,J=(i+2048*H)*3;px[j]=enc(q(0)+sv[0]);px[j+1]=enc(q(1)+sv[1]);px[j+2]=enc(q(2)+sv[2]);px[J]=max(0,min(255,Math.round(Math.pow(max(0,min(1,q(3))),1/2.2)*255)))}}
 // сетку отдаём после: телефон, отдав её видеокарте, сразу забывает свои копии
 if(this.lite)delit(m);const w={...this.upload(m),n:m.n};w.W={v:w.v,ni:w.ni,chunks:w.chunks,B:w.B};
 const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texStorage2D(gl.TEXTURE_2D,1,this.l4?gl.RGBA8:gl.RGB8,2048,H*2);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,2048,H*2,this.l4?gl.RGBA:gl.RGB,gl.UNSIGNED_BYTE,this.l4?four(px,0,4096*H):px);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);w.lm=t;w.lh=H;
 // ореолы кучками по 24 метра, чтобы не гонять невидимые
 const G=new Map();for(const b of m.bulbs){const k=b[8]+'|'+(b[9]??'')+'|'+Math.floor(b[0]/24)+'|'+Math.floor(b[2]/24);let g=G.get(k);if(!g)G.set(k,g={zone:b[8],room:b[9],a:[],b:[1e9,1e9,1e9,-1e9,-1e9,-1e9]});g.a.push(b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7]);for(let i=0;i<3;i++){g.b[i]=min(g.b[i],b[i]-b[3]);g.b[i+3]=max(g.b[i+3],b[i]+b[3])}}
 w.glow=[...G.values()].map(g=>({zone:g.zone,room:g.room,b:g.b,s:this.sprites(new Float32Array(g.a))}));w.nl=m.nl.concat(m.lights.map(l=>({p:l.p,c:l.c,R:max(3,sqrt(max(...l.c))*5),ph:0,zone:l.zone,room:l.room})));w.bulbs=m.bulbs.length;return w};
RP.nyFree=function(w){const gl=this.gl;for(const b of w.B)gl.deleteBuffer(b);gl.deleteVertexArray(w.v);gl.deleteTexture(w.lm);for(const g of w.glow){gl.deleteBuffer(g.s.b);gl.deleteVertexArray(g.s.v)}};
// что из украшений видно: своя зона, комната, расстояние
const vidno=(R,s,q,refl)=>{const c=R.cp,b=q.b,d=hypot(max(b[0]-c[0],0,c[0]-b[3]),max(b[2]-c[2],0,c[2]-b[5]));q.d=d;const V=s.venues;if(q.snow&&!(R.E.snow>.5))return false;if(q.zone[0]==='p'&&q.zone[1]===':'){const Q=s.ms;if(!Q||q.zone!==s.zone)return false;if(q.room)return Q.room?Q.see.has(q.room):d<46&&Q.vis.has(q.room);return(!Q.room||Q.out)&&d<(refl?80:460)}
 if(OD[q.zone])return d<(refl?80:s.inside&&s.zone!==q.zone?60:R.sea?1600:300);if(s.zone===q.zone)return!(q.room&&s.room&&!V[q.zone]?.pvs?.[s.room]?.includes(q.room))&&d<(refl?26:90);const v=V[q.zone];return!s.inside&&!!v&&d<(refl?20:60)&&seen(v,c[0],c[2])};
const pre0=RP.pre;RP.pre=function(s){pre0?.call(this,s);const N=this.ny;this.nyA=!!(N?.on&&!this.nyBad&&this.nyReady());if(!this.nyA)return;this.nyS=s;const w=this.nyW=N.W[this.wk]?.w??null,c=this.cp,q=this.nyL??={P:new Float32Array(NL*4),C:new Float32Array(NL*4),n:0};
 // ближние источники; последние в очереди гаснут плавно, чтобы свет не прыгал
 const L=[];for(const l of w?w.nl.concat(N.dynL):N.dynL){const o=!!OD[l.zone]&&!l.room;if(s.inside?l.zone!==s.zone&&!(o&&s.zone[0]==='p'):!o&&!(l.zone===s.near))continue;const d2=(l.p[0]-c[0])**2+(l.p[1]-c[1])**2+(l.p[2]-c[2])**2,dx=l.p[0]-c[0],dz=l.p[2]-c[2],f=d2>9?(dx*this.cw[0]+dz*this.cw[1])/sqrt(d2):1;if(d2>8100)continue;L.push([max(...l.c)*(l.R/6)*(f<0?max(.12,1+f*1.3):1)/(d2+14),l])}L.sort((a,b)=>b[0]-a[0]);const cut=L[NL]?.[0]??0;q.n=min(NL,L.length);for(let i=0;i<q.n;i++){const[k,l]=L[i],f=cut?min(1,(k/cut-1)*2.2):1,b=l.ph?nyB(l.ph,this.t):1;q.P.set([...l.p,l.R],i*4);q.C.set([l.c[0]*f*b,l.c[1]*f*b,l.c[2]*f*b,0],i*4)}};
const nyB=(ph,t)=>{const k=Math.floor(ph);return k===4?.86+.1*Math.sin(t*9)*Math.sin(t*5.3):k===5?.7+.5*Math.random():.93+.07*Math.sin(t*.8+ph*9)};
const dw0=RP.drawWorld;RP.drawWorld=function(n,vp,ch,s,refl,L,glass){dw0.call(this,n,vp,ch,s,refl,L,glass);const w=this.nyA&&this.nyW;if(!w||n!==(refl?'stc':'st'))return;const fr=this.frustum(vp),C=w.chunks.filter(k=>vidno(this,s,k,refl)&&this.vis(fr,k.b)&&(!glass||k.g1>k.g0));if(!C.length)return;const W=this.W,lm=this.lm,lh=this.lh;this.W=w.W;this.lm=w.lm;this.lh=w.lh;try{dw0.call(this,n,vp,C,s,refl,L,glass)}finally{this.W=W;this.lm=lm;this.lh=lh}};
const spr0=RP.spr;RP.spr=function(b,mode,n,vp,v,col){if(!this.nyA)return spr0.call(this,b,mode,n,vp,v,col);const gl=this.gl,s=this.nyS;
 if(mode===2){const u=this.use('nys'),q=this.nyL,a=this.E.a,h=this.E.h,dn=this.ny.mob?1400:2600,am=[0,1,2].map(i=>a[i]*.85+h[i]*.35);gl.uniformMatrix4fv(u.uVP,false,vp.r);gl.uniform3fv(u.uCam,this.cp);gl.uniform3fv(u.uRt,v.r);gl.uniform3fv(u.uUp,v.u);gl.uniform1f(u.uT,this.t);gl.uniform3fv(u.uAm,am);const L=this.lz(s.zone,s),A=new Float32Array(40),B=new Float32Array(30);L.forEach((l,i)=>{A.set([...l.p,l.r],i*4);B.set(l.c,i*3)});gl.uniform4fv(u.uLP,A);gl.uniform3fv(u.uLC,B);gl.uniform1i(u.uLN,L.length);lights(this,u);this.sukho(u);gl.bindVertexArray(this.drops.v);for(const x of this.ny.mob?[[17,10,17,1.15]]:[[15,9,15,1],[38,18,38,1.75]]){gl.uniform4f(u.uBx,...x);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,min(dn,this.drops.n))}return}
 spr0.call(this,b,mode,n,vp,v,col);if(mode!==0||b!==this.glow)return;const u=this.use('nyg'),fr=this.frustum(vp),w=this.nyW,refl=!v.m;gl.uniformMatrix4fv(u.uVP,false,vp.r);gl.uniform3fv(u.uCam,this.cp);gl.uniform3fv(u.uRt,v.r);gl.uniform3fv(u.uUp,v.u);gl.uniform1f(u.uT,this.t);gl.uniform1f(u.uPx,1/(this.h*.5)*(refl?1.6:1)*.62);gl.uniform1f(u.uFog,this.E.fog);gl.uniform1f(u.uFar,0);if(w)for(const g of w.glow){if(!vidno(this,s,g,refl)||!this.vis(fr,g.b))continue;gl.bindVertexArray(g.s.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,g.s.n)}
 const D=this.ny.dynS;if(D.length){this.nyD??=this.sprites(null,6000);if(this.nyDt!==this.t){this.nyDt=this.t;this.fill(this.nyD,D.length>48000?D.slice(0,48000):D)}gl.uniform1f(u.uFar,1);gl.bindVertexArray(this.nyD.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.nyD.n)}};
// вещи праздника (N.prop) лежат отдельно от общих
const dp0=RP.drawProps;RP.drawProps=function(n,vp,s,rf,g){dp0.call(this,n,vp,s,rf,g);const o=this.nyA&&this.ny.props;if(!o||!s.props.some(p=>o.pr[p.k]))return;const P=this.P,pr=this.pr,m=this.mst;this.P=o.P;this.pr=o.pr;this.mst=false;try{dp0.call(this,n,vp,s,rf,g)}finally{this.P=P;this.pr=pr;this.mst=m}};
// пока на экране заставка, не рисуем: иначе кадры копятся в очереди видеокарты, пока она собирает шейдеры, и съедают гигабайты
const frame0=RP.frame;RP.frame=function(s){if(this.ny?.wt)return;return frame0.call(this,s)};
const drop0=RP.drop;RP.drop=function(k){const r=drop0.call(this,k);if(r)this.ny?.drop(k);return r};
