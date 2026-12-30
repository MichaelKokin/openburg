// Шейдер людей: фотофактуры кожи, волос и ткани, мимика, глаза, перекраска одежды
import {HEAD,ENVSRC} from './shaders.js';
export const PV=HEAD+`layout(location=0)in vec4 aP;layout(location=1)in vec4 aN;layout(location=2)in vec2 aU;layout(location=3)in uvec4 aB;layout(location=4)in vec4 aW;layout(location=5)in vec4 aM0;layout(location=6)in vec4 aM1;layout(location=7)in vec4 aM2;
uniform mat4 uVP;uniform vec3 uCam;uniform highp sampler2D uBn;uniform int uId;uniform vec4 uPl;uniform float uSc;uniform vec4 uMo,uSh;uniform vec3 uVo;uniform vec3 uEyeC;uniform float uHair;out vec3 vP,vL,vN,vR,vVN,vT;out vec2 vU;out vec3 vK;
mat3x4 bn(uint b){int i=int(b)*3;return mat3x4(texelFetch(uBn,ivec2(i,uId),0),texelFetch(uBn,ivec2(i+1,uId),0),texelFetch(uBn,ivec2(i+2,uId),0));}
void main(){vec3 q=aP.xyz/128.;q+=2.6*(aM0.xyz*uMo.x+vec3(aM0.w,aM1.xy)*uMo.y+vec3(aM1.zw,aM2.x)*uMo.z+aM2.yzw*uMo.w);if(dot(uSh,uSh)>0.&&aP.y>uEyeC.y*128.-2300.){vec3 e=q-uEyeC;float nk=smoothstep(-15.5,-10.5,e.y),fr=smoothstep(-6.,0.,e.z),dn=smoothstep(-.5,-9.,e.y);q.z+=fr*exp(-e.x*e.x*.45)*(uSh.x*.75*exp(-pow((e.y+1.9)/1.25,2.))+uSh.w*.5*exp(-pow((e.y+3.6)/1.3,2.)));q.y+=uSh.y*1.1*dn*nk*-1.;q.x*=1.+uSh.z*.16*smoothstep(-3.,-8.,e.y)*nk;/* объём причёски и бороды */q+=aN.xyz*(uVo.x*smoothstep(5.2,8.8,e.y+max(0.,-e.z-6.)*.7)+uVo.y*smoothstep(-4.6,-7.2,e.y)*smoothstep(-13.5,-10.,e.y)*smoothstep(-8.,-4.,e.z)*(1.-exp(-e.x*e.x*.16-pow((e.y+6.6)/1.1,2.))));/* припухлость: щёки, желваки, мешки под глазами, веки */if(uVo.z>0.){float ax=abs(e.x),f=smoothstep(-2.5,1.5,e.z)*uVo.z;q+=aN.xyz*f*(.95*exp(-pow((ax-4.9)/2.1,2.)-pow((e.y+4.6)/2.3,2.))+.80*exp(-pow((ax-4.6)/2.4,2.)-pow((e.y+8.6)/2.,2.))+.30*exp(-pow((ax-3.3)/1.5,2.)-pow((e.y+1.75)/.62,2.))+.22*exp(-pow((ax-3.4)/1.6,2.)-pow((e.y-1.5)/.6,2.)));}}mat3x4 M=bn(aB.x)*aW.x+bn(aB.y)*aW.y+bn(aB.z)*aW.z+bn(aB.w)*aW.w;vec3 p=vec4(q,1.)*M,n=vec4(aN.xyz,0.)*M;p*=.01*uSc;float c=cos(uPl.w),s=sin(uPl.w);vL=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);/* от себя, а не от начала города: за километры точности на рельеф не хватает */vP=vL+uPl.xyz;vN=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);vT=vec3(0,1,0);if(uHair>1.5){/* куда лежит волос: угол вокруг нормали */vec3 m=normalize(aN.xyz),b=normalize(cross(m,abs(m.z)<.9?vec3(0,0,1):vec3(1,0,0)));float a=aN.w*3.14159265;vec3 t=vec4(b*cos(a)+cross(m,b)*sin(a),0.)*M;vT=vec3(t.x*c+t.z*s,t.y,-t.x*s+t.z*c);}vR=q;vU=aU;
 float arm=0.,ey=0.;for(int i=0;i<4;i++){uint b=aB[i];if(b>=5u&&b<=10u||b>=23u)arm+=b>=23u?aW[i]*2.:aW[i];/* у пальцев больше единицы */if(b==21u||b==22u)ey+=aW[i];}vK=vec3(max(aP.w/16256.,0.),arm,ey>0.||uHair>.5?ey:aN.w);/* у тела третье число — чья ткань, см. odezhda в folk.js */vVN=aN.xyz;gl_Position=uVP*vec4(vP-uCam,1.);}`;
export const PF=cheap=>HEAD.replace('precision highp sampler2DArray;','precision highp sampler2DArray;\n'+(cheap?'#define CHEAP\n':''))+ENVSRC+`in vec3 vP,vL,vN,vR,vVN,vT;in vec2 vU;in vec3 vK;out vec4 o;uniform vec4 uAmb[6];uniform vec3 uDj2;uniform float uClip,uPY,uArms,uHair,uA2C,uGh,uKit;uniform sampler2D uC,uNm,uAt;uniform vec4 uTat,uTop,uBot,uHrC,uFx;uniform vec3 uAv,uSkT,uEye;uniform float uWet2;
// ткань и волосы: свет и складки берём с фотографии, цвет — свой
vec3 dyh(vec3 c,vec4 t,float av){float l=min(dot(c,vec3(.3,.59,.11))/max(av,.004),2.3);vec3 q=t.rgb*l;q=mix(q,vec3(dot(q,vec3(.3,.59,.11))),.14+.26*smoothstep(.7,2.,l));return mix(c,q,t.a);}
vec3 dye(vec3 c,vec4 t,float av,float m){float l=dot(c,vec3(.3,.59,.11))/max(av,.004);return mix(c,t.rgb*clamp(l,0.,2.6),m*t.a);}
void main(){if(uClip>.5&&vP.y<uPY)discard;if(uArms>.5&&vK.y<.35)discard;vec3 Ng=normalize(vN),V=normalize(uCam-vP);if(!gl_FrontFacing&&uHair<1.5)Ng=-Ng;vec4 T=texture(uC,vU);if(uHair<.5)T.a=clamp(T.a*2.02-1.01,0.,1.);vec3 c=T.rgb;float al=1.;bool hd=uHair<.5&&vU.x<.5;float ro=.8,skin=0.,sheen=0.,hr=0.,eye=0.,sp=0.,ao=mix(1.,vK.x,uHair>.5&&uHair<1.5?.5:.85);vec3 N=Ng;
 if(uHair>.5){al=T.a;
#ifdef CHEAP
  if(al<.5)discard;
#else
  float w=max(fwidth(al),.02);float a2=uHair>1.5?clamp(al*1.3-.06,0.,1.):clamp((al-.42)/w+.5,0.,1.);if(uA2C<.5){if(al<.4)discard;}else{if(a2<.03)discard;al=a2;}
#endif
  hr=1.;c=dyh(c,uHrC,uAv.z);ro=.46;}
 else{
#ifndef CHEAP
  vec4 q=texture(uNm,vU);vec2 b=(q.rg*255.-127.5)/127.5;sp=q.b;vec3 dx=dFdx(vL),dy=dFdy(vL);vec2 ux=dFdx(vU),uy=dFdy(vU);vec3 r1=cross(dy,Ng),r2=cross(Ng,dx);float det=dot(dx,r1);vec3 t=(r1*ux.x+r2*uy.x),bt=(r1*ux.y+r2*uy.y);float k=inversesqrt(max(max(dot(t,t),dot(bt,bt)),1e-24));N=normalize(Ng*sqrt(max(1.-dot(b,b),.05))+(t*b.x-bt*b.y)*k*sign(det)*(hd?.9:1.15));
#endif
  if(hd){hr=T.a;eye=vK.z;ao=mix(ao,1.,.55*hr);c=mix(c*uSkT,dyh(c,uHrC,uAv.z),hr*step(eye,.3));skin=(1.-hr);if(eye>.5){skin=0.;hr=0.;c=T.rgb;c=mix(c,c*uEye*2.,smoothstep(.06,.12,abs(c.r-c.b)+.05)*.0);}
   vec3 p=vR-uEyeC;float X=abs(p.x);
   if(uFx.x+uFx.y>0.&&eye<.5){// щетина и короткая борода: по линии челюсти, мимо губ
    float j=smoothstep(-3.9,-6.6,p.y-(X>4.2?(X-4.2)*1.2:0.))*smoothstep(-13.2,-10.9,p.y)*smoothstep(-9.8,-5.4,p.z);float up=smoothstep(.9,.4,abs(p.y+5.55+X*.10))*smoothstep(4.,3.,X)*step(-3.,p.z);float lip=smoothstep(1.,.72,length(vec2(X/2.75,(p.y+7.25)/1.0)))*step(-3.5,p.z);float m=max(j,up)*(1.-lip);float n1=vn(vec2(p.x*13.,p.y*9.+p.z*9.)),n2=vn(vec2(p.x*4.+p.z*3.,p.y*2.6));float st=.45+.55*step(.45,n1);c=mix(c,mix(uHrB,c*.5,.45),m*uFx.x*st*.6);float n3=vn(vec2(p.x*22.+p.z*6.,p.y*5.));float dn=smoothstep(.16,.88,m*uFx.y*(.78+.45*n2)+(n1-.5)*.30+(n3-.5)*.22);c=mix(c,mix(uHrB,c,.10)*(.70+.95*n3*n1+.25*n2),dn*step(.01,uFx.y)*.90);skin*=1.-dn*.9;hr=max(hr,dn*.8);}
   if(uFx.z>0.){float X2=abs(vR.x);vec3 e=vR-uEyeC;float h=(e.y-3.4)*.8-(e.z+1.)*.55-max(0.,X2-5.)*.3;float m=smoothstep(-.6,.9,h)*uFx.z;float n1=vn(vec2(vR.x*12.+vR.z*7.,vR.y*11.));c=mix(c,mix(uHrB,c*.55,.35),m*(.55+.4*n1));hr=max(hr,m*.3);}
   if(uFx.w>.5){vec2 q=vec2((p.z+12.5)/8.5,(p.y+16.4)/3.6);if(p.x>0.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float k=1.-texture(uAt,vec2(mix(uTat.z,uTat.x,q.x),mix(uTat.w,uTat.y,q.y))).r;c=mix(c,vec3(.035,.045,.06),k*.78);}}
   ro=mix(mix(.50,.36,clamp(sp*2.2,0.,1.)),.5,hr);sheen=.1;}
  else if(uKit>.5){
   // Спортивный комплект в координатах выкройки. Зависит от позы так же, как сама ткань.
   float x=abs(vR.x),y=vR.y,z=vR.z;
   vec3 cloth=uTop.rgb,trim=vec3(.87,.75,.53),dark=uBot.rgb;
   float fleck=vn(vR.xy*3.+vR.zz*.7)-.5;
   float drape=1.+.066*sin(x*1.6+.21*y)+.056*sin(.9*x-.22*y+z)+.12*fleck;
   vec3 arm=vec3(.50,.229,.148)*uSkT*(.96+.04*sin(.95*x+.2*y)+.04*fleck);
   if(vK.y>.24||y>104.){
    float neck=length(vec2(x,(y-151.)*.69))-9.;
    float edge=min(neck,min(14.4+.28*max(0.,135.-y)-x,8.35-vK.y*28.));
    float bare=1.-smoothstep(-.17,.17,edge);
    c=mix(trim,cloth,smoothstep(.72,1.12,edge));
    // Боковая вставка и узкая окантовка спортивной формы.
    if(y<126.&&x>12.&&abs(z)<4.2)c=mix(dark,trim,step(3.35,abs(z)));
    if(z>7.&&y>125.&&y<130.&&vR.x>5.&&vR.x<9.){
     float badge=length(vec2(vR.x-7.,y-127.5));
     if(badge<1.88)c=badge>1.49||abs(y-127.5)<.44?trim:dark;
    }
    if(uArms>.5||vK.y>.31||y>150.){
     bare=1.;
     if(T.a<.32||vK.y>1.18)arm=mix(arm,T.rgb*uSkT,1.-smoothstep(.08,.32,T.a));
    }
    c=mix(c*drape,arm,bare);skin=bare;ro=.81-.27*skin;sheen=.18*(1.-skin);
   }else if(y>59.){
    // Высокий широкий пояс, подгибка штанин, два канта и нашивка без марки.
    float seam=abs(z+1.5);
    c=mix(dark,cloth,1.-smoothstep(3.2,3.8,seam));
    if(x>13.&&abs(seam-3.95)<.46)c=trim;
    if(y<62.)c=trim;
    if(y>95.){
     c=trim*(.93+.055*cos(y*6.));
     if(abs(y-96.3)<.45||abs(y-102.9)<.39)c=dark;
     if(x<5.4&&z>8.&&abs(y-99.5)<2.95)c=dark;
     if(x<3.1&&z>8.&&abs(y-99.5)<1.14)c=cloth;
    }
    c*=drape;ro=.53;sheen=.34;
   }else if(y>29.){c=mix(arm,T.rgb*uSkT,.65*(1.-T.a));skin=1.;ro=.52;}
   else if(y>10.){
    c=(abs(y-24.)<1.3||abs(y-27.)<.56?cloth:trim)*(.92+.048*cos(11.*x));ro=.8;
   }else{c=mix(T.rgb,cloth,.52);if(y<2.)c=trim;ro=.47;}
  }
  else{float cl=T.a;if(uArms>.5&&dot(vec3(abs(vR.x),vR.y,vR.z)-vec3(38.8,122.,-4.),vec3(.659,-.649,.379))<32.4){/* манжета красится вместе с рукавом: в маске ткани её край бледный; кожа светлее и рыжее ткани */vec3 k=textureLod(uC,vU,3.).rgb;cl=max(cl,max(1.-smoothstep(.53,.57,(k.r-k.b)/max(k.r,.004)),1.-smoothstep(.08,.12,dot(k,vec3(.3,.59,.11)))));}cl*=1.-smoothstep(1.15,1.5,vK.y);/* ногти в маске бывают «тканью», а красить их под рукав нельзя */float up=max(abs(vK.z)>.5?step(0.,vK.z):smoothstep(97.,99.5,vR.y),step(.25,vK.y));c=mix(c*uSkT,dye(dye(c,uTop,uAv.x,up),uBot,uAv.y,(1.-up)*step(11.5,vR.y)),cl);
   if(uArms>.5&&cl>.02){// рукав у самых глаз: край не проваливается в черноту, видны нити и складки. s — вдоль предплечья, w — вокруг него, сантиметры
    float lu=dot(c,vec3(.3,.59,.11)),av=mix(uAv.x,dot(uTop.rgb,vec3(.3,.59,.11)),uTop.a);c*=mix(1.,max(lu,av*.55)/max(lu,.002),cl);
    vec3 q=vec3(abs(vR.x),vR.y,vR.z)-vec3(38.8,122.,-4.);float s=dot(q,vec3(.659,-.649,.379)),w=atan(dot(q,vec3(.702,.713,0.)),dot(q,vec3(-.27,.266,.926)))*4.6,fw=fwidth(s)+.5*fwidth(w),tw=sin((s+w*.55)*22.)*(1.-smoothstep(.07,.17,fw));
    c*=1.+cl*(tw*.09+(vn(vec2(s*7.,w*7.))-.5)*.24+(vn(vec2(s*1.3,w*.9))-.5)*.22);
    float h=(vn(vec2(s*.42+w*.16,w*.2)+3.)*.55+vn(vec2(s*.95-w*.3,w*.42)+9.)*.2+tw*.007)*.01;vec3 dx=dFdx(vL),dy=dFdy(vL),r1=cross(dy,Ng),r2=cross(Ng,dx);float de=dot(dx,r1);vec2 lm=.8*vec2(length(dx),length(dy)),dh=clamp(vec2(dFdx(h),dFdy(h)),-lm,lm);
#ifdef CHEAP
    N=normalize(N-cl*sign(de)*(r1*dh.x+r2*dh.y)/max(abs(de),1e-12));
#else
    N=normalize(N-.45*cl*sign(de)*(r1*dh.x+r2*dh.y)/max(abs(de),1e-12));
#endif
   }skin=1.-cl;ro=mix(.52,mix(.92,.55,clamp(sp*1.6,0.,1.)),cl);sheen=.12*cl;}
 }
 if(uArms<.5)c*=mix(1.,.78,uWet2*step(.3,Ng.y));
 c=max(c,vec3(.003));
 #define AC(M) (M.x*M.x*(M.x>0.?uAmb[0]:uAmb[1])+M.y*M.y*(M.y>0.?uAmb[2]:uAmb[3])+M.z*M.z*(M.z>0.?uAmb[4]:uAmb[5]))
 vec3 Ns=normalize(mix(N,Ng,skin*.55));vec4 A4=AC(N);if(skin>.02){vec4 b=AC(Ns);vec4 e=AC(normalize(Ng+V*.35));A4=mix(A4,vec4(mix(b.r,e.r,.5),mix(b.g,e.g,.22),mix(A4.b,b.b,.5),b.a),skin);}
 A4.rgb=mix(vec3(dot(A4.rgb,vec3(.4,.5,.1))),A4.rgb,.62-.20*skin)*mix(uArt,1.,uIn);
 vec3 skyC=mix(uGrd,mix(uSkyH+uGlow*.25*max(dot(N,uGlowD),0.),uSkyA,clamp(N.y,0.,1.)),clamp(N.y*.5+.7,0.,1.));vec3 E=A4.rgb*1.1+skyC*A4.a+bounce(N,A4.a)+uDj2*(.5+.5*dot(N,normalize(vec3(.4,.8,.3))));
 vec3 L=ldir(vP,Ng);float w0=dot(N,L);vec3 md=mix(vec3(.62),vec3(1.42),clamp(vec3(w0)+skin*vec3(.22,.06,0.),0.,1.));vec3 aoc=pow(vec3(ao),mix(vec3(1.),vec3(.72,.95,1.05),skin));
 if(eye>.5){float up=smoothstep(.55,-.5,dot(N,vec3(0,-1,0)));aoc=vec3(mix(.78,.42,smoothstep(-.1,.55,N.y)));}
 vec3 r=c*E*md*aoc;float sv=0.;
 if(uSunC.r>.002){sv=sunV(vP,Ng)*smoothstep(.01,.07,A4.a);float nl=dot(N,uSunD),ng=dot(Ns,uSunD);vec3 df=mix(vec3(max(nl,0.)),vec3(smoothstep(-.2,1.,ng),smoothstep(-.1,1.,ng)*.5+max(nl,0.)*.5,max(nl,0.)*.8+max(ng,0.)*.2),skin);r+=c*uSunC*sv*df*mix(vec3(1.),aoc,.4);if(hr>.5){float bk=pow(max(dot(-V,uSunD),0.),6.);r+=c*uSunC*sv*bk*1.6;}}
#ifndef CHEAP
 float nv=clamp(dot(N,V),0.,1.);vec3 env=A4.rgb+skyC*A4.a;vec3 F0=vec3(mix(.04,.028,skin));
 if(hr>.5&&uHair+float(hd)>.5){vec3 t=uHair>1.5?normalize(vT):normalize(cross(N,normalize(vec3(.35,.12,1.))));t=normalize(t+N*(uHair>1.5?.34*(vn(vec2(vU.x*130.,vU.y*3.))-.5):.12*(vn(vec2(vR.x*9.,vR.z*9.))-.5)));vec3 s=vec3(0);for(int i=0;i<4;i++){if(i>=uLN)break;vec3 l=uLP[i].xyz-vP;float d2=dot(l,l);vec3 H=normalize(l/sqrt(d2)+V);float th=dot(t,H);s+=uLC[i]/max(d2,.3)*(pow(max(1.-th*th,0.),70.)*.05+pow(max(1.-th*th,0.),16.)*c*.16)*clamp(A4.g*4.,0.,1.);}if(sv>0.){vec3 H=normalize(uSunD+V);float th=dot(t,H);s+=uSunC*sv*(pow(max(1.-th*th,0.),90.)*.028+pow(max(1.-th*th,0.),18.)*c*.35);}r+=s*ao+env*c*.25*pow(1.-nv,2.);}
 else{vec3 sL=specL(vP,N,V,ro,F0,env);r+=sL*(ro>.8?.35:1.)*ao*mix(1.,.65+sp*2.,skin);if(sv>0.){vec3 H=normalize(uSunD+V);float a=ro*ro;r+=uSunC*sv*min(D(max(dot(N,H),0.),a)*F0.x*max(dot(N,uSunD),0.)*.35*mix(1.,.6+sp*2.4,skin),6.);}}
 float rim=pow(1.-nv,4.);r+=(E*.18+skyC*A4.a*.3)*rim*(sheen+.12+skin*.25)*ao;
 if(eye>.5){vec3 Rf=reflect(-V,normalize(mix(Ng,N,.3)));float F=.03+.6*pow(1.-clamp(dot(Ng,V),0.,1.),5.);vec3 ev=mix(envIn(Rf,E),envOut(vP,Rf,A4.a),smoothstep(.02,.2,A4.a)*(1.-uIn));r+=ev*F*smoothstep(-.3,.3,Rf.y+.2)+specL(vP,Ng,V,.07,vec3(.04),env)*.7;}
#endif
 // дух (P.ghost): цвета почти нет, один дым. Книзу редеет, к краям плотнее, внутри медленно тянется вверх
 if(uGh>0.){float l=dot(r,vec3(.32,.52,.16)),n=vn(vec2(vR.x*.045+vR.z*.04,vR.y*.04-uT*.22))*.6+vn(vec2(vR.x*.12-vR.z*.09,vR.y*.10-uT*.4))*.4,e=1.-abs(dot(N,V));
  r=mix(l*vec3(.94,.98,1.05),r,.16)*(1.+.35*e*e);al=clamp(uGh*smoothstep(2.,105.,vR.y)*mix(.62,1.2,n)*(.86+.5*e*e),0.,.97);}
 r=fog(r,vP);if(bad(r))r=fog(A4.rgb*.3,vP);o=vec4(r,al);}`.replace('uniform float uWet2;','uniform float uWet2;uniform vec3 uEyeC;uniform vec3 uHrB;');
