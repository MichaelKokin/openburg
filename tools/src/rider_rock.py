# Гром-камень по фотографии сбоку-спереди: глыбы из тёсаных плоскостей, гребень с выемкой, стыки. y вперёд, z вверх, x вправо; метры
import numpy as np,sys
st=.055
X=np.arange(-4.0,4.05,st);Y=np.arange(-5.9,7.3,st);Z=np.arange(-.35,5.95,st)
G=np.stack(np.meshgrid(X,Y,Z,indexing='ij'),-1).astype(np.float32);x,y,z=G[...,0],G[...,1],G[...,2];ax=np.abs(x)
rs=np.random.default_rng(7)
def H(i,s):
    i=i.astype(np.int64);h=(i[...,0]*374761393+i[...,1]*668265263+i[...,2]*2147483647+s*1274126177)&0xffffffff;h=((h^(h>>13))*1274126177)&0xffffffff;return ((h^(h>>16))&0xffffff)/float(0xffffff)
Q,_=np.linalg.qr(np.random.default_rng(3).normal(size=(3,3)))
def fac(P,c,s):# кусочно-плоский шум: грани и рёбра, а не волны
    q=P@Q.T/c+s*7.3;i=np.floor(q);f=q-i;o=np.argsort(-f,-1);g=np.take_along_axis(f,o,-1);v=H(i,s)*(1-g[...,0]);j=i.copy()
    for k in range(3):
        np.put_along_axis(j,o[...,k:k+1],np.take_along_axis(j,o[...,k:k+1],-1)+1,-1);v=v+H(j,s)*(g[...,k]-(g[...,k+1] if k<2 else 0))
    return v*2-1
def vn(P,c,s):# обычные мягкие волны
    q=P/c+s*3.1;i=np.floor(q);f=q-i;f=f*f*(3-2*f);v=0
    for a in(0,1):
        for b in(0,1):
            for d in(0,1):v=v+H(i+np.array([a,b,d]),s)*(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if d else 1-f[...,2])
    return v*2-1
def pl(n,p):n=np.array(n,float);n/=np.linalg.norm(n);return (x-p[0])*n[0]+(y-p[1])*n[1]+(z-p[2])*n[2]
def pls(n,p):# та же плоскость слева и справа
    n=np.array(n,float);n/=np.linalg.norm(n);return (ax-p[0])*n[0]+(y-p[1])*n[1]+(z-p[2])*n[2]
mx=lambda *a:np.maximum.reduce(a);mn=lambda *a:np.minimum.reduce(a)
def smax(a,b,k):h=np.maximum(k-np.abs(a-b),0)/k;return np.maximum(a,b)+h*h*k*.25
# ── главная глыба ──
prof=[(4.30,3.85),(4.36,4.35),(4.20,4.74),(3.62,5.14),(2.62,5.47),(1.7,5.33),(.6,5.03),(-.62,4.84),(-1.5,4.20),(-2.35,3.30),(-3.25,2.22),(-4.3,1.20),(-5.02,.80),(-5.30,.35)]
topz=np.interp(y[0,:,0],[p[0] for p in prof][::-1][:-3+13] if 0 else [-5.35,-5.02,-4.3,-3.25,-2.35,-1.5,-.62,.6,1.7,2.62,3.62,4.20,4.36,4.5],[.3,.80,1.20,2.22,3.30,4.20,4.84,5.03,5.33,5.47,5.14,4.74,4.35,3.6])
sl=np.gradient(topz,Y);nk=1/np.sqrt(1+sl*sl)
top=(z-topz[None,:,None])*nk[None,:,None]
crown=np.interp(ax,[0,.7,1.1,1.6,2.4],[0,.04,.22,.75,2.0]).astype(np.float32)          # верх чуть горбом, к бокам падает
top=top+crown*np.interp(y,[-3.5,-1.5,.0,3,4],[.55,.8,.9,1.,.7])
flL=pl((-.905,.03,.425),(-1.12,0,5.0));flR=pl((.90,.02,.435),(1.14,0,5.0));fl=mx(flL,flR)
back=pls((.78,-.54,.30),(2.75,-2.6,.6));back2=pls((.62,-.55,.56),(1.1,-2.0,3.6));tail=pl((0,-.95,.30),(0,-5.22,.35))
nose=pls((.60,.79,-.06),(.62,4.18,4.4));low=pls((.40,.86,-.32),(1.0,3.75,3.75))
A=mx(top,fl,back,back2,tail,nose,low)
yf=4.20-np.maximum(0,ax-.55)*.74;sc=(np.sqrt(((y-yf-.62)/(1.50-.10*x+.16*np.sin(x*2.3+.8)))**2+((z-2.98-.10*x)/(.84+.05*x))**2)-1)*.80     # выемка под гребнем
A=smax(A,-sc,.05);A=mx(A,y-3.9+np.maximum(0,(z-3.2))*-3)
# ── передняя глыба: закрывает низ спереди и заходит на бока до середины ──
seam=np.interp(z,[-.4,0,.6,1.2,1.35,2.0,2.12,2.45,2.75],[-.45,-.35,-.12,.32,.72,.98,1.75,2.3,3.4])
B=mx(pl((-.10,.44,.895),(0,3.42,2.66)),pls((.42,.52,.745),(1.45,3.42,2.46)),pls((.74,.64,.21),(2.92,4.85,.3)),pl((.12,.97,.20),(0,6.78,.3)),pl((-.35,.55,.76),(-.6,5.6,1.62)),pls((.30,.86,.42),(1.35,6.05,.75)),fl-.07,z-2.78,seam-y)
# ── задний камень ──
seamC=np.interp(z,[-.4,.5,1.2,1.7],[-3.55,-3.85,-4.05,-4.25])
Cc=mx(top-.05,back-.06,back2-.05,tail-.10,y-seamC)
P=G.reshape(-1,3);core=np.minimum(np.minimum(A,B),Cc);near=np.abs(core)<.45;q=G[near]
# где надпись и где стоят копыта — тесано глаже
calm=np.exp(-((q[:,1]-.45)/2.0)**4-((q[:,2]-3.95)/.80)**4)*(np.abs(q[:,0])>.9);calm=np.maximum(calm,np.exp(-((q[:,1]-.1)/1.2)**4)*(q[:,2]>4.4)*.8);k=1-.88*calm
d1=fac(q,1.25,1)*.105+vn(q,2.6,5)*.07;d2=fac(q,.52,2)*.044;d=((d1+d2)*k).astype(np.float32)
D=np.zeros_like(core);D[near]=d
dB=np.zeros_like(core);dB[near]=((fac(q,1.15,11)*.085+fac(q,.50,12)*.042)).astype(np.float32);dC=np.zeros_like(core);dC[near]=((fac(q,.9,21)*.08+fac(q,.42,22)*.03)).astype(np.float32)
A=A+D;B=B+dB;Cc=Cc+dC
A_=mx(A,-(np.abs(y-seam)-0)*0+np.minimum(A,0)*0-1e3)
F=mn(A,B,Cc)
# щель на стыках: узкая канавка по границе глыб
def gap(a,b):return np.maximum(np.abs(a-b)*.75-.030,-(np.minimum(a,b)+.10))
F=np.maximum(F,-gap(A,B)*(1)*np.where((B<.12)&(A<.12),1,-1)*1.0) if 0 else F
s1=np.abs(y-seam+vn(G,.6,31)*.05);g1=np.where((z<2.62)&(np.abs(x)>1.0),.095-s1,-1);F=np.where(np.abs(F)<.3,np.maximum(F,np.minimum(g1*.85,F+.085)),F)
s2=np.abs(y-seamC+vn(G,.5,33)*.04);g2=np.where(z<1.9,.085-s2,-1);F=np.where(np.abs(F)<.3,np.maximum(F,np.minimum(g2*.85,F+.07)),F)
F[:,:,0]=1;F[0]=F[-1]=1;F[:,0]=F[:,-1]=1
# ── поверхность по полю ──
sg=F<0;nx,ny,nz=F.shape;cs=np.zeros((nx-1,ny-1,nz-1),np.int8)
for a in(0,1):
    for b in(0,1):
        for c in(0,1):cs+=sg[a:nx-1+a,b:ny-1+b,c:nz-1+c]
act=(cs>0)&(cs<8);cells=np.argwhere(act);idx=-np.ones(act.shape,np.int64);idx[act]=np.arange(len(cells));acc=np.zeros((len(cells),3));cnt=np.zeros(len(cells))
E=[((0,0,0),(1,0,0)),((0,1,0),(1,1,0)),((0,0,1),(1,0,1)),((0,1,1),(1,1,1)),((0,0,0),(0,1,0)),((1,0,0),(1,1,0)),((0,0,1),(0,1,1)),((1,0,1),(1,1,1)),((0,0,0),(0,0,1)),((1,0,0),(1,0,1)),((0,1,0),(0,1,1)),((1,1,0),(1,1,1))]
for a,b in E:
    a=np.array(a);b=np.array(b);A1=cells+a;B1=cells+b;fa=F[tuple(A1.T)];fb=F[tuple(B1.T)];m=(fa<0)!=(fb<0);t=np.where(m,fa/np.where(fa==fb,1,fa-fb),0)[:,None];acc+=np.where(m[:,None],A1+(B1-A1)*t,0);cnt+=m
V=acc/cnt[:,None]*st+[X[0],Y[0],Z[0]];Qd=[]
for a in range(3):
    s0=[slice(None)]*3;s1_=[slice(None)]*3;s0[a]=slice(None,-1);s1_[a]=slice(1,None);W=np.argwhere(sg[tuple(s0)]!=sg[tuple(s1_)]);u,v=[(1,2),(2,0),(0,1)][a];W=W[(W[:,u]>0)&(W[:,v]>0)&(W[:,u]<F.shape[u]-1)&(W[:,v]<F.shape[v]-1)];C_=[]
    for du,dv in((-1,-1),(0,-1),(0,0),(-1,0)):
        k_=W.copy();k_[:,u]+=du;k_[:,v]+=dv;C_.append(idx[tuple(k_.T)])
    C_=np.stack(C_,1);ins=sg[tuple(W.T)];C_[~ins]=C_[~ins][:,::-1];Qd.append(C_[(C_>=0).all(1)])
Qd=np.concatenate(Qd)
# какой глыбе принадлежит точка: 0 главная, 1 передняя, 2 задняя
ii=np.clip(((V-[X[0],Y[0],Z[0]])/st).round().astype(int),0,np.array(F.shape)-1).T;a_,b_,c_=A[tuple(ii)],B[tuple(ii)],Cc[tuple(ii)];own=np.argmin(np.stack([a_,b_,c_],1),1)
sd=np.minimum(np.where((V[:,2]<2.6)&(np.abs(V[:,0])>.95),s1[tuple(ii)],9),np.where(V[:,2]<1.95,s2[tuple(ii)],9))
np.savez('kamen.npz',V=V,Q=Qd,own=own,sd=sd);print('точек',len(V),'граней',len(Qd),V.min(0).round(2),V.max(0).round(2))
