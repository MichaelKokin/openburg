// Шейдеры фасадов улицы Некрасова: 37 — старая стена (руст, швы, потёки, заплаты, осыпи), 38 — окно, 39 — кованая решётка, 40 — буквы и рисунки без фона, 41 — провод.
// Рельеф здесь рисованный: глубина швов и рам считается от взгляда, поэтому вершин почти не нужно.
export const GRATE=`
// покрытие пикселя линией: d — до середины линии, w — полуширина, f — размер пикселя
float bx(float d,float w,float f){f=max(f,1e-4);return clamp((min(d+.5*f,w)-max(d-.5*f,-w))/f,0.,1.);}
float per(float x,float p){return (fract(x/p+.5)-.5)*p;}
float grate(vec2 u,int k,float fx,float fy){float f=max(fx,fy),c=0.;if(k<3)c=max(bx(u.y-.045,.014,fy),bx(u.y-.985,.02,fy));
 if(k==0){c=max(c,bx(per(u.x,.125),.0075,fx));c=max(c,max(bx(u.y-.80,.009,fy),bx(u.y-.19,.009,fy)));float X=per(u.x+.0625,.125);c=max(c,u.y>.8?bx(length(vec2(X,u.y-.885))-.05,.008,f):u.y<.19?bx(length(vec2(X,u.y-.118))-.05,.008,f):bx(length(vec2(per(u.x,.25),(u.y-.5)*.42))-.085,.008,f));}
 else if(k==1){float X=abs(per(u.x,.66));c=max(c,max(bx(X-.33,.012,fx),bx(u.y-.86,.009,fy)));c=max(c,bx(X,.008,fx));for(int i=0;i<2;i++){vec2 q=vec2(X-.165,i==0?u.y-.24:.66-u.y);float r=length(q),a=(atan(q.y,q.x)+PI)/(2.*PI),s=.15-.075*a;c=max(c,bx(min(abs(r-s),abs(r-s+.075)),.0085,f)*step(r,.16));}c=max(c,bx(abs(X-.165)+abs(u.y-.45)*.6-.02,.016,f));if(u.y>.86)c=max(c,bx(length(vec2(per(u.x,.11),u.y-.922))-.04,.007,f));}
 else if(k==2){float ph=fract(u.x/.96)*6.2832,y1=.5+.34*sin(ph),y2=.5+.34*sin(ph+2.1),s1=2.225*cos(ph),s2=2.225*cos(ph+2.1);c=max(c,bx((u.y-y1)/sqrt(1.+s1*s1),.009,f));c=max(c,bx((u.y-y2)/sqrt(1.+s2*s2),.009,f));c=max(c,bx(per(u.x,.32),.008,fx));c=max(c,bx(length(vec2(per(u.x,.96),(u.y-.5)*.8))-.11,.01,f));}
 else if(k==3){float r=length(u),a=atan(u.y,u.x)/PI*9.;c=bx((fract(a+.5)-.5)/9.*PI*r,.007,f)*step(.15,r);c=max(c,max(bx(r-.15,.008,f),bx(r-.62,.007,f)));}
 else if(k==4){vec2 q=vec2(u.x+u.y*.62,u.x-u.y*.62);c=max(bx(per(q.x,.19)*.85,.0065,f),bx(per(q.y,.19)*.85,.0065,f));}
 else if(k==5)c=max(bx(per(u.x,.115),.0105,fx),bx(per(u.y-.12,.9),.016,fy));
 else if(k==6){float X=per(u.x,.235),r=length(vec2(X,max(abs(u.y-.42)-.15,0.)));c=max(bx(r-.062,.015,f),bx(u.y-.715,.03,fy));if(u.y>.63)c=max(c,bx(X,.024,fx));if(u.y<.2)c=max(c,bx(X,mix(.062,.03,smoothstep(.02,.11,u.y))+.016*smoothstep(.12,.18,u.y),fx));}/* канал Грибоедова: овалы на ножках */
 else c=max(bx(per(u.x,.05),.003,fx),bx(per(u.y,.05),.003,fy));
 return c;}
`;
export const WALLF=`
#ifndef DYN
#ifndef CHEAP
// лепной фриз: гирлянды, розетки, кисти
float orn(vec2 p){float ax=abs(per(p.x,1.1)),t=ax/.46,ys=.17+.20*t*t,th=.028+.03*(1.-t*t);float d=max(abs(p.y-ys)-th-.010*sin(ax*58.+p.y*40.),ax-.47);vec2 q=vec2(ax-.55,p.y-.40);d=min(d,length(q)-.062-.016*cos(atan(q.y,q.x)*6.));d=min(d,max(abs(ax-.55)-.022-.01*sin(p.y*50.),max(p.y-.34,.08-p.y)));return smoothstep(.022,-.022,d);}
// проём окна и бруски рамы: <0 — внутри
float wop(vec2 p,float w,float h,int ar){float r=w*.5,d=max(abs(p.x)-r,max(p.y-h,-p.y));if(ar==1){float c=h-r;if(p.y>c)d=length(vec2(p.x,p.y-c))-r;}else if(ar==2){float s=.16*w,R=(r*r+s*s)/(2.*s);if(p.y>h-s)d=max(abs(p.x)-r,length(vec2(p.x,p.y-h+R))-R);}return d;}
float wfr(vec2 p,float w,float h,int fs,out float id){float a=abs(p.x),d=9.,tr=h*.69;id=0.;
 if(fs==0||fs==1||fs==5){d=abs(p.y-tr)-.036;if(p.y<tr){d=min(d,a-.042);id=1.+step(0.,p.x);}else if(fs==1){d=min(d,a-.028);id=3.+step(0.,p.x);}else if(fs==5){float c=w*.25;d=min(d,abs(per(p.x,c))-.013);id=5.+floor(p.x/c);}else id=3.;}
 else if(fs==2){float t=w*.2;d=min(abs(a-t)-.034,abs(p.y-tr)-.034);id=1.+step(-t,p.x)+step(t,p.x)+3.*step(tr,p.y);}
 else if(fs==3){d=abs(p.x+w*.16)-.052;id=step(-w*.16,p.x);}
 else if(fs==6){d=min(a-.034,abs(p.y-h*.5)-.032);id=step(0.,p.x)+2.*step(h*.5,p.y);}
 return d;}
// выкладка витрины: 1 цветы, 2 бутылки, 3 выпечка, 4 одежда, 5 книги, 6 коробки, 7 закрыто бумагой
vec4 vitr(vec2 p,int ex,float k){vec4 o=vec4(0);if(ex==1){for(int i=0;i<2;i++){float x=p.x/.42+float(i)*.5,c=floor(x);vec2 q=vec2((fract(x)-.5)*.42,p.y-.62-float(i)*.10);float r=h21(vec2(c,k+float(i)));float b=step(abs(q.x),.10+.05*q.y)*step(-.02-q.y,.0)*step(q.y,.30);float g=length(vec2(q.x,q.y-.46)/vec2(.19,.24+.06*r));vec2 fl=q*26.;float s=h21(floor(fl)+c*7.),m=step(g+.35*(s-.5),.95);vec3 fc=r<.3?vec3(.72,.06,.09):r<.5?vec3(.85,.55,.62):r<.7?vec3(.88,.82,.70):r<.85?vec3(.80,.50,.05):vec3(.36,.12,.42);vec3 cc=mix(vec3(.05,.13,.04),fc*(.6+.5*s),step(.42,s)*step(length(fract(fl)-.5),.46));if(m>.5&&q.y>.2)o=vec4(cc,1.);else if(b>.5)o=vec4(mix(vec3(.10,.11,.12),vec3(.45,.46,.44),step(.5,h11(c+k)))*(.75+.5*(q.x+.1)*4.),1.);}}
 else if(ex==2){float sh=.66,row=floor((p.y-.62)/sh),yy=p.y-.62-row*sh;if(row>=0.&&row<3.){float x=p.x/.088,c=floor(x),r=h21(vec2(c,row+k));vec2 q=vec2((fract(x)-.5)*.088,yy-.025);float H=.29+.05*r,b=max(abs(q.x)-(q.y<H*.62?.036:mix(.036,.013,smoothstep(H*.62,H*.75,q.y))),max(q.y-H,-q.y));vec3 g=r<.45?vec3(.02,.045,.018):r<.7?vec3(.05,.022,.01):r<.88?vec3(.30,.26,.15):vec3(.13,.02,.03);g=mix(g,vec3(.62,.56,.42),step(.08,q.y)*step(q.y,.17)*step(abs(q.x),.034)*step(.2,r));g*=.55+.9*exp(-pow((q.x+.014)/.012,2.));if(b<0.&&r>.06)o=vec4(g,1.);if(yy<.025)o=vec4(.20,.12,.06,1.);}}
 else if(ex==3){float sh=.36,row=floor((p.y-.62)/sh),yy=p.y-.62-row*sh;if(row>=0.&&row<4.){float W=.17+.05*mod(row,2.),x=p.x/W,c=floor(x),r=h21(vec2(c,row+k));vec2 q=vec2((fract(x)-.5)*W,yy-.03);float b=length(vec2(q.x/(W*.44),(q.y-.05)/(.045+.035*r)))-1.;vec3 g=mix(vec3(.42,.17,.045),vec3(.62,.36,.13),r)*(.7+.6*smoothstep(-.02,.1,q.y))*(.85+.3*sin(q.x*120.+q.y*60.));if(b<0.&&r>.12)o=vec4(g,1.);if(yy<.028)o=vec4(.40,.28,.15,1.);}}
 else if(ex==4){for(int i=0;i<5;i++){float x0=-2.6+float(i)*1.15+.3*h11(k+float(i));vec2 q=vec2(p.x-x0,p.y-.55);float r=h11(k*3.+float(i)*7.);float bw=q.y<.85?.17+.05*(1.-q.y):.17+.05*sin((q.y-.85)*5.);float b=max(abs(q.x)-bw,max(q.y-1.42,.2-q.y));float hd=length((q-vec2(0.,1.62))/vec2(.085,.115))-1.;float st=max(abs(q.x)-.012,max(q.y-.3,-q.y));vec3 g=r<.25?vec3(.42,.05,.05):r<.5?vec3(.03,.10,.22):r<.75?vec3(.50,.45,.36):vec3(.03,.032,.035);g*=.75+.35*sin(q.x*38.+sin(q.y*4.)*2.);if(b<0.)o=vec4(g,1.);else if(hd<0.||st<0.)o=vec4(.55,.50,.44,1.);}}
 else if(ex==5){float sh=.40,row=floor((p.y-.60)/sh),yy=p.y-.60-row*sh-.022;if(row>=0.&&row<4.){bool fc=mod(row+floor(k*7.),3.)<.5;float W=fc?.235:.031,x=p.x/W,c=floor(x),r=h21(vec2(c,row*3.1+k)),q=fract(x),H=fc?.25+.05*r:.20+.10*fract(r*13.),r2=fract(r*37.),r3=fract(r*91.);
  vec3 g=r<.16?vec3(.03,.05,.11):r<.32?vec3(.17,.028,.026):r<.45?vec3(.026,.075,.05):r<.63?vec3(.44,.39,.29):r<.74?vec3(.022,.020,.020):r<.84?vec3(.28,.13,.045):r<.92?vec3(.42,.24,.03):vec3(.045,.17,.21);g*=.6+.7*r2;
  if(fc){vec2 b=vec2(q*W-.1175,yy);float in1=step(abs(b.x),.088);vec2 z=vec2(b.x/.075,(yy-H*.40)/(H*.27));float pc=step(max(abs(z.x),abs(z.y)),1.),n=vn(z*1.9+r*40.);g=mix(g,mix(vec3(.50,.45,.34),vec3(.05,.06,.07),smoothstep(.42,.55,n))*mix(vec3(1.),vec3(1.2,.72,.45),r3),pc*step(.25,r2));g=mix(g,r<.63&&r>.45?vec3(.05):vec3(.60,.55,.42),step(abs(yy-H*.83),.013)*step(abs(b.x),.03+.04*r3)*(.5+.5*step(.4,vn(vec2(b.x*300.,r*9.)))));g*=.62+.38*smoothstep(-.088,-.075,b.x);if(yy>0.&&yy<H&&in1>.5&&r3>.06)o=vec4(g,1.);}
  else{float rd=2.*q-1.;g*=.30+.85*sqrt(max(0.,1.-rd*rd));float ti=step(.3,r2)*step(abs(rd),.42)*step(abs(yy-H*(.5+.22*r3)),H*.17)*step(.42,vn(vec2(rd*2.5+r*7.,yy*170.)));g=mix(g,r<.63&&r>.45?vec3(.07,.05,.04):vec3(.55,.46,.27),ti*.8);g=mix(g,g*.3,step(abs(yy-H*.90),.003)+step(abs(yy-H*.10),.003));if(yy>0.&&yy<H&&r3>.05)o=vec4(g,1.);}
  if(yy<0.)o=vec4(vec3(.15,.085,.045)*(.7+.6*vn(vec2(p.x*3.,p.y*60.))),1.);else if(o.a<.5)o=vec4(.030,.020,.014,1.);}}
 else if(ex==6){vec2 c=floor(vec2(p.x/.34,(p.y-.58)/.27));if(p.y>.58&&c.y<4.){float r=h21(c+k);vec2 q=fract(vec2(p.x/.34,(p.y-.58)/.27));vec3 g=r<.4?vec3(.50,.36,.20):r<.6?vec3(.60,.60,.58):r<.8?vec3(.06,.16,.34):vec3(.52,.08,.06);g*=.8+.25*q.y;g=mix(g,vec3(.8),step(abs(q.x-.5),.24)*step(abs(q.y-.55),.10)*step(.5,fract(r*7.)));if(q.x>.05&&q.x<.95&&q.y<.86&&r>.16)o=vec4(g,1.);}}
 else if(ex==7){float n=vn(p*3.)*.5+vn(p*11.)*.3;o=vec4(vec3(.46,.42,.35)*(.75+.4*n)*(1.-.25*step(.96,fract(p.x/.62))),1.);}
 return o;}
#endif
#endif
`;
export const WALLM=`
#ifndef DYN
else if(M==37){int q=int(vC.a*255.+.5),fn=q&15;float di=float((q>>4)&3)/3.;bool trm=(q&64)!=0;rough=.86;hgt=.9;
#ifdef CHEAP
 col*=.92;
#else
 vec3 hN=abs(Ng.y)>.97?vec3(0.,0.,1.):normalize(vec3(Ng.x,0.,Ng.z)),T=vec3(hN.z,0.,-hN.x),Bv=normalize(cross(Ng,T));float sd=dot(floor(vC.rgb*255.+.5),vec3(.0913,.0377,.0531));
 vec2 mp=vec2(dot(vP,T),vP.y),tp=trm?vU:mp,sp=mp+vec2(sd*3.7,sd*1.3);float rx=dot(vR,T),y=vP.y-.14;vec2 gx=vec2(dFdx(rx),dFdy(rx)),gy=vec2(dFdx(vR.y),dFdy(vR.y));float fx=max(length(gx),1e-4),fy=max(length(gy),1e-4),fw=max(fx,fy);
 vec3 Vt=vec3(dot(V,T),dot(V,Bv),max(dot(V,Ng),.12));float n1=fbm(sp*.19),n2=fbm(sp*vec2(.9,.62)+7.),n3=vn(mp*9.);
 int L=fn==6||fn==7?2:fn==11||fn==12||fn==3?1:fn==5?14:0;float ts=L==2?.96:L==1?.62:.4;vec3 t=texture(uTA,vec3(tp*ts,float(L))).rgb;t=t*t*1.5;vec2 nn=(texture(uTB,vec3(tp*ts,float(L))).xy-.5)*2.;
 if(L==1)t=mix(vec3(dot(t,vec3(.34))),t,.5)*2.1;if(L==14)t*=1.45;N=normalize(Ng+(T*nn.x+Bv*nn.y)*(fn==5?2.4:L==1?.8:1.1)/(1.+dist*.035));
 if(fn==7){// глухая стена: штукатурка кусками, под ней кирпич, следы труб
  float pn=fbm(sp*.30)+.22*(vn(mp*2.6)-.5)+.06*(n3-.5),pl=smoothstep(.455,.468,pn);vec3 pc=texture(uTA,vec3(mp*.4,0.)).rgb;pc*=pc*1.5;float st=vn(vec2(mp.x*1.7,mp.y*.10))*.6+vn(vec2(mp.x*6.,mp.y*.3))*.4;
  vec3 p2=col*pc*(.70+.55*n1)*mix(1.,.62,smoothstep(.5,.75,st))*(1.-.20*smoothstep(.34,.30,abs(per(mp.x+sd,4.7))));col=mix(t*vec3(1.02,.86,.76)*(.62+.6*n2),p2,pl);col*=1.-.35*(1.-smoothstep(0.,.03,abs(pn-.46)))*(1.-pl);N=normalize(mix(N,Ng,pl*.75));hgt=mix(.55,.9,pl);}
 else{if(fn==6)col=t*vec3(1.02,.88,.8)*(.7+.5*n2)*(.5+col*1.4);else col*=t*(.80+.40*n1);
  col=mix(col,vec3(dot(col,vec3(.3,.55,.15)))*vec3(1.03,1.,.95),.06+.30*n2*(.35+.65*di));float jo=0.;
  if(fn!=0&&fn!=5&&fn!=6&&fn!=8&&fn!=10){// швы руста и камня: дно и боковая стенка по взгляду
   float ro=.42,jw=.018,dp=.026,ln=0.;if(fn==2)ln=1.02;else if(fn==3){ro=.62;jw=.0045;dp=.006;ln=1.24;}else if(fn==4){ro=.31;jw=.007;dp=.010;}else if(fn==11||fn==12){ro=.62;jw=.005;dp=.010;ln=1.35;}else if(fn==13){ro=99.;ln=.25;jw=.045;dp=.10;}else if(fn==14){ro=.14;jw=.004;dp=.004;ln=.28;}
   vec2 o=-Vt.xy/Vt.z*dp;float yy=vP.y-.62,row=floor(yy/ro),d1=per(yy,ro),j1=fn==13?0.:bx(d1,jw,fy),f1=j1*bx(d1+o.y,jw,fy),xs=ln>0.?(fn==13?vU.x:mp.x)/ln+.5*mod(row,2.):0.,d2=ln>0.?per(xs,1.)*ln:9.,v1=ln>0.?bx(d2,jw,fx)*(1.-j1):0.,f2=v1*bx(d2+o.x,jw,fx),s1=j1-f1,s2=v1-f2;jo=max(j1,v1);
   if(ln>0.&&fn!=13){vec2 tl=vec2(floor(xs),row)+floor(sd*7.);float hb=h21(tl);col*=1.+(hb-.5)*(fn==3?.26:fn>=11?.34:.07);if(fn==14)col=mix(col,col*vec3(.75,1.05,.95),step(.9,hb)*.5);N=normalize(N+(T*(hb-.5)+Bv*(h21(tl+3.)-.5))*(fn==14?.05:.02));}
   if(fn!=13){float b1=bx(abs(d1)-jw-.009,.009,fy);N=normalize(N-Bv*sign(d1)*b1*.55);if(fn==9){float c9=pow(1.-clamp(abs(d1)/(ro*.5),0.,1.),2.4);N=normalize(N-Bv*sign(d1)*c9*1.5);hgt*=1.-.25*c9;}}
   N=normalize(N*(1.-.8*(s1+s2))+Bv*sign(Vt.y)*s1+T*sign(Vt.x)*s2);col*=1.-(fn==13?.25:.40)*jo;hgt=mix(hgt,.28,max(f1,f2));hgt=mix(hgt,.62,s1+s2);
   vec3 Lt=vec3(dot(uSunD,T),dot(uSunD,Bv),dot(uSunD,Ng));if(uSunC.r>.002&&Lt.z>.02)fsh*=1.-.92*max(f1*smoothstep(0.,jw*1.6,abs(Lt.y)/Lt.z*dp),f2*smoothstep(0.,jw*1.6,abs(Lt.x)/Lt.z*dp));if(fn==14)rough=.32;}
  if(fn==11)col*=.80+.36*vn(vec2(mp.x*.8+sd,mp.y*24.));
  if(fn==8){float e=max(.006,fw*.7),h0=orn(vU),hx=orn(vU+vec2(e,0.)),hy=orn(vU+vec2(0.,e));vec2 g=clamp(vec2(h0-hx,h0-hy)*.04/e,-1.7,1.7)*smoothstep(60.,25.,dist);N=normalize(N+T*g.x+Bv*g.y);col*=mix(.70,1.08,h0);hgt=mix(.5,1.,h0);vec3 Lt=vec3(dot(uSunD,T),dot(uSunD,Bv),dot(uSunD,Ng));if(uSunC.r>.002&&Lt.z>.02)fsh*=1.-.7*clamp(orn(vU+Lt.xy/Lt.z*.03)-h0,0.,1.);}
  if(fn==10){vec2 kk=floor(vU/16.+.5),hs=kk*.05,p=vU-kk*16.,dd=hs-abs(p);float d=min(dd.x,dd.y),ae=max(.004,fw*.6);vec3 dr=dd.x<dd.y?T*sign(p.x):Bv*sign(p.y);float u1=smoothstep(.02-ae,.02+ae,d)-smoothstep(.045-ae,.045+ae,d),u2=smoothstep(.08-ae,.08+ae,d)-smoothstep(.115-ae,.115+ae,d);N=normalize(N+dr*(u1-u2)*1.05);float fl=smoothstep(.115-ae,.115+ae,d);col*=mix(1.,.86,fl);hgt*=1.-.3*u2-.12*fl;}
  // заплаты другой краской на высоте руки — так закрашивают граффити
  if(!trm&&y<3.1&&fn!=11&&fn!=12&&fn!=3&&fn!=14){vec2 cl=vec2(2.7,1.25),w0=vec2(mp.x+sd*9.,y),pi=floor(w0/cl);float pr=h21(pi+9.);if(pr<.26+.26*di){vec2 rr=h22(pi+3.),c=(pi+.5)*cl+(rr-.5)*vec2(.9,.35),hs=vec2(.22+.85*rr.y,.16+.34*rr.x),pp=abs(w0-c)-hs;float k=smoothstep(.012,-.012,max(pp.x,pp.y)+(vn(mp*13.)-.5)*.035);vec3 tt=pr<.14?vec3(1.20,1.18,1.14):pr<.30?vec3(.80,.80,.82):vec3(1.10,1.0,.90);col=mix(col,col*tt,k*.85);}}
  // подтёки
  float nf=smoothstep(.055,.018,fx),st=vn(vec2(mp.x*2.9+sd,mp.y*.16))*.6+mix(.5,vn(vec2(mp.x*15.,mp.y*.45+sd)),nf)*.4;col*=1.-(.12+.30*di)*smoothstep(.52,.80,st);
  if(!trm&&vU.y>1.){vec2 gu=vec2(dFdx(vU.x),dFdy(vU.x)),gv=vec2(dFdx(vU.y),dFdy(vU.y));float W=clamp(abs(dot(gx,gu))/max(dot(gu,gu),1e-12),.6,12.),Hh=clamp(abs(dot(gy,gv))/max(dot(gv,gv),1e-12),.6,6.),px=abs(fract(vU.x)-.5)*W,ds=.90-fract(vU.y)*Hh;if(ds<0.)ds+=Hh;float e=exp(-pow((px-.66)/.13,2.))+.35*smoothstep(.72,.5,px);col*=1.-(.28+.40*di)*e*exp(-ds*1.15)*smoothstep(.22,.72,vn(vec2(mp.x*24.,mp.y*.35+sd)));}
  if(trm){if(Ng.y>.6){col=mix(col,vec3(.17,.18,.185)*(.7+.6*n3),.8);rough=.55;}else{if(Ng.y<-.45)col*=.80;float ds=vn(vec2(mp.x*2.3+sd,mp.y*.9))*.55+mix(.5,vn(vec2(mp.x*21.,mp.y*1.1)),nf)*.45;col*=1.-(.12+.26*di)*smoothstep(.45,.8,ds);}}
  if(y<3.4){// сырость снизу, высолы по её краю, брызги
   float bn=fbm(vec2(mp.x*.55+sd,1.7)),dl=y-.22-.95*bn*(.45+.75*di),dm=smoothstep(.14,-.12,dl);col*=mix(vec3(1.),vec3(.64,.62,.57),dm*(.35+.45*di));col+=.05*di*n3*exp(-pow((dl-.05)/.05,2.));col*=mix(vec3(.56,.52,.46),vec3(1.),smoothstep(-.02,.44,y+n3*.14));}
  if(fn<=5||fn==9){// осыпи: старая краска, намёт, кирпич
   float qq=fbm(sp*vec2(.50,.56)+31.)+.20*(vn(mp*6.)-.5)+.07*(vn(mp*19.)-.5),th=mix(.70,.86,smoothstep(.1,2.4,y))-.07*di+(trm?.07:0.),ri=smoothstep(th-.022,th-.012,qq);
   if(ri>.003){float pe=smoothstep(th,th+.008,qq),bk=trm?0.:smoothstep(th+.055,th+.063,qq);vec3 c2=mix(mix(col*1.22+.03,vec3(.55,.50,.42),.5),vec3(.40,.37,.33)*(.65+.6*n2)*t,pe);if(bk>.003){vec3 bt=texture(uTA,vec3(mp*.96,2.)).rgb;c2=mix(c2,bt*bt*1.5*vec3(.98,.84,.76),bk);vec2 b2=(texture(uTB,vec3(mp*.96,2.)).xy-.5)*2.;N=normalize(mix(N,Ng+(T*b2.x+Bv*b2.y)*1.3,bk));}
    col=mix(col,c2,ri);col*=1.-.38*((1.-smoothstep(0.,.012,abs(qq-th-.004)))+(1.-smoothstep(0.,.010,abs(qq-th-.060))));}
   float lm=dot(col,vec3(.3,.55,.15));col=mix(vec3(lm)*vec3(1.03,1.,.95),col,.72);
   float cr=bx((vn(sp*1.1+vn(sp*2.7)*1.3)-.5)*.55,.0022,fw)*smoothstep(.50,.62,n2);col*=1.-.5*cr;}}
#endif
}
else if(M==38){vec3 b=floor(vC.rgb*255.+.5);int al=int(vC.a*255.+.5),f=int(b.b),fs=f&7,fc=(f>>3)&7,ar=(f>>6)&3,li=al&3,cu=(al>>2)&7,ex=(al>>5)&7;
 vec3 fcol=fc==0?vec3(.72,.71,.68):fc==1?vec3(.54,.50,.41):fc==2?vec3(.105,.047,.025):fc==3?vec3(.19,.085,.04):fc==4?vec3(.30,.31,.31):fc==5?vec3(.045,.047,.05):fc==6?vec3(.06,.09,.068):vec3(.36,.22,.10);
#ifdef CHEAP
 em=(li>0?.45:0.)*vec3(1.,.62,.32);col=fcol*.15;rough=.4;
#else
 float w=.4+b.r*(fs==7?.03:.012),h=.4+b.g*.014;vec2 kk=vec2(floor(vU.x/16.+.5),floor((vU.y+.5)/16.)),p=vU-kk*16.;vec3 s=vec3(h11(kk.x+.5),h11(kk.y*1.7+3.),h21(kk));
 vec3 T=normalize(vec3(Ng.z,0.,-Ng.x));float rx=dot(vR,T);float fw=max(length(vec2(dFdx(rx),dFdy(rx))),length(vec2(dFdx(vR.y),dFdy(vR.y))));vec3 Vt=vec3(dot(V,T),V.y,max(dot(V,Ng),.10));vec2 o=-Vt.xy/Vt.z;float ks=mix(max(smoothstep(0.,.35,uArt),.1),1.,uIn);
 vec3 dl=uSkyA*sk*.40+bounce(Ng,sk)*.5,rv=normalize(vec3(-Vt.x,-Vt.y,-Vt.z));
 if(fs==7){// витрина: зал, выкладка, бумага; переплёт сделан геометрией
  float lit=li==0?0.:li==1||li==3?1.:.6;vec3 lc=li==2?vec3(1.,.93,.82):vec3(1.,.78,.50);kaf=ex==0?(li==3?2.:1.):0.;vec3 r=room(vec3(li==3?.5:s.x,s.y,.3),lit*ks,vec2(p.x,p.y),rv,1.);kaf=0.;if(ex>0&&fw<.05){vec4 v=vitr(p+o*(ex==7?.02:.34),ex,kk.x);r=mix(r,v.rgb*(lc*lit*ks*(ex==7?.35:ex==5?1.35:1.2)*(.30+.85*smoothstep(.1,1.,p.y/h))*(.75+.35*vn(vec2(p.x*1.3+s.x*9.,2.)))+dl*.9),v.a);}
  float ed=min(min(p.x+w*.5,w*.5-p.x),min(p.y,h-p.y));r*=.72+.28*smoothstep(0.,.25,ed);emD=r;col=vec3(.012)+.02*smoothstep(.35,.0,p.y)*fbm(p*3.);rough=.06;coat=1.;cf0=.075;Nc=normalize(Ng+(T*(vn(p*.7+s.x*20.)-.5)+vec3(0.,1.,0.)*(vn(p*.7+s.y*20.)-.5))*.02);N=Nc;}
 else{float id,id2,d=wop(p,w,h,ar),bw=fs==3||fs==4?.078:.060,br=wfr(p,w,h,fs,id),aa=fw*.6+1e-4,q0=min(-d-bw,br),fr=smoothstep(aa,-aa,q0);
  float hz=fract(s.z*17.3+s.x*5.1),hs=.40+1.05*exp(-dot((p-vec2((s.y-.5)*w*.7,h*.86))*vec2(1.2,.95),(p-vec2((s.y-.5)*w*.7,h*.86))*vec2(1.2,.95))*1.3);vec3 r=vec3(0.),lc=li==3?vec3(.5,.7,1.):hz<.6?mix(vec3(1.,.47,.17),vec3(1.,.64,.33),hz/.6):hz<.88?vec3(1.,.77,.52):vec3(.84,.94,1.);float lit=(li==0?0.:li==1?.36+.80*s.z*s.z:li==2?.22+.2*s.x:.34)*ks,gl=1.+.9*smoothstep(.02,.3,uArt);
  if(fr<.995){r=room(vec3(s.xy,li==3?.95:fract(s.z*7.3)*.9),lit,p,rv,0.)*(li==0?1.5:1.);
   vec2 pc=p+o*.17;float X=pc.x/w,Y=pc.y/h,bk=lit*.95*hs,fo=.62+.38*sin(pc.x*41.+2.*sin(pc.y*1.7+s.x*9.)+s.y*20.);fo=mix(fo,.62,smoothstep(.01,.05,fw));vec3 cc=s.x<.5?vec3(.78,.76,.70):s.x<.66?vec3(.62,.50,.33):s.x<.78?vec3(.42,.12,.08):s.x<.9?vec3(.20,.27,.22):vec3(.55,.50,.55);
   if(cu==1||cu==2)r=mix(r,vec3(.80,.80,.77)*(.72+.28*fo)*(bk*lc*.80+dl),.60+.14*fo);
   if(cu==2||cu==3){float e=.5-(.13+.16*s.y)-.03*sin(pc.y*2.6+s.z*9.);r=mix(r,cc*fo*(bk*lc*.5+dl),smoothstep(e-.01,e+.02,abs(X)));}
   if(cu==4){float e=1.-(.25+.6*s.y);r=mix(r,mix(vec3(.70,.64,.52),cc,.4)*(bk*lc*.9+dl),smoothstep(e-.004-fw,e+.004+fw,Y));}
   if(cu==5){float e=1.-(.45+.55*s.y),sl=mix(fract(pc.y/.045),.5,smoothstep(.008,.025,fw));r=mix(r,vec3(.74,.74,.72)*(.55+.45*sl)*(bk*lc*.6+dl),step(e,Y)*(.55+.45*step(.25,sl)));}
   if(cu==6)r=mix(r,vec3(.80,.79,.74)*(.7+.3*fo)*(bk*lc*.7+dl),smoothstep(.50,.49,Y)*.9);
   if(cu==7)r=mix(r,cc*(.35+.3*fo)*(bk*lc*.35+dl*.8),.94);
   if(ex>0&&ex<6&&fw<.03){vec2 pe=p+o*.11;float m=0.;vec3 ec=vec3(.02);
    if(ex<3){for(int i=0;i<3;i++){float fi=float(i),hh=.16+.26*h11(kk.y+fi*5.);vec2 q=pe-vec2((fi-1.)*w*.27+(h11(kk.x+fi*3.)-.5)*.12,.06);if(h11(kk.x*3.+fi)>.72)continue;float po=step(abs(q.x),.045+.10*q.y)*step(0.,q.y)*step(q.y,.11),lf=step(length((q-vec2(.02*sin(q.y*30.),.11+hh*.5))/vec2(.09+.04*sin(q.y*47.+fi),hh*.56)),1.);float mm=max(po,lf);ec=mix(ec,lf>.5?vec3(.030,.062,.022):fi<1.?vec3(.30,.12,.06):vec3(.42,.40,.36),mm);m=max(m,mm);}}
    else if(ex==3){vec2 q=pe-vec2((s.z-.5)*w*.4,.06);m=max(step(length((q-vec2(0.,.12))/vec2(.085,.13)),1.),max(step(length((q-vec2(.02,.28))/vec2(.055,.05)),1.),step(abs(abs(q.x-.02)-.034)+max(q.y-.31,0.)*.7,.02)*step(.3,q.y)*step(q.y,.35)));ec=s.x<.4?vec3(.012):s.x<.7?vec3(.20,.09,.03):vec3(.30,.29,.27);}
    else if(ex==4){vec2 q=pe-vec2((s.y-.5)*w*.4,.06);float c=floor(q.y/.035),bw2=.09+.03*h11(c+kk.x);m=step(abs(q.x-(h11(c*3.+kk.y)-.5)*.03),bw2)*step(0.,q.y)*step(q.y,.21);ec=.08+.4*fract(h11(c+kk.y)*vec3(7.1,3.3,11.7));}
    else{vec2 q=pe-vec2((s.y-.5)*w*.45,.06);float sh=step(abs(q.x),.13-.16*(q.y-.26))*step(.26,q.y)*step(q.y,.46);m=max(sh,max(step(abs(q.x),.012)*step(q.y,.27)*step(0.,q.y),step(abs(q.x),.06)*step(abs(q.y-.012),.012)));ec=sh>.5?vec3(.50,.34,.16)+vec3(1.,.55,.2)*lit*3.:vec3(.10,.07,.04);}
    r=mix(r,ec*(dl*1.3+lit*.45*lc),m);}
   // вторая рама за первой
   if(fs!=3&&fs!=4){vec2 p3=p+o*.13;float f2=smoothstep(aa,-aa,min(-wop(p3,w,h,ar)-bw-.008,wfr(p3,w,h,fs,id2)));r=mix(r,fcol*(lit*.30*lc+dl*.75),f2);}
   r*=.78+.22*smoothstep(0.,.10,q0);}
  // рама: фаски, облезлая краска
  float ee=max(.004,fw*.7),i3;vec2 g=vec2(min(-wop(p+vec2(ee,0.),w,h,ar)-bw,wfr(p+vec2(ee,0.),w,h,fs,i3)),min(-wop(p+vec2(0.,ee),w,h,ar)-bw,wfr(p+vec2(0.,ee),w,h,fs,i3)))-q0;g=clamp(g/ee,-1.,1.)*smoothstep(-.017,-.004,q0)*smoothstep(.02,.006,fw);
  vec3 fcl=fcol*(.78+.40*fbm(p*vec2(9.,2.5)+s.xy*40.));if(fc>0&&fc!=5&&fc!=4)fcl=mix(fcl,vec3(.27,.22,.17),smoothstep(.58,.68,fbm(p*vec2(23.,6.)+s.yz*50.))*.65);fcl*=mix(1.,.62,smoothstep(.10,.0,p.y));
  vec2 ti=(h22(vec2(id*3.+kk.x,kk.y+id))-.5)*(fs==3||fs==4?.014:.040);if(fs!=3&&fs!=4)ti+=(vec2(vn(p*3.1+s.xy*30.),vn(p*3.1+s.yz*30.+9.))-.5)*.008;Nc=normalize(Ng+T*ti.x+vec3(0.,1.,0.)*ti.y);
  emD=r*(1.-fr)*(li==0?1.:gl);col=mix(vec3(.012)+.022*smoothstep(.16,.0,q0),fcl,fr);rough=mix(.06,.55,fr);coat=1.-fr;cf0=.11;N=normalize(mix(Nc,Ng+(T*g.x+vec3(0.,1.,0.)*g.y)*.9,fr));hgt=mix(1.,.80,fr);}
#endif
}
else if(M==39){int k=int(vC.a*255.+.5)&15;float fx=length(vec2(dFdx(vU.x),dFdy(vU.x))),fy=length(vec2(dFdx(vU.y),dFdy(vU.y)));leafA=grate(vU,k,fx,fy);
#ifdef CHEAP
 if(leafA<.4)discard;
#else
 if(uA2<.5?leafA<.42:leafA<.06)discard;col=mix(col,vec3(.11,.045,.02),smoothstep(.55,.75,fbm(vU*3.+vP.xz))*.5);
#endif
 met=.35;rough=.5;hgt=1.;}
else if(M==40){int q=int(vC.a*255.+.5),md=q>>6;float s=float(q&63)/63.;vec3 t=texture(uAt,vU,-.8).rgb;float l=dot(t,vec3(.3,.5,.2)),m=md==0?(1.-l)/.75:md==3?1.-smoothstep(.72,.92,min(t.r,min(t.g,t.b))):l/.5;leafA=clamp((m-.5)/max(fwidth(m),.10)+.5,0.,1.);if(md==0)leafA*=.35+.65*s;
#ifdef CHEAP
 if(leafA<.5)discard;
#else
 if(uA2<.5?leafA<.5:leafA<.06)discard;
#endif
 if(md==3){col=t;em=t*(1.-step(.5,s))*2.2;}else if(md==2){em=col*s*3.;col*=.35;}rough=.6;hgt=1.;}
else if(M==41){met=.2;rough=.55;hgt=1.;leafA=vC.a;if(uA2<.5&&h21(floor(gl_FragCoord.xy)+.5)>leafA)discard;}
#endif
`;
// провод тоньше пикселя: раздвигаем до полутора пикселей и на столько же делаем прозрачнее — вместо чёрного пунктира ровная линия
export const WIREV=`if(vM==41){float r=aC.a*.05,d=max(dot(vec4(p-uCam,1.),vec4(uVP[0][3],uVP[1][3],uVP[2][3],uVP[3][3])),.05),R=max(r,1.5*uRS.y*(1.+uClip)*d/length(vec3(uVP[0][1],uVP[1][1],uVP[2][1]))),k=r/R;p+=aN.xyz*(R-r);vC.a=k<.05?0.:max(k,.27);}
`;
// мостовая и тротуары Некрасова: заплаты, трещины, следы колёс, пыль у бордюра, жвачка, сырость под стеной
export const GRNDM=`
#ifndef CHEAP
if((M==8||M==9)&&uIn<.5&&Ng.y>.9&&vP.x>-345.&&vP.x<610.&&abs(vP.z)<11.12&&vP.y<.16&&vP.y>-.03){vec2 g=vP.xz;float az=abs(g.y),fw=length(fwidth(g)),n0=fbm(g*.9+5.),n9=vn(g*11.);
 if(M==8){vec2 k=g/vec2(8.3,2.9)+vec2(.13,.5),c=floor(k),f=(fract(k)-.5)*vec2(8.3,2.9);float r=h21(c+3.);if(r<.34&&az<7.){vec2 q=h22(c+8.),hs=vec2(.9+2.6*q.x,.45+.8*q.y),d=abs(f-(q.yx-.5)*vec2(1.5,.6))-hs;float e=max(d.x,d.y)+(n9-.5)*.03,m=smoothstep(.02,-.02,e);col*=mix(1.,r<.2?.70:1.24,m*.8);float s=smoothstep(.035+fw,.012,abs(e));col*=1.-.55*s;rough=mix(rough,.38,s*.8);}
  float w1=vn(g*.55+vn(g*1.7)*1.1),w2=vn(g*1.9+31.+vn(g*4.)*.8),cr=(1.-smoothstep(.0,.006+fw*.35,abs(w1-.5)))*smoothstep(.45,.62,vn(g*.21+9.))+.6*(1.-smoothstep(.0,.012+fw*.8,abs(w2-.5)))*smoothstep(.58,.70,vn(g*.33+2.));col*=1.-.62*clamp(cr,0.,1.)*smoothstep(.09,.02,fw);hgt*=1.-.4*clamp(cr,0.,1.);
  float sm=abs(az-3.62+(vn(vec2(g.x*.6,2.))-.5)*.05);col*=1.-.4*smoothstep(.022+fw,.004,sm);col*=1.+.10*smoothstep(.34,.0,abs(abs(az-1.85)-.76))-.05;
  if(az>4.4)col*=1.-.42*smoothstep(.62,.76,fbm(g*1.55+11.))*smoothstep(4.4,5.2,az);col=mix(col,vec3(.115,.10,.082)*(.7+.7*n9),smoothstep(6.95,7.46,az+(n0-.5)*.5)*.62);}
 else{float gm=0.;for(int i=0;i<2;i++){vec2 k=g*(i==0?1.7:2.9)+float(i)*5.,c=floor(k),r=h22(c+float(i)*17.);float d=length(fract(k)-.5-(r-.5)*.75)/(i==0?1.7:2.9);gm=max(gm,smoothstep(.026+fw*.5,.016,d)*step(h21(c+4.),.42)*smoothstep(.03,.008,fw));}col*=1.-.42*gm;
  col*=1.-.30*smoothstep(.50,.74,fbm(g*.6+21.));col*=mix(1.,.55,smoothstep(10.35,11.06,az+(n0-.5)*.55));col*=1.-.18*smoothstep(8.0,7.6,az);}}
#endif
`;
export const PUDM=`if(vP.x>-345.&&vP.x<610.&&vP.y<.03){float az=abs(vP.z),gk=smoothstep(6.15,7.2,az+(n-.5)*1.4)*smoothstep(7.52,7.40,az)*smoothstep(.44,.56,fbm(vec2(vP.x*.13+step(0.,vP.z)*40.,3.))+.10*uWet);pud=max(pud,gk*(1.-.8*uWd)*min(open*1.5,1.));}`;
