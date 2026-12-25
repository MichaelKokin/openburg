# Фотофактуры с polyhaven.com (CC0) → game/assets/tex/<слой>.webp: python3 -I pack_tex.py <папка с jpg> <куда>
# В одном файле три квадрата друг под другом: окраска (√(c/1.5), средняя как у нарисованной), нормаль+шероховатость, рельеф.
import sys,os
import numpy as np
from PIL import Image
I,O=sys.argv[1:3];N=1024
def im(a,m,g=0):
    x=Image.open(f'{I}/{a}_{m}.jpg').convert('L' if g else 'RGB').resize((N,N),Image.LANCZOS);return np.asarray(x,np.float32)[::-1]/255
lin=lambda x:np.where(x<.04045,x/12.92,((x+.055)/1.055)**2.4)
def load(a):
    c=lin(im(a,'Diffuse'));n=im(a,'nor_gl')*2-1;return[c,n[...,:2]/np.maximum(n[...,2:],.2),im(a,'Rough',1),im(a,'Displacement',1)]
roll=lambda L,x,y:[np.roll(q,(int(y*N),int(x*N)),(0,1)) for q in L]
def flat(L,keep):  # убираем слишком крупные пятна, чтобы повтор не бросался в глаза
    f=np.fft.fftfreq(N)*N;r=np.hypot(f[:,None],f[None]);k=1-(1-keep)*np.exp(-(r/3.2)**2);m=L[0].mean((0,1));g=L[0].mean(2);h=np.fft.ifft2(np.fft.fft2(g)*np.where(r==0,1,k)).real;L[0]=L[0]*(np.clip(h,.02,None)/np.maximum(g,.02))[...,None];L[0]*=m/L[0].mean((0,1));return L
def save(l,L,mean,gain=1,ns=1,hue=1,hr=(.5,.35),rg=None,sz=1):
    c,n,q,h=L;m=c.mean((0,1));g=(c/m);y=g.mean(2,keepdims=True);g=y+(g-y)*hue;g=np.clip(g,.02,None)**gain;g/=g.mean((0,1));A=np.sqrt(np.clip(g*np.array(mean)/1.5,0,1))
    h=(h-h.mean())/max(h.std(),1e-3)*hr[1]*.4+hr[0]
    if rg:q=rg[0]+(q-q.mean())*rg[1]
    B=np.dstack([np.clip(n*ns*.31+.5,0,1),np.clip(q,.05,1)]);H=np.repeat(np.clip(h,0,1)[...,None],3,2)
    X=Image.fromarray((np.vstack([A,B,H])*255+.5).astype('u1'));X=X if sz==1 else X.resize((int(N*sz),int(N*sz)*3),Image.LANCZOS);X.save(f'{O}/{l}.webp',quality=74,method=6);print(l,os.path.getsize(f'{O}/{l}.webp')//1024,'КБ')
os.makedirs(O,exist_ok=True)
save(0,flat(load('painted_plaster_wall'),.55),(.95,.94,.925),1.5,1.3,.6,(.5,.3),(.86,.6))
# гранит: плитки сшиваем в сплошной камень
G=load('granite_tile_03');u=(np.arange(N)+.5)/N;P=[(0,0),(1/6,1/4),(1/11,1/7),(.23,.36)];w=[]
for x,y in P:
    dx=np.abs(((u-x)*3+.5)%1-.5)/3;dy=np.abs(((u-y)*2+.5)%1-.5)/2;d=np.minimum(dx[None],dy[:,None]);w.append(np.clip((d-.012)/.03,1e-4,1)**2)
W=sum(w);R=[roll(G,x,y) for x,y in P];S=[sum(r[k]*(a/W if r[k].ndim==2 else (a/W)[...,None]) for r,a in zip(R,w)) for k in range(4)];S=flat(S,.4)
save(1,S,(.456,.457,.457),1.15,1.2,.55,(.5,.3),(.6,.7))
b=load('red_brick_03');save(2,flat([q.copy() for q in b],.6),(.47,.27,.21),1.1,1.25,1,(.53,.42),(.86,.5))
y=b[0].mean(2);p=np.clip(.8+.9*(y-y.mean())/y.mean()*.35+.1,.3,1.3);wb=[np.dstack([p*1.02,p,p*.96]),b[1],b[2],b[3]];save(3,flat(wb,.5),(.88,.85,.81),1,1.25,1,(.6,.42),(.62,.5))
save(5,load('wood_floor_worn'),(.6,.46,.32),1.15,1.2,.8,(.66,.3),(.5,.8))
wv=load('oak_veneer_01');gx=np.abs(np.diff(wv[0].mean(2),axis=1)).mean();gy=np.abs(np.diff(wv[0].mean(2),axis=0)).mean()
if gx>gy:wv=[np.rot90(q).copy() for q in wv];wv[1]=np.dstack([-wv[1][...,1],wv[1][...,0]])
save(6,flat(wv,.5),(.72,.6,.475),1.5,1,.8,(.52,.2),(.46,.8))
save(8,flat(load('asphalt_04'),.5),(.171,.171,.172),1.7,2.2,.3,(.5,.4),(.86,.6))
# тротуар: 4×4 плиты из разных кусков камня, швы и сколотые кромки
rg=np.random.default_rng(5);a=flat(load('asphalt_04'),.3);a[0]=a[0]/a[0].mean((0,1));s=[S[0]/S[0].mean((0,1)),S[1],S[2],S[3]];T=[np.zeros_like(q) for q in a];K=N//4;yy,xx=np.mgrid[0:K,0:K];nz=a[3]-a[3].mean()
for j in range(4):
    for i in range(4):
        r=s if rg.random()<.45 else a;ox,oy=rg.integers(0,N-K,2);sl=(slice(j*K,j*K+K),slice(i*K,i*K+K));cr=(slice(oy,oy+K),slice(ox,ox+K))
        e=np.minimum(np.minimum(xx,K-1-xx),np.minimum(yy,K-1-yy))+nz[cr]*9;m=np.clip((e-2.2)/2.5,0,1);bv=np.clip((e-2.2)/8,0,1);br=.86+rg.random()*.3;tn=np.array([1+rg.normal()*.02,1,1-rg.normal()*.025])
        T[0][sl]=(.42+(r[0][cr].mean(2)-.42)*m)[...,None]*br*tn*(.55+.45*m)[...,None];gx=np.where(xx<K/2,-1,1)*(np.minimum(xx,K-1-xx)<=np.minimum(yy,K-1-yy));gy=np.where(yy<K/2,-1,1)*(np.minimum(xx,K-1-xx)>np.minimum(yy,K-1-yy));k=(1-bv)*(e>1.5)*.8
        tl=rg.normal(size=2)*.03;T[1][sl]=r[1][cr]*1.2*m[...,None]+np.dstack([gx*k+tl[0],gy*k+tl[1]]);T[2][sl]=.84+(r[2][cr]-r[2].mean())*.5;T[3][sl]=.08+.5*bv+(r[3][cr]-r[3].mean())*.3+(br-1)*.3
save(9,T,(.458,.448,.427),1.05,1,1,(.56,.42),(.84,.6))
save(11,load('brown_leather'),(.547,.547,.547),1.2,1.6,0,(.6,.35),(.5,.8),.5)
save(14,flat(load('plastered_wall_04'),.45),(.672,.672,.672),1.7,1.6,.3,(.6,.2),(.85,.6))
save(15,flat(load('leafy_grass'),.5),(.423,.423,.423),1.35,1.4,.35,(.5,.4),(.95,.3),.5)
