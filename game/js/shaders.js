// Все шейдеры игры
import {GRATE,WALLF,WALLM,GRNDM,PUDM,WIREV} from './fasad_gl.js';
export const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
#define PI 3.14159265
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
// на краю тонкой детали соседняя точка вылетает в бесконечность, и цвет портится. Смотрим на биты: isnan видеокарта вправе выбросить
bool bad(vec3 c){return any(equal(floatBitsToUint(c)&uvec3(0x7f800000u),uvec3(0x7f800000u)));}
`;
// ── фактуры: каждая плитка бесшовная, рисуется на видеокарте при запуске ──
export const TEX=HEAD+`
uniform int uL,uPass;uniform float uRes;in vec2 vU;out vec4 o;
float pn(vec2 p,float k){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,k),b=mod(i+1.,k);return mix(mix(h21(a),h21(vec2(b.x,a.y)),f.x),mix(h21(vec2(a.x,b.y)),h21(b),f.x),f.y);}
float pf(vec2 u,float k,int n){float s=0.,a=.5,w=0.;for(int i=0;i<n;i++){s+=a*pn(u*k,k);w+=a;k*=2.;a*=.55;u+=.0;}return s/w;}
vec3 vor(vec2 u,float k){vec2 p=u*k,i=floor(p),f=fract(p);float d=9.,e=9.;float id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,k),q=g+h22(c+3.7)-f;float l=length(q);if(l<d){e=d;d=l;id=h21(c+9.1);}else e=min(e,l);}return vec3(d,e,id);}
float ln(float a,float w,float b){return smoothstep(w,w+b,a);}
// r,g,b — отражение (1 = средняя окраска), h — рельеф, q — шероховатость
void mat(vec2 u,out vec3 c,out float h,out float q){c=vec3(1);h=.5;q=.8;float n=pf(u,8.,5),n2=pf(u+.37,3.,4),f=pf(u+.7,64.,3);
 if(uL==0){float cr=smoothstep(.007,.0,abs(pf(u+.13,5.,5)-.5))*smoothstep(.6,.72,n2);h=.5+(n-.5)*.28+(f-.5)*.3-cr*.25;c=vec3(.86+n2*.2+(f-.5)*.1)*(1.-cr*.22)*mix(vec3(1),vec3(.93,.9,.86),smoothstep(.55,.8,n2));q=.86;}
 else if(uL==1){float s=pf(u,96.,2),g=vor(u,42.).z;c=vec3(.42)+.30*(s-.5)+.22*(g-.5)*vec3(1.,.93,.9);c+=step(.93,g)*.2;c*=.9+n2*.25;h=.5+(s-.5)*.3;q=.62+.2*(s-.5);}
 else if(uL==2||uL==3){vec2 g=u*vec2(4.,14.);g.x+=.5*mod(floor(g.y),2.);vec2 i=floor(g),e=abs(fract(g)-.5);vec2 id=mod(i,vec2(4.,14.));float r=h21(id+5.);float wob=(n-.5)*.05;float m=ln(min((.5-e.x)*.26,(.5-e.y)*.0743)+wob*.05,.004,.004);h=mix(.18,.62+(f-.5)*.35+(r-.5)*.22,m);if(uL==3)h+=(n-.5)*.75+(n2-.5)*.3;if(uL==2){c=mix(vec3(.5,.47,.43),mix(vec3(.55,.25,.17),vec3(.38,.15,.11),r)*(.8+n*.4),m);q=.88;}else{c=mix(vec3(.72,.71,.68),vec3(1.02,1.,.96)*(.9+r*.12+(n-.5)*.16),m)*(1.-.12*smoothstep(.6,.8,n2));c=mix(c,vec3(.62,.47,.4),smoothstep(.6,.72,pf(u+.21,9.,4))*.55*m);c*=.82+.36*n;if(uL==2)c=mix(vec3(dot(c,vec3(.36,.44,.2))),c,.5);q=.6;}}
 else if(uL==4){vec2 g=u*vec2(4.,8.);g.x+=.5*mod(floor(g.y),2.);vec2 i=floor(g),e=.5-abs(fract(g)-.5);float r=h21(mod(i,vec2(4.,8.))+2.);float d=min(e.x*.15,e.y*.075);float m=ln(d,.0012,.0008),b=ln(d,.001,.0105);h=mix(.05,.8,b)+(r-.5)*.06+(n2-.5)*.05;c=mix(vec3(.62,.6,.56),vec3(1.06,1.06,1.03)*(.95+r*.09),m);q=mix(.85,.09+.05*n,m);}
 else if(uL==5){float k=8.;float y=u.y*k,i=floor(y);float r=h11(mod(i,k)+3.);float x=u.x+r*.7,sg=floor(x*1.);float e=.5-abs(fract(y)-.5);float jx=abs(fract(x)-.5);float gr=pf(vec2(u.x*1.,u.y)+vec2(r*3.1,0.),6.,3);float gn=pn(vec2(u.x*6.+r*9.,u.y*220.),220.);float g2=sin((u.y*k*9.+gr*7.+r*20.));float m=ln(e/k,.0012,.0014)*ln(.5-jx,.0016,.002);c=mix(vec3(.16,.11,.08),vec3(.62,.47,.32)*(.72+r*.42+gn*.16+g2*.06),m);h=mix(.1,.6+gn*.18,m);q=mix(.9,.38+gn*.2+n*.12,m);}
 else if(uL==6){float w=pf(u*vec2(1.,1.),3.,4);float g=sin((u.y+w*.12)*PI*2.*11.+sin(u.x*PI*2.)*1.3)*.5+.5;float p=pn(vec2(u.x*5.,u.y*256.),256.);c=vec3(.8,.66,.52)*(.68+g*.26+p*.2);h=.5+(p-.5)*.25+g*.05;q=.42+p*.18;}
 else if(uL==7){vec2 w=u+vec2(pf(u,3.,5),pf(u+.4,3.,5))*.35;float v=1.-abs(pf(fract(w),4.,5)*2.-1.);v=pow(clamp(v,0.,1.),14.);float v2=pow(1.-abs(pf(fract(w+.3),7.,5)*2.-1.),22.);c=vec3(1.05,1.04,1.02)-v*vec3(.5,.47,.42)-v2*.25;c*=.94+n2*.1;h=.5;q=.12+.05*n;}
 else if(uL==8){vec3 v=vor(u,56.);float s=smoothstep(.42,.1,v.x);float cr=smoothstep(.012,.0,abs(pf(u+.21,4.,6)-.5))*smoothstep(.45,.6,n2);c=vec3(.19)*(.72+.5*v.z*s+.35*n2)*(1.-cr*.65);c+=step(.95,v.z)*s*.12;c*=mix(1.,.72,smoothstep(.58,.66,pf(u+.6,2.,3)));h=.35+s*.5-cr*.5+(n2-.5)*.4;q=.86;}
 else if(uL==9||uL==16){float kk=uL==16?12.:4.;vec2 g=u*kk;vec2 i=floor(g),e=.5-abs(fract(g)-.5);float r=h21(mod(i,kk)+7.);float d=min(e.x,e.y)*1.6/kk;float m=ln(d+(f-.5)*.003,.004,.005);c=mix(vec3(.2,.19,.17),vec3(.47,.46,.44)*(.82+r*.3+(f-.5)*.3)*(.85+n2*.3),m);h=mix(.05,.6+(r-.5)*.25+(f-.5)*.2,m);q=.84;}
 else if(uL==10){float x=u.x*2.,e=abs(fract(x)-.5);float s=smoothstep(.03,.0,e);float rs=smoothstep(.52,.75,n);c=mix(vec3(.62,.64,.66)*(.8+n2*.3),vec3(.42,.24,.14),rs*.55);h=.4+s*.5+(n-.5)*.1;q=.5+rs*.3;}
 else if(uL==11){vec3 v=vor(u,26.);float w=smoothstep(.0,.25,v.y-v.x);c=vec3(.55)*(.75+.25*w+.3*(n2-.4));h=.3+w*.4+(n-.5)*.4;q=.46+.2*(1.-w);}
 else if(uL==12){vec3 v=vor(u,22.),v2=vor(u+.31,46.);vec3 k=v.z<.33?vec3(.86,.8,.7):v.z<.55?vec3(.42,.36,.33):v.z<.75?vec3(.72,.45,.36):vec3(.93,.91,.88);c=mix(vec3(.84,.82,.78),k,smoothstep(.0,.08,v.y-v.x-.12));c=mix(c,vec3(.3,.3,.32)+v2.z*.6,step(v2.x,.2)*step(.6,v2.z));h=.5;q=.16+.06*n;}
 else if(uL==13){c=vec3(1.16)*(.97+n2*.06);h=.5+(n-.5)*.05;q=.52;}
 else if(uL==14){float p=smoothstep(.3,.0,vor(u,18.).x)*step(.72,vor(u,18.).z);c=vec3(.7)*(.74+n2*.36+(f-.5)*.18)-p*.18;h=.6+(n-.5)*.3-p*.4;q=.85;}
 else{float g=pn(u*vec2(150.,150.),150.),g2=pn(u*vec2(60.,60.)+n*2.,60.);c=vec3(.42,.42,.42)*(.4+g*.6+g2*.5)*(.75+n2*.5);h=g*.7+g2*.3;q=.95;}}
void main(){vec3 c;float h,q;vec2 u=fract(vU);mat(u,c,h,q);if(uPass==0){o=vec4(sqrt(clamp(c/1.5,0.,1.)),h);return;}float e=1./uRes;vec3 t;float a,b,z;mat(fract(u+vec2(e,0)),t,a,z);mat(fract(u+vec2(0,e)),t,b,z);float k=uL==8||uL==9||uL==4||uL==3?14.:uL==13?2.:9.;k*=uRes/1024.;vec2 g=clamp(vec2(h-a,h-b)*k*.5,-.5,.5);o=vec4(g+.5,q,h);}`;
export const QUAD=`#version 300 es
out vec2 vU;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vU=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
// цветник: плотные головки анютиных глазок по пять сантиметров. p — метры, k — карточка по краю: в ней только целые головки, поэтому край рваный, а не отрезанный.
// Возвращает высоту над грядкой (меньше нуля — просвет), d — место внутри головки, id — её номер
const CVET=`float cvet(vec2 p,float k,out vec2 d,out vec2 id){p/=.046;vec2 c=floor(p);float b=-1.;d=vec2(0.);id=c;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=c+vec2(float(i),float(j));float a=h21(g+3.7),e=h21(g*1.31+19.);if(k>.5){float x=mod(g.x,16.);if(x<.5||x>6.5||g.y<-.5||g.y>1.5||(g.y>.5&&a<.4))continue;}vec2 q=p-g-.5-(vec2(a,e)-.5)*.5;float an=atan(q.y,q.x)+a*6.28,r=(.54+.15*fract(a*7.3+e*3.1))*(1.+.07*cos(an*5.)),l=dot(q,q)/(r*r);if(l<1.){float t=fract(a*13.7+e*5.3)*.5+sqrt(1.-l)*.7;if(t>b){b=t;d=q/r;id=g;}}}return b;}`;
const LEAF=`float leafMask(vec2 u,float s){vec2 tl=floor(u);u=fract(u);s=fract(s+tl.x*.37+tl.y*.61);float m=0.;for(int i=0;i<7;i++){float a=float(i)*2.4+s*6.28;vec2 c=vec2(.5)+.29*sqrt(float(i)/6.)*vec2(cos(a),sin(a)),q=u-c;float b=a+1.+s*9.;q=vec2(q.x*cos(b)+q.y*sin(b),q.y*cos(b)-q.x*sin(b));q.x/=.62-.25*q.y*4.;m=max(m,1.-length(q)/.155);}return m;}`;
// То же, что цикл по списку, но с постоянными номерами: n — сколько мест, c — сколько занято, f — что сделать с i-м.
// Замер в Сафари (телефонный размер): один цикл по лампам в шейдере стен дёшев, а два подряд (лампы и новогодние огни) делали кадр вдвое-втрое дольше: 21,6 мс вместо 8,5.
// Сафари прячет от видеокарты номер, который меняется в цикле (защита от чтения за краем списка), и второй цикл она уже не осиливает. Поэтому огни — без цикла
export const kazh=(n,c,f)=>Array.from({length:n},(_,i)=>`if(${c}>${i})${f(i)}`).join('');
// ── общий свет: небо, лампы, отражения ──
const ENV=`
uniform vec3 uCam,uSkyZ,uSkyH,uGlow,uGlowD,uSkyA,uGrd,uFogC;uniform float uFog,uT,uWet,uSnow,uNight;uniform float uIn,uArt,uSea,uWd;uniform vec3 uSunD,uSunC;uniform highp sampler2DShadow uSMa,uSMb,uSMc;uniform mat4 uSA,uSB,uSC;
float pcf(highp sampler2DShadow t,vec3 u,float e){float s=0.;for(int i=0;i<4;i++)s+=texture(t,vec3(u.xy+(vec2(i&1,i>>1)*1.5-.75)*e,u.z));return s*.25;}
// солнце: дома отбрасывают тень (ближняя и дальняя карта), люди и трамваи — отдельная
float sunV(vec3 p,vec3 n){if(uSunC.r<.002)return 0.;float s=1.;if(n.y>.7)p-=vec3(uSunD.x,0.,uSunD.z)*.12;vec3 a=(uSA*vec4(p+n*(20./float(textureSize(uSMa,0).x)+.045),1.)).xyz;if(max(abs(a.x-.5),abs(a.y-.5))<.488)s=pcf(uSMa,a-vec3(0,0,.00002),1./float(textureSize(uSMa,0).x));else{vec3 b=(uSB*vec4(p+n*.3,1.)).xyz;if(max(abs(b.x-.5),abs(b.y-.5))<.49)s=pcf(uSMb,b-vec3(0,0,.0004),1./2048.);}if(s>0.){vec3 c=(uSC*vec4(p+n*.03,1.)).xyz;if(max(abs(c.x-.5),abs(c.y-.5))<.49)s*=pcf(uSMc,c-vec3(0,0,.0002),1./1024.);}return s;}
uniform vec4 uLP[10];uniform vec3 uLC[10];uniform int uLN;
uniform sampler2D uSkA,uSkB;uniform vec4 uSkP,uSkQ;uniform vec3 uSkS,uSkR;uniform float uSkK;
// небо — настоящая фотография: полусфера, солнце на снимке совмещено с солнцем в игре
vec3 skyT(sampler2D t,vec4 p,vec3 s,vec3 d,float lod){float a=atan(d.z,d.x)-atan(uGlowD.z,uGlowD.x);vec3 c=textureLod(t,vec2(a/6.2831853+p.x,min(acos(clamp(d.y,-1.,1.))/1.5707963/p.z,.996)),lod).rgb;return c*c*s;}
vec3 sky(vec3 d,float hi){d=normalize(d);float l=hi>.5?0.:3.;vec3 c=skyT(uSkA,uSkP,uSkS,d,l);if(uSkK>.001)c=mix(c,skyT(uSkB,uSkQ,uSkR,d,l),uSkK);if(hi>.5&&uSunC.r>.002){float q=dot(d,uSunD);c+=uSunC*(smoothstep(.99990,.99997,q)*14.+pow(max(q,0.),900.)*.8+pow(max(q,0.),60.)*.10);}return c;}
// свет, отскочивший от освещённых домов и мостовой: тени не проваливаются в черноту
vec3 bounce(vec3 N,float sk){return uSunC*vec3(1.,.93,.83)*(.05+.17*max(uSunD.y,0.))*(1.-.5*max(N.y,0.))*smoothstep(0.,.3,sk);}
// обманка: улица в отражении стёкол и хрома
// небо в старой бронзе: облака размыты, остаётся светлый верх и тёмный низ
vec3 dull(vec3 e,vec3 r){return mix(e,mix(uGrd*.6+uSkyH*.12,mix(uSkyH,uSkyZ,clamp(r.y*1.1,0.,1.))*1.2,smoothstep(-.35,.3,r.y)),.72);}
// канал Грибоедова у Дома Зингера: дома в воде считаются по плану, без лишнего отражения сцены
vec3 otrDom(float e,float s0,float y,out float li){float wh;vec3 wall;li=0.;
 if(e<0.){if(s0<51.7){wh=24.;wall=vec3(.30,.24,.18);}else if(s0<77.5){wh=21.;wall=vec3(.71,.55,.51);}else if(s0<104.9){wh=13.6;wall=vec3(.82,.78,.72);}else if(s0<133.5){wh=17.;wall=vec3(.86,.81,.74);}else{wh=19.;wall=vec3(.87,.84,.76);}}
 else{if(s0<46.5){wh=19.5;wall=vec3(.51,.71,.73);}else if(s0<76.7){wh=19.4;wall=vec3(.75,.65,.52);}else if(s0<97.3){wh=15.5;wall=vec3(.63,.56,.49);}else if(s0<119.2){wh=22.;wall=vec3(.66,.60,.47);}else{wh=15.6;wall=vec3(.80,.71,.56);}}
 if(y>wh)return vec3(-1.);
 vec2 cw=vec2(s0*.31+.3,y*.31);float win=step(.5,fract(cw.y))*step(.42,fract(cw.x));li=win*step(.6,h21(floor(cw)+(e<0.?3.:11.)));return mix(wall,vec3(.05,.055,.06),win*.6);}
vec3 kanalOtrag(vec3 vP,vec3 R){vec2 P0=vec2(-1259.8,88.9),nn=vec2(.9801,.1987),tt=vec2(.1987,-.9801);vec2 q=vP.xz-P0;float w=dot(q,nn),s0=dot(q,tt);
 if(R.y<.02)return sky(R,0.);float e=dot(R.xz,nn);if(abs(e)<1e-4)return sky(R,0.);
 float Tw=e>0.?(17.4-w)/e:w/-e;if(Tw<0.)Tw=1e5;float yw=vP.y+Tw*R.y;
 if(yw<0.)return vec3(.26,.21,.17)*(uSkyA*.42+uSkyH*.15)+vec3(.004);
 float Th=e>0.?(33.3-w)/e:(w+13.3)/-e,yh=vP.y+Th*R.y;float li;vec3 dom=otrDom(e,s0+Th*dot(R.xz,tt),yh,li);
 if(dom.x<0.)return sky(R,0.);
 vec3 lum=dom*(uSkyA*.6+uSkyH*.25);if(uSunC.r>.002){vec3 fn=normalize(vec3(-sign(e)*nn.x,0.,-sign(e)*nn.y));lum+=dom*uSunC*max(dot(fn,uSunD),0.)*.5;}
 lum+=li*vec3(1.,.60,.29)*.34*(1.-smoothstep(.4,1.5,uSkyA.b));return yw<1.?lum*.6:lum;}
vec3 envOut(vec3 p,vec3 r,float sk){float t=r.z>0.?(11.1-p.z)/r.z:(-11.1-p.z)/r.z;if(t<.4)t=30.;t=min(t,90.);vec3 q=p+r*t;vec3 s=sky(r,0.);if(uSea>.5){vec3 z=mix(uGrd*.6+uSkyH*.12,s,smoothstep(-.13,.05,r.y));if(p.x>-1900.&&p.x<-1000.&&p.y<26.&&r.y>-.02&&r.y<.6){/* между домами у горизонта отражаются дома напротив, а не небо */float a=atan(r.z,r.x)*7.,e=mix(.40,.04,smoothstep(6.,26.,p.y))*(.75+.5*vn(vec2(a,2.7)));z=mix(uSkyA*.13+uSkyH*.05+uSunC*.012,z,smoothstep(e*.55,e+.04,r.y));}return z;}if(q.y>21.||r.y>.93)return s;if(r.y<-.02&&p.y+r.y*t<0.){float g=-p.y/r.y;vec2 f=p.xz+r.xz*g;float l=0.;for(int i=0;i<4;i++){if(i>=uLN)break;vec2 e=f-uLP[i].xz;l+=dot(uLC[i],vec3(.4))/(dot(e,e)+uLP[i].y*uLP[i].y+4.);}return uGrd*.25+vec3(1.,.62,.34)*l*.05;}vec2 w=vec2(q.x/2.7,q.y/3.6),i=floor(w),f=fract(w);float on=step(.6,h21(i+31.));float win=smoothstep(.2,.34,f.x)*smoothstep(.8,.66,f.x)*smoothstep(.18,.32,f.y)*smoothstep(.86,.72,f.y);vec3 wall=mix(vec3(.5,.4,.26),vec3(.52,.36,.3),h11(floor(q.x/21.)))*(uSkyA*.42+vec3(.16,.09,.04)*smoothstep(9.,2.,q.y));return mix(wall,on*vec3(.62,.38,.18)+s*.1,win);}
vec3 envIn(vec3 r,vec3 amb){vec2 a=vec2(atan(r.z,r.x)*3.,r.y*4.);float b=smoothstep(.80,.93,vn(a*1.7+3.));return amb*(.45+.7*max(r.y+.3,0.)+b*3.5);}
float D(float n,float a){float a2=a*a,d=n*n*(a2-1.)+1.;return a2/(PI*d*d);}
vec3 specL(vec3 p,vec3 N,vec3 V,float r,vec3 F0,vec3 art){vec3 s=vec3(0);float a=max(r*r,.015);float al=dot(art,vec3(.33))+1e-4;for(int i=0;i<10;i++){if(i>=uLN)break;vec3 L=uLP[i].xyz-p;float d2=dot(L,L);float d=sqrt(d2);L/=d;float nl=dot(N,L);if(nl<=0.)continue;vec3 H=normalize(L+V);float aa=min(1.,a+uLP[i].w/(d*2.));float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);vec3 lc=mix(vec3(dot(uLC[i],vec3(.4,.5,.1))),uLC[i],.7);vec3 e=lc/max(d2,.03);float vis=clamp(al*3.2/(dot(e,vec3(.33))*nl+1e-4),0.,1.);vec3 F=F0+(1.-F0)*pow(1.-vh,5.);float k=a*.5+.12;float g=1./((nl*(1.-k)+k)*(max(dot(N,V),.05)*(1.-k)+k)*4.);s+=e*F*(D(nh,aa)*(a*a)/(aa*aa)*g*nl*vis);}return min(s,vec3(24.));}
// телефон: зерно камня и блики ламп за один проход по лампам
float litL(vec3 p,vec3 N,vec3 G,vec3 V,float r,vec3 F0,vec3 art,out vec3 sp){vec3 s=G*.02;sp=vec3(0.);float a=max(r*r,.015),a2=a*a,al=dot(art,vec3(.33))*3.2+1e-4;for(int i=0;i<10;i++){if(i>=uLN)break;vec3 L=uLP[i].xyz-p;float n=dot(L,G);if(n<=0.)continue;float d2=dot(L,L),k=inversesqrt(d2),l=dot(uLC[i],vec3(.33));s+=L*l*n*k/(d2*d2+.01);if(r>.85)continue;L*=k;float nl=dot(N,L);if(nl<=0.)continue;vec3 H=normalize(L+V);float aa=min(1.,a+uLP[i].w*k*.5),q=aa*aa,nh=max(dot(N,H),0.),t=nh*nh*(q-1.)+1.,e=1./max(d2,.03),f=1.-max(dot(V,H),0.);f*=f*f;sp+=uLC[i]*(F0+(1.-F0)*f*f)*(a2/(PI*t*t)*nl*e*.25/(nl*.6+.4)/(max(dot(N,V),.05)*.6+.4)*min(1.,al/(l*e*nl+1e-4)));}sp=min(sp,vec3(24.));s=normalize(s);return clamp((dot(N,s)*.7+.45)/(dot(G,s)*.7+.45),.25,1.9);}
vec3 ldir(vec3 p,vec3 N){vec3 s=N*.02;for(int i=0;i<10;i++){if(i>=uLN)break;vec3 L=uLP[i].xyz-p;float d2=dot(L,L);float n=dot(L,N);if(n<=0.)continue;s+=L*dot(uLC[i],vec3(.33))*n/(d2*d2*sqrt(d2)+.01);}return normalize(s);}
vec3 fog(vec3 c,vec3 p){float d=distance(p,uCam);float f=1.-exp(-d*uFog*(1.-uIn*.7));vec3 g=uFogC;if(uSea>.5){vec3 e=normalize(p-uCam);g=mix(sky(vec3(e.x,max(e.y,.015),e.z),0.),uFogC,.3);}return mix(c,g,clamp(f,0.,1.));}
`;
// снимок стены: три квадрата друг под другом; uK — какой берём, четвёртым каналом всегда идёт нижний, высота
export const FOTO=HEAD+`uniform sampler2D uS;uniform float uR,uK;out vec4 o;void main(){vec2 p=gl_FragCoord.xy/uR;p.y=clamp(p.y,.5/uR,1.-.5/uR)/3.;o=vec4(texture(uS,p+vec2(0.,uK/3.)).rgb,texture(uS,p+vec2(0.,2./3.)).r);}`;
export const ENVSRC=ENV;
// ── неподвижный мир (и предметы с матрицей, если DYN) ──
// Слово flat здесь запрещено. Сафари (и Хром на Маке) под каждое рисование с flat копирует список треугольников в новую память:
// на айфоне выходило больше гигабайта на кадр, и страница падала. Материал у всех трёх вершин один, поэтому обычная переменная даёт то же самое
export const WV=d=>HEAD.replace('precision highp sampler2DArray;','precision highp sampler2DArray;\n'+(d?'#define DYN\n':''))+`
layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 aC;
uniform vec3 uCam;uniform mat4 uVP;uniform highp sampler2D uLM;uniform ivec3 uLMi;uniform float uT,uWind,uClip;uniform vec2 uRS;
uniform vec4 uHg;// разводное крыло моста: ось (x, y) и угол
#ifdef DYN
uniform mat4 uM;
#endif
out vec3 vP,vN,vR;out vec2 vU;out vec4 vC;centroid out vec3 vA;centroid out vec2 vS;out float vMf;
void main(){int vM=int(aN.w*127.+.5);vMf=float(vM);vec3 p=aP;vN=aN.xyz;vC=aC;vU=aU;
#ifdef DYN
// Литые диски машин из cars.js. Угол по пути, поэтому поворот замирает вместе с машиной.
if(vM==16&&(aU.y==-310.||aU.y==-345.)){
 float r=-aU.y*.001,angle=-uM[0].x*uM[3].x/r;
 vec2 axle=vec2(aU.x,r);
 float c=cos(angle),s=sin(angle);mat2 spin=mat2(c,s,-s,c);
 p.xy=axle+spin*(p.xy-axle);vN.xy=spin*vN.xy;
}
p=(uM*vec4(p,1.)).xyz;vN=mat3(uM)*vN;vA=vec3(0);vS=vec2(0);
#else
if(uLMi.x==1){int i=gl_VertexID+uLMi.z;ivec2 q=ivec2(i&2047,i>>11);vec3 a=texelFetch(uLM,q,0).rgb,b=texelFetch(uLM,q+ivec2(0,uLMi.y),0).rgb;vA=pow(a,vec3(2.2))*8.;vS=vec2(pow(b.r,2.2),pow(b.g,2.2)*8.);}else{vA=vec3(.15,.12,.09);vS=vec2(.4,.1);}
if(vM==22){p.x+=sin(uT*1.3+p.x*.9+p.z)*.03*uWind;p.y+=sin(uT*1.7+p.z*1.3)*.02*uWind;}
${WIREV}#endif
if(uHg.z!=0.){float hc=cos(uHg.z),hs=sin(uHg.z);vec2 q=p.xy-uHg.xy;p.xy=uHg.xy+vec2(q.x*hc-q.y*hs,q.x*hs+q.y*hc);vN.xy=mat2(hc,hs,-hs,hc)*vN.xy;}
vP=p;vR=p-uCam;gl_Position=uVP*vec4(vR,1.);}`;
export const WFS=(d,cheap)=>HEAD.replace('precision highp sampler2DArray;','precision highp sampler2DArray;\n'+(d?'#define DYN\n':'')+(cheap===1?'#define CHEAP\n':'')+(cheap>1?'#define LITE\n':''))+ENV+`
in vec3 vP,vN,vR;in vec2 vU;in vec4 vC;centroid in vec3 vA;centroid in vec2 vS;in float vMf;layout(location=0)out vec4 o;
#define vM int(vMf+.5)
uniform sampler2DArray uTA,uTB;uniform sampler2D uAt,uRefl,uLf;uniform float uA2;uniform vec2 uRS;uniform float uPY,uRf,uClip,uGl,uBeat,uFl,uRel;uniform vec3 uDA,uDB,uDC;
#ifdef DYN
uniform vec4 uAmb[6];uniform float uEm;
uniform vec4 uSal;// салон, в котором едет игрок: середина (x, z) и половины длины и ширины. Внутри него улица не отражается: сверху крыша
#define SALON (abs(vP.x-uSal.x)<uSal.z&&abs(vP.z-uSal.y)<uSal.w&&vP.y>.2&&vP.y<3.12?0.:1.)
#else
#define SALON 1.
#endif
const float SC[17]=float[17](.4,.62,.96,.96,1.25,.7,1.1,.55,.42,.62,.8,2.6,1.,1.,.4,.7,.66);
// глубина рельефа в метрах: камень, кирпич, плитка, доски, асфальт, тротуар, крыша, бетон
const float RL[17]=float[17](.004,.010,.020,.020,.006,.008,0.,0.,.010,.016,.02,0.,0.,0.,.006,.0,.034);
mat3 tbn(vec3 N,vec3 p,vec2 uv){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(uv),d=dFdy(uv);vec3 x=cross(b,N),y=cross(N,a);vec3 T=x*c.x+y*d.x,B=x*c.y+y*d.y;if(bad(T+B))return mat3(vec3(0.),vec3(0.),N);float s=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-16));return mat3(T*s,B*s,N);}
// комнаты за окнами; kaf: 1 — едальня: плитка, меню над стойкой, прилавок; 2 — ещё и вертел шавермы
float kaf=0.;
vec3 room(vec3 s,float lit,vec2 u,vec3 d,float shop){s=floor(s*255.+.5)/255.;float W=mix(3.3,6.5,shop),H=mix(2.9,3.7,shop),Z=mix(3.6,5.5,shop),S=mix(.85,.25,shop);vec3 o0=vec3(u.x+(s.x-.5)*.9,u.y+S,0.);vec3 inv=1./(abs(d)+1e-4);float tx=((d.x>0.?W*.5-o0.x:o0.x+W*.5))*inv.x,ty=((d.y>0.?H-o0.y:o0.y))*inv.y,tz=Z*inv.z;float t=min(tx,min(ty,tz));vec3 q=o0+d*t;bool stk=false;if(kaf>.5){float tc=2.3*inv.z;if(tc<t&&o0.y+d.y*tc<1.12){t=tc;q=o0+d*t;stk=true;}}
 vec3 wc=s.y<.25?vec3(.72,.56,.36):s.y<.45?vec3(.5,.56,.44):s.y<.6?vec3(.66,.4,.32):s.y<.8?vec3(.74,.7,.6):vec3(.4,.47,.58);vec3 lc=s.z<.66?vec3(1.,.63,.3):s.z<.86?vec3(1.,.82,.6):s.z<.93?vec3(.8,.35,1.):vec3(.6,.8,1.);if(shop>.5){wc=mix(wc,vec3(.56,.5,.42),.55);lc=mix(vec3(1.,.76,.48),lc,.18);}
 vec3 lp=vec3(0.,H-.45,-Z*.5);float dl=length(q-lp);vec3 c=wc;vec2 g=tx<min(ty,tz)?q.zy:q.xy;bool wall=ty>min(tx,tz);
 if(stk){g=q.xy;c=g.y>1.06?vec3(.74,.75,.76):mix(vec3(.44,.27,.15),vec3(.54,.35,.20),.5+.5*sin(g.y*62.+1.2*sin(g.x*1.3)))*(.85+.15*step(.03,fract(g.x*1.25)));}
 else if(wall&&kaf>.5){vec2 tl=fract(g*vec2(5.,10.));c=g.y<1.7?vec3(.80,.78,.72)*(.84+.16*step(.05,tl.x)*step(.09,tl.y)):vec3(.62,.50,.34);float mx=g.x*.62+s.x*7.,fx=fract(mx);if(g.y>1.85&&g.y<2.75&&fx>.05&&fx<.95){float ln=(g.y-1.9)*9.5,r=h21(vec2(floor(mx),floor(ln))),k=step(.36,fract(ln))*step(fract(ln),.66);c=mix(vec3(.10,.06,.045),vec3(.95,.88,.66),k*step(.11,fx)*step(fx,.42+.26*r)*.9);c=mix(c,vec3(1.,.62,.16),k*step(.77,fx)*step(fx,.89));}}
 else if(wall){c*=.92+.08*step(.5,fract(g.x*3.));float cell=floor(g.x*.9+s.x*7.);float r=h21(vec2(cell,s.y*91.));vec2 f=vec2(fract(g.x*.9+s.x*7.),g.y);if(r<mix(.34,.72,shop)){float sh=step(f.x,.9)*step(.1,f.x)*step(g.y,2.1);vec2 b=vec2(floor(g.x*22.),floor(g.y/.33));float rr=h21(b+s.xy*17.);vec3 bk=.22+.6*fract(rr*vec3(7.1,3.3,11.7));bk=mix(bk,mix(vec3(.62,.55,.44),vec3(.24,.17,.13),step(.5,fract(rr*5.3))),.62*shop);c=mix(c,mix(vec3(.2,.12,.07),bk*.55,step(.08,fract(g.y/.33))*step(fract(g.y/.33),.62+.25*rr)),sh);}else if(r<.6){float fr=step(.22,f.x)*step(f.x,.74)*step(1.35,g.y)*step(g.y,2.);c=mix(c,mix(vec3(.15,.1,.07),.3+.5*fract(r*vec3(37.,91.,53.)),step(.27,f.x)*step(f.x,.69)*step(1.42,g.y)*step(g.y,1.93)),fr);}else if(r<.75){float dr=step(.12,f.x)*step(f.x,.86)*step(g.y,2.05);c=mix(c,vec3(.86,.84,.78),dr);}}else if(d.y>0.)c=vec3(.9);else c=vec3(.38,.25,.15);
 float bulb=smoothstep(.34,.0,length((lp-o0)-d*dot(lp-o0,d)));vec3 L=lc*(1.9/(dl*dl+.7)+.22);vec3 on=c*L*2.1+lc*bulb*5.*step(length(lp-o0),t+1.);if(s.z>.95&&shop<.5)on*=.55+.45*vn(vec2(uT*5.+s.x*99.,1.));
 // вертел: мясо на вертикальном гриле, за ним красные горелки
 if(kaf>1.5){float tc=2.75*inv.z;vec2 v=(o0+d*tc).xy-vec2(.75,1.12);if(tc<t+.6&&v.y>0.&&v.y<.95){float y=v.y/.95,rr=y<.08?.17:y>.9?.03:mix(.10,.20,smoothstep(.08,.85,y))*(1.+.05*sin(v.y*95.));if(abs(v.x)<.30&&abs(v.x)>.235)on=vec3(.55,.56,.58)*.5;if(abs(v.x)<rr)on=(y<.08||y>.9?vec3(.6,.6,.62)*.6:mix(vec3(.34,.13,.045),vec3(.66,.33,.12),.5+.5*sin(v.y*88.+v.x*20.))*(1.15-1.6*abs(v.x)/.4));else if(abs(v.x)<.235&&y>.1&&y<.88)on=mix(vec3(.10,.03,.02),vec3(3.2,.85,.18),smoothstep(.30,.42,abs(fract(y*4.)-.5)));}}
 vec3 off=c*uSkyA*.09;return mix(off,on*(shop>.5?.62:.95),lit);}
`+LEAF+CVET+GRATE+WALLF+`

// ── фасад: окно каждой клетки, наличники, сандрики, руст, пилястры, карниз. p — метры от середины окна и от пола этажа ──
float fcD(vec2 p,vec3 w,float ar){float r=w.x*.5,t=p.y-w.z;if(ar>.5){float c=w.z-r*ar;t=p.y>c?length(vec2(p.x,(p.y-c)/ar))-r:-1.;}return max(max(abs(p.x)-r,w.y-p.y),t);}
vec3 fcW(int st,int k,int n,float H,out float ar){ar=0.;
 if(st==5){if(k==0)return vec3(9.,.9,4.5);if(k==1){ar=.7;return vec3(9.,-.4,2.5);}if(k==4){ar=1.;return vec3(2.15,.45,3.1);}if(k==5)return vec3(2.9,.7,2.5);return vec3(3.,.5,2.7);}
 if(k==0){if(st==0)return vec3(1.05,1.2,2.8);if(st==2||st==4||st==6){ar=1.;return vec3(st==6?1.5:1.65,.75,3.4);}return vec3(1.35,.85,3.15);}
 if(k==n-1&&n>2)return vec3(1.02,.8,min(H-.6,2.35));return vec3(k==1?1.24:1.14,.68,min(H-.62,k==1?3.0:2.75));}
float fcH(vec2 p,float W,float H,int k,int n,int st,vec3 w,float ar,float X,float bl){float h=0.,ax=abs(p.x),r=w.x*.5;
 if(k>=n){float t=p.y/H;return t<.16?.05:t<.46?0.:t<.66?(fract(X/.27)<.55?.17:.03):t<.84?.23:.31;}
 if(k==0&&st!=0||st==5||st==2&&k==1){float ro=.47,j=floor(p.y/ro);float g=min(min(fract(X/1.08+.5*mod(j,2.)),1.-fract(X/1.08+.5*mod(j,2.)))*1.08,min(fract(p.y/ro),1.-fract(p.y/ro))*ro);h=.032*smoothstep(.010,.034,g);}
 if(k==1&&st!=0&&p.y<.34)h=p.y<.22?.13:.07;if(k>1&&st==2&&p.y<.12)h=.05;
 if((st==3||st==7)&&k>0){float q=W*.5-ax;if(q<.27){h=.10;if(k==n-1&&p.y>H-.5)h=.10+.09*smoothstep(H-.5,H-.1,p.y);}}
 if(bl>.5)return h;float d=fcD(p,w,ar);
 if(st!=0&&d>-.01&&d<.19&&st!=5)h=max(h,d<.045?.035:d<.12?.055:.085);if(st==5&&d>-.01&&d<.14)h=.05;
 if(p.y<w.y&&p.y>w.y-.13&&ax<r+.22)h=max(h,.12);
 if(k==1&&(st==1||st==3||st==7)){float y=p.y-w.z-.3,b=r+.34;if(y>0.&&y<.13&&ax<b)h=.2;if(st!=3&&y>.13&&ax<b){float t=.46*(1.-ax/b);float e=y-.13;if(e<t)h=e>t-.1?.2:.05;}if(y<0.&&y>-.24&&abs(ax-r-.16)<.07)h=.13;}
 if(k==2&&st!=0&&st!=5&&st!=4){float y=p.y-w.z-.24;if(y>0.&&y<.11&&ax<r+.26)h=.14;}
 if(ar>.5&&k==0&&abs(p.x)<.17&&p.y>w.z-.04&&p.y<w.z+.42)h=.11;
 return h;}
vec3 ball(vec3 p){vec2 g=vec2(atan(p.z-uDC.z,p.x-uDC.x)*8.+uT*.8,(p.y-uDC.y)*2.6+length(p.xz-uDC.xz)*1.3);vec2 i=floor(g),f=fract(g)-.5;float r=h21(i+7.);return mix(uDA,uDB,step(.5,r))*smoothstep(.34,.16,length(f*vec2(1.,1.3)))*step(.62,r);}
// зайчики от ряби: две бегущие сетки светлых прожилок
float zay(vec2 p,float t){vec2 w=vec2(vn(p*.9+vec2(t*.5,0.)),vn(p*.9+vec2(7.,-t*.4)))*1.7;float a=1.-abs(2.*vn(p*1.3+w+vec2(-t*.35,t*.2))-1.),b=1.-abs(2.*vn(p*2.1-w*1.3+vec2(t*.3,t*.45)+9.)-1.);return a*a*a*.62+b*b*b*b*.62;}
void main(){int M=vM;vec3 N=normalize(vN);vec3 V=normalize(uCam-vP);float dist=distance(uCam,vP);if(uClip>.5&&vP.y<uPY-.004)discard;bool gl=M==23;if(!gl_FrontFacing&&(gl||M==22&&vU.x<-.5))N=-N;
#ifdef DYN
vec3 n2=N*N;vec4 A4=n2.x*(N.x>0.?uAmb[0]:uAmb[1])+n2.y*(N.y>0.?uAmb[2]:uAmb[3])+n2.z*(N.z>0.?uAmb[4]:uAmb[5]);vec3 art=A4.rgb;float sk=A4.a,dj=0.;
#else
vec3 art=vA;float sk=vS.x,dj=vS.y;
#endif
art=mix(vec3(dot(art,vec3(.4,.5,.1))),art,.66)*mix(uArt,1.,uIn);
vec3 col=lin(vC.rgb);float rough=.6,met=0.;vec3 em=vec3(0);vec3 Ng=N;float hgt=.5,coat=0.,leafA=1.,fsh=1.,cf0=.04;vec3 trans=vec3(0),Nc=N,emD=vec3(0);
vec3 skyC=mix(uGrd,mix(uSkyH+uGlow*.25*max(dot(N,uGlowD),0.),uSkyA,clamp(N.y,0.,1.)),clamp(N.y*.5+.7,0.,1.));
if(M<16||M==32){int T=M==32?16:M;float sc=SC[T];vec2 uv=vU*sc;
#ifndef CHEAP
 mat3 TB=tbn(Ng,vP,vU);vec2 gx=dFdx(uv),gy=dFdy(uv);
#ifndef LITE
 if(RL[T]>0.&&dist<16.*uRel){vec3 v=vec3(dot(V,TB[0]),dot(V,TB[1]),dot(V,Ng));float dp=RL[T]*smoothstep(16.*uRel,9.*uRel,dist);vec2 st=-v.xy/max(v.z,.22)*dp*sc/7.;float h=1.,l=0.,pl=0.;vec2 q=uv;for(int i=0;i<7;i++){float k=1.-textureGrad(uTA,vec3(q,float(T)),gx,gy).a;l=float(i)/7.;if(k<=l){float a0=l-k,b0=h-pl;q-=st*a0/max(a0+b0,1e-3);break;}h=k;pl=l;q+=st;}uv=q;}
#endif
 vec4 a=textureGrad(uTA,vec3(uv,float(T)),gx,gy);
#else
 vec4 a=texture(uTA,vec3(uv,float(T)));
#endif
 vec3 t=a.rgb*a.rgb*1.5;hgt=a.a;if(M==6&&vC.a<.75){vec2 b=vU*vec2(1.6,.8);vec2 gx2=dFdx(b)*vec2(.25,.5),gy2=dFdy(b)*vec2(.25,.5);vec3 k=textureGrad(uLf,(vec2(3.,1.)+fract(b)*.96+.02)*vec2(.25,.5),gx2,gy2).rgb;t=mix(vec3(dot(k,vec3(.35,.45,.2))),k,.42)*3.9;hgt=.5+clamp(dot(k,vec3(1.3)),0.,.5);}
#ifndef CHEAP
 vec4 b=textureGrad(uTB,vec3(uv,float(T)),gx,gy);rough=b.b;vec2 n=(b.xy-.5)*2.;float fade=1./(1.+dist*.02);if(M!=13)N=normalize(TB*normalize(vec3(n*fade*(M==11?.5:M==6?.55:M==14&&vC.a<.9?.12:1.6),1.)));
 if(M==6)t=mix(t,vec3(.57,.47,.33),.32);
 // спил вяза: волнистые кольца, сучки и поры, как на столешницах «Хроник»
 if(M==6&&vC.a>.8&&vC.a<.95){vec2 p=vU;float ks=0.,kd=9.;for(int i=0;i<3;i++){float c=floor(p.x/1.1)+float(i-1);vec2 k=vec2((c+.2+.6*h11(c+3.7))*1.1,(floor(p.y)+.18+.64*h11(c*1.7+floor(p.y)*5.+8.1)));vec2 q=(p-k)*vec2(.55,1.);float l=length(q);kd=min(kd,l);ks+=exp(-l*l*150.)*sign(p.y-k.y)*(1.-exp(-l*60.));}
  float f=p.y*30.+(fbm(p*vec2(.62,1.7)+3.)-.5)*21.+(fbm(p*vec2(2.1,5.5)+11.)-.5)*2.6+ks*4.2,fw=fwidth(f),s=fract(f),l=smoothstep(.15,.86,s)*(1.-smoothstep(.90,.985,s));l=mix(l,.45,smoothstep(.25,.9,fw));
  float g=fbm(p*vec2(.8,3.)+21.),po=vn(vec2(p.x*26.,p.y*620.)),pf=smoothstep(3.,.6,dist);float kn=smoothstep(.034,.012,kd+.010*vn(p*60.));
  t=mix(vec3(.92,.77,.57),vec3(.50,.335,.20),l*(.42+.4*g))*(.80+.36*g)*(1.-.22*pf*smoothstep(.62,.9,po)*(1.-l*.5));t=mix(t,vec3(.15,.08,.045)*(.7+.8*vn(p*90.)),kn*.85);rough=.36+.12*l+.05*po*pf;N=Ng;}
 if(M==0||M==8||M==14||M==9||M==32){float bg=fbm(vU*.23+float(M));t*=.74+.52*bg;if(M==0)t*=mix(1.,.8,smoothstep(.55,.75,fbm(vec2(vU.x*1.6+fbm(vU*.6)*1.4,vU.y*.18)+4.))*.7);}if(M==15){float g=fbm(vU*.35),g2=fbm(vU*2.3+5.);t*=mix(vec3(.50,.58,.24),vec3(.86,.92,.42),g)*(.78+.44*g2);t=mix(t,t*vec3(1.5,1.12,.8),smoothstep(.6,.78,g2)*.6);}
#else
 rough=.7;
#endif
 col*=t;
#ifndef CHEAP
 if(M==1&&vC.a>.7&&vC.a<.8){// Гром-камень: крупное зерно — розовый полевой шпат, серый кварц, тёмная слюда; вдали сливается в ровный тон
  vec2 q=vU*29.;float f=max(fwidth(q.x),fwidth(q.y));vec3 g=mix(vec3(1.),mix(vec3(.90,.88,.87),vec3(1.32,1.21,1.13),smoothstep(.46,.72,vn(q))),smoothstep(1.,.35,f));
  g*=1.+(vn(q*.47+1.7)-.5)*.62*smoothstep(1.9,.8,f);g=mix(g,vec3(.80,.84,.86),smoothstep(.62,.80,vn(q*1.7+7.3))*.7*smoothstep(.6,.2,f));g*=1.-.50*smoothstep(.66,.80,vn(q*2.9+3.1))*smoothstep(.40,.13,f);col*=g*1.32*(.86+.28*vn(vU*.8+3.));}
 // улица: брызги у земли, подтёки, облупленная штукатурка с кирпичом
 if((M==0||M==1||M==14)&&uIn<.5&&abs(Ng.y)<.3&&sk>.03){float al=vP.x+vP.z*1.03,h=vP.y-.14,nq=fbm(vec2(al*1.3,h*1.1));col*=mix(vec3(1.),vec3(.60,.56,.50),smoothstep(1.15,.0,h+nq*.9)*.8);
  if(M==0&&dist<45.){float q=fbm(vec2(al*.42,h*.5)+17.)+.22*(vn(vec2(al,h)*7.)-.5),th=mix(.665,.86,clamp(h*.4,0.,1.)),pe=smoothstep(th,th+.012,q),ri=smoothstep(th-.03,th,q)-pe;col=mix(col,vec3(.50,.46,.41)*(.7+.5*nq),ri*.65);if(pe>.01){vec3 bt=textureGrad(uTA,vec3(vU*.96,2.),dFdx(vU)*.96,dFdy(vU)*.96).rgb;vec2 bn=(textureGrad(uTB,vec3(vU*.96,2.),dFdx(vU)*.96,dFdy(vU)*.96).xy-.5)*2.;col=mix(col,bt*bt*1.5*vec3(.95,.85,.78)*(.6+.6*nq),pe);N=normalize(mix(N,TB*normalize(vec3(bn*1.6,1.)),pe));}}}
#endif
${GRNDM}if(M==5||M==6)rough*=.85;if(M==14&&vC.a<.9){float pg=fbm(vU*1.3+3.);col*=mix(vec3(.82,.78,.74),vec3(1.16,1.12,1.06),smoothstep(.3,.7,pg));rough=mix(.1,.3,pg);coat=.35;}}
else if(M==16){if(vC.a>.6&&vC.a<.95){// старая бронза памятников: своего цвета у патины много, металл только блестит. Прозрачность .62–.92 — от впадины к затёртому ребру
 float k=clamp((vC.a-.62)/.3,0.,1.),st=vn(vec2((vP.x+vP.z)*5.3,vP.y*.8))*.55+vn(vec2((vP.x-vP.z)*13.,vP.y*2.1))*.45;col*=(.45+.80*k)*(.74+.52*st);col=mix(col,vec3(.075,.125,.105)*(.5+.8*st),smoothstep(.58,.84,st)*(1.-.7*k)*.6);rough=mix(.66,.40,k);coat=.30+.42*k;cf0=.075;
#ifndef DYN
  if(vP.x<-1230.&&vP.x>-1420.&&vP.z>90.){coat*=.30;rough=mix(.74,.52,k);}/* фельдмаршалы у Казанского: чёрная патина почти не зеркалит */
#endif
 }else{met=.85;rough=.42;col*=.8;}}else if(M==17){met=1.;rough=.26;}else if(M==18){rough=.22;coat=.5;
#ifndef DYN
 if(abs(vP.z)<13.5&&abs(vP.x-4000.)<310.){rough=.46;coat=.15;}/* чугун Троицкого моста под старой краской, это не лак */
#endif
 if(vC.a>.5&&vC.a<.7){float nv=min(abs(dot(N,V)),1.);trans=col*(1.1+3.2*nv*nv);col*=.35;rough=.09;coat=1.;}}else if(M==27){met=1.;rough=.12;}
else if(M==19){em=col*(vC.a*vC.a*14.+vC.a*1.5);if(vU.x>900.){float l=dot(uSkyA,vec3(.3,.6,.1))+1e-4;em=col*mix(vec3(1.),uSkyA/l,.3)*1.8*(1.-exp(-.5*l));col*=.6;rough=.2;/* витраж изнутри: светит небо за ним, ночью он тёмный */}else if(vC.a<.4){float dl=smoothstep(.3,2.5,uSunC.r);em*=1.-.85*dl;col=mix(col,vec3(.05,.06,.075),dl);rough=mix(rough,.2,dl);}else if(uArt<.2&&uIn<.5&&vP.y>2.3&&vC.r>.9&&vC.g>.6&&(abs(vP.z)<11.4&&vP.x>-345.&&vP.x<610.||vP.x>2500.&&vC.g>.65)){em*=.06;col=vec3(.52,.50,.44);rough=.3;coat=.6;}}
else if(M==20){float shop=step(.95,vC.a);vec3 s=vC.rgb;float dn20=smoothstep(.4,1.5,uSkyA.b),lit=vC.a>.35?1.-dn20*(1.-shop)*step(.32,h11(s.x*191.+s.z*37.+4.)):0.;
#ifdef CHEAP
 em=lit*vec3(1.,.6,.28)*.5;col=vec3(.02);rough=.3;
#else
 mat3 t=tbn(Ng,vP,vU);vec3 d=vec3(dot(-V,t[0]),dot(-V,t[1]),dot(-V,t[2]));d.z=min(d.z,-.05);vec3 r=room(s,lit*(shop>.5?1.:vC.a*1.2),vU,normalize(d),shop);
 if(shop<.5){float cu=h11(s.x*77.+s.y*13.);if(cu<.62){float e=.24+.3*cu;float w=abs(vU.x)+.03*sin(vU.y*3.+s.x*9.);float k=smoothstep(e,e+.03,w);float fo=.6+.4*sin(vU.x*46.+sin(vU.y*2.)*1.5);vec3 cc=cu<.2?vec3(.75,.68,.55):cu<.4?vec3(.55,.2,.14):vec3(.8,.8,.76);float back=lit*.55;vec3 lc=s.z>.885&&s.z<.9?vec3(.7,.3,.9):vec3(1.,.66,.34);r=mix(r,cc*fo*(back*lc+uSkyA*sk*.35),k);if(cu<.14&&vU.y<.95)r=mix(r,cc*fo*(back*lc*.9+uSkyA*sk*.4),.9);}
  float it=h11(s.y*51.+s.z*7.);if(it<.3){vec2 q=vU-vec2((s.z-.5)*.5,.07);float pl=0.;if(it<.24){float hh=.22+.2*s.x;pl=step(abs(q.x),.055)*step(q.y,.11)+step(length((q-vec2(.0,.11+hh*.5))/vec2(.15+.05*sin(q.y*40.+q.x*30.),hh*.55)),1.);r=mix(r,r*.0+vec3(.03,.06,.025)*(uSkyA*sk+.4*lit),min(pl,1.));}else{float c=step(length((q-vec2(0.,.12))/vec2(.085,.13)),1.)+step(length((q-vec2(.02,.28))/vec2(.055,.05)),1.)+step(abs(abs(q.x-.02)-.034)+max(q.y-.31,0.)*.7,.02)*step(.3,q.y)*step(q.y,.35);r=mix(r,vec3(.012)*(1.+uSkyA*2.),min(c,1.));}}}
 em=r;col=vec3(.01);rough=.05;coat=1.;{/* днём комнаты за стеклом темнее, а небо в нём ярче */float dn=smoothstep(.4,1.5,uSkyA.b);cf0=mix(cf0,.13,dn);em*=1.-.55*dn;}
#endif
}
else if(M==21||M==24){vec3 t=texture(uAt,vU).rgb;if(M==24){em=t*vC.a*2.1*(vC.a>.5?mix(1.,.55,.0):.35);col=t*.4;}else col*=t;rough=.55;}
else if(M==22&&vU.y>6.){// цветник у Суворова: бордовые, малиновые и редкие светлые головки, между ними тёмная листва. Поздней осенью и зимой грядка пустая
 if(uIn<.5&&(uSnow>.5||uWet>.85))discard;vec2 d,id,p=vU-vec2(0.,8.);bool roz=vC.b>vC.r&&vU.y<20.,vz=vU.y>58.;if(roz)p*=.72;float b=cvet(p,step(.5,vC.a),d,id);if(b<0.&&vC.a>.5)discard;
 float f=max(length(dFdx(p)),length(dFdy(p)))/.046,a=h21(id+5.1),e=h21(id*1.7+2.3),l=dot(d,d),far=smoothstep(.5,1.5,f);
 vec3 h,m;if(vC.g>vC.r){h=mix(vec3(.020,.030,.011),vec3(.050,.068,.026),a);m=vec3(.028,.040,.015);}
 else if(roz){/* розы Казанского сквера: сизая листва, головки редкие и мелкие — бледно-розовые и белые, у Кутузова белые и малиновые */bool mal=vC.g<.8*vC.b;h=e<.86?mix(vec3(.052,.072,.034),vec3(.105,.135,.066),a):e<.93?(mal?vec3(.42,.035,.085):vec3(.74,.50,.52)):vec3(.80,.77,.70);h*=.8+.4*a;m=mix(vec3(.068,.092,.044),mal?vec3(.27,.17,.16):vec3(.27,.23,.19),.05+.24*vn(p*1.9));}else if(vU.y>58.){/* петунии в вазах на фонарях Невского: половина малиновая, половина белая */bool bel=p.x-40.>1.55+.45*vn(p*7.)&&p.x<43.1;h=a<.17?vec3(.075,.125,.040):bel?(e<.9?vec3(.82,.80,.76):vec3(.70,.66,.50)):e<.5?vec3(.62,.14,.36):e<.82?vec3(.76,.38,.56):vec3(.36,.035,.17);h*=.82+.36*a;if(a>=.17){h*=mix(1.,.86+.14*cos(atan(d.y,d.x)*5.+e*6.),smoothstep(.08,.7,l));h=mix(h,bel?vec3(.40,.43,.16):h*vec3(.30,.12,.35),smoothstep(.09,.01,l));}m=bel?vec3(.50,.52,.44):vec3(.42,.13,.26);}else if(vC.b>vC.r){/* петунии у памятников: розовые, малиновые, белые */h=e<.26?vec3(.76,.58,.63):e<.6?vec3(.58,.16,.27):e<.88?vec3(.35,.034,.095):vec3(.78,.75,.70);h*=.8+.4*a;if(l<.012)h=vec3(.50,.38,.05);m=mix(vec3(.060,.075,.030),vec3(.36,.15,.21),.22+.5*vn(p*1.9));}
 else{h=e<.04?vec3(.34,.20,.26):e<.07?vec3(.065,.034,.115):e<.28?vec3(.138,.060,.098):e<.62?vec3(.064,.019,.036):vec3(.034,.0085,.0165);h*=.8+.4*a;h=mix(h,h*vec3(.35,.25,.35),smoothstep(.22,.05,l)*step(.09,e));if(l<.012)h=vec3(.24,.17,.02);m=vec3(.050,.021,.033);}
 col=b<0.?(vz?vec3(.040,.070,.022):vec3(.009,.014,.006)):h*(vz?1.04-.34*l:.42+.68*sqrt(max(1.-l,0.)));col=mix(col,m,far)*(roz?vec3(vC.b*vC.b):vC.rgb*vC.rgb);N=normalize(N+vec3(d.x,0.,d.y)*(b<0.?0.:vz?.3:.8)*(1.-far));rough=.8;hgt=1.;trans=col*.35;}
else if(M==22&&vU.x>-.5){// ветка или трава с фотографии: осенью редеет и желтеет, зимой остаются прутья
 vec2 q=vU*vec2(.25,.5);
#ifdef CHEAP
 vec4 t=texture(uLf,q);if(t.a<.35)discard;float fc=1.;
#else
 vec2 dx=dFdx(vU*512.),dy=dFdy(vU*512.);float lod=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));vec4 t=texture(uLf,q,uA2>.5?-.9:-.3);vec3 gn=normalize(cross(dFdx(vP),dFdy(vP)));leafA=t.a*(1.+min(lod,5.)*.045);float fc=abs(dot(gn,V)),edge=smoothstep(.05,.40,fc);fc=smoothstep(.22,.55,fc);/* кисти сирени на листе, который виден с ребра, вытягиваются в чёрточки: там одни листья */leafA=clamp((leafA*mix(.22,1.,edge)-.47)/max(fwidth(leafA),.06)+.5,0.,1.);if(uA2<.5?leafA<.5:leafA<.04)discard;
#endif
 float gr=smoothstep(.0,.03,t.g-t.r*.92),nz=h21(floor(vU*vec2(46.,46.))+floor(vC.a*97.));float open=step(.12,sk)*(1.-uIn);if(open>.5&&(uSnow>.5&&gr>.2||uWet>.85&&uSnow<.5&&gr>.2&&nz<.55&&vU.y<1.||uSnow>.5&&vU.y>1.&&vU.x<2.))discard;
 vec3 tint=lin(vC.rgb)*4.6;float ks=0.;
 if(vC.b>vC.g){// сирень в цвету: кисти с ладонь на зелёной ветке, к середине ноября их нет
  vec2 w=vU*vec2(11.,9.)+floor(vC.a*37.),g=w+.7*vec2(vn(w*.9),vn(w*.9+7.3)),c=floor(g),d=fract(g)-.5-(vec2(h21(c+3.7),h21(c*1.3+8.1))-.5)*.5;float fw=max(length(dFdx(w)),length(dFdy(w))),z=h21(floor(vU*84.)+2.),gu=smoothstep(.30,.66,vn(w*.36+3.1)),rk=.30+.16*h21(c+5.5);
  ks=mix(step(h21(c+.7),gu)*smoothstep(rk,rk-.10,length(d*vec2(1.5-d.y,1.)))*(.45+.55*step(.3,z)),.09*gu,smoothstep(.45,1.3,fw))*step(uWet,.85)*smoothstep(.3,.5,uWet)*fc;/* цветёт в белые ночи, в июле уже нет */tint=vec3(.099,.102,.081)*mix(1.06,.66,fract(vU.y));nz=z;}
 col=t.rgb*tint;if(ks>0.)col=mix(col,lin(vC.rgb)*(.62+.5*nz),ks);if(uWet>.85&&uSnow<.5&&open>.5)col=mix(col,dot(col,vec3(.4,.6,0.))*vec3(2.1,1.25,.32),gr*.8);rough=mix(.96,.52,smoothstep(.006,.055,dot(col,vec3(.3,.6,.1))));/* тёмная глубина кроны не блестит */hgt=1.;if(uIn<.5)sk=max(sk,.10+.75*sk+.16*step(.004,sk));trans=col*vec3(1.35,1.25,.55)*gr;}
else if(M==22){float m=leafMask(vU,vC.a);if(m<.03||uSnow>.5&&vC.g>vC.r&&sk>.12)discard;float v=.6+.7*vC.a;col*=v*(.75+.5*m);rough=.5;trans=col*1.3;}
else if(M==26){float r=length(vU);float an=atan(vU.y,vU.x)+uT*3.49;if(r<.05){vec2 q=vec2(cos(an),sin(an))*r/.05;float k=step(.5,fract(an/6.2832*2.));col=mix(vC.a>.5?vec3(.75,.12,.06):vec3(.85,.6,.12),vec3(.85,.8,.7),step(.55,length(q))*k*.6+step(length(q),.35)*.8);if(r<.004)col=vec3(.01);rough=.5;}else{col=vec3(.008);rough=.24+.1*sin(r*2200.);float g=.5+.5*sin(r*1400.);N=normalize(N+.05*vec3(cos(an),0,sin(an))*(g-.5));coat=.6;}}
else if(M==28){rough=.05;coat=.8;em=col*(art*.8+.02);trans=col*.8;}
else if(M==29){coat=1.;rough=.35;}
else if(M==42){/* кузов машины (cars.js): лак, щели дверей и капота по uv, дорожная грязь и соль снизу */if(vU.x<-5.){/* салон: ни лака, ни грязи, ни снега */rough=.7;Ng.y=min(Ng.y,.4);
#ifndef DYN
 col*=.75+.5*fbm(vP.xy*31.+vP.zz*23.);
#endif
 }else{coat=1.;rough=.35;float h=vC.a*1.7,ln=0.,sn=clamp(uSnow,0.,1.);col*=mix(.80,1.06,abs(dot(N,V)));
#ifndef CHEAP
 vec2 w=fwidth(vU)+1e-5;float k=floor(vU.x+.5);vec4 e=abs(vec4(vU.x-k,vU.y,vU.y-1.,vU.y-.5));vec2 lw=vec2(.0035,.006),q=min(vec2(1.),2.*lw/w);
 vec4 L=clamp((vec4(lw.x,lw.yyy)-e)/vec4(w.x,w.yyy)+.5,0.,1.)*vec4(q.x,q.yyy);ln=max(max(k>-.5&&vU.y>(k>2.5?.5:0.)&&vU.y<1.05?L.x:0.,vU.x>0.&&vU.x<2.?L.y:0.),max(vU.x<-.5||vU.x>2.5?L.z:0.,vU.x>2.6||vU.x<-1.25&&vU.x>-1.5?L.w:0.));
#endif
#ifdef DYN
 float n=fbm(vU*vec2(4.,9.));
#else
 float n=fbm(vec2(vP.x+vP.z,vP.y*1.6)*3.1);
#endif
 float d=smoothstep(.62,.08,h+(n-.5)*.55)*mix(.38,.85,max(sn,uWet*.35));d=max(d*(N.y>.6?.3:1.),sn*.28*(1.-max(N.y,0.)));col=mix(col,mix(vec3(.145,.12,.09),vec3(.27,.255,.235),sn),d);col*=1.-.93*ln;coat=(1.-.9*d)*(1.-ln);rough+=.4*d;}}
else if(M==43){col*=texture(uAt,vU).rgb;rough=.14;coat=1.;trans=col*.7;}
else if(M==30){float k=fbm(vU*60.);col*=mix(vec3(.93,.88,.86),vec3(1.05,1.03,1.02),k);rough=.46;trans=col*vec3(.55,.2,.12);}
else if(M==25){em=mix(uDA,uDB,step(.5,fract(uT*.5+vP.x)))*2.;}
else if(M==33){// кровля листами со стоячим фальцем; .3 — рифлёный настил, .15 — патина
#ifndef CHEAP
 mat3 TB=tbn(Ng,vP,vU);
#endif
 if(vC.a>.9){float x=vU.x/.62,fw=fwidth(x),e=fract(x)-.5,q=.5-abs(e);float se=smoothstep(.055+fw,.0,q)/(1.+fw*5.);vec2 id=vec2(floor(x),floor(vU.y/1.9+h11(floor(x)*.37)*2.));float g=fbm(vU*.33+7.),ru=smoothstep(.52,.72,fbm(vU*vec2(.9,.35)+3.));col*=(.72+.55*g)*(.93+.14*h21(id))*(1.-.25*se);col=mix(col,vec3(.16,.075,.04)*(.7+g),ru*.38);rough=.46+.25*ru;
#ifndef CHEAP
  N=normalize(N-TB[0]*sign(e)*smoothstep(.10,.03,q)*(1.-smoothstep(.02,.0,q))*.9/(1.+fw*8.)+TB[1]*(vn(vU*vec2(1.3,.7))-.5)*.07);
#endif
 }else if(vC.a>.22){float g=fbm(vU*.9),d=0.;
#ifndef CHEAP
  vec2 u=vU*mat2(.7071,.7071,-.7071,.7071)/.055;float od=mod(floor(u.x)+floor(u.y),2.);vec2 f=fract(u)-.5;f=od>.5?f.yx:f;d=smoothstep(.42,.3,length(f*vec2(1.,3.4)))/(1.+dist*.35);N=normalize(N+(TB[0]*f.x+TB[1]*f.y)*d*.8);
#endif
  col=mix(col,vec3(.10,.085,.08),smoothstep(.45,.75,g)*.55)*(.8+.4*g+.25*d);met=.25;rough=.5-.12*d;}
 else{float g=vn(vec2(vU.x*7.,vU.y*.55))*.5+vn(vec2(vU.x*19.+3.,vU.y*1.1))*.3+vn(vec2(vU.x*47.,vU.y*2.3))*.2,g2=fbm(vU*1.3+9.);col=mix(col*vec3(.66,.70,.68),col*1.08,smoothstep(.25,.72,g*.65+g2*.35));col=mix(col,col*vec3(.55,.48,.42),smoothstep(.60,.82,g2*.6+g*.4)*.5);rough=.6;}}
else if(M==36){// рифлёный пол: мелкие квадратные шишки, круги от мебели
 vec2 p=vU/.026,f=fract(p)-.5;float fw=fwidth(p.x)+fwidth(p.y),k=1./(1.+fw*fw*2.),s=smoothstep(.36,.24,max(abs(f.x),abs(f.y)));float g=fbm(vU*1.7),c=0.;for(int i=0;i<5;i++){float a=float(i)*2.4;vec2 o=vec2(cos(a),sin(a))*(1.45+.35*float(i));c=max(c,smoothstep(.012,.0,abs(length(vU-o)-.23))*.8);c=max(c,smoothstep(.012,.0,abs(length(vU-o*1.12)-.31))*.6);}
 col*=(.78+.36*g)*mix(1.,.72+.5*s,k)*(1.-.35*c);met=.55;rough=.42+.2*(1.-s)*k;
#ifndef CHEAP
 mat3 TB=tbn(Ng,vP,vU);vec2 e=smoothstep(vec2(.22),vec2(.38),abs(f))*sign(f)*step(max(abs(f.x),abs(f.y)),.40);N=normalize(N+(TB[0]*e.x+TB[1]*e.y)*.7*k);
#endif
}
else if(M==34){met=1.;rough=.2;col*=.92+.16*vn(vU*.7);}
${WALLM}else if(M==35){int q=int(vC.a*255.+.5);int st=q>>4,n=q&15;vec3 T=normalize(vec3(-Ng.z,0.,Ng.x));vec2 mp=vec2(dot(vP,T),vP.y);float rx=dot(vR,T);vec2 gu=vec2(dFdx(vU.x),dFdy(vU.x)),gv=vec2(dFdx(vU.y),dFdy(vU.y)),gx=vec2(dFdx(rx),dFdy(rx)),gy=vec2(dFdx(mp.y),dFdy(mp.y));
 float uu=dot(gu,gu),bl=uu<1e-11?1.:0.;float W=bl>.5?3.1:clamp(abs(dot(gx,gu)/uu),.8,9.),H=clamp(dot(gy,gv)/max(dot(gv,gv),1e-12),.4,6.);int k=int(floor(vU.y));vec2 p=vec2((fract(vU.x)-.5)*W,(vU.y-float(k))*H);float X=mp.x,fw=max(length(gx),length(gy)),ar;vec3 w=fcW(st,k,n,H,ar);bool vz=st==5&&k<2;w.x=min(w.x,vz?min(W*.66,3.15):W-.7);if(k>=n||k<0)bl=max(bl,.9);if(W<1.75&&bl<.5)bl=1.;
 float sd=dot(floor(vC.rgb*255.+.5),vec3(.913,.377,.531))+floor(Ng.x*3.+.5)*5.;vec2 ce=vec2(floor(vU.x),vz?0.:float(k));float d=bl>.5?9.:fcD(p,w,ar);if(st==5&&k==5&&bl<.5)d=max(d,.15-abs(abs(p.x)-.5));float win=smoothstep(fw*.6,-fw*.6,d);
 vec3 wc=col,tr=mix(col,vec3(.80,.78,.72),st==1||st==6||st==7?.72:st==2?.4:.55);
#ifdef CHEAP
 col=mix(wc*.9,vec3(.03,.035,.045),win);float li=step(.56,h21(ce+sd));em=win*li*vec3(1.,.6,.3)*.35;rough=.6;if(k>=n)col=tr;coat=0.;
#else
 float nr=smoothstep(.16,.05,fw),h=0.;vec3 Vt=vec3(dot(V,T),V.y,max(dot(V,Ng),.08));
 if(st==5){float dn=k<2?1.:0.;wc=mix(col,vec3(.044,.039,.042),dn);tr=mix(wc*1.05,vec3(.16,.13,.10),0.);}
 if(st==4&&k>0&&k<n){vec3 b=texture(uTA,vec3(mp*.96,2.)).rgb;wc=mix(wc,b*b*1.5*vec3(1.15,.92,.8),.85);}
 {vec4 a=texture(uTA,vec3(mp*(st==5?.62:.4),st==5?1.:0.));vec3 t=a.rgb*a.rgb*(st==5?(k<2?3.1:2.15):1.55);if(st==5)t=mix(vec3(dot(t,vec3(.4,.4,.2))),t,.35);float g=fbm(mp*.21),g2=fbm(vec2(mp.x*1.4,mp.y*.16)+4.);t*=(.80+.4*g)*mix(1.,.80,smoothstep(.52,.76,g2)*.8);wc*=t;tr*=mix(vec3(1.),t,.7);
  if(dist<30.){vec2 nn=(texture(uTB,vec3(mp*(st==5?.62:.4),st==5?1.:0.)).xy-.5)*2.;N=normalize(Ng+(T*nn.x+vec3(0,1,0)*nn.y)*.9/(1.+dist*.05));}}
 if(nr>.01){float e=max(.007,fw*1.1);h=fcH(p,W,H,k,n,st,w,ar,X,bl);float hx=fcH(p+vec2(e,0),W,H,k,n,st,w,ar,X+e,bl),hy=fcH(p+vec2(0,e),W,H,k,n,st,w,ar,X,bl);vec2 g=clamp(vec2(h-hx,h-hy)/e,-2.2,2.2)*nr;N=normalize(N+(T*g.x+vec3(0,1,0)*g.y)*.8);
  // короткая тень от карнизов и наличников
  vec3 Lt=vec3(dot(uSunD,T),uSunD.y,dot(uSunD,Ng));if(uSunC.r>.002&&Lt.z>.02){vec2 st2=Lt.xy/Lt.z;float sh=0.;for(int i=1;i<=4;i++){float z=float(i)*.05;float o=fcH(p+st2*z,W,H,k,n,st,w,ar,X+st2.x*z,bl);sh=max(sh,smoothstep(.0,.03,o-h-z+.01));}fsh=1.-.85*sh*nr;}
  float hc=fcH(p+vec2(0.,.10),W,H,k,n,st,w,ar,X,bl);hgt=1.-clamp((hc-h)*5.,0.,.75)*nr;}
 else hgt=.8;
 float tm=smoothstep(.045,.052,h)*(st==5?0.:1.);if(k>=n)tm=1.;if(st==6&&k==0)tm*=.35;col=mix(wc,tr,tm);if(st==5&&(k==2||k==3)&&bl<.5&&abs(p.x)<w.x*.5&&abs(p.y-3.02)<.16)col=vec3(.42,.32,.15)*(.75+.35*vn(vec2(mp.x*2.,mp.y*7.)));if(k<1)col*=mix(vec3(.62,.58,.54),vec3(1.),smoothstep(-.1,1.,p.y+.35*fbm(mp*vec2(1.1,.8))));rough=.84;if(!(bl>.5)&&p.y<w.y-.13&&abs(p.x)<w.x*.5+.2)col*=1.-.22*fbm(vec2(mp.x*5.,mp.y*.7))*smoothstep(1.1,.0,w.y-p.y);
 if(win>.003){float dp=.2;vec2 p2=p-Vt.xy/Vt.z*dp*nr,vis=clamp(1.-dp*abs(Vt.xy)/Vt.z/vec2(w.x,max(w.z-w.y,.3)),0.,1.);/* вдали — средняя доля стекла, не закрытая откосом: под острым углом окно не блестит */float d2=fcD(p2,w,ar),jb=mix(1.-vis.x*vis.y,smoothstep(-fw*.5,fw*.5,d2),nr);vec3 fc=vz?vec3(.030,.018,.010):st==5?vec3(.070,.025,.008):h11(sd*1.7)<.55?vec3(.72,.71,.68):vec3(.17,.075,.035);float a2=fw*.7+.004,fr=smoothstep(-.085-a2,-.085+a2,d2);float ty=mix(w.y,w.z,ar>.5?.60:.68);if(st!=5||k>3)fr=max(fr,max(smoothstep(.038+a2,.038-a2,abs(p2.x)),smoothstep(.04+a2,.04-a2,abs(p2.y-ty))));if(st==5&&k>1&&w.x>1.)fr=max(fr,smoothstep(.03+a2,.03-a2,abs(abs(p2.x)-w.x*(k<4?.215:.27)))*step(k==5?9.:0.,1.)*.9);
  float r1=h21(ce+sd),r2=h21(ce*1.7+sd+3.),r3=h21(ce*2.3+sd+7.);float shop=(vz||k==0&&(st==2||st==4))&&r1>.35?1.:0.;float dn35=smoothstep(.4,1.5,uSkyA.b);float li=shop>.5?1.:step(.56,r1)*(1.-dn35*step(.3,fract(r3*91.7)));vec3 ro=vec3(0.);
  if(fw<.09){vec3 dr=normalize(vec3(-Vt.x,-Vt.y,-Vt.z));ro=room(vec3(r2,r3,fract(r1*7.77)),li,vec2(p2.x,p2.y-w.y),dr,shop);if(shop<.5&&r2<.6&&!vz){float e=w.x*(.2+.2*r3);float ks=smoothstep(e,e+.03,abs(p2.x)+.02*sin(p2.y*3.+r1*9.));float fo=.6+.4*sin(p2.x*46.+sin(p2.y*2.)*1.5);vec3 cc=r3<.3?vec3(.75,.68,.55):r3<.5?vec3(.55,.2,.14):vec3(.8,.8,.76);ro=mix(ro,cc*fo*(li*.45*vec3(1.,.66,.34)+uSkyA*sk*.3),ks);}}else ro=li*vec3(1.,.62,.32)*(shop>.5?.6:.35)+uSkyA*sk*.02;
  if(st==5&&(k==3||k==4)){// бронзовые балконные решётки
   float y=p.y-w.y;if(y<.72){float g=max(max(step(.62,y),step(y,.09)),smoothstep(.25,.1,abs(length(vec2(fract(p.x/.36)-.5,(y-.36)/.62)*vec2(1.1,1.4))-.36)));fr=max(fr,g*nr+.4*(1.-nr));fc=mix(fc,vec3(.060,.040,.020),step(y,.72));jb*=1.-g;}}
  vec3 jc=mix(tr,wc,.4)*.55;vec3 wcol=mix(mix(vec3(.008,.011,.013),fc,fr),jc,jb);col=mix(col,wcol,win);{float dn=smoothstep(.4,1.5,uSkyA.b);cf0=mix(cf0,.13,dn*win);ro*=1.-.55*dn;}em=ro*(1.-fr)*(1.-jb)*win;coat=(1.-fr)*(1.-jb)*win;rough=mix(rough,mix(.05,.5,max(fr,jb)),win);N=normalize(mix(N,Ng,win));hgt=mix(hgt,1.-.45*jb,win);fsh=mix(fsh,1.,win*.7);}
#endif
}
#ifndef CHEAP
// мелкий рельеф вдали не искрит: чем пестрее нормаль под пикселем, тем шире блик
{vec3 nx=dFdx(N),ny=dFdy(N);float al=rough*rough;rough=sqrt(sqrt(min(1.,al*al+min(.18,.5*(dot(nx,nx)+dot(ny,ny))))));}
#endif
if(gl){vec3 R=reflect(-V,N);float nv=min(abs(dot(N,V)),1.);float F=.04+.96*pow(1.-nv,5.);bool sg=vC.a>.2&&vC.a<.4&&gl_FrontFacing;if(sg)F=.34+.66*pow(1.-nv,3.);vec3 e=uIn>.5?envIn(R,art*.6+uSkyA*sk*.2):envOut(vP,R,sk);vec3 sp=specL(vP,N,V,.09,vec3(.05),vec3(1.));float al=vC.a<.4?(sg?.30:.05):vC.a>.5?.17+.5*pow(1.-nv,2.)+.5*step(.8,vC.a):.10+.35*pow(1.-nv,3.);vec3 tint=lin(vC.rgb)*(art*.5+uSkyA*sk*.3)*al*.6;if(sg)tint+=vec3(1.,.70,.36)*.20*smoothstep(.3,.95,uArt)*(.45+.55*nv);e=fog(e*F*(uIn>.5?.6:1.)+sp+tint,vP);al=clamp(al*.5+F*.7,0.,1.);if(bad(vec3(e.rg+al,e.b)))o=vec4(0.);else o=vec4(e,al);return;}
#if !defined(CHEAP)&&!defined(LITE)
// Нева: рябь трёх размеров, отражение неба и огней, зимой лёд
if(M==31){float d=dist;vec2 p=vP.xz;float f1=1./(1.+d*.05),f2=1./(1.+d*.006);vec2 g=vec2(0.);for(int i=0;i<5;i++){float s=float(i);float fr=.13*pow(2.15,s);vec2 di=vec2(cos(s*1.9+.6),sin(s*1.9+.6));vec2 q=p*fr*vec2(1.,.72)+di*uT*(.22+.2*s);float a=vn(q),x=vn(q+vec2(.35,0.)),y=vn(q+vec2(0.,.35));g+=vec2(x-a,y-a)*2.86*(i<2?f2:f1)*(.6-.07*s);}
 float ch=.7+.6*vn(p*.011+uT*.01);vec3 n=normalize(vec3(-g.x*.2*ch,1.,-g.y*.2*ch));vec3 R=reflect(-V,n);R.y=max(abs(R.y),.02);float nv=clamp(dot(n,V),.02,1.);float F=.02+.98*pow(1.-nv,5.);F=min(F,.86);bool kan=vP.x>-1290.&&vP.x<-1130.&&vP.z<97.;
 vec3 rc=kan?kanalOtrag(vP,R):sky(normalize(R),0.);if(uRf>.5&&!kan){vec2 s=gl_FragCoord.xy*uRS;vec2 of=vec2(n.x*.32,abs(n.z)*.18+n.x*.05)/(1.+d*.0025);vec3 q=vec3(0.);for(int i=0;i<6;i++)q+=textureLod(uRefl,clamp(s+of+vec2(0.,-.004+float(i)*.011/(1.+d*.002)),vec2(.002),vec2(.998)),1.4).rgb;rc=mix(rc,q/6.,.82);}
 vec3 deep=(kan?vec3(.036,.036,.022):vec3(.055,.105,.115))*(uSkyA*.75+uSkyH*.12)+vec3(.004,.006,.007);vec3 sp=specL(vP,n,V,.24,vec3(.02),vec3(1.))*.55;if(uSunC.r>.002){vec3 H=normalize(uSunD+V);sp+=min(uSunC*D(max(dot(n,H),0.),.055)*(.02+.98*pow(1.-clamp(dot(V,H),0.,1.),5.))*.3,vec3(9.));}vec3 c=mix(deep,rc,F)+sp;
 if(uSnow>.01){float k=fbm(p*.045)*.7+fbm(p*.31)*.3;float cr=smoothstep(.022,.0,abs(vn(p*.06)-.5))*.7+smoothstep(.02,.0,abs(vn(p*.17+9.)-.5))*.4;/* полыньи: край рваный, у воды лёд тонкий и тёмный. Прозрачность вершины открывает воду там, где надо (ny_center.js, voda) */float ot=max((fbm(p*.011+7.)-.62)*9.,1.-2.*vC.a)+(vn(p*.31+4.)-.5)*.6+(vn(p*1.7+3.)-.5)*.5*f1+(vn(p*6.3)-.5)*.2*f1*f1,op=smoothstep(-.03,.09,ot);vec3 ic=mix(vec3(.26,.33,.40),vec3(.80,.85,.92),smoothstep(.36,.56,k))*(1.-cr*.5)*(1.-.5*smoothstep(-.8,0.,ot));ic=ic*(uSkyA*1.25+uSkyH*.35)+sp*.25;c=mix(ic,c,op);}
 o=vec4(fog(c,vP),1.);return;}
#endif
#ifdef LITE
// та же Нева для телефона: две волны вместо пяти, отражает одно небо
if(M==31){vec2 p=vP.xz;float f1=1./(1.+dist*.05),f2=1./(1.+dist*.006);vec2 g=vec2(0.);for(int i=0;i<3;i++){float s=float(i)*1.4;float fr=.16*pow(2.15,s);vec2 q=p*fr*vec2(1.,.72)+vec2(cos(s*1.9+.6),sin(s*1.9+.6))*uT*(.22+.2*s);float a=vn(q);g+=vec2(vn(q+vec2(.35,0.))-a,vn(q+vec2(0.,.35))-a)*2.86*(i<1?f2:f1)*(.85-.08*s);}
 vec3 n=normalize(vec3(-g.x*.2,1.,-g.y*.2)),R=reflect(-V,n);R.y=max(abs(R.y),.02);float F=min(.02+.98*pow(1.-clamp(dot(n,V),.02,1.),5.),.86);bool kan=vP.x>-1290.&&vP.x<-1130.&&vP.z<97.;vec3 deep=(kan?vec3(.036,.036,.022):vec3(.055,.105,.115))*(uSkyA*.75+uSkyH*.12)+vec3(.004,.006,.007),sp=vec3(0.);
 if(uSunC.r>.002){vec3 H=normalize(uSunD+V);sp=min(uSunC*D(max(dot(n,H),0.),.055)*(.02+.98*pow(1.-clamp(dot(V,H),0.,1.),5.))*.3,vec3(9.));}
 for(int i=0;i<4;i++){if(i>=uLN)break;vec3 l=uLP[i].xyz-vP;float d2=dot(l,l);vec3 H=normalize(l/sqrt(d2)+V);sp+=uLC[i]*pow(max(dot(n,H),0.),90.)*1.6/(d2+20.);}
 vec3 rc=kan?kanalOtrag(vP,R):sky(R,0.);if(uRf>.5&&!kan){vec2 s=gl_FragCoord.xy*uRS+vec2(n.x*.32,abs(n.z)*.18+n.x*.05)/(1.+dist*.0025);float y=.02/(1.+dist*.002);rc=mix(rc,(textureLod(uRefl,clamp(s,vec2(.002),vec2(.998)),1.6).rgb+textureLod(uRefl,clamp(s+vec2(0.,y),vec2(.002),vec2(.998)),1.6).rgb+textureLod(uRefl,clamp(s+vec2(0.,y*2.),vec2(.002),vec2(.998)),1.6).rgb)*.3333,.82);}
 vec3 c=mix(deep,rc,F)+sp;if(uSnow>.01){float a2=vn(p*.31),k=vn(p*.045)*.6+a2*.4,ot=max((vn(p*.017+7.)-.62)*9.,1.-2.*vC.a)+(a2-.5)*.6+(vn(p*1.7+3.)-.5)*.5*f1,op=smoothstep(-.03,.09,ot);vec3 ic=mix(vec3(.26,.33,.40),vec3(.80,.85,.92),smoothstep(.36,.56,k))*(1.-.5*smoothstep(-.8,0.,ot));c=mix(ic*(uSkyA*1.25+uSkyH*.35),c,op);}
 o=vec4(fog(c,vP),1.);return;}
#endif
// снег и вода
float up=clamp(Ng.y,0.,1.);float wet=0.,pud=0.;float open=smoothstep(.05,.22,sk);
#ifndef DYN
if(uSnow>.01&&Ng.y>.45&&sk>.05&&M!=19&&M!=20&&M!=24){/* лежит только сверху и под небом: стенам и комнатам его не считаем */float road=vP.x<-600.?step(vP.y,-.05):step(abs(vP.z),7.5)*step(vP.y,.05);float sn=smoothstep(.45,.75,Ng.y)*open*uSnow;float nz=fbm(vP.xz*1.3)*.6+fbm(vP.xz*7.)*.4;float trod=vP.y<.3?mix(smoothstep(.36,.58,nz+(vP.x<-600.?0.:smoothstep(9.3,10.6,abs(vP.z)))*.35),smoothstep(.55,.72,nz)*.55,road):1.;if(M==15)trod=max(trod,smoothstep(.14,.38,nz));/* по газону зимой не ходят */sn*=trod;col=mix(col,vec3(.82,.86,.93)*(vP.y<.3?.8:1.),sn);rough=mix(rough,.75,sn);N=normalize(mix(N,Ng+vec3(nz-.5,0.,fbm(vP.xz*9.+5.)-.5)*.35,sn));met*=1.-sn;em*=1.-sn*.6;}
if(M==15&&uSnow<.5)open=0.; // на траве луж не бывает
if(uWet>.01&&up>.85&&open>.01&&vP.y<.4&&uIn<.5){float n=fbm(vP.xz*.32+3.)*.75+fbm(vP.xz*1.9)*.25;wet=uWet*open*(1.-.08*uWd);pud=(1.-.8*uWd)*smoothstep(.62-uWet*.18,.67-uWet*.18,n+(.5-hgt)*.14+(vP.y<.05?.02+.05*(vP.x<-600.?0.:smoothstep(5.6,7.3,abs(vP.z))):-.03))*open;${PUDM}col*=mix(1.,.55,wet)*mix(1.,.6,pud);rough=mix(rough,mix(.42,.28,uWet)-.07*uWd,wet);rough=mix(rough,.04,pud);N=normalize(mix(N,Ng,pud*.97+wet*.25));
 if(uWet>.8){vec2 c=vP.xz*3.2;for(int k=0;k<2;k++){vec2 i=floor(c),f=fract(c)-.5;vec2 r=h22(i+float(k)*7.);float ph=fract(uT*1.3+r.x);f-=(r-.5)*.5;float l=length(f);float w=sin((l-ph*.45)*48.)*exp(-abs(l-ph*.45)*22.)*(1.-ph);N=normalize(N+vec3(f.x,0.,f.y)/(l+.01)*w*.22*max(pud,.15));c=c*1.27+3.;}}}
else if(uWet>.4&&open>.05){float wk=uWet*open;col*=mix(1.,.72,wk*.7);rough=mix(rough,M==1?max(rough*.6,.36):rough*.6,wk);if(M==1)N=normalize(mix(N,Ng,wk*.7));}
#endif
vec3 F0=mix(vec3(.04),col,met);if(M==16&&coat>0.)F0=vec3(.10,.095,.082);vec3 diff=col*(1.-met);
#ifdef LITE
vec3 lsp;float md=litL(vP,N,Ng,V,rough,F0,art,lsp);
#else
vec3 Ld=ldir(vP,Ng);float md=clamp((dot(N,Ld)*.7+.45)/(dot(Ng,Ld)*.7+.45),.25,1.9);
#endif
vec3 E=art*md;vec3 S=skyC*sk*clamp(.6+.4*N.y/(Ng.y+.001)*sign(Ng.y+.001),.6,1.1)+bounce(N,sk);
#ifndef DYN
// Казанский собор: под сводами и за колоннами светло от площади — небо и солнце отскакивают от мостовой
if(M==1&&vC.a>.6&&vC.a<.7)S+=((uSkyH*.7+uSkyA*.3)*.075+uSunC*.026*max(uSunD.y,0.))*(1.-sk)*(Ng.y<-.5?1.25:1.);
// под мостом: небо отражается от воды, по своду бегут зайчики (своды помечены прозрачностью камня, у Троицкого — всё, что ниже настила и смотрит вниз)
if(M==1&&vC.a<.6||uWd>.5&&Ng.y<-.1&&vP.y<-.3){float h=clamp((vP.y+(uWd>.5?8.6:3.4))*.14,0.,1.),r=.4;vec2 zp=vP.xz*mix(1.25,.65,h);float zw=max(length(dFdx(zp)),length(dFdy(zp)));if(uSnow<.5)r=mix(zay(zp,uT),r,smoothstep(.10,.38,zw));S+=(uSkyH*.7+uSkyA*.3+uGlow*.2)*(.066+.22*sk)*(.5+1.25*r);S+=uSunC*(.014+.06*sk)*r*r*2.;}
#endif
#ifndef DYN
if(dj>.001){E+=dj*(ball(vP)*(Ng.y<-.5?.35:1.7)+mix(uDA,uDB,.5+.5*sin(uT*.7+vP.x*.6))*(.35+.65*uBeat));}
#endif
#ifdef DYN
em*=uEm;
#endif
float sv=0.;if(uSunC.r>.002&&(dot(Ng,uSunD)>0.||trans.y>0.))sv=sunV(vP,Ng)*smoothstep(.006,.05,sk)*fsh;
em*=mix(max(smoothstep(0.,.35,uArt),.1),1.,uIn);em+=emD;
vec3 c=diff*(E+S+uSunC*max(dot(N,uSunD),0.)*sv)+em;if(trans.x+trans.y>0.)c+=trans*((art+skyC*sk)*.24+uSunC*sv*(.16+.30*max(-dot(N,uSunD),0.)+.75*pow(max(dot(-V,uSunD),0.),4.)));
#if !defined(CHEAP)&&!defined(LITE)
vec3 spec=specL(vP,N,V,rough,F0,art+S*.3);if(sv>0.){vec3 H=normalize(uSunD+V);float a=max(rough*rough,.02);float nh=max(dot(N,H),0.),nl=max(dot(N,uSunD),0.);spec+=min(uSunC*(F0+(1.-F0)*pow(1.-clamp(dot(V,H),0.,1.),5.))*D(nh,a)*nl*.25/(max(nl,dot(N,V))*.8+.2),vec3(12.))*sv;}float nv=clamp(dot(N,V),0.,1.);vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);if(M==22)F=vec3(.012);vec3 R=reflect(-V,N);float iv=smoothstep(.02,.2,sk)*SALON;vec3 amb=art+S*.4;vec3 envI=envIn(R,amb*.8),envO=envOut(vP,R,sk)*clamp(sk*3.+.1,0.,1.);vec3 env=mix(envI,envO,uIn>.5?iv*.5:iv);float gls=1.-rough;env=mix(amb*.7,env,gls*gls);
float rf=0.;if(uRf>.5&&Ng.y>.9&&abs(vP.y-uPY-(uIn>.5?0.:.07))<.121&&rough<.75){vec2 s=gl_FragCoord.xy*uRS;vec2 of=vec2(N.x,N.z)*.09;float lod=uIn>.5?rough*8.5:mix(rough*9.,.0,pud);vec3 r=textureLod(uRefl,s+of,lod).rgb;if(uIn<.5&&pud<.99){vec3 q=vec3(0);for(int i=-2;i<=2;i++)q+=textureLod(uRefl,s+of+vec2(0.,float(i)*.028*rough),lod).rgb;r=mix(q/5.,r,pud);}env=r;F=uIn>.5?vec3(.045+.55*pow(1.-nv,4.))*(1.-rough*.8):mix(vec3(.03+.55*pow(1.-nv,4.))*wet,vec3(.035+.965*pow(1.-nv,5.)),pud);}
float ao=mix(.55+.45*hgt,1.,.4);c=c*ao+spec*(1.-.6*step(15.5,-float(M)))+env*F*(M<16||M>31?mix(.5,1.,gls):1.);
if(coat>0.){float Fc=(cf0+(1.-cf0)*pow(1.-(M==38?max(dot(Nc,V),0.):nv),5.))*coat;vec3 Rc=reflect(-V,Nc),eo=envOut(vP,Rc,sk);if(M==16)eo=dull(eo,Rc);vec3 e=mix(envIn(Rc,amb),eo,uIn>.5?iv*.5:iv);c=c*(1.-Fc)+e*Fc+specL(vP,Nc,V,.12,vec3(.04),art+S)*coat*.6;}
#else
#ifdef LITE
// блеск одной выборкой: лак, стекло, мокрый асфальт, медь
c=c*mix(.55+.45*hgt,1.,.4)+lsp*(1.-.6*step(15.5,-float(M)));
bool mr=uRf>.5&&Ng.y>.9&&abs(vP.y-uPY-(uIn>.5?0.:.07))<.121&&rough<.75;
if(mr){float nv=clamp(dot(N,V),0.,1.),f5=pow(1.-nv,4.);vec2 q=gl_FragCoord.xy*uRS+N.xz*.09;float ld=uIn>.5?rough*8.5:rough*9.*(1.-pud);vec3 r=textureLod(uRefl,q,ld).rgb;if(uIn<.5&&pud<.99)r=mix((r+textureLod(uRefl,q+vec2(0.,.05*rough),ld).rgb+textureLod(uRefl,q-vec2(0.,.05*rough),ld).rgb)*.3333,r,pud);c+=r*(uIn>.5?vec3(.045+.55*f5)*(1.-rough*.8):mix(vec3(.03+.55*f5)*wet,vec3(.035+.965*f5*(1.-nv)),pud));}
{float g=mr?coat:met>.5?1.:max(coat,smoothstep(.6,.1,rough));if(g>.02&&M!=22&&M!=39){vec3 R=reflect(-V,N);float iv=smoothstep(.02,.2,sk)*(uIn>.5?.5:1.)*SALON;vec3 am=(art+S*.4)*.8,e=envIn(R,am);if(iv>.01){vec3 eo=envOut(vP,R,sk);if(M==16&&coat>.1)eo=dull(eo,R);e=mix(e,eo*clamp(sk*3.+.1,0.,1.),iv);}/* металл не чистое зеркало: часть света рассеяна, как на компьютере */if(met>.5)e=mix((art+S*.4)*.7,e,(1.-rough)*(1.-rough));vec3 f0=coat>.1?vec3(cf0):F0,F=f0+(1.-f0)*pow(1.-clamp(dot(N,V),0.,1.),5.);if(coat>.1)c=c*(1.-F*g)+lsp*coat*.6;c+=e*F*g;if((M==16&&coat>.1||met>.5)&&sv>0.){/* солнце на бронзе и золоте */vec3 H=normalize(uSunD+V);float nl=max(dot(N,uSunD),0.);c+=min(uSunC*F0*D(max(dot(N,H),0.),rough*rough)*nl*.25/(max(nl,dot(N,V))*.8+.2),vec3(6.))*sv;}}}
#endif
#endif
#ifdef CHEAP
// у металла нет своего цвета, только то, что в нём отражается. Этой программой рисуются отражения в воде и всё дальше 700 м: без строки ниже купол Исаакия с крыши Зингера и шпиль Петропавловки с Сенатской были чёрными
if(met>.5){vec3 R=reflect(-V,N),H=normalize(uSunD+V);float q=(1.-rough)*(1.-rough)*smoothstep(.02,.2,sk)*(1.-uIn),nl=max(dot(N,uSunD),0.);c+=(F0+(1.-F0)*pow(1.-clamp(dot(N,V),0.,1.),5.))*mix((art+S*.4)*.7,mix(uGrd*.6+uSkyH*.12,sky(R,0.),smoothstep(-.13,.05,R.y)),q);if(sv>0.)c+=min(uSunC*F0*D(max(dot(N,H),0.),rough*rough)*nl*.25/(max(nl,dot(N,V))*.8+.2),vec3(6.))*sv;}
#endif
c=fog(c,vP);if(bad(c))c=fog(lin(vC.rgb)*art,vP);o=vec4(c,leafA);}`;
// телефон. Видеочип Apple сам не красит то, что закрыто, но только если программа ничего не вырезает.
// Поэтому у каждой группы рисунка своя программа, и в ней только её материалы: короткая собирается в разы быстрее.
// 1 — черновая для отражений; 2 — сплошное, без вырезов; 3 — вырезанное (листва, решётки, вывески; список в kuski.js), 4 — всё вместе; 5 — одни стёкла; 7 — вещи.
// Новый материал впишите сюда: tools/pack_geo.mjs проверяет, что в сборках нет чужих
export const MATS={3:[22,39,40,41,90,92,97],5:[23],7:[1,5,6,8,11,13,14,16,17,18,19,21,24,27,28,29,30,42,43]};
export const only=(f,k)=>{if(k===1||k===2){f=f.replace(/\bM==(22|23|39|40|41|90|92|97)\b/g,'false');return k===2?f.replace(/discard;/g,'{}'):f}const L=Array.isArray(k)?k:MATS[k];if(!L)return f;f=f.replace(/\bM==(\d+)\b/g,(m,n)=>k===7&&+n>89||L.includes(+n)?m:'false');if(!L.some(n=>n<16))f=f.replace(/\bM<16\b/g,'false');return k===5?f.replace('int M=vM;','const int M=23;'):f};
export const WF=(d,k)=>only(WFS(d,k),k===1?0:k);
// Windows: там шейдеры собирает Direct3D. Он вклеивает каждую функцию во все места, где её зовут, и время растёт куда быстрее текста: общий шейдер стен собирался минуту-полторы, и страница на первом входе вставала, а один материал собирается за секунду.
// Поэтому материалы поделены на группы, и у каждой группы своя программа. Рисуют они то же самое, теми же формулами
export const GR=[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],[16,17,18,19,21,24,25,26,27,28,29,30,33,34,94,96],[37],[38,20],[35,36],[22,39,40,41,90,92,97],[31,32,42,43,91,95]],GI=new Uint8Array(128).fill(1),VYR=5;/* VYR — группа с вырезами: листва, решётки, провода */GR.forEach((l,i)=>l.forEach(n=>{GI[n]=i}));
// цикл с известным числом шагов Direct3D разворачивает целиком. Прячем число от него: uPv всегда ноль
// Блики от ламп строкой, без цикла. Сафари и Хром на Маке проверяют каждый номер лампы, который меняется в цикле, и кадр выходит почти вдвое дольше: на виртуальном Маке Некрасова 26 мс против 15, Парадная 22 против 9.
// Формула одна: тело цикла берём из specL и подставляем постоянные номера. В Windows цикл остаётся, иначе программа дольше собирается; телефон считает лампы сам (litL)
export const strokoy=f=>f.replace(/vec3 specL\(vec3 p[^\n]*\n/,t=>{const a='for(int i=0;i<10;i++){if(i>=uLN)break;',i=t.indexOf(a),j=t.lastIndexOf('}return min('),b=t.slice(i+a.length,j).replace(/uLP\[i\]/g,'P').replace(/uLC\[i\]/g,'C').replace(/continue;/g,'return;');
 return i<0||j<i?t:'void specO(vec4 P,vec3 C,vec3 p,vec3 N,vec3 V,vec3 F0,float a,float al,inout vec3 s){'+b+'}\n'+t.slice(0,i)+kazh(10,'uLN',i=>`specO(uLP[${i}],uLC[${i}],p,N,V,F0,a,al,s);`)+t.slice(j+1)});
export const petli=f=>f.replace(/(precision highp sampler2DArray;)/,'$1uniform int uPv;').replace(/for\(int (\w)=(-?\d+);\1(<=?)(\d+);\1\+\+\)(?!s\+=texture\(t)/g,'for(int $1=$2;$1$3$4+uPv;$1++)');
// карта теней от солнца
export const SMF=HEAD+LEAF+CVET+GRATE+`in vec2 vU;in vec4 vC;in float vMf;uniform sampler2D uLf;uniform vec2 uSea2;void main(){int vM=int(vMf+.5);if(vM==23||vM==19||vM==31||vM==40)discard;if(vM==39){float c=grate(vU,int(vC.a*255.+.5)&15,length(vec2(dFdx(vU.x),dFdy(vU.x))),length(vec2(dFdx(vU.y),dFdy(vU.y))));if(c<h21(gl_FragCoord.xy*.37))discard;}if(vM==22){if(vU.y>6.){vec2 d,id;if(uSea2.x>.5||uSea2.y>.85||vC.a>.5&&cvet(vU-vec2(0.,8.),1.,d,id)<0.)discard;}else if(vU.x>-.5){if(vU.y>1.&&vU.x<2.)discard;vec4 t=texture(uLf,vU*vec2(.25,.5));if(t.a<.48)discard;float gr=smoothstep(.0,.03,t.g-t.r*.92);if(gr>.2&&(uSea2.x>.5||uSea2.y>.85&&h21(floor(vU*46.))<.55))discard;}else if(leafMask(vU,vC.a)<.03)discard;}}`;
export const SMP=HEAD+`void main(){}`;
export const SKYF=HEAD+ENV+`in vec2 vU;out vec4 o;uniform mat4 uIVP;void main(){vec4 a=uIVP*vec4(vU*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uCam);vec3 c=sky(d,1.);c=mix(c,uFogC,exp(-max(d.y,0.)*14.)*clamp(uFog*60.,0.,.95));if(uNight>.03&&uFog<.006){float s=h21(floor(d.xz/(d.y+.3)*260.));c+=step(.9988,s)*uNight*.4*smoothstep(.3,.7,d.y);}o=vec4(c,1.);}`;
export const SKYV=`#version 300 es
out vec2 vU;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vU=p;gl_Position=vec4(p*2.-1.,1.,1.);}`;
// ── свечение ламп, дождь, снег, тени под ногами, дым ──
export const GLOWV=HEAD+`layout(location=0)in vec4 aA;layout(location=1)in vec4 aB;uniform mat4 uVP;uniform vec3 uCam,uRt,uUp;uniform float uT;uniform int uMode;uniform vec2 uVel;uniform vec4 uSal;uniform float uSy;out vec2 vU;out vec4 vC;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vU=q;vC=aB;vec3 p=aA.xyz;if(uMode==0){float d=distance(p,uCam);p+=normalize(uCam-p)*min(aA.w>.6?.56:.35,d*.3);/* уличный фонарь шире лампы: иначе его шапка и ушки торчат из света тёмными пятнами */p+=(uRt*q.x+uUp*q.y)*aA.w;}
else if(uMode==1||uMode==2){vec3 b=vec3(26.,13.,26.);float sp=uMode==1?11.:1.25;vec3 w=aA.xyz*b;w.y-=uT*sp*(.8+.4*aA.w);w.xz+=uMode==2?vec2(sin(uT*.9+aA.w*40.),cos(uT*.7+aA.w*31.))*.35+uT*.25:vec2(uT*.7,0.);p=uCam+mod(w-uCam+b*.5,b)-b*.5;vec3 r=normalize(cross(p-uCam,vec3(0,1,0))+1e-4);if(uMode==1)p+=r*q.x*.0045+vec3(.03,.42,0.)*q.y*.5;else p+=(uRt*q.x+uUp*q.y)*(.012+.014*aA.w);vC.a=smoothstep(.4,1.6,distance(p,uCam));if(abs(p.x-uSal.x)<uSal.z&&abs(p.z-uSal.y)<uSal.w&&p.y<uSy)vC.a=0.;/* в вагоне и в зале за дверью сухо */}
else if(uMode==3){p+=vec3(q.x,0.,q.y)*aA.w;}else if(uMode==5){/* струи фонтана: aB — скорость у сопла и сдвиг по времени */float T=.2039*aB.y,t=fract(uT/T+aB.w)*T,k=t/T;vec3 v=aB.xyz-vec3(0.,9.81*t,0.);p+=aB.xyz*t-vec3(0.,4.905*t*t,0.);vec3 d=normalize(v);p+=d*q.y*(.20+.12*k)+normalize(cross(p-uCam,d)+1e-4)*q.x*aA.w*(.7+1.6*k);vC=vec4(1.,1.,1.,min(k*8.,1.)*(1.-.6*k));}else{p+=(uRt*q.x+uUp*q.y)*aA.w;}
gl_Position=uVP*vec4(p-uCam,1.);}`;
export const GLOWF=HEAD+`in vec2 vU;in vec4 vC;out vec4 o;uniform int uMode;uniform vec3 uCol;uniform float uT;void main(){float r=length(vU);if(uMode==0){float g=exp(-r*r*7.)-.0009;float c=exp(-r*r*90.);o=vec4(uCol*vC.rgb*max(g*.20*vC.a+c*.6,0.),0.);}else if(uMode==1){o=vec4(uCol*max(0.,1.-abs(vU.x))*max(0.,1.-vU.y*vU.y)*vC.a,0.);}else if(uMode==2){float a=smoothstep(1.,.3,r)*vC.a;o=vec4(uCol*a,a*.8);}else if(uMode==3){float a=vC.a*exp(-r*r*3.2)*smoothstep(1.,.7,r);o=vec4(vC.rgb*a,a);}else if(uMode==5){float a=(1.-smoothstep(.15,1.,abs(vU.x)))*(1.-vU.y*vU.y)*vC.a*.42;o=vec4(uCol*a,a*.8);}else{float n=fbm(vU*1.6+vC.a*20.+vec2(0.,-uT*.25));float a=smoothstep(1.,.1,r)*smoothstep(.3,.8,n)*vC.b;o=vec4(uCol*a,a*.6);}}`;
// ── финальная обработка ──
export const DOWN=HEAD+`in vec2 vU;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;uniform float uFirst;void main(){vec3 s=vec3(0);float w=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 c=texture(uA,vU+vec2(x,y)*uPx).rgb;if(bad(c))continue;c=min(c,vec3(60.));float k=(2.-abs(float(x)))*(2.-abs(float(y)));if(uFirst>.5)k/=1.+max(c.r,max(c.g,c.b));s+=c*k;w+=k;}o=vec4(s/max(w,1e-4),1.);}`;
export const UP=HEAD+`in vec2 vU;out vec4 o;uniform sampler2D uA,uB;uniform vec2 uPx;uniform float uK;void main(){vec3 s=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=texture(uA,vU+vec2(x,y)*uPx).rgb*(2.-abs(float(x)))*(2.-abs(float(y)));o=vec4(mix(texture(uB,vU).rgb,s/16.,uK),1.);}`;
// яркость кадра помнит прошлую: попадёт сюда одно «не число», и экран чернеет навсегда. Поэтому битое не считаем, а битую память начинаем заново
export const EXPO=HEAD+`out vec4 o;uniform sampler2D uA,uB;uniform float uK;uniform vec2 uLim;uniform float uLod;void main(){float s=0.,w=0.;for(int y=0;y<8;y++)for(int x=0;x<8;x++){vec2 u=(vec2(x,y)+.5)/8.;float k=(1.-.7*length(u-.5))*mix(1.,.35,smoothstep(.45,.72,u.y));float q=dot(textureLod(uA,u,uLod).rgb,vec3(.25,.6,.15));if(bad(vec3(q)))continue;s+=log(max(q,.003))*k;w+=k;}float a=w>0.?exp(s/w):.16;float e=clamp(.16/a,uLim.x,uLim.y);float p=texelFetch(uB,ivec2(0),0).r;o=vec4(p<=0.||bad(vec3(p))?e:mix(p,e,uK));}`;
export const AOF=HEAD+`in vec2 vU;out vec4 o;uniform sampler2D uD;uniform vec2 uPx;uniform vec4 uPr;
// точка по настоящему пикселю глубины: иначе на пологих стенах идут полосы
vec3 at(vec2 u){vec2 s=vec2(textureSize(uD,0));ivec2 i=ivec2(clamp(floor(u*s-.5),vec2(0),s-1.));float d=texelFetch(uD,i,0).r;d=uPr.x*uPr.y/(uPr.y-d*(uPr.y-uPr.x));return vec3(((vec2(i)+.5)/s*2.-1.)*uPr.zw,1.)*d;}
void main(){vec3 p=at(vU);float d0=p.z;if(d0>60.){o=vec4(1);return;}vec2 e=uPx;vec3 r1=at(vU+vec2(e.x,0))-p,l1=p-at(vU-vec2(e.x,0)),u1=at(vU+vec2(0,e.y))-p,b1=p-at(vU-vec2(0,e.y));/* у края кадра соседа с одной стороны нет: берём того, что есть, иначе по краю тёмная полоса */bvec2 lo=lessThan(vU,e*2.5),hi=greaterThan(vU,1.-e*2.5);vec3 px=lo.x||!hi.x&&abs(r1.z)<abs(l1.z)?r1:l1,py=lo.y||!hi.y&&abs(u1.z)<abs(b1.z)?u1:b1;vec3 N=normalize(cross(py,px));if(N.z>0.)N=-N;float R=.42,s=0.;float a0=h21(gl_FragCoord.xy)*6.283,j=h21(gl_FragCoord.yx+7.);for(int i=0;i<11;i++){float a=a0+float(i)*2.399,r=sqrt((float(i)+j)/11.)*R;vec2 uv=vU+vec2(cos(a),sin(a))*r/d0/uPr.zw*.5;if(any(lessThan(uv,vec2(0)))||any(greaterThan(uv,vec2(1))))continue;vec3 q=at(uv)-p;float l=dot(q,q);s+=max(0.,dot(q,N)-.0036*d0-.006)/(l+.02)*step(l,R*R*1.7)*r;}o=vec4(clamp(1.-s*1.15/11.*2.,0.,1.));}`;
export const POST=HEAD+`in vec2 vU;out vec4 o;uniform sampler2D uA,uB,uAO,uE,uD;uniform vec2 uPx;uniform float uT,uDr,uAoOn,uFade,uBl,uSat,uEv,uTe,uShp;uniform vec3 uTint;uniform vec4 uPr;
vec3 agc(vec3 x){vec3 a=x*x,b=a*a;return 15.5*b*a-40.14*b*x+31.96*b-6.868*a*x+.4298*a+.1191*x-.00232;}
// кривая камеры AgX: света не выгорают, тени не чернеют
vec3 tm(vec3 v){v=mat3(.842479062,.0423282423,.0423756550,.0784336,.878468636,.0784336,.0792237451,.0791661275,.879142974)*v;v=clamp((log2(max(v,1e-10))+12.47393)/16.5,0.,1.);v=agc(v);float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,0.),vec3(1.28));l=pow(l,1.28);v=l+(v-l)*1.36;return clamp(mat3(1.196879005,-.0528968518,-.0529716355,-.0980208811,1.151903130,-.0980434501,-.0990297441,-.0989611768,1.151073673)*v,0.,1.);}
float lm(vec3 c,float k){float l=dot(c,vec3(.25,.6,.15))*k;return l/(1.+l);}
vec3 get(vec2 u){vec2 c=u-.5;float r=dot(c,c);vec3 a=vec3(texture(uA,u+c*r*.0012).r,texture(uA,u).g,texture(uA,u-c*r*.0012).b);if(uAoOn>.5){vec2 p=uPx*2.;float d0=texture(uD,u).r,s=0.,w=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 q=u+(vec2(x,y)-.5)*p;float k=1./(1.+abs(texture(uD,q).r-d0)*9000.);s+=texture(uAO,q).r*k;w+=k;}float ao=s/max(w,.001);float l=dot(a,vec3(.33));a*=mix(ao,1.,smoothstep(.7,3.,l));}return a;}
void main(){vec2 u=vU;if(uDr>.0){u+=vec2(sin(uT*.9+u.y*3.),cos(uT*.7+u.x*2.5))*.006*uDr;}vec3 c=get(u);if(uDr>.05){vec2 d=vec2(sin(uT*.6),cos(uT*.47)*.4)*.013*uDr;c=mix(c,texture(uA,u+d).rgb,.42*min(uDr,1.));}if(uTe>.01){float y=1.-vU.y;vec2 q=vec2(vn(vec2(vU.x*7.,vU.y*4.+uT*.22)),vn(vec2(vU.x*6.+9.,vU.y*5.+uT*.28)))-.5;float w=uTe*(.35+.9*smoothstep(.35,1.,y));u+=q*.045*w;c=mix(c,(get(u)+texture(uA,u+q*.02*w).rgb+texture(uA,u-q.yx*.02*w).rgb)*.3333,min(1.,w*1.2));}float ex=texelFetch(uE,ivec2(0),0).r;
 // резкость: картинка мельче экрана, и телефон её размывает. Возвращаем границы, но не дальше самых светлых и тёмных соседей — без каёмок
 if(uShp>0.){float k=ex*uEv,l0=lm(c,k),a=lm(texture(uA,u+vec2(uPx.x,0.)).rgb,k),b=lm(texture(uA,u-vec2(uPx.x,0.)).rgb,k),d=lm(texture(uA,u+vec2(0.,uPx.y)).rgb,k),e=lm(texture(uA,u-vec2(0.,uPx.y)).rgb,k);
  float lo=min(l0,min(min(a,b),min(d,e))),hi=max(l0,max(max(a,b),max(d,e))),w=sqrt(clamp(min(lo,1.-hi)/max(hi,.001),0.,1.)),q=clamp(l0+(l0-(a+b+d+e)*.25)*w*uShp,lo*.9,mix(hi,1.,.1));c*=(q/max(1.-q,.02))/max(l0/max(1.-l0,.02),1e-4);}
 vec3 b=texture(uB,u).rgb;c=mix(c,b,uBl*(1.+uDr*.6)+uTe*.22);c*=ex;c*=uTint*uEv;c=tm(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uSat);vec2 v=vU-.5;c*=1.-dot(v,v)*.16;c+=(h21(gl_FragCoord.xy+fract(uT)*91.)-.5)*.013;o=vec4(c*uFade,1.);}`;
