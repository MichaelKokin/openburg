# Знакомое лицо: своя роспись поверх модели Rocketbox (MIT). Фотография служит только образцом для глаз, в текстуру не попадает.
# python folk_named.py <папка assets/folk>
import sys
import numpy as np
from PIL import Image,ImageFilter
import folk_hair as FH
P=sys.argv[1].rstrip('/')+'/';A=P+'../'   # лица и сетки людей
op=lambda n:np.asarray(Image.open(P+n+'.webp').convert('RGBA')).astype(np.float32)
bl=lambda a,r:np.asarray(Image.fromarray(np.clip(a*255,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def noise(n,s,seed):
    r=np.random.default_rng(seed).random((max(2,n//s[1])+1,max(2,n//s[0])+1));return np.asarray(Image.fromarray((r*255).astype('uint8')).resize((n,n),Image.BICUBIC)).astype(np.float32)/255
N=1024
Y,X=np.mgrid[0:N,0:N].astype(np.float32);U=np.abs(X-512)           # лицо симметрично относительно x=512
lum=lambda c:c@np.array([.3,.59,.11],np.float32)
n1=noise(N,(4,13),3);n2=noise(N,(3,7),8);fib=noise(N,(3,5),21)
def pack(name,h,a,o,c,nh,nb):
    out=np.zeros((N,2048,4),np.float32);out[:,:N,:3]=h;out[:,:N,3]=a;out[:,N:,:3]=o;out[:,N:,3]=c
    Image.fromarray(np.clip(out,0,255).astype('uint8')).save(P+name+'_c.webp',quality=90,alpha_quality=90,method=6,exact=True)
    n5,n7=Image.open(P+nh+'_n.webp').convert('RGB'),Image.open(P+nb+'_n.webp').convert('RGB');w2,h2=n5.size;n5.paste(n7.crop((w2//2,0,w2,h2)),(w2//2,0));n5.save(P+name+'_n.webp',quality=90,method=6,exact=True);return out
# ── первый: широкое мягкое розовое лицо, русые волосы и рыжеватая борода, светлые брови, серо-зелёные глаза с мешками, синяя рубашка поверх белой майки ──
# голова m14 с лепкой из game/js/sculpt.js; x3, y3 — сантиметры от точки между глазами
H=op('m14_c')[:,:1024];B=op('m08_c')[:,1024:];h=H[...,:3].copy();a=H[...,3].copy();bl3f=lambda q,r:np.stack([bl(q[...,i]/255,r)*255 for i in range(3)],-1);ga=lambda x,y,u,v,p,q:np.exp(-((x-u)/p)**2-((y-v)/q)**2)
sS,E3,_,_,sM,sJ=FH.solodnikov(A,h,a,op('m16_c')[:,:1024,:3]);x3,y3,z3=np.abs(E3[...,0]),E3[...,1],E3[...,2];face=(Y<760)&(Y+U*.62<905)
# рельеф кожи с модели, цвет свой: бледно-розовый, щёки и нос румяные
ka=bl(np.clip((H[...,3]-128)/127,0,1)*(Y<430),5);hs=np.clip(ka*1.7,0,1);low=bl3f(h,26);det=np.clip(lum(h)/np.maximum(lum(low),1),.35,1.55)
cr=np.maximum.reduce([ss(9,3,np.abs(X-515))*ss(212,226,Y)*ss(272,258,Y),ss(7,3,np.hypot(X-548,Y-324)),ss(1.18,.86,np.hypot((U-60)/52,(Y-252)/12)),ss(1.2,.8,np.hypot(((U-104)*.67+(Y-267)*.74)/19,((U-104)*-.74+(Y-267)*.67)/8))]);det=det*(1-cr)+(.985+.05*(n2-.5))*cr;det=det*(1-hs)+(1+.06*(n2-.5))*hs
t0=np.array([211,157,143.]);tone=np.ones((N,N,1))*t0
for c,m in(((203,136,126),.80*ga(x3,y3,4.8,-3.5,2.9,2.3)),((205,140,129),.84*ga(x3,y3,0,-3.9,1.7,1.7)),((203,142,130),.45*ga(x3,y3,0,2.4,2.4,1.5)),((208,160,142),.7*ga(x3,y3,0,5.5,6,3.0)),((207,157,144),.45*ga(x3,y3,3.5,.55,1.8,.5)),((204,152,132),.62*ga(x3,y3,3.2,-1.35,1.8,.80)),((212,130,120),.85*ss(212,235,U)*ss(312,300,U)*ss(290,310,Y)*ss(440,425,Y)),((208,162,146),.7*ss(-12.5,-14.5,y3))):tone=tone*(1-m[...,None])+np.array(c)*m[...,None]
tone=tone*(1+np.array([.02,.065,.105])*ss(-15.5,-12.5,y3)[...,None])   # свет в игре тёплый: краска чуть холоднее, иначе лицо рыжее
sl=lum(low)/np.maximum(bl(lum(low)/255,60)*255,1);gl=np.clip(1.35*ga(x3,y3,0,2.2,1.5,1.9),0,1);sl=1+(sl-1)*(1-gl);det=det*(1-gl*.9)+(1+.05*(n2-.5))*gl*.9;bg=np.clip(1.4*ga(x3,y3,3.2,-1.15,2.1,.95),0,1);fo=ss(1.7,2.7,y3)*(z3>-4);ex=np.clip(.86-.46*fo-.34*ga(x3,y3,4.4,-3.2,2.6,2.3)-.56*bg-.80*ga(x3,y3,6.1,1.5,1.3,.9)-.75*ga(x3,y3,1.85,-3.8,.8,.85)-.25*ga(x3,y3,0,-3,1.3,2.4),.12,1);sk=tone*(det**ex*np.clip(sl,.75,1.2)**(.45-.25*ss(5.8,7.2,x3)*(y3>0))*(1+.18*ga(x3,y3,1.75,.80,1.0,.85)))[...,None]*(1-ga(x3,y3,2.6,1.0,2.2,.7)[...,None]*np.array([0,.05,.07]));rd=(h-lum(h)[...,None])-(low-lum(low)[...,None]);k=(face*(1-ss(1.0,.6,np.minimum(np.hypot((X-438)/36,(Y-291)/17),np.hypot((X-586)/36,(Y-291)/17)))))[...,None];h=h*(1-k)+(sk+rd*(.6*(1-.9*bg)*(1-.55*fo)*(1-.65*np.maximum(ga(x3,y3,0,-2.6,1.6,2.6),ga(x3,y3,2.0,-4.0,.7,.9))))[...,None])*k
# кожа неровная: пятнами румянец, крапины, поры на носу и щеках, пара веснушек
q=((noise(N,(34,40),51)-.5)*.36+(noise(N,(13,15),52)-.5)*.24)[...,None]*np.array([.04,-.11,-.12])+((noise(N,(7,8),53)-.5)*.05+(noise(N,(4,4),54)-.5)*.06+(noise(N,(2,2),55)-.5)*.06)[...,None]*np.array([.75,1,1.05]);h=h*(1+q*face[...,None])
rg=np.random.default_rng(56);po=np.asarray(Image.fromarray(((rg.random((N,N))<.05)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6))).astype(np.float32)/255;pz=np.maximum(ga(x3,y3,0,-3.4,1.9,1.9),np.maximum(.8*ga(x3,y3,3.4,-3.4,2.3,1.9),.45*ga(x3,y3,0,4.2,5,2.2)))*(z3>0);h=h*(1-np.clip(po*2.2,0,1)[...,None]*pz[...,None]*np.array([.06,.09,.10]))
for i in range(26):
    u,v,r,d=rg.uniform(-6.5,6.5),rg.uniform(-5.5,7),rg.uniform(.05,.10),rg.uniform(.05,.15);m=ss(1.3,.5,np.hypot(E3[...,0]-u,y3-v)/r)*(z3>-3)*face;h=h*(1-m[...,None]*d*np.array([.55,1,1.15]))
# морщины на лбу, складки мешков под глазами, складка у носа
hm=np.zeros((N,N),np.float32)
for i,(y0,hw,s) in enumerate(((2.75,2.7,.55),(3.50,3.7,.9),(4.40,4.3,1),(5.30,3.5,.6))):
    d=y3-(y0+.17*np.cos(x3*.95)+.10*np.sin(E3[...,0]*1.5+y0*2)+.05*np.sin(E3[...,0]*4.1+y0*5));w=ss(hw,hw-2.0,x3)*(z3>-2)*np.clip(.25+1.05*noise(N,(26,60),60+i),0,1)*s;m=np.exp(-(d/.11)**2)*w;hm-=m*.75;h=h*(1-m[...,None]*np.array([.065,.095,.10])+(np.exp(-((d+.24)/.15)**2)*w)[...,None]*np.array([.03,.045,.045]))
# лучики у глаз и складка от крыла носа к углу рта
for a0,ln,s in((.42,1.5,.8),(.02,1.7,1),(-.38,1.6,.8)):
    u=(x3-5.35)*np.cos(a0)+(y3+.25)*np.sin(a0);d=-(x3-5.35)*np.sin(a0)+(y3+.25)*np.cos(a0)-.05*u**2;m=np.exp(-(d/.07)**2)*ss(-.1,.4,u)*ss(ln,ln-1,u)*(z3>-3)*s;hm-=m*.3;h=h*(1-m[...,None]*np.array([.045,.07,.075]))
u=np.clip((-4.5-y3)/2.7,0,1);d=x3-(2.45+1.35*u-.25*np.sin(u*3.1));m=np.exp(-(d/np.where(d>0,.60,.30))**2)*ss(-4.0,-5.2,y3)*ss(-7.4,-6.2,y3)*(z3>0);hm-=m*.4;h=h*(1-m[...,None]*np.array([.06,.09,.10]))
q=(x3-3.05)/1.75;d=y3-(-2.30+np.where(q<0,1.45,.83)*q**2);m=np.exp(-(d/np.where(d>0,.36,.20))**2)*ss(1.08,.55,np.abs(q));hm-=m*1.0;h=h*(1-m[...,None]*np.array([.115,.17,.185]));m=ss(1.05,.3,np.hypot((x3-3.3)/1.6,(y3+1.35)/.50));hm+=m*.8;h=h*(1-m[...,None]*.28)+np.array([216,173,157])*m[...,None]*.28;h=h*(1-(ga(x3,y3,2.35,-1.15,.75,.55)*.13)[...,None]*np.array([.85,1.1,1.2]))
re=np.hypot((U-71.5)/27.5,(Y-289.5)/12.6);h=h*(1-(k:=(ss(1.75,1.3,re)*ss(.86-.10*(Y>290),.94-.09*(Y>290),re)*(.80+.10*(Y>290)))[...,None]))+(tone*np.array([1.0,.945,.93])*(det**.45)[...,None])*k
k=ss(1.00,.92,re)[...,None];h=h*(1-k)+np.array([214,158,148])*(1-.34*ss(295,284,Y))[...,None]*k;k=(ss(.94,1.02,re)*ss(1.42,1.28,re)*(Y<288)*.7)[...,None];h=h*(1-k)+tone*np.array([1.04,.97,.95])*k;m=ss(.86,.94,re)*ss(1.05,.98,re)*ss(292,287,Y);h=h*(1-m[...,None]*np.array([.52,.60,.60]));m=ss(1.2,.5,np.hypot((U-40)/6,(Y-294)/3.6))[...,None]*.7;h=h*(1-m)+np.array([206,140,132])*m;m=ss(1.17,1.26,np.hypot((U-72)/29,(Y-290)/15.5))*ss(1.38,1.29,np.hypot((U-72)/29,(Y-290)/15.5))*ss(292,286,Y)*ss(105,96,U)*ss(34,42,U);h=h*(1-m[...,None]*np.array([.33,.46,.48]))
k=(ss(1.2,.4,np.hypot((U-31)/15,(Y-281)/20))*.62)[...,None];h=h*(1-k)+tone*np.array([.90,.86,.85])*k
# веки и под бровью светлее; бороздка у крыла носа, свет по спинке
h=h*(1+ga(x3,y3,3.3,.85,2.0,.55)[...,None]*np.array([.08,.17,.18]));hw=np.interp(y3,[-4.7,-4.2,-3.4,-2.2,-.8,.2,.9],[.60,.62,.56,.50,.50,.58,.70]);wy=ss(1.0,.1,y3)*ss(-4.9,-4.3,y3)*(z3>1.5);m=(1-ss(hw-.12,hw+.14,x3))*wy;hm+=m*.8;h=h*(1+m[...,None]*np.array([.03,.035,.04]));m=ss(hw-.02,hw+.26,x3)*ss(1.9,.95,x3)*ss(1.0,.2,y3)*ss(-4.3,-3.3,y3)*(z3>1.2);h=h*(1-m[...,None]*np.array([.085,.12,.13]))
m=np.exp(-((x3-(1.02-.20*(y3+3.9)))/.14)**2)*ss(-3.2,-3.7,y3)*ss(-4.8,-4.3,y3)*(z3>2.5);hm-=m*.4;h=h*(1-m[...,None]*np.array([.05,.08,.09]));m=np.exp(-((np.hypot((U-14)/26,(Y-355)/14.5)-1)/.10)**2)*ss(18,27,U)*ss(364,354,Y)*ss(344,352,Y);hm-=m*.4;h=h*(1-m[...,None]*np.array([.07,.11,.12]));h=h*(1-(np.maximum(ga(x3,y3,1.45,.95,.60,.85),.6*ga(x3,y3,1.18,.25,.42,.55))*(z3>1))[...,None]*np.array([.20,.285,.30]))
h=h*(1+(ss(-4.75,-5.1,y3)*ss(-5.75,-5.4,y3)*ss(2.1,1.5,x3)*(z3>1.5)*ss(375,369,Y)*.16)[...,None]*np.array([.9,1,1.05]));m=ss(1.20,.55,np.hypot((U-16.5)/8.2,(Y-361.1)/4.0))[...,None]*.92;h=h*(1-m)+np.array([76,37,32])*m;h=h*(1+(ga(x3,y3,0,-4.15,.36,.40)*.06)[...,None])
# губы розовые, нижняя полнее
yl=y3-np.interp(x3,[0,1.5,2.3,2.8],[-7.76,-7.74,-7.86,-7.90]);lp=lambda t:(ss(1.06,1.06-t,np.hypot(x3/2.32,yl/(.76-.12*ss(.5,0,x3))))*ss(-.05,.05,yl)*(z3>0),ss(1.05,1.05-t,np.hypot(x3/2.18,yl/1.34))*ss(.05,-.05,yl)*(z3>0));lu,ll=lp(.26)
for m,c in((lu,(157,110,108)),(ll,(177,131,130))):k=(m*.80)[...,None];h=h*(1-k)+np.array(c)*(det**.6)[...,None]*k
h=h*(1-(ga(x3,y3,0,-9.42,1.5,.30)*(z3>0))[...,None]*np.array([.26,.33,.35]));m=ss(1.45,1.0,np.hypot(x3/2.9,(y3+8.3)/1.45))*(1-np.maximum(lu,ll))*(z3>0);h=h*(1-m[...,None]*np.array([.12,.17,.17]))
# брови: прежние светлеют, поверх волоски
bm=ss(1.45,.25,np.abs(y3-np.interp(x3,[1.3,2,3,4,5,5.8,6.4],[1.28,1.52,1.75,1.80,1.77,1.66,1.58]))/(.37-.13*ss(3.0,5.6,x3)))*ss(1.0,2.2,x3)*ss(6.6,4.9,x3)*(z3>0)*ss(269,263,Y);h,_=FH.sol_brows(sS,bm,h)
h,a=FH.solodnikov(A,h,a,op('m16_c')[:,:1024,:3])[2:4];h,a,bd=FH.sol_beard(sS,E3,h,a,sJ,op('m05_c')[:,:1024,:3]);a=np.where(Y>640,H[...,3],a);lu,ll=lp(.36)
for m,c in((lu,(159,112,110)),(ll,(179,133,131)),(np.exp(-(yl/.045)**2)*ss(2.5,2.0,x3)*(z3>2),(92,48,46))):k=(m*.74*(Y<760))[...,None];h=h*(1-k)+np.array(c)*(det**.5)[...,None]*k;a=a*(1-k[...,0])+128*k[...,0]
m=((Y<116)&(U<90)&(op('m14_c')[:,:1024,:3].sum(-1)<40)).astype(np.float32);
for j in range(60,120):
    i=np.flatnonzero((m[j]>0)&(sM[j]<.6))
    if len(i) and i[-1]-i[0]<24:l,r=i[0]-4,i[-1]+4;t=np.linspace(0,1,r-l+1)[:,None];h[j,l:r+1]=h[j,l]*(1-t)+h[j,r]*t;a[j,l:r+1]=a[j,l]*(1-t[:,0])+a[j,r]*t[:,0];m[j,l:r+1]=0
h=FH.lay(h,m,(78,68,59));a=np.maximum(a,m*255)
# родинка на правой щеке у носа
m=np.zeros((N,N));mc=FH.map_c;m[370:406,436:476]=np.mean([ss(.13,.05,np.hypot(mc(E3[...,0],Y[370:406,436:476]+i,X[370:406,436:476]+j)+2.95,mc(E3[...,1],Y[370:406,436:476]+i,X[370:406,436:476]+j)+5.55)) for i in(-.375,-.125,.125,.375) for j in(-.375,-.125,.125,.375)],0);h=h*(1-m[...,None]*.75)+np.array([128,74,62])*m[...,None]*.75
# глаза серо-зелёные, тёмный ободок
k=(Y>760)[...,None];h=np.where(k,H[...,:3],h);r=np.hypot((X-269)/70,(Y-954.7)/62);k=(ss(1.08,.86,r)*(Y>760))[...,None];p=ss(.70,1.12,np.hypot((X-269)/42,(Y-954.7)/23))[...,None];h=h*(1-k)+(np.array([208,207,209])*(1-p)+np.array([198,148,138])*p)*(1+.07*(n2-.5))[...,None]*k;r=np.hypot(X-269,Y-954.2)/16.9;th=np.arctan2(Y-954.7,X-269);rg=np.random.default_rng(61);fb=sum(np.sin(th*n+rg.uniform(0,6.3)+r*rg.uniform(-1.5,1.5))*w for n,w in((9,.5),(17,.6),(29,.7),(43,.7),(61,.5)))/1.6;ir=np.stack([np.interp(r,[0,.32,.40,.55,.74,.90,1.0],q) for q in((13,15,100,118,115,85,52),(12,14,97,122,120,90,57),(12,13,88,116,118,90,57))],-1)*(1+.13*np.clip(fb,-1.3,1.3)*ss(.34,.5,r)*ss(1,.86,r))[...,None]
k=ss(1.05,.95,r)[...,None];h=h*(1-k)+ir*k;k=ss(.17,.09,np.hypot(X-266.8,Y-948.2)/17.9)[...,None]*.9;h=h*(1-(ss(2,-15,Y-954.2)*(Y>760)*(k[...,0]<.05))[...,None]*np.array([.36,.38,.40]));h=h*(1-k)+np.array([236,240,240])*k
# одежда: тёмно-синяя рубашка, белая майка в вороте, джинсы
b=B[...,:3];c=B[...,3]/255;L=lum(b);R,G,Bl=b[...,0],b[...,1],b[...,2];te=((X>444)&(X<592)&(Y>900)&(np.abs(R-Bl)<26)&(L>70)).astype(np.float32);te=bl(te,.8);bt=np.zeros((N,N),np.float32)
sh=bl((((Bl>R*1.07)&(L>58)&(c>.7)&(te<.5)|((L<58)&(U<120)&(Y>455)&(Y<610)&(c>.7)))&~((Y<452)&((X<306)|(X>730)))).astype(np.float32),1);wv=noise(N,(2,2),43)*.5+noise(N,(2,5),44)*.5;f=np.clip(L/162,.18,1.4)
nv=np.array([38,42,56])*(f**1.25*(.88+.24*wv))[...,None]+np.array([10,11,15])*np.clip(f-1,0,1)[...,None]
for u,v in((517.2,594.9),(515.8,650),(515.8,696),(515.8,742.5),(515.8,790)):bt=np.maximum(bt,ss(6.5,4.5,np.hypot(X-u,Y-v))*ss(40,24,bl((Bl-R)/255,.7)*255)*ss(105,135,L))
je=np.array([46,60,84])*(.25+1.05*np.clip(L/44,0,2.2))[...,None]*(.86+.28*wv)[...,None];pt=bl(((c>.7)&(sh<.5)&(te<.5)&(Y<470)&((X<320)|(X>710))).astype(np.float32),1)[...,None]
o=b*(1-pt)+je*pt;o=o*(1-sh[...,None])+nv*sh[...,None];o=o*(1-te[...,None])+np.array([236,235,231])*np.clip(.62+.42*bl(L/255,4)*1.5,.6,1.04)[...,None]*te[...,None];o=o*(1-bt[...,None])+np.array([222,222,218])*np.clip(L/195,.5,1.05)[...,None]*bt[...,None]
sl=pack('sol',h,a,o,B[...,3],'m14','m08');sG=FH.build(sJ,9,.42,.34);k=2*sum(n*r for n,r in sG['g'][-2:]);sG['w'][-k:]=FH.skin_w(sS,sG,k,sG['g'][-2:])   # борода держится за кожу под ней
q=2*sG['g'][-3][0]*sG['g'][-3][1];sG['a'][-k-q:-k]=np.maximum(sG['a'][-k-q:-k],.72);o=2*sG['g'][0][0]*sG['g'][0][1];c=2*sG['g'][1][0]*sG['g'][1][1];sG['a'][o:o+c]*=.62+.38*ss(.02,.50,sG['u'][o:o+c,1]);e=sG['p']-FH.EYE;sG['a']=np.maximum(sG['a'],.40+.42*ss(9.4,6.6,e[:,1]+.25*np.maximum(-e[:,2]-7,0)));sG['a'][:o+c]=np.maximum(sG['a'][:o+c],.80*ss(.45,.92,sG['u'][:o+c,1])*ss(-7,-3,e[:o+c,2]))   # корни чуба темнее, у висков и на боках тени почти нет
nn=np.asarray(Image.open(P+'sol_n.webp').convert('RGB')).astype(np.float32);hf=lambda q:np.asarray(Image.fromarray(np.clip(q*255,0,255).astype('uint8')).resize((512,512),Image.BOX)).astype(np.float32)[...,None]/255;oq=lambda i:np.asarray(Image.open(P+i+'_n.webp').convert('RGB')).astype(np.float32)[:,:512]
q=nn[:,:512].copy()
for w,s in((hf(bl(bd,2)),oq('m05')),(hf(bl(np.clip((a-128)/127,0,1)*(Y<430)*(1-bl(bd,2)),2)),oq('m16'))):q=q*(1-w)+s*w
w=hf(np.maximum.reduce([cr,.75*ss(1.3,.6,np.hypot(x3/2.4,(y3-2.6)/2.2))*(z3>0),.85*ss(1.0,1.08,re)*ss(1.95,1.6,re)*(Y<287),.7*ga(x3,y3,1.85,-3.6,.8,.6)*(z3>0),.45*fo,.55*bg]));q[...,:2]=q[...,:2]*(1-w)+127.5*w;hq=np.asarray(Image.fromarray((np.clip(bl((hm+1.5)/4,1.2),0,1)*65535).astype(np.int32)).resize((512,512),Image.BILINEAR)).astype(np.float32)/65535*4;gy,gx=np.gradient(hq);q[...,0]-=gx*127*1.1;q[...,1]+=gy*127*1.1;nn[:,:512]=q;Image.fromarray(np.clip(nn,0,255).astype('uint8')).save(P+'sol_n.webp',quality=92,method=6,exact=True)
FH.save(P,'sol',sG,FH.sol_atlas(),FH.nearest(sS,sG,k))
# ── второй: стрижка под машинку, узкое бледное лицо, складка между бровей, чёрный бомбер ──
H=op('m11_c')[:,:1024];B=op('m10_c')[:,1024:];h,a=FH.oxxxy(A,H[...,:3].copy(),H[...,3].copy());f1,f2=noise(N,(2,3),31),noise(N,(2,2),32)
gy=lum(h)[...,None];h=np.where((a<140)[...,None]&(Y<700)[...,None],h*.90+gy*.10,h)*np.array([.985,1.0,1.035])
sm=np.stack([bl(h[...,i]/255,10)*255 for i in range(3)],-1);up=np.roll(sm,36,0)
for s in(-1,1):
    x=(X-512)*s;e=ss(18,30,x)*ss(138,118,x)*ss(232,241,Y)*ss(270,260,Y);k=(e*.8)[...,None];h=h*(1-k)+up*.985*k
    arc=259-6*np.exp(-((x-92)/30)**2)+ss(100,130,x)*6;hw=8.6*ss(14,44,x)*(1-.58*ss(84,130,x));b=ss(1.25,.45,np.abs(Y-arc)/np.maximum(hw,.5)+(fib-.5)*.5)*ss(20,34,x)*ss(132,112,x);k=(b*(.62+.38*n2)*.84)[...,None];h=h*(1-k)+np.array([58,43,35])*k
    k=(ss(3.2,.6,np.abs(x-9-(Y-250)*.06))*ss(222,238,Y)*ss(272,258,Y)*.34)[...,None];h=h*(1-k)+np.array([112,74,58])*k
k=(ss(395,440,Y)*ss(590,540,Y)*ss(235,190,U)*ss(1.0,1.3,np.hypot(U/56,(Y-418)/20))*(.10+.16*f1))[...,None];h=h*(1-k)+np.array([92,76,68])*k
b=B[...,:3];c=B[...,3]/255;L=lum(b);cl=(c>.55)&~((Y>690)&((U>255)|(U<175)&(Y>880)))&~((Y>650)&(U>150)&(U<262)&(Y>700))
red=b[...,0]>1.9*np.maximum(b[...,1],1);cl=cl|red|((Y>685)&(Y<868)&(U>222))|((Y>872)&(U<112));hand=ss(862,872,Y)*(U>228)
b=b*(1-hand[...,None])+(b*.8+lum(b)[...,None]*.2)*np.array([.97,1.0,1.10])*hand[...,None]
m=bl(cl.astype(np.float32),1);dk=np.stack([15+.11*np.minimum(L,95),15+.11*np.minimum(L,95),18+.12*np.minimum(L,95)],-1)*(.86+.28*noise(N,(2,3),41))[...,None]
o=b*(1-m[...,None])+dk*m[...,None];z=((np.abs(X-512)<3.2)&(Y>470)&(Y<830)).astype(np.float32)*(.45+.55*((Y%6)<3));o=o*(1-z[...,None]*.8)+np.array([150,150,152])*z[...,None]*.8
ox=pack('oxy',h,a,o,B[...,3],'m11','m10')
# ── третий: русые волосы примяты набок, залысины, широкое обветренное лицо, светлые брови, серо-голубые глаза, синяя олимпийка поверх белой майки ──
H=op('m13_c')[:,:1024];K=op('m16_c')[:,:1024];B=op('m10_c')[:,1024:];h=H[...,:3].copy();k6=K[...,:3];sm3=lambda q,r:np.stack([bl(q[...,i]/255,r)*255 for i in range(3)],-1)
ck=(slice(330,380),slice(370,430));gain=k6[ck].reshape(-1,3).mean(0)/h[ck].reshape(-1,3).mean(0);h=h*(gain*np.array([1.0,.95,.95]))
# лоб и виски без залысин старой модели: кожа от светлой головы, морщины остаются
w=ss(236,206,Y+(n1-.5)*16)+ss(146,176,U+(n1-.5)*12)*ss(402,372,Y)+ss(186,214,U)*ss(520,440,Y);w=np.clip(w,0,1)[...,None];h=h*(1-w)+k6*np.array([1.0,.96,.95])*w
ka=np.clip((K[...,3]-128)/127,0,1)*(Y<430);yel=ss(.22,.40,(k6.max(-1)-k6.min(-1))/np.maximum(k6.max(-1),1));hr=np.maximum(ka,yel*(Y<420)*np.maximum(ss(205,235,U),ss(150,120,Y)))
L=lum(k6);sh1=np.clip(L/np.maximum(bl(L/255,34)*255,1),.55,1.5);base=k6[180:215,440:584].reshape(-1,3).mean(0)
side=np.array([84,66,49])*(.52+.48*sh1**1.6)[...,None]*(.90+.20*n2)[...,None];a=H[...,3].copy();fS,h,a,hr,fJ=FH.fenichev(A,h,a,side);a=np.where(Y>600,H[...,3],a)
# брови светлые, прямые, низкие
sm=sm3(h,10);up=np.roll(sm,40,0)
for s in(-1,1):
    x=(X-512)*s;e=ss(18,32,x)*ss(144,122,x)*ss(226,238,Y)*ss(272,261,Y);k=(e*.86)[...,None];h=h*(1-k)+up*.99*k
    arc=259-3.5*np.exp(-((x-96)/30)**2)+ss(108,134,x)*7;hw=8.2*ss(20,48,x)*(1-.55*ss(88,132,x));b=ss(1.3,.4,np.abs(Y-arc)/np.maximum(hw,.5)+(fib-.5)*.7)*ss(26,42,x)*ss(136,114,x);k=(b*(.45+.45*n2)*.72)[...,None];h=h*(1-k)+np.array([134,100,72])*k
    k=(ss(2.8,.5,np.abs(x-10-(Y-250)*.05))*ss(226,240,Y)*ss(272,258,Y)*.12)[...,None];h=h*(1-k)+np.array([140,92,76])*k
for s in(-1,1):   # мешки под глазами: светлая подушечка и розовая тень под ней
    x=(X-512)*s;yb=317+7*(1-((x-74)/44)**2);k=(ss(5.5,1,np.abs(Y-yb))*ss(30,46,x)*ss(118,98,x)*.34)[...,None];h=h*(1-k)+h*np.array([.80,.66,.64])*k;k=(ss(1.05,.3,np.hypot((x-73)/40,(Y-309)/9))*.20)[...,None];h=h*(1-k)+np.array([224,176,158])*k
g8=ss(30,14,U)*ss(204,222,Y)*ss(286,268,Y);k=(g8*.6)[...,None];h=h*(1-k)+sm3(h,8)*1.01*k
# румянец на щеках, носу и лбу, светлая щетина
gy=lum(h)[...,None];wf=ss(250,215,U)*ss(150,200,Y)*ss(600,540,Y)*(1-hr);h=h*(1-wf[...,None]*.22)+gy*np.array([1.16,.97,.90])*wf[...,None]*.22
rd=np.maximum.reduce([ss(1.2,.2,np.hypot((U-112)/62,(Y-362)/44)),.9*ss(1.2,.3,np.hypot(U/30,(Y-352)/34)),.45*ss(1.2,.3,np.hypot(U/110,(Y-196)/28))])*(1-hr);h=h*(1-rd[...,None]*np.array([-.01,.05,.045]))
z=ss(384,412,Y+U*.02)*ss(585,540,Y)*ss(236,196,U)*ss(1.0,1.3,np.hypot(U/58,(Y-418)/19));dot=ss(.52,.80,noise(N,(2,2),51)*.6+noise(N,(2,3),52)*.4);k=(z*(.16+.58*dot)*(.70+.30*ss(80,30,U)))[...,None];h=h*(1-k)+np.array([132,98,74])*k
k=(ss(1.05,.75,np.hypot(U/50,(Y-418)/12))*.30)[...,None];h=h*(1-k)+np.array([176,112,100])*k
r=np.hypot(X-268.5,Y-955.5);k=ss(19.5,16.5,r)[...,None];L=lum(h);h=h*(1-k)+np.stack([L*.66+6,L*.78+9,L*.86+13],-1)*k
nc=(ss(470,560,Y)*(Y<760)*(1-hr))[...,None];gy=lum(h)[...,None];h=h*(1-nc*.42)+gy*np.array([1.17,.96,.88])*nc*.42
b=B[...,:3];c=B[...,3]/255;L=lum(b);R,G,Bl=b[...,0],b[...,1],b[...,2];rd=bl(((R>2.15*np.maximum(G,1))&(R>24)&(Y<884)|(R>1.55*np.maximum(G,1))&(R>26)&((Y>440)&(Y<870)|(X>330)&(X<692)&(Y<870)|(X>345)&(X<680)&(Y>840)&(U>32))&~((Y>846)&(U>270))).astype(np.float32),1.0)
wl=np.clip(L/52,.25,1.75)[...,None];bl3=np.array([24,58,150])*wl+np.array([10,14,26])*np.clip(wl-1,0,1);o=b*(1-rd[...,None])+bl3*rd[...,None]
gs=((np.abs(R-Bl)<26)&(L>62)&(L<150)&(((U>330)&(U<382)&(Y>440)&(Y<800))|((Y>455)&(Y<484)&(U<140)&(U>40)))).astype(np.float32);gs=bl(gs,.8)[...,None];o=o*(1-gs)+np.array([24,58,150])*gs
tee=np.array([226,224,218])*(.80+.20*noise(N,(22,46),61)+.05*(n2-.5))[...,None];hx=ss(24,21,U)*ss(476,481,Y)*ss(522,518,Y);vw=27*ss(668,500,Y)+1;v=ss(vw+1.5,vw-1.5,U)*ss(512,518,Y)*ss(664,652,Y);k=np.maximum(hx,v)[...,None];ed=(ss(vw-9,vw,U)*v*.38)[...,None];o=o*(1-k)+tee*(1-ed)*k
q=(ss(2.2,.9,np.abs(U-vw-2))*ss(514,520,Y)*ss(664,650,Y))[...,None]*(.72+.28*((Y%4)<2))[...,None];o=o*(1-q*.6)+np.array([172,176,186])*q*.6
pk=((U<96)&(Y>836)&(lum(o)>24)&(o[...,0]>1.06*o[...,2]))[...,None];o=np.where(pk,np.where(L[...,None]>70,lum(o)[...,None]*np.array([.80,.82,.88]),bl3),o)
hd=(ss(858,868,Y)*(U>262))[...,None];o=o*(1-hd)+(o*.72+lum(o)[...,None]*.28)*np.array([1.03,.99,1.02])*hd
fe=pack('fen',h,a,o,B[...,3],'m13','m10')
FH.save(P,'fen',FH.build(fJ,5,.45,.28),FH.fen_atlas())
# ── четвёртый: распущенные волосы до плеч, короткая коричневая борода, дуги бровей, чёрная толстовка поверх серой майки ──
H=op('m08_c')[:,:1024];Q=op('m05_c')[:,:1024,:3];B=op('m20_c')[:,1024:];h=H[...,:3].copy();a=H[...,3].copy();hr=np.clip((a-128)/127,0,1)*(Y<430)
yS,h,a,hs,yJ=FH.yakovlev(A,h,a)   # длинные волосы от лба назад, распущены
gy=lum(h)[...,None];wf=(1-hs)*(Y<760);h=h*(1-wf[...,None]*.16)+gy*np.array([1.09,.99,.92])*wf[...,None]*.16
w0=np.clip(1-bl(hs,3)*1.6,0,1)[...,None];sm=sm3(h*w0,10)/np.maximum(sm3(np.repeat(w0,3,2)*255.,10)/255,.05);up=np.roll(sm,38,0)
for s in(-1,1):
    x=(X-512)*s;e=ss(18,32,x)*ss(146,124,x)*ss(224,236,Y)*ss(274,263,Y);k=(e*.85)[...,None];h=h*(1-k)+up*.985*k
    arc=255.5-6*np.exp(-((x-88)/34)**2)+ss(104,136,x)*8;hw=8.4*ss(16,46,x)*(1-.60*ss(86,134,x));b=ss(1.5,.15,np.abs(Y-arc)/np.maximum(hw,.5)+(fib-.5)*.42)*ss(18,50,x)*ss(140,108,x);k=(b*(.66+.34*n2)*.92)[...,None];h=h*(1-k)+np.array([46,34,27])*k
# борода: линия от виска к усам, пряди от бородатой модели
ql=lum(Q);det=np.clip(ql/np.maximum(bl(ql/255,9)*255,1),.6,1.5);cl=352+np.clip((206-U)/140,0,1)**.8*42;cl=np.where(U<104,np.minimum(cl,373+ss(66,104,U)*30),cl)+(n1-.5)*6+(n2-.5)*5;z=ss(-7,13,Y-cl)*ss(238,214,U)*ss(12,-26,Y-(566-112*(np.minimum(U,240)/215)**2)+(n1-.5)*22)
z=z*ss(.96,1.16,np.hypot(U/53,(Y-419)/15));dn=np.clip(z,0,1)*(1-.34*ss(140,214,U)*ss(430,370,Y))*(1-.45*ss(60,20,U)*ss(440,470,Y)*ss(540,500,Y));h,a=FH.yak_beard(yS,h,a,dn,yJ)
k=(ss(1.0,.7,np.hypot(U/50,(Y-418)/12))*.28)[...,None];h=h*(1-k)+np.array([166,98,86])*k
r=np.hypot(X-268.5,Y-955.5);k=ss(19.5,16.5,r)[...,None];L=lum(h);h=h*(1-k)+np.stack([L*.40+10,L*.28+7,L*.19+4],-1)*k
b=B[...,:3];L=lum(b);R,G,Bl=b[...,0],b[...,1],b[...,2];br=bl(((R>1.18*np.maximum(Bl,1))&(L<100)&((Y>440)&(Y<726)|(U<184))).astype(np.float32),1.1)[...,None]
o=b*(1-br)+(np.array([13,13,15])+L[...,None]*np.array([.42,.42,.44]))*(.86+.28*noise(N,(2,3),41))[...,None]*br
vw=46+10*ss(470,760,Y)+(noise(N,(300,30),71)-.5)*7;v=ss(vw+1.6,vw-1.6,U)*ss(440,450,Y)*ss(778,768,Y);fo=noise(N,(26,60),72)*.6+noise(N,(12,34),73)*.4;te=np.array([112,113,116])*(.62+.62*fo)[...,None]*(1-.55*ss(vw-20,vw,U))[...,None]
pr=ss(604,609,Y)*ss(752,746,Y)*ss(37,34,U)*(.80+.20*ss(.3,.7,noise(N,(14,18),74)));te=te*(1-pr[...,None]*.74);k=v[...,None];o=o*(1-k)+te*k;ze=(ss(2.2,.9,np.abs(U-vw-3))*ss(446,456,Y)*ss(772,764,Y)*(.7+.3*((Y%4)<2))*.35)[...,None];o=o*(1-ze)+np.array([120,120,124])*ze
nk=((U<50)&(Y>345)&(Y<452)&(L<14)).astype(np.float32);o=o*(1-bl(nk,1)[...,None])+np.array([84,85,88])*bl(nk,1)[...,None]
yk=pack('yak',h,a,o,B[...,3],'m08','m20');yG=FH.build(yJ,5);k=2*sum(n*r for n,r in yG['g'][-1:]);FH.save(P,'yak',yG,FH.yak_atlas(),FH.nearest(yS,yG,k))
if len(sys.argv)>2:Image.fromarray(np.clip(np.concatenate([out,ox,fe,yk])[...,:3],0,255).astype('uint8')).save(sys.argv[2])
