# Юрий Сапрыкин: голова bm07 с лепкой из game/js/sculpt.js, седая стрижка, щетина, тёмно-зелёная рубашка.
# Портретов в текстуре нет. С них сняты только мерки: sap_ottenki.json — светлее или темнее кожа и куда уходит цвет в 230 точках лица,
# среднее по одиннадцати снимкам. Остальное нарисовано кодом.  python folk_sap.py <папка assets/folk>
import sys,json,os
import numpy as np
from PIL import Image,ImageFilter
import folk_hair as FH
from folk_hair import ss,nz,EYE,nf,side_noise,spin,lay,over,bl,gf,U,X,Y
ga=lambda x,y,u,v,p,q:np.exp(-((x-u)/p)**2-((y-v)/q)**2)
sg=lambda v:1/(1+np.exp(-np.clip(v,-30,30)))
lum=lambda c:c@np.array([.3,.59,.11],np.float32)
N=1024;n1=nf(N,(4,13),3);n2=nf(N,(3,7),8);n3=nf(N,(2,2),9)
FACE=(Y<760)&(Y+U*.62<905)   # остальное на листе — рот и глаз
EAR=ss(196,206,U)*ss(318,306,U)*ss(284,294,Y)*ss(440,428,Y)
half=lambda f:np.asarray(f)[2::4,2::4]
up=lambda a:np.asarray(Image.fromarray(a.astype(np.float32)).resize((N,N),Image.BICUBIC))
def tint(E,J):   # оттенок кожи по меркам: (логарифм светлоты, логарифм цвета) в каждой точке листа
    e=E[2::4,2::4];x,y,z=e[...,0],e[...,1],e[...,2];a=np.abs(np.arctan2(x,z+8.))*10;P=np.array(J['p']);T=np.array(J['t']);s=J['s'];o=np.zeros(a.shape+(4,))
    for g in(1,-1):o+=np.exp(-((a[...,None]-g*P[:,0])**2+(y[...,None]-P[:,1])**2)/(2*s*s))@T
    w=ss(-9.,-6.,z)*ss(-14.2,-12.8,y)*ss(8.2,7.0,y);wl=w*ss(8.0,6.2,a)*(1-.92*ga(a,y,0,1.7,1.25,1.7))*(1-.55*ga(a,y,3.6,.9,3.0,1.3));wc=w*ss(8.6,7.2,a);return up(o[...,0]*wl),np.stack([up(o[...,i]*wc) for i in(1,2,3)],-1)
SK=(200,161,144)
def skin(E,h,J):   # ровная бежево-розовая кожа: морщины модели убраны, остались поры
    x=abs(E[...,0]);y=E[...,1];z=E[...,2];on=((lum(h)>8)&FACE).astype(np.float32);w=lambda r:np.maximum(gf(on,r),.02);L=lum(h)*on;b=lambda r:gf(L,r)/w(r);por=np.where(on>0,np.clip(L/np.maximum(b(1.6),1),.8,1.25),1);wide=np.where(on>0,np.clip(L/np.maximum(b(15),1),.45,1.4),1)
    l,c=tint(E,J);t=np.exp((l[...,None]*1.30+c*.80)/2.2)*np.array(SK);bt=nf(N,(7,7),61)-.5;bs=nf(N,(3,3),62)-.5
    t=t*(1+.030*(n1-.5)+.040*(n3-.5)+.034*bs)[...,None]*(1+bt[...,None]*np.array([.010,-.040,-.042]));t=t*(por**1.0)[...,None]
    # щёки, нос и уши розовее, лоб чуть светлее
    for col,m in(((202,152,137),.24*ga(x,y,5.0,-3.6,2.6,2.2)*(z>-6)),((201,143,130),.42*ga(x,y,1.2,-3.9,1.3,1.2)*(z>0)),((197,151,136),.80*EAR),((186,148,132),.60*ss(-12.9,-15.0,y))):t=t*(1-m[...,None])+np.array(col)*m[...,None]
    t=t*(1-EAR[...,None]+EAR[...,None]*(wide**.85)[...,None]);eye=ga(x,y,3.4,.1,1.9,.75)*(z>-1);t=t*(1-eye[...,None]+eye[...,None]*(wide**.55)[...,None]);nos=ga(x,y,.9,-4.7,1.0,.55)*(z>1);t=t*(1-nos[...,None]+nos[...,None]*(wide**.9)[...,None])
    return np.where(FACE[...,None],t,h)
def line(x,y,z,P,w0,w1,ax=1):   # мягкая линия по точкам: ax=1 — идёт сверху вниз, ax=0 — вбок
    P=np.array(P,float)
    if ax:P=P[::-1];q=np.interp(y,P[:,1],P[:,0]);w=np.interp(y,P[:,1],np.linspace(w1,w0,len(P)));d=x-q;t=ss(P[0,1]-.5,P[0,1]+.5,y)*ss(P[-1,1]+.45,P[-1,1]-.45,y)
    else:q=np.interp(x,P[:,0],P[:,1]);w=np.interp(x,P[:,0],np.linspace(w0,w1,len(P)));d=y-q;t=ss(P[0,0]-.35,P[0,0]+.45,x)*ss(P[-1,0]+.45,P[-1,0]-.45,x)
    return np.exp(-(d/w)**2)*t*(z>-3.5),d/w,t*(z>-3.5)
def folds(E):   # складки: словарь масок, одни и те же для краски и рельефа
    x=abs(E[...,0]);y=E[...,1];z=E[...,2];n=(nf(N,(26,9),71)-.5);F={}
    F['nos']=line(x+n*.12,y,z,[(2.25,-3.55),(2.95,-4.6),(3.65,-5.7),(4.20,-6.7),(4.45,-7.4)],.15,.34)   # от крыла носа ко рту
    F['ugol']=line(x+n*.15,y,z,[(3.85,-7.75),(4.05,-8.6),(4.20,-9.5),(4.25,-10.3)],.20,.34)                              # от угла рта вниз
    F['meshok']=line(x,y+n*.06,z,[(1.55,-.95),(2.3,-1.62),(3.2,-2.02),(4.1,-2.02),(5.0,-1.55),(5.7,-.80)],.16,.20,0)      # мешок под глазом
    F['podb']=line(x,y+n*.10,z,[(0,-13.15),(1.6,-13.05),(3.0,-12.55),(4.3,-11.75),(5.6,-10.75),(6.8,-9.55)],.28,.42,0)    # под подбородком и вверх к щеке
    F['mezh']=line(x+n*.05,y,z,[(.60,2.85),(.55,1.9),(.72,.95)],.085,.12)                                                 # между бровями
    F['lob']=[line(x,y-dy+n*.35-.14*np.cos(x*.75),z,[(0,h),(2.2,h+.10),(4.4,h-.05),(6.0,h-.45)],w,w,0) for h,w,dy in((4.55,.10,0),(5.85,.11,.0),(7.05,.11,0))]
    return F
def paint(h,E,F):
    x=abs(E[...,0]);y=E[...,1];z=E[...,2];d=np.zeros((N,N));li=np.zeros((N,N))
    for k,a,b in(('nos',.23,.08),('ugol',.11,.03),('meshok',.17,.05),('podb',.34,.03),('mezh',.11,0)):
        m,s,t=F[k];d+=a*m
        if b:li+=b*np.exp(-((s-(2.3 if k in('nos','ugol') else 2.4 if k=='meshok' else 2.6))/1.1)**2)*t
    for i,q in enumerate(F['lob']):d+=(.014,.012,.008)[i]*q[0]*(.55+.9*nf(N,(40,14),80+i))
    lid=np.exp(-((y-np.interp(x,[1.6,2.4,3.4,4.4,5.4],[.42,.70,.80,.66,.22]))/.15)**2)*ss(1.4,2.0,x)*ss(5.7,4.9,x)*(z>-1);soc=ga(x,y,1.55,.35,.75,.9)*(z>0);cor=ga(x,y,3.85,-7.72,.34,.28)*(z>-1)
    d+=.52*lid+.32*soc+.34*cor
    d+=.13*ga(x,y,1.45,-2.5,.42,1.5)*(z>0)+.09*ga(x,y,0,-5.25,1.5,.30)*(z>1)+.20*ga(x,y,2.15,-4.15,.22,.62)*(z>0)+.10*ss(6.2,8.2,x)*ss(-10,-7,y)*ss(8,5,y)+.10*ga(x,y,6.6,-6.6,1.7,2.6)+.24*ss(-12.6,-14.4,y)+.10*ga(x,y,3.4,-.6,2.0,.6)*(z>-1)
    li+=(.09*ga(x,y,0,-1.8,.45,2.2)+.14*ga(x,y,.10,-3.9,.66,.44)+.05*ga(x,y,4.3,-2.9,1.3,.8)+.05*ga(x,y,0,5.6,4.2,2.0)+.05*ga(x,y,0,-11.2,1.5,.8))*(z>-1);return h*(1-np.clip(d,0,.55)[...,None]*np.array([.80,1.02,1.06]))*(1+li)[...,None]
def relief(E,F):   # высота складок в сантиметрах, из неё — нормали
    H=np.zeros((N,N))
    for k,a,b in(('nos',.045,.045),('ugol',.020,.018),('meshok',.026,.035),('podb',.080,.070),('mezh',.028,.012)):m,s,t=F[k];H-=a*m;H+=b*np.exp(-((s-2.2)/1.3)**2)*t
    for q in F['lob']:H-=.007*q[0]*(.5+nf(N,(40,14),80))
    return H
def scal(E):   # точек листа на сантиметр вдоль U и V
    gx=[gf(q,4) for q in np.moveaxis(np.gradient(E,axis=1),-1,0)];gy=[gf(q,4) for q in np.moveaxis(np.gradient(E,axis=0),-1,0)];return np.sqrt(sum(q*q for q in gx))+1e-4,np.sqrt(sum(q*q for q in gy))+1e-4
def hairline(E):   # линия роста по четырём снимкам: лоб высокий, край ровный, висок уходит назад
    return FH.scalp(E,[0,1.5,3,4.5,5.5,6.2,7.0,7.8,8.4],[9.75,9.85,10.0,9.95,9.75,9.45,9.1,8.2,6.0],[-4,-2.8,-1.4,0,1,2,3,4,5,6,7,8,9.6],[-6.6,-5.7,-5.1,-4.8,-4.65,-4.4,-4.0,-3.6,-3.4,-3.5,-3.4,-2.9,-2.5],noise=.42,seed=21)
ex=lambda e:e[:,1]+.25*np.maximum(-e[:,2]-7,0)
side=lambda e:ss(6.8,9.6,ex(e))   # 0 — бока и затылок, 1 — верх
def down(e):o=np.ones(len(e));return nz(np.stack([.05*np.sign(e[:,0]),-o*(.55+.45*ss(-6,-11,e[:,2])),-.70*ss(-12.5,-7,e[:,2])*o],1))   # от виска назад и вниз
def comb(S,M,R):   # верх стоит на два с лишним сантиметра и валится вправо от него, у лба волной; бока короче, назад и вниз
    Mi=np.clip(bl(M,4)*2.0-.75,0,1)*(1-np.clip(bl(EAR.astype(np.float32),7)*3.,0,1));J=[]
    def field(a,b,ph):
        def f(e,n,s,i):
            o=np.ones(len(e));fr=ss(-12.0,-6.5,e[:,2]);f2=ss(-7.2,-3.4,e[:,2]);q=nz(np.stack([e[:,0]-.4,0*o,e[:,2]+12.2],1));rt=ss(3.4,6.4,e[:,0])
            T=nz(q*(1-.70*fr)[:,None]+fr[:,None]*np.stack([-.80*(1-rt)+.30*rt,.05*o,.05*o],1));T=nz(T*(1-f2)[:,None]+f2[:,None]*np.stack([-.95*(1-rt)+.30*rt,.70*o,-.30*o],1));t=side(e);T=nz(T*t[:,None]+down(e)*(1-t)[:,None]);T=nz(T-n*(T*n).sum(1,keepdims=True));return spin(T,n,a[i]+b[i]*np.sin(s*1.9+ph[i]))
        return f
    def lock(ri,L,th0,th1,hi,lo,mess,wave=0.):
        n=len(ri);e=S.P[ri]-EYE;a=mess*(.8*side_noise(e,31,.6)+.55*side_noise(e,32,1.5))+R.normal(0,.30*mess,n);x0,x1=th0+R.normal(0,.10,n),th1+R.normal(0,.08,n);L=np.clip(L,.4,4.8);ph=1.3*side_noise(e,34,.55)+R.normal(0,.16,n)
        return (*FH.sol_grow(S,ri,field(a,np.full(n,wave)*side(e),ph),lambda t,i:x0[i]*(1-ss(.10,.85,t))+x1[i]*ss(.10,.85,t),L,lambda s,i:.03+lo[i]*ss(0,1.2,s),lambda s,i:.16+hi[i]*ss(0,1.4,s)),L)
    tone=lambda e,R:np.clip(.52+.24*side_noise(e,41,1.0)+.14*side_noise(e,43,2.6)+.08*(1-side(e))-.10*ss(-8,-13,e[:,2])+R.normal(0,.10,len(e)),0,.999)
    def put(ri,G,k,wd,rows,cols,**o):P,Nn,l=FH.sol_tuft(S,ri,*G,k,R,**o);J.append((P,Nn,l,R,wd,cols(P[:,0]-EYE,R),rows,.25,(.24,.12)))
    top=lambda e,R:np.array([0,1,2,3])[(tone(e,R)*3.999).astype(int)];bok=lambda e,R:np.array([4,4,5])[(tone(e,R)*2.999).astype(int)]
    # верх
    ri=FH.sol_pick(S,Mi,lambda e:.55+.12*ss(-9,-13,e[:,2]),R,lambda e:ss(6.4,8.4,ex(e)),9000);e=S.P[ri]-EYE;n=len(ri);u=side(e);fr=ss(-7,-2,e[:,2]);cr=ss(-7,-12,e[:,2]);rg=ss(-5,3,e[:,0])
    put(ri,lock(ri,(2.3+1.75*u+.45*fr*u-.75*cr*u)*R.uniform(.86,1.12,n),.62+.44*u+.08*fr*u-.34*cr*u,-.10+.02*u,.62+1.00*u+.80*rg*u-.62*cr*u,.34+.62*u+.40*rg*u-.34*cr*u,.17,.50),6,(.27,.45),6,top,rad=.52,pull=.46,frz=.055,cut=(.80,1.06))
    # переход и бока
    ri=FH.sol_pick(S,Mi,.58,R,lambda e:ss(2.6,4.6,ex(e))*ss(9.0,7.4,ex(e)),7000);e=S.P[ri]-EYE;n=len(ri);u=ss(2.6,7.6,ex(e))
    put(ri,lock(ri,(1.25+1.45*u)*R.uniform(.88,1.15,n),.26+.34*u,.0+.0*u,.26+.72*u,.08+.40*u,.12),6,(.24,.37),4,bok,rad=.46,pull=.32,frz=.045,cut=(.80,1.08))
    # над ухом и сзади внизу — под машинку подлиннее
    ri=FH.sol_pick(S,Mi,.60,R,lambda e:ss(-3.2,-1.2,ex(e))*ss(4.6,2.8,ex(e)),4500);e=S.P[ri]-EYE;n=len(ri);u=ss(-2,3.4,ex(e))
    put(ri,lock(ri,(.62+.40*u)*R.uniform(.85,1.2,n),.24+.12*u,.03*np.ones(n),.12+.26*u,.03+.09*u,.20),4,(.15,.24),3,bok,rad=.44,pull=.25,frz=.05,cut=(.70,1.1))
    # отдельные волоски поверх: контур не вырезан
    ri=S.roots(Mi,170,R,lambda e:ss(6.8,9.0,ex(e)));e=S.P[ri]-EYE;n=len(ri);G=lock(ri,R.uniform(2.8,4.0,n),R.uniform(1.0,1.35,n),R.uniform(.25,.60,n),np.full(n,3.1),np.full(n,1.4),.30,.40);J.append((G[0],G[1],G[2]*2.,R,(.05,.09),np.full(n,3),7,.25,(.5,.4)))
    return J,Mi
def atlas():
    f=lambda a,b,**k:dict(c0=a,c1=b,ep=.75,**k);g=dict(n=44,w=2.8,end=.42,cl=3,pull=.55,wav=.03,st=.24,bs=.15);s=dict(n=38,w=2.6,end=.5,cl=5,pull=.3,st=.25,bs=.13)
    T=FH.atlas([f((58,56,55),(136,135,134),**g),f((66,64,63),(162,161,160),**g),f((76,74,73),(186,185,184),**g),f((90,88,87),(212,211,209),**g),f((74,72,70),(144,142,140),**s),f((94,92,90),(186,184,181),**s)],112,256,31)
    for j in range(6):q=T[:,j*112:j*112+112];w=q[...,3:]/255;m=(q[...,:3]*w).sum((0,1))/w.sum();q[...,:3]=q[...,:3]*w+(m*.9)*(1-w)
    return T
def stubble(S,E,h,a,R,LY):   # недельная щетина: усы и подбородок тёмно-серые, по щекам редкая белая
    x=abs(E[...,0]);y=E[...,1];z=E[...,2];w=(nf(N,(5,9),41)-.5)*.7+(nf(N,(3,5),42)-.5)*.35;yl=np.interp(x,[0,1.6,3.0,3.9],LY)
    mt=np.interp(x,[0,.6,1.2,2,3,3.7,4.2,4.5],[-5.45,-5.25,-5.15,-5.45,-6.15,-7.0,-7.9,-8.8]);mb=np.where(x<3.1,yl+.36,-99);mus=ss(.30,-.35,y-mt+w*.45)*ss(-.10,.14,y-mb)*ss(4.35,3.3,x+w*.5)*ss(-8.0,-7.2,y)*(z>-1)
    boka=ss(1.05,.25,abs(x-3.75-.10*(-8-y))+w*.4)*ss(-7.0,-7.9,y)*ss(-11.6,-10.2,y)*(z>-1);ch=ss(-9.5,-10.7,y+w*.4)*ss(4.7,2.7,x+w*.4)*(z>-2.5)*ss(-15.4,-13.6,y);sp=ss(1.35,.7,np.hypot(x/1.35,(y+9.25)/.60)+w*.4)
    ck=np.interp(x,[0,3,4.2,5.4,6.4,7.2,7.9,8.6],[-8.2,-8.3,-8.2,-7.4,-5.8,-3.8,-1.6,.6]);lo=np.interp(x,[0,2.4,4.4,6,7,8,9],[-15.2,-15.0,-14.6,-13.8,-12.6,-11.0,-9.2]);jaw=ss(-1.4,2.0,ck-y+w*1.3)*ss(-.6,1.4,y-lo+w*.5)*ss(-7.4,-5.4,z)*(1-EAR);sh=ss(.6,2.6,ck-y+3.2+w*1.5)*ss(-7.,-5.,z)*ss(1.0,-1.0,y)*(1-EAR)*.10+.42*np.exp(-((y+.6)/2.3)**2)*ss(-3.2,-5.2,z)*ss(-9.5,-8.,z)*(1-np.clip(bl(EAR.astype(np.float32),4)*2,0,1))   # виски и щёки: чуть-чуть
    lip=ss(1.10,.90,np.hypot(x/3.05,(y-yl)/np.where(y>yl,.40,1.05)))*(z>0);m=np.maximum.reduce([jaw*.50,sh,mus*.92,boka*.56,ch*.62,sp*.70])*(1-lip)*(Y<660)*(U<320);pt=(nf(N,(10,12),43)-.5);dn=np.clip(m*(1+.55*pt),0,1);core=np.clip(np.maximum(mus,.55*np.maximum(ch,np.maximum(sp,boka*.95))),0,1)*(1-lip)
    # тень щетины под кожей: холоднее и темнее, в усах сильнее всего
    A=np.clip(bl(core,6)*(.50-.16*ga(abs(E[...,0]),E[...,1],0,-6.2,.55,1.2))+bl(dn,6)*.17,0,.60);h=lay(h,A,(104,95,90))
    dk,md,lt=[np.array(c,float) for c in((68,63,60),(104,98,94),(142,135,129))]
    for n,wd,l0,l1,al,mk,p0,p1 in((46000,(.7,1.1),.07,.18,.40,1,.46,.84),(20000,(.75,1.25),.10,.26,.60,core,.62,.90),(900,(.6,.9),.10,.20,.30,1,.10,.60)):
        ri=S.roots(np.clip(dn,0,1)**.85*ss(.03,.10,dn)*mk,n,R);e=S.P[ri]-EYE;nn=S.N[ri];q=FH.sol_beard_flow(e,nn,0,0);q=spin(nz(q-nn*(q*nn).sum(1,keepdims=True)),nn,R.normal(0,.40,n));uv=np.clip((S.U[ri]*[2048,1024]).astype(int),0,1023);c0=core[uv[:,1],uv[:,0]];r=R.random(n);pd=p0*(.25+.95*c0);pm=pd+(p1-p0)
        c=np.where((r<pd)[:,None],dk,np.where((r<pm)[:,None],md,lt));C,q=FH.sol_hairs(S,E,ri,q,R.uniform(l0,l1,n),c*R.uniform(.86,1.10,n)[:,None],R.uniform(*wd,n),R.normal(0,.2,n));h=over(h,C*al,q*al)
    return h,np.maximum(a,128+127*np.clip(bl(dn,3)*.55,0,1)*(Y<700)),dn
def brows(S,E,h,R):   # короткие прямые тёмно-серые брови сразу над оправой, с отдельными белыми волосками
    x=abs(E[...,0]);y=E[...,1];z=E[...,2];c=np.interp(x,[1.3,2.0,3.0,4.0,4.9,5.7,6.2],[1.48,1.58,1.66,1.62,1.46,1.18,.95]);w=np.interp(x,[1.3,2.0,3.0,4.0,4.9,5.7,6.2],[.28,.40,.43,.38,.28,.18,.09]);bm=ss(1.30,.50,np.abs(y-c+.16*(nf(N,(3,6),71)-.5))/w)*ss(1.05,1.75,x)*ss(6.2,5.1,x)*(z>0)*(Y<285)
    h=lay(h,bl(bm,2.6)*.92,np.array([66,57,52]));L=np.array([(50,43,39),(80,72,67),(150,143,137)],float)
    for n,al in((3600,.80),(1500,.80)):
        ri=S.roots(np.clip(bm,0,1),n,R);e=S.P[ri]-EYE;nn=S.N[ri];ax=np.abs(e[:,0]);iv=ss(2.7,1.4,ax);q=np.stack([np.sign(e[:,0])*(1-.45*iv),.10+.40*iv-.45*ss(3.6,5.2,ax),0*ax],1);q=spin(nz(q-nn*(q*nn).sum(1,keepdims=True)),nn,R.normal(0,.26,n));r=R.random(n);k=np.where(r<.72,0,np.where(r<.94,1,2));C,A=FH.sol_hairs(S,E,ri,q,R.uniform(.28,.62,n),L[k]*R.uniform(.88,1.1,n)[:,None],R.uniform(.9,1.5,n),R.normal(0,.2,n));h=over(h,C*al,A*al)
    return h
def lips(E,h,LY):   # верхняя тонкая, нижняя мягче, под ней ямка; углы чуть вниз
    x=abs(E[...,0]);y=E[...,1];z=E[...,2];n=nf(N,(2,7),91)-.5;yl=y-np.interp(x,[0,1.6,3.0,3.9],LY);lu=ss(1.06,.70,np.hypot(x/3.5,yl/(.30-.07*ss(.5,0,x))))*ss(-.04,.04,yl)*(z>0);ll=ss(1.08,.62,np.hypot(x/3.05,yl/.84))*ss(.04,-.04,yl)*(z>0)
    for m,c,a in((lu,(146,98,90),.66),(ll,(164,116,106),.56)):h=lay(h,m*a,np.array(c)*(1+.10*n)[...,None])
    h=h*(1+.07*(ga(x,yl,.55,-.52,1.0,.20)*(z>0))[...,None]);mr=np.exp(-(yl/.11)**2)*ss(3.95,3.2,x)*(z>1);h=lay(h,mr*.85,(104,62,57));h=h*(1-np.exp(-(yl/.045)**2)[...,None]*ss(3.9,3.2,x)[...,None]*(z>1)[...,None]*np.array([.52,.58,.58]));return h*(1-(ga(x,yl,0,-1.62,1.55,.34)*(z>0))[...,None]*np.array([.21,.25,.25]))
def glaz(h):   # светлые серо-голубые глаза; белок не светится из-под века
    dx,dy=X-270,Y-955;r=np.hypot(dx,dy);an=np.arctan2(dy,dx);st=(np.sin(an*31+3*np.sin(an*5))*.5+np.sin(an*53+1.3)*.35+np.sin(an*17+.6)*.4);w=ss(64,54,r)[...,None]
    scl=np.array([138,128,122])*(1-.10*ss(26,58,r))[...,None]*(1-.40*ss(6,-30,dy))[...,None]+np.array([6,-6,-6])*ss(24,52,np.abs(dx))[...,None];scl=scl*(1+.03*(nf(N,(3,3),95)-.5))[...,None];o=h*(1-w)+scl*w
    t=np.clip((r-7)/12.5,0,1);ir=np.array([56,59,59])*(1+.16*st*ss(0,.25,t)*ss(1,.7,t))[...,None]*(1+.10*np.exp(-((t-.30)/.16)**2))[...,None];ir=ir*(1-.52*ss(.74,1.0,t))[...,None]*(1-.22*ss(-2,-16,dy))[...,None];i=ss(20.5,18.0,r)[...,None];o=o*(1-i)+ir*i;p=ss(8.0,6.4,r)[...,None];return np.where((r<66)[...,None],o*(1-p)+np.array([17,16,17])*p,h)
ROT=[-7.275,-7.310,-7.399,-7.509]   # где проходит щель рта, см
def saprykin(A,H,op,tb):
    S=FH.Skin([(H,H['head'])]);E=S.emap();R=np.random.default_rng(12);src=op('bm07_c')[:,:1024];h=src[...,:3].copy();a=src[...,3].copy();M=hairline(E);y=E[...,1];z=E[...,2];LY=ROT;h=skin(E,h,tb)
    # кожа под стрижкой: сверху тёмно-серая, к вискам светлее
    k=np.clip(nf(N,(3,9),51)*.7+n3*.3,0,1)[...,None];tp=ss(6.5,9.6,y+.25*np.maximum(-z-7,0));und=(np.array([140,134,130])*(1-tp)[...,None]+np.array([104,99,96])*tp[...,None])*(.86+.28*k);fd=np.maximum(.45+.55*ss(-1.0,4.0,y+.2*np.maximum(-z-7,0)),.86*ss(-9.,-12.,z)*ss(-7.4,-4.2,y));h=lay(h,np.clip(bl(M,8)*1.6-.42,0,1)*(1-EAR)*.92*fd,und)
    sm=np.clip(bl(M,5)*1.7-.5,0,1)*(1-EAR)*(.35+.65*fd);n=60000;ri=S.roots(sm,n,R);e=S.P[ri]-EYE;nn=S.N[ri];q=down(e);q=spin(nz(q-nn*(q*nn).sum(1,keepdims=True)),nn,.35*side_noise(e,33,.8)+R.normal(0,.25,n));k=np.clip(R.normal(.45,.30,n),0,1.1)[:,None];C,q=FH.sol_hairs(S,E,ri,q,R.uniform(.30,.70,n),np.array([82,78,75])*(1-k)+np.array([206,203,199])*k,R.uniform(.8,1.5,n),R.normal(0,.12,n));h=over(h,C*.72,q*.72)
    # край: тонкие волоски выходят на лоб и висок
    ed=np.clip(bl(M,9)*1.9,0,1)*ss(1.02,.70,bl(M,13))*(1-EAR);n=11000;ri=S.roots(ed,n,R);e=S.P[ri]-EYE;nn=S.N[ri];q=np.where((ss(7.4,9,e[:,1])>.5)[:,None],np.array([-.25,1,-.1]),down(e));q=spin(nz(q-nn*(q*nn).sum(1,keepdims=True)),nn,R.normal(0,.3,n));k=np.clip(R.normal(.38,.28,n),0,1)[:,None];C,q=FH.sol_hairs(S,E,ri,q,R.uniform(.25,.75,n),np.array([84,78,74])*(1-k)+np.array([180,176,171])*k,R.uniform(.7,1.2,n),R.normal(0,.15,n));h=over(h,C*.62,q*.62)
    a=np.where(Y<440,128+127*np.clip(bl(M,2)*1.1,0,1)*(1-EAR),a);F=folds(E);h=paint(h,E,F);h,a,dn=stubble(S,E,h,a,R,LY);h=lips(E,h,LY)
    # ноздри; футболка в вороте; брови
    x=abs(E[...,0]);nz_=ss(96,56,lum(src[...,:3]))*(Y>335)*(Y<385)*(U<44)*(z>1);h=lay(h,bl(nz_,1.4)*.70,(98,58,52))
    yb=gf(np.where(Y>440,y,0).astype(np.float32),5)/np.maximum(gf((Y>440).astype(np.float32),5),.05);ts=ss(-17.4,-17.7,yb)*FACE*(Y>440);wv=nf(N,(2,2),91);h=lay(h,ts,np.array([60,59,52])*(.88+.24*wv)[...,None]*(1+.22*np.exp(-((yb+18.0)/.40)**2))[...,None]);h=brows(S,E,h,R)
    return S,E,h,a,M,dn,F
def normals(E,F,n,M):   # рельеф: у модели остаются веки, крылья носа, губы и уши; складки свои
    f=lambda q:np.asarray(Image.fromarray(q.astype(np.float32)).resize((512,512),Image.BOX));x=abs(E[...,0]);y=E[...,1];z=E[...,2];keep=np.maximum.reduce([.85*EAR,.55*ga(x,y,3.4,.1,1.9,.7)*(z>-1),.55*ga(x,y,1.2,-4.3,1.2,.9)*(z>0),.50*ga(x,y,0,-7.5,3.4,.9)*(z>0),.10*FACE]);keep=np.where(FACE,keep,1.);H=relief(E,F);su,sv=scal(E);H=gf(H,1.0);du,dv=np.gradient(H,axis=1)/su,np.gradient(H,axis=0)/sv
    p=(nf(N,(3,3),201)-.5)*.030+(nf(N,(2,2),202)-.5)*.022;pu,pv=np.gradient(p,axis=1),np.gradient(p,axis=0);w=FACE*(1-EAR)*(1-np.clip(bl(M,4),0,1));bx=np.clip(-(du*1.0+pu*2.2),-.75,.75)*w;by=np.clip((dv*1.0+pv*2.2),-.75,.75)*w;k=f(keep*(1-.6*np.clip(bl(M,6),0,1)))[...,None];o=n.copy();o[...,:2]=127.5+(n[...,:2]-127.5)*k+127.5*np.stack([f(bx),f(by)],-1);return np.clip(o,0,255)
def podol():return 57+3.2*np.sin(U/21.)+2.2*np.sin(U/8.3+1)+nf(N,(9,40),61)*1.5   # край рубашки на листе брюк
def clothes(op):   # рубашка m14 становится тёмно-оливковой, брюки — синими джинсами, ботинки — чёрными
    B=op('m14_c')[:,1024:];b=B[...,:3];c=B[...,3]/255;L=lum(b);R,G,Bl=b[...,0],b[...,1],b[...,2];on=c>.6;gr=on&(np.abs(R-Bl)<34)&(L>22);skin=on&(R>1.28*Bl)&(L>95)&(Y>860)
    leg=on&(R>1.16*Bl)&(Y<452)&(U>205);shoe=(on&~skin&(Y>690)&(L<92)&(U>130)&(U<300)&(R>1.35*Bl))|((L>12)&(Y>900)&(U>105)&(U<250)&(R>1.5*Bl));skin&=~shoe;sh=(on&~leg&~shoe&~skin&((Y>445)|(U<210)))|((c<=.6)&(np.abs(R-Bl)<44)&(L>62)&(Y>380)&(Y<862))
    m=lambda q,r=1.:bl(q.astype(np.float32),r)[...,None];wv=nf(N,(2,2),43)*.5+nf(N,(2,5),44)*.5;o=b.copy()
    f=np.clip(L/np.maximum(np.median(L[sh&(L>60)]),1),.2,1.5);ol=np.array([45,44.5,42.5])*(f**1.35*(.90+.20*wv))[...,None]+np.array([13,13,12.5])*np.clip(f-1,0,1)[...,None]
    g=np.clip(L/np.maximum(np.median(L[leg]),1),.2,1.5);je=np.array([18,20,23.5])*(g**1.5*(.84+.32*wv))[...,None]+np.array([14,16,19])*np.clip(g-1,0,1)[...,None]
    k=m(sh);o=o*(1-k)+ol*k;k=m(leg);o=o*(1-k)+je*k;k=m(shoe);o=o*(1-k)+(np.array([30,30,33])*np.clip(L/42,.3,2)[...,None])*k;k=m(skin);o=o*(1-k)+(b*.72+lum(b)[...,None]*.28)*np.array([1.03,.98,1.0])*k
    # рубашка навыпуск: подол закрывает ремень
    pd=podol();tk=o[np.clip(784+Y.astype(int)%64,0,1023),np.clip(np.abs((U.astype(int)%330)-165)+346,0,511)]
    low=np.clip(1-(Y-pd)/11,0,1)*(Y>=pd)*(Y<450)*(U>200);o=o*(1-.62*low[...,None])
    kr=np.exp(-((Y-pd+4.5)/1.1)**2)*.30;w=(sg((pd-Y)/.7)*(U>200)*(Y<200))[...,None];o=o*(1-w)+tk*(1-kr[...,None])*w
    ki=((o[...,0]>1.22*o[...,2])&(o[...,0]>95)&(Y>856))[...,None];o=np.where(ki,o*np.array([.94,1.0,1.045]),o)   # кисти в тон лицу
    return np.concatenate([o,B[...,3:]],-1)
if __name__=='__main__':
    P=sys.argv[1].rstrip('/')+'/';A=P+'../';op=lambda n:np.asarray(Image.open(P+n+'.webp').convert('RGBA')).astype(np.float32);T=FH.sculpt_table(A,'sap');H=FH.sculpt(FH.Pack(A).mesh(T['from']),T['b'],T.get('nb',()));tb=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sap_ottenki.json')))
    S,E,h,a,M,dn,F=saprykin(A,H,op,tb);h=glaz(h);b=clothes(op);out=np.concatenate([np.concatenate([h,np.where(FACE,a,op('bm07_c')[:,:1024,3])[...,None]],-1),b],1);Image.fromarray(np.clip(out,0,255).astype('uint8')).save(P+'sap_c.webp',quality=90,alpha_quality=90,method=6,exact=True)
    # рельеф: слева голова, справа одежда m14; край рубашки поверх брюк
    n=np.asarray(Image.open(P+'bm07_n.webp').convert('RGB')).astype(np.float32).copy();k=np.asarray(Image.open(P+'m14_n.webp').convert('RGB')).astype(np.float32);n[:,512:]=k[:,512:];q=n[:,512:].copy();s_=q[392+(np.arange(512)[:,None]%32),np.clip(np.abs((np.arange(512)[None]%165)-82)+173,0,255)];pw=(np.clip((podol()[::2,::2]-Y[::2,::2])/2+.5,0,1)*(U[::2,::2]>200)*(Y[::2,::2]<200))[...,None];n[:,512:]=q*(1-pw)+s_*pw
    n[:,:512]=normals(E,F,n[:,:512].copy(),M);Image.fromarray(np.clip(n,0,255).astype('uint8')).save(P+'sap_n.webp',quality=92,method=6,exact=True)
    J,_=comb(S,M,np.random.default_rng(7));G=FH.build(J,6,.36,.34);FH.save(P,'sap',G,atlas(),file='hair_sap.json');print('пряди',G['g'],len(G['p']))
