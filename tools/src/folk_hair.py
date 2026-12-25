# Живые пряди для знакомых лиц: ленты растут из кожи головы, ложатся по черепу и падают на плечи.
# Вызывается из folk_named.py. Нужны numpy, pillow, scipy.
import base64,json
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf
Image.MAX_IMAGE_PIXELS=None
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
nz=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
EYE=np.array([0,168.7,9.4])
# ── сетки людей из folk.webp ──
class Pack:
    def __init__(s,P):s.J=json.load(open(P+'folk.json'));s.b=np.asarray(Image.open(P+'folk.webp').convert('RGB')).reshape(-1).astype(np.int64)
    def u16(s,o,n,c):
        N=n*c;z=s.b[o:o+N]|s.b[o+N:o+2*N]<<8;d=(z>>1)^-(z&1);return (np.cumsum(d.reshape(c,n),1)&65535).T
    def u8(s,o,n,c):return (np.cumsum(s.b[o:o+n*c].reshape(c,n),1)&255).T
    def mesh(s,i):
        m=[x for x in s.J['ch'] if x['id']==i][0]['N'];n=m['n'];p=s.u16(m['p'],n,3).astype(np.uint16).astype(np.int16)/128.
        o=(s.u8(m['r'],n,2)-127)/127.;x,y=o[:,0].copy(),o[:,1].copy();z=1-abs(x)-abs(y);q=z<0;x,y=np.where(q,(1-abs(y))*np.where(x<0,-1,1),x),np.where(q,(1-abs(x))*np.where(y<0,-1,1),y)
        t=m['t'];ix=s.u16(m['i'],sum(t)*3,1).reshape(-1,3);u=s.u16(m['u'],n,2)/65535.
        head=ix[:t[0]];head=head[u[head][:,:,1].max(1)<.80];return dict(p=p,n=nz(np.stack([x,y,z],1)),u=u,head=head,body=ix[t[0]:t[0]+t[1]],nh=m['nh'],t=t,i=ix,b=s.u8(m['b'],n,4),w=s.u8(m['w'],n,4)/255.,a=s.u8(m['a'],n,1)[:,0]/127.)
# ── плотные точки кожи: расстояние до поверхности и её нормаль ──
class Skin:
    def __init__(s,parts,step=.05,seed=5):
        s.head=parts[0][0]
        R=np.random.default_rng(seed);P,N,U,K=[],[],[],[]
        for k,(m,tri) in enumerate(parts):
            a,b,c=[m['p'][tri[:,j]] for j in range(3)];ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)/2;cnt=np.maximum(1,np.ceil(ar/step)).astype(int);f=np.repeat(np.arange(len(tri)),cnt)
            r1,r2=np.sqrt(R.random(len(f))),R.random(len(f));w=np.stack([1-r1,r1*(1-r2),r1*r2],1);t=tri[f];g=lambda q:(q[t]*w[...,None]).sum(1)
            P.append(g(m['p']));N.append(nz(g(m['n'])));U.append(g(m['u']));K.append(np.full(len(f),k))
        s.P,s.N,s.U,s.K=map(np.concatenate,(P,N,U,K));s.H=np.flatnonzero(s.K==0);s.TH=cKDTree(s.P[s.H])
        # ухо — гладкий бугорок: завитки сбивали бы пряди
        u=abs(s.U[:,0]*2048-512);v=s.U[:,1]*1024;er=(s.K==0)&(u>214)&(u<312)&(v>298)&(v<440);q=s.P[er&(s.P[:,0]>0)];q=q[q[:,0]>np.quantile(q[:,0],.35)];lo,hi=q.min(0),q.max(0);c=(lo+hi)/2;c[0]=lo[0]-.5;rd=np.array([hi[0]-c[0]+.05,(hi[1]-lo[1])/2+.2,(hi[2]-lo[2])/2+.3])
        d=nz(R.normal(size=(2600,3)));d[:,0]=abs(d[:,0]);bp=c+d*rd;bn=nz(d/rd);kp=(s.K==0)&~er;s.cP=np.concatenate([s.P[kp],bp,bp*[-1,1,1]]);s.cN=np.concatenate([s.N[kp],bn,bn*[-1,1,1]]);s.T=cKDTree(s.cP)
        # одежда — рельеф: высота ткани над каждой точкой, иначе прядь путается между слоями капюшона
        b=s.P[s.K>0];s.hf=None
        if len(b):
            g=.4;s.o=np.array([-26,-24.]);nx,nzz=131,110;H=np.full((nx,nzz),-1e3);i=np.clip(((b[:,[0,2]]-s.o)/g).round().astype(int),0,[nx-1,nzz-1]);np.maximum.at(H,(i[:,0],i[:,1]),b[:,1]);bad=H<0;gx=np.argwhere(~bad);H[bad]=H[tuple(gx[cKDTree(gx).query(np.argwhere(bad))[1]].T)]
            for _ in range(3):H=np.maximum(H,(np.roll(H,1,0)+np.roll(H,-1,0)+np.roll(H,1,1)+np.roll(H,-1,1))/4)
            for _ in range(2):H=(H*2+np.roll(H,1,0)+np.roll(H,-1,0)+np.roll(H,1,1)+np.roll(H,-1,1))/6
            s.hf=H;s.g=g
    def cloth(s,q):   # высота над тканью и нормаль ткани
        if s.hf is None:return np.full(len(q),99.),np.tile([0,1.,0],(len(q),1))
        f=np.clip((q[:,[0,2]]-s.o)/s.g,0,[s.hf.shape[0]-2.01,s.hf.shape[1]-2.01]);i=f.astype(int);f=f-i;h=lambda a,b:s.hf[i[:,0]+a,i[:,1]+b];a,b,c,d=h(0,0),h(1,0),h(0,1),h(1,1);y=(a*(1-f[:,0])+b*f[:,0])*(1-f[:,1])+(c*(1-f[:,0])+d*f[:,0])*f[:,1];return q[:,1]-y,nz(np.stack([-(b-a+d-c)/2/s.g,np.ones(len(q)),-(c-a+d-b)/2/s.g],1))
    def emap(s):   # где на голове каждая точка развёртки
        T=cKDTree(s.U[s.H]*[1024,512]);y,x=np.mgrid[0:512,0:512];d,i=T.query(np.stack([x.ravel(),y.ravel()],1),k=5,workers=-1);w=1/(d+.3)**2;e=((s.P[s.H]-EYE)[i]*w[...,None]).sum(1)/w.sum(1)[:,None];return np.stack([np.asarray(Image.fromarray(e[:,j].reshape(512,512).astype(np.float32)).resize((1024,1024),Image.BILINEAR)) for j in range(3)],-1)
    def near(s,q,k=7):
        d,i=s.T.query(q,k=k,workers=-1);w=1/(d+.12);n=nz((s.cN[i]*w[...,None]).sum(1));o=q-(s.cP[i]*w[...,None]).sum(1)/w.sum(1)[:,None];g=(o*n).sum(1);return np.where(d[:,0]>1.2,np.sign(g)*np.maximum(abs(g),d[:,0]),g),n
    def uv(s,q):d,i=s.TH.query(q,k=6,workers=-1);u=s.U[s.H[i]];w=1/(d+.02)**2;w=w*(abs(u-u[:,:1]).max(-1)<.03);return (u*w[...,None]).sum(1)/w.sum(1)[:,None]
    # корни: точки кожи головы с вероятностью по маске (картинка 1024×1024 в развёртке)
    def roots(s,mask,n,R,mul=None):
        u=np.clip((s.U[s.H]*[2048,1024]).astype(int),0,1023);w=mask[u[:,1],u[:,0]].astype(float);w=w*(1 if mul is None else mul(s.P[s.H]-EYE));return s.H[R.choice(len(s.H),n,replace=n>(w>0).sum(),p=w/w.sum())]
# рост: flow(e,n,s,id) — куда расчёсано; hh(s,id) — высота над кожей; g — гибкость
def grow(S,ri,d0,flow,hh,L,ds=.5,g=.30,smooth=0):
    p=S.P[ri]+S.N[ri]*.03;d=nz(d0);n=S.N[ri];Q=[p.copy()];NN=[n.copy()];m=int(np.ceil(L.max()/ds));iD=np.arange(len(ri))
    for k in range(m):
        s=(k+1)*ds;F=flow(p-EYE,n,s,iD);d=nz(d*(1-g*ds*2)+F*g*ds*2);q=p+d*ds;D,n2=S.near(q);h=hh(s,iD);push=np.clip(h-D,-.10,2.5)
        q=q+n2*np.where(push>0,push*.85,push*(D<h+1.6)*(q[:,1]>EYE[1]))[:,None];c,cn=S.cloth(q);k2=np.clip(.30+.25*(iD%7)/7-c,0,2)*cn[:,1];q=q+cn*k2[:,None];n2=np.where((c<.8)[:,None],cn,n2);d=q-p;d[:,1]=np.where(c<.8,np.minimum(d[:,1],-.02),d[:,1]);d=nz(d);p=q;n=n2;Q.append(p.copy());NN.append(n.copy())
    Q,NN=np.stack(Q,1),np.stack(NN,1)
    if smooth:   # без изломов: сглаживаем дорожку и снова выталкиваем из кожи
        s=np.arange(Q.shape[1])*ds;A=Q.copy()
        for _ in range(smooth):A[:,1:-1]=A[:,:-2]*.25+A[:,1:-1]*.5+A[:,2:]*.25
        w=ss(.4,3,s)[None,:,None];Q=Q*(1-w)+A*w
        for _ in range(2):D,n2=S.near(Q.reshape(-1,3));k=np.clip(np.minimum(.28,.05+.1*np.tile(s,len(Q)))-D,0,2);q=Q.reshape(-1,3)+n2*k[:,None];c,cn=S.cloth(q);Q=(q+cn*(np.clip(.28-c,0,2)*cn[:,1])[:,None]).reshape(Q.shape)
    return Q,NN
# лента по дорожке: r рядов, ширина w(t), поворот вокруг оси tw
def ribbons(Q,NN,L,r,W,ds,tw,taper=(.62,.80),warp=1.0,cy=.45):
    n,m=Q.shape[:2];t=np.linspace(0,1,r)**warp;x=np.clip(L[:,None]/ds*t,0,m-1.001);i=x.astype(int);f=(x-i)[...,None];a=np.arange(n)[:,None];P=Q[a,i]*(1-f)+Q[a,i+1]*f;N=nz(NN[a,i]*(1-f)+NN[a,i+1]*f)
    T=np.gradient(P,axis=1);T=nz(T);N=nz(N-T*(N*T).sum(-1,keepdims=True));B=np.cross(T,N);c,s=np.cos(tw)[:,None,None],np.sin(tw)[:,None,None];B=B*c+N*s
    w=(W[:,None]*(taper[0]+(1-taper[0])*ss(0,.22,t))*(1-(1-taper[1])*ss(.55,1,t)))[...,None]*.5;return np.stack([P-B*w,P+B*w],2),np.stack([nz(N-B*cy),nz(N+B*cy)],2),t,T
# тень в глубине причёски: сколько прядей лежит снаружи
def depth(P,N,extra=None,r=1.9):
    p=P.reshape(-1,3);n=N.reshape(-1,3);T=cKDTree(p);d,i=T.query(p,k=48,distance_upper_bound=r,workers=-1);ok=i<len(p);i=np.where(ok,i,0);o=((p[i]-p[:,None])*n[:,None]).sum(-1);f=((o>.12)&ok).sum(1)/np.maximum(ok.sum(1),14);return (1-.72*ss(.05,.75,f)).reshape(P.shape[:3])
# ── фактура лент: cols вариантов прядей рядом; o: n волосков, end разброс кончиков, c0/c1 цвет корня и кончика ──
def atlas(cols,w,h,seed,X=4,Y=2):
    R=np.random.default_rng(seed);W=len(cols)*w;C=Image.new('RGB',(W*X,h*Y));A=Image.new('L',(W*X,h*Y),0);dc,da=ImageDraw.Draw(C),ImageDraw.Draw(A);mean=np.zeros(3)
    for j,o in enumerate(cols):
        x0=j*w*X;ww=w*X;dc.rectangle([x0,0,x0+ww-1,h*Y],fill=tuple(int(v*.55) for v in o['c0']));n=o['n'];nc=o.get('cl',5);cc=np.sort(R.uniform(.10,.90,nc));br=np.sort(np.clip(R.normal(1,o.get('bs',.20),n),.5,1.55));t=np.linspace(0,1,72)
        for b in br:
            a=R.uniform(.045,.955);k=np.argmin(abs(cc-a)+R.random(nc)*.12);z=a+(cc[k]-a)*o.get('pull',.55)*t**1.4+o.get('wav',.02)*np.sin(t*R.uniform(3,7)+R.uniform(0,6.3))*t;z=np.clip(z,.03,.97);e=1-o['end']*R.random()**o.get('ep',1.3);s0=R.random()**3*o.get('st',.0);wd=o['w']*R.uniform(.7,1.3)*X;s0=min(s0,.35)
            c0,c1=np.array(o['c0'],float),np.array(o['c1'],float);ph=R.uniform(0,6)
            for q in range(71):
                if t[q]<s0 or t[q]>e:continue
                tt=t[q]/e;ww2=max(1,wd*(1-.62*tt**3)*min(1,(t[q]-s0)/.07+.25 if s0>.004 else 1));c=(c0+(c1-c0)*tt)*b*(1+.07*np.sin(tt*9+ph));box=[x0+z[q]*ww,t[q]*h*Y,x0+z[q+1]*ww,t[q+1]*h*Y+1];dc.line(box,fill=tuple(int(max(0,min(255,v))) for v in c),width=int(round(ww2)));da.line(box,fill=255,width=int(round(ww2)))
    c=np.asarray(C.resize((W,h),Image.BOX)).astype(np.float32);a=np.asarray(A.resize((W,h),Image.BOX)).astype(np.float32);return np.concatenate([c,a[...,None]],-1)
# мазки волосков прямо по развёртке: дорожки Q идут по коже
def strokes(S,Q,cols,w,size=4096,pw=(1.0,.45)):
    n,m=Q.shape[:2];uv=S.uv(Q.reshape(-1,3)).reshape(n,m,2)*[2*size,size];C=Image.new('RGB',(size,size));A=Image.new('L',(size,size),0);dc,da=ImageDraw.Draw(C),ImageDraw.Draw(A)
    for i in range(n):
        for k in range(m-1):
            a,b=uv[i,k],uv[i,k+1]
            if abs(a-b).max()>size*.05:continue
            v=w[i]*(pw[0]+(pw[1]-pw[0])*k/max(1,m-2));c=tuple(int(max(0,min(255,x))) for x in cols[i]*(1-.12*(k&1)));dc.line([*a,*b],fill=c,width=max(1,int(round(v))));da.line([*a,*b],fill=255 if v>=1 else int(255*v),width=max(1,int(round(v))))
    f=lambda I:np.asarray(I.resize((1024,1024),Image.BOX)).astype(np.float32);return f(C),f(A)/255
# ── общее для причёсок ──
def side_noise(e,seed,f=.8):
    R=np.random.default_rng(seed);return sum(np.sin(e@(nz(R.normal(size=3))*f*k)+R.uniform(0,6.3)) for k in(1,1.35,1.9))/3
def spin(v,n,a):return v*np.cos(a)[:,None]+np.cross(n,v)*np.sin(a)[:,None]
def nf(n,s,seed):
    r=np.random.default_rng(seed).random((max(2,n//s[1])+1,max(2,n//s[0])+1));return np.asarray(Image.fromarray((r*255).astype('uint8')).resize((n,n),Image.BICUBIC)).astype(np.float32)/255
Y,X=np.mgrid[0:1024,0:1024].astype(np.float32);U=abs(X-512)
def tangent(n,T):   # направление волоса одним числом: угол вокруг нормали (так же считает шейдер)
    n=nz(np.round(n*127)/127);rf=np.where((abs(n[:,2])<.9)[:,None],[0,0,1.],[1.,0,0]);b=nz(np.cross(n,rf));return np.arctan2((T*np.cross(n,b)).sum(1),(T*b).sum(1))/np.pi
# sets: (дорожки, нормали, длины, случай, (ширина от, до), столбцы фактуры — список на выбор или свой у каждой ленты, ряды, поворот)
def build(sets,nc,lo=.1,cy=.45):   # lo — насколько светло между прядями
    G=dict(p=[],n=[],u=[],t=[]);g=[];B=[]
    for Q,NN,L,R,wd,cols,r,tw,tp in sets:
        n=len(Q);P,N,t,T=ribbons(Q,NN,L,r,R.uniform(*wd,n)*(1-.42*ss(-7.5,-4,Q[:,0,2]-EYE[2])*ss(3.6,5.4,abs(Q[:,0,0]))*(L>14)),.5 if len(Q[0])>12 else .1,R.normal(0,tw,n),tp,.92,cy);c=cols if isinstance(cols,np.ndarray) else R.choice(cols,n);f=R.random(n)<.5;u=np.zeros((n,r,2,2));u[:,:,0,0]=((c+np.where(f,.98,.02))/nc)[:,None];u[:,:,1,0]=((c+np.where(f,.02,.98))/nc)[:,None];u[...,1]=t[None,:,None]
        G['p'].append(P.reshape(-1,3));G['n'].append(N.reshape(-1,3));G['u'].append(u.reshape(-1,2));G['t'].append(np.repeat(T[:,:,None],2,2).reshape(-1,3));g.append([n,r]);B.append(P)
    p,n=np.concatenate(G['p']),np.concatenate(G['n']);e=p-EYE;h=ss(-17.5,-3.5,e[:,1]);nk=ss(-3.5,-9,e[:,1])*ss(-22,-13,e[:,1])*.35
    G=dict(p=p,n=n,u=np.concatenate(G['u']),T=np.concatenate(G['t']),w=np.stack([h*(1-nk),nk],1));G['a']=depth(p.reshape(-1,1,2,3),n.reshape(-1,1,2,3)).reshape(-1);G['a']=np.maximum(G['a'],.86*ss(-5,-1,e[:,2])*ss(4,7,e[:,1])*ss(.30,.05,G['u'][:,1]));G['a']=lo+(1-lo)*G['a'];G['g']=g;return G
def map_c(a,y,x):   # значение карты между точками
    i,j=np.floor(y).astype(int),np.floor(x).astype(int);f,g=y-i,x-j;return (a[i,j]*(1-g)+a[i,j+1]*g)*(1-f)+(a[i+1,j]*(1-g)+a[i+1,j+1]*g)*f
def tris(g):
    o=[];b=0
    for n,r in g:
        c=np.arange(n)[:,None]*r*2+np.arange(r-1)[None]*2+b;c=c.reshape(-1);o.append(np.stack([c,c+1,c+3,c,c+3,c+2],1).reshape(-1,3));b+=n*r*2
    return np.concatenate(o)
def store(G,vi=None):
    q=lambda a,t:np.ascontiguousarray(a).astype(t).tobytes();c=lambda a,k:np.round(np.clip(a,-1,1)*k)
    d=b''.join([q(np.round(G['p'].T*128),'<i2'),q(c(G['n'].T,127),'i1'),q(c(tangent(G['n'],G['T']),127),'i1'),q(c(G['u'].T,255),'u1'),q(c(G['a'],255),'u1'),q(c(G['w'].T,255),'u1')])
    return dict(g=G['g'],n=len(G['p']),d=base64.b64encode(d).decode(),m='' if vi is None else base64.b64encode(q(vi,'<u2')).decode())
def lay(h,m,c):k=m[...,None];return h*(1-k)+np.asarray(c,np.float32)*k
def over(h,C,A):return h*(1-A[...,None])+C   # C уже умножен на A
bl=lambda a,r:np.asarray(Image.fromarray(np.clip(a*255,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
def save(P,name,G,T,vi=None,file='hair.json'):   # ленты — в общий hair.json или в свой файл, фактура — рядом с лицом
    try:J=json.load(open(P+file))
    except FileNotFoundError:J={}
    J[name]=store(G,vi);json.dump(J,open(P+file,'w'),separators=(',',':'));Image.fromarray(np.clip(T,0,255).astype('uint8')).save(P+name+'_h.webp',quality=88,alpha_quality=92,method=6,exact=True)
# ── Яковлев: волосы от лба назад, распущены до плеч; борода короткая, коричневая ──
YC=((56,43,33),(120,94,70))
def scalp(E,hx,hy,zy,zz,noise=.55,seed=3):   # hx→hy: высота линии лба по |x|; zy→zz: линия виска
    a,b=nf(1024,(9,9),seed)-.5,nf(1024,(3,5),seed+10)-.5;ax=abs(E[...,0]);w=(a+b*.8)*noise;f=ss(-.28,.28,E[...,1]-np.interp(ax,hx,hy)+w)*(E[...,2]>-7);sd=ss(.3,-.3,E[...,2]-np.interp(E[...,1],zy,zz)+w)*(ax>4.6)*(E[...,1]>-4.5);bk=E[...,2]<-7
    yl=np.interp(U,[185,215,240,300,330,400,512],[338,312,304,306,372,410,420]);return np.maximum(np.maximum(f,sd),bk)*ss(8,-8,Y-yl+a*14)*(Y<440)
def clean(h,M,E):   # следы старой причёски модели на лбу и висках — в цвет кожи рядом
    x=abs(E[...,0]);r=np.clip(np.maximum(ss(3.3,3.9,E[...,1]),ss(5.0,5.7,x)*ss(-.2,.8,E[...,1])*ss(-.5,-1.3,E[...,2]))*ss(-7.5,-6.5,E[...,2])*(Y<430)*(1-ss(.12,.70,bl(M,4))),0,1);L=h.mean(-1);w=r*(M<.05);top=np.quantile(L[w>.9],.7);ok=(w*ss(.80,.92,L/top)).astype(np.float32);g=lambda q:np.asarray(Image.fromarray(q.astype(np.float32)).resize((256,256),Image.BOX));g0=g;g=lambda q:np.asarray(Image.fromarray(gf(g0(q),9)).resize((1024,1024),Image.BICUBIC));b=g(ok);sk=np.stack([g(h[...,j]*ok)/np.maximum(b,1e-4) for j in range(3)],-1);n=h-np.stack([gf(h[...,j],5) for j in range(3)],-1)
    return lay(h,bl(np.clip(gf(ss(.97,.88,L/np.maximum(sk.mean(-1),1))*(b>.01),3)*1.6,0,1),4)*r,sk+n*.4)
def sink(Q,NN,ds,d=.16):   # корни уходят под кожу: у линии волос не видно срезов
    k=int(np.ceil(1/ds))+1;Q=Q.copy();Q[:,:k]-=NN[:,:k]*(d*(1-np.arange(k)/(k-1))**1.5)[None,:,None];return Q
def yak_flow(side,frame,fwd,out):
    def flow(e,n,s,i):
        sg=side[i];ax=abs(e[:,0]);o=np.ones(len(e));top=ss(4.5,9.5,e[:,1]);bk=ss(-5.5,-11.5,e[:,2])*(1-ss(4.4,3.0,e[:,1])*ss(-1.5,-.5,e[:,1])*ss(-11.5,-10.3,e[:,2]));fr=frame[i];er=ss(5.5,3.2,e[:,1])*ss(-11.8,-10.4,e[:,2])*ss(4.5,5.5,ax)
        up=ss(4,7,e[:,1])*ss(-6,0,e[:,2]);Fb=nz(np.stack([sg*(.05+.40*top*ss(0,-7,e[:,2])),.62*up-(.10+.40*(1-top))*(1-up)*(1-1.15*er),-o],1));Fd=nz(np.stack([sg*(.10+.06*top)*ss(.4,2.5,ax),-o,-.16-.45*top],1));F=Fb*(1-bk)[:,None]+Fd*bk[:,None]
        Ff=nz(np.stack([sg*.55*ss(6.8,4,ax),-o,-.15*o],1));F=F*(1-fr)[:,None]+Ff*fr[:,None]
        low=(ss(.5,-4.5,e[:,1])*(1-er))[:,None];ot=out[i]*ss(-1,-8,e[:,1]);Fl=nz(np.stack([sg*(.03+.34*ot),-o,fwd[i]*ss(-3,-9,e[:,1])],1));return nz(F*(1-low)+Fl*low)
    return flow
def yak_locks(S,M,n,lay_,frame=0,mul=None,seed=1,out=0.,wave=1.):
    R=np.random.default_rng(seed);ri=S.roots(M,n,R,lambda e:(mul(e) if mul else 1)*(1-ss(-10.5,-9,e[:,2])*ss(4.4,3.0,e[:,1])));e=S.P[ri]-EYE;nr=S.N[ri];sd=np.where(e[:,0]>.7+R.normal(0,1.3,n),1.,-1.);sd=np.where((e[:,1]<4)|(abs(e[:,0])>3),np.sign(e[:,0]),sd);fr=np.full(n,float(frame))
    up=ss(-2,9,e[:,1]);la=np.clip(lay_*(.25+.75*up)+R.normal(0,.09,n)*(1-.6*ss(-5,0,e[:,2])),.03,1.15);front=ss(-5,1,e[:,2])*ss(4,8,e[:,1]);fwd=np.clip(R.normal(.02,.05,n)+.30*ss(-10,-4,e[:,2])*R.random(n)*ss(2,5,abs(e[:,0])),-.1,.34);ou=(R.random(n)<out)*R.uniform(.5,1,n)
    hh=lambda s,i:(.07+(.13+.50*la[i])*ss(0,4+2*la[i],s)*(1+.25*front[i]*ss(1,4,s)*ss(11,5,s)));F=yak_flow(sd,fr,fwd,ou);d0=nz(nr*(.25+.20*front)[:,None]+F(e,nr,0,np.arange(n)));Q,NN=grow(S,ri,d0,F,hh,np.full(n,38.),smooth=9)
    # концы у плеч, неровно; прядь, что легла на капюшон, скоро кончается
    ye=EYE[1]-19.8+R.normal(0,1.5,n)-1.0*la-2.2*ou;m=Q.shape[1];b=Q[:,:,1]<ye[:,None];k1=np.where(b.any(1),b.argmax(1),m-1);tc=S.cloth(Q.reshape(-1,3))[0].reshape(n,m)<.6;k2=np.where(tc.any(1),tc.argmax(1)+(R.integers(2,11,n)*ss(-14,-9,Q[:,24,2]-EYE[2])+(R.integers(3,12,n)+(R.random(n)<.4)*R.integers(6,18,n))*ss(-9,-13,Q[:,24,2]-EYE[2])+1).astype(int)+(ou*7*ss(-14,-10,Q[:,24,2]-EYE[2])).astype(int),m-1);up=(np.diff(Q[:,:,1],axis=1)>.0)&(e0:=Q[:,1:,1]<EYE[1]-3.5);k3=np.where(up.any(1),up.argmax(1),m-1);L=np.clip(np.minimum(np.minimum(k1,k2),k3)*.5,4,37.5)
    s=np.arange(m)*.5;ph=e[:,0]*.45+e[:,2]*.35+R.normal(0,.6,n);T=nz(np.gradient(Q,axis=1));B=np.cross(T,NN);am=R.uniform(.12,.42,n);wv=np.sin(s[None]*2*np.pi/R.uniform(11,15,n)[:,None]+ph[:,None])*ss(5,15,s)[None]*am[:,None]*wave;return sink(Q+B*wv[...,None],NN,.5),NN,L,R
def beard_flow(e,n,s,i):
    sg=np.sign(e[:,0]);ax=abs(e[:,0]);mu=ss(-6.5,-5.7,e[:,1])*ss(4.4,3.4,ax)*ss(0,1.5,e[:,2]);o=np.ones(len(e));F=nz(np.stack([sg*(.10+.15*ss(1,4,ax)),-o,.18-.30*ss(-9,-11,e[:,1])],1));return nz(F*(1-mu)[:,None]+np.stack([sg*(.35+.6*ss(0,2.5,ax)),-.8*o,0*o],1)*mu[:,None])
def yakovlev(P,h,a):
    K=Pack(P);H,B=K.mesh('m08'),K.mesh('m20');bt=B['body'];bt=bt[B['p'][bt][:,:,1].min(1)>134];S=Skin([(H,H['head']),(B,bt)]);E=S.emap();M=scalp(E,[0,1.5,3,4.4,5.4,6.2,7],[8.25,8.2,7.9,7.1,5.9,4.4,2.6],[-4,-.4,2.6,5.2,7.4,9],[-4.8,-4.6,-4.4,-4.2,-3.2,-1.6],noise=.30);R=np.random.default_rng(3);c0,c1=map(np.array,YC);h=clean(h,M,E)
    h=lay(h,np.clip(bl(M,9)*1.7-.74,0,1)*.93,c0*.88);n=6500;ri=S.roots(np.clip(bl(M,2),0,1),n,R);e=S.P[ri]-EYE;sd=np.where(e[:,0]>.7+R.normal(0,1.3,n),1.,-1.);sd=np.where((e[:,1]<4)|(abs(e[:,0])>3),np.sign(e[:,0]),sd);z=np.zeros(n);F=yak_flow(sd,z,z,z);Q,_=grow(S,ri,F(e,S.N[ri],0,np.arange(n)),F,lambda s,i:np.full(len(i),.02),np.full(n,5.))
    k=np.clip(R.normal(.36,.26,n),0,1)[:,None];C,A=strokes(S,Q,(c0*(1-k)+c1*k)*R.uniform(.72,1.12,n)[:,None],np.full(n,4.0));h=over(h,C,A);a=np.maximum(a*(1-(Y<430)*(1-M))+128*(Y<430)*(1-M),128+127*np.maximum(M,A*(Y<430)))
    fr=lambda e:1+2.6*ss(-7,0,e[:,2])*ss(4,8,e[:,1]);bk=lambda e:1+1.6*ss(-6,-12,e[:,2])*ss(5,9,e[:,1]);W=lambda e:fr(e)*bk(e);z=(.60,.72);b9=bl(M,7);Mi=M*np.maximum(ss(.80,.97,b9),E[...,2]<-6);Mf=ss(.30,.55,b9)*ss(1,.86,bl(M,12))*(E[...,2]>-7)
    J=[(*yak_locks(S,Mf,210,.02,mul=lambda e:(e[:,1]>2.6)*1.,seed=11,wave=.5),(.55,1.0),[2,3,2],13,.12,(.35,.72)),(*yak_locks(S,Mi,135,.08,mul=lambda e:1-.9*ss(-8.5,-5.5,e[:,2])*ss(3.4,5.0,abs(e[:,0])),seed=1),(2.0,2.8),[0],13,.18,z),(*yak_locks(S,Mi,185,.5,mul=W,seed=2,out=.6),(1.6,2.5),[0,1],13,.2,z),(*yak_locks(S,Mi,125,.95,mul=lambda e:W(e)*ss(3,8,e[:,1]),seed=3,out=.75),(1.3,2.1),[1,2],13,.22,z),
       (*yak_locks(S,Mi,150,.40,mul=lambda e:ss(3.6,5.2,abs(e[:,0]))*ss(-8.5,-5,e[:,2])*ss(0,2.5,e[:,1]),seed=6,out=.6,wave=1.8),(1.0,1.8),[1,2],13,.25,z),(*yak_locks(S,M,30,1.2,mul=W,seed=5,out=.5),(.5,1.0),[3],13,.3,z)]
    return S,h,a,M,J
def yak_beard(S,h,a,m,J):   # тёмные волоски по коже: на щеках реже, у подбородка и усов гуще
    R=np.random.default_rng(9);c0,c1=np.array([46,32,23]),np.array([98,70,48]);el=lambda u,y,a,b:ss(1.08,.62,np.hypot((U-u)/a,(Y-y)/b));m=np.maximum.reduce([m*.86,1.0*el(22,391,54,18),.95*el(73,418,19,38),1.0*el(0,490,78,34),.85*el(0,447,13,12)])*(1-ss(1.02,.86,np.hypot(U/54,(Y-420)/13.5)))
    h=lay(h,bl(m,4)*.72,c0*1.18);a=np.maximum(a,128+127*np.clip(bl(m,3)*.86,0,1)*(Y<700));n=42000;ri=S.roots(m**1.5,n,R);e=S.P[ri]-EYE;L=.55+.35*ss(-6,-9,e[:,1]);Q,_=grow(S,ri,beard_flow(e,0,0,0),beard_flow,lambda s,i:np.full(len(i),.02),np.full(n,.9),ds=.1,g=.8);L=L*R.uniform(.6,1.1,n)
    for i in range(n):k=min(Q.shape[1]-1,int(L[i]/.1)+1);Q[i,k:]=Q[i,k]
    k=(np.clip(R.normal(.12,.12,n),0,1)+(R.random(n)<.16)*.55)[:,None];C,A=strokes(S,Q,(c0*(1-k)+c1*k)*R.uniform(.72,1.18,n)[:,None],R.uniform(1.1,1.9,n));h=over(h,C*.62,A*.62)
    # короткие волоски по контуру: борода не нарисована на коже, а чуть торчит
    n=420;ri=S.roots(ss(.45,.95,m),n,R,lambda e:1.9*ss(-7.6,-9.6,e[:,1])*ss(5.4,2.6,abs(e[:,0]))+1.2*ss(-6.4,-5.6,e[:,1])*(abs(e[:,0])<3.4));e=S.P[ri]-EYE;ch=ss(-7.8,-9.8,e[:,1])*ss(6,3,abs(e[:,0]));h0=R.uniform(.08,.26,n)+.16*ch*R.random(n);Q,NN=grow(S,ri,nz(beard_flow(e,0,0,0)+S.N[ri]*(.40+.25*ch)[:,None]),beard_flow,lambda s,i:.05+h0[i]*ss(0,.7,s),np.full(n,1.7),ds=.1,g=.5);J.append((Q,NN,R.uniform(.65,.95,n)+.55*ch*R.random(n),R,(.7,1.2),[4],4,.25,(.85,.7)));return h,a
def yak_atlas():
    c0,c1=YC;f=lambda **k:dict(c0=c0,c1=c1,**k);return atlas([f(n=150,w=2.2,end=.20,cl=9,pull=.22,st=.05),f(n=104,w=2.1,end=.34,cl=6,pull=.50,st=.07),f(n=62,w=2.0,end=.46,cl=4,pull=.72,wav=.03,st=.08),f(n=11,w=1.5,end=.5,cl=2,pull=.6,wav=.06),dict(c0=(46,33,24),c1=(82,58,41),n=40,w=2.4,end=.62,ep=.8,cl=6,pull=.3)],112,1024,7)
def nearest(S,G,k):   # чьей мимике следуют волоски бороды: ближайшая вершина лица
    H=S.head;q=G['p'][-k:];v=np.flatnonzero(H['u'][:H['nh'],1]<.80);return v[cKDTree(H['p'][:H['nh']][v]).query(q)[1]]
# ── Феничев: короткие русые волосы, примяты набок, на висках залысины ──
FC=((70,56,42),(136,111,83))
def fen_flow(a):
    def flow(e,n,s,i):
        o=np.ones(len(e));f=ss(-11,-5,e[:,2]);top=ss(5.2,8.8,e[:,1])*(1-f*ss(3.6,4.8,e[:,0]));q=nz(np.stack([e[:,0]-1.4,0*o,e[:,2]+10.8],1))
        Ft=nz(q*(.85*(1-.72*f))[:,None]+np.stack([-(.30+.72*f),.22*f-.12*(1-f),-.46*f],1));Fs=nz(np.stack([-.12*o,-o,-.55*ss(-9.5,-4,e[:,2])],1));F=nz(Ft*top[:,None]+Fs*(1-top)[:,None]);F=nz(F-n*(F*n).sum(1,keepdims=True));return spin(F,n,a[i]*(.4+.6*top))
    return flow
def fen_locks(S,M,n,lay_,L,mul=None,seed=1,jit=.06,lift=1.):
    R=np.random.default_rng(seed);ri=S.roots(M,n,R,mul);e=S.P[ri]-EYE;nr=S.N[ri];top=ss(4.2,9.6,e[:,1]+.30*np.maximum(e[:,2]+7,-3))*(1-ss(-11,-5,e[:,2])*ss(3.4,5.0,e[:,0]));fr=ss(-3.4,.6,e[:,2])*top;pr=ss(.2,3,e[:,0]);a=.34*side_noise(e,21,.45)+.13*side_noise(e,22,1.2)+R.normal(0,jit,n);la=np.clip(lay_*(.35+.65*top)+R.normal(0,.10,n),.02,1.6);F=fen_flow(a)
    hh=lambda s,i:.03+(.04+(.05+.50*la[i])*(.20+.80*top[i]))*ss(0,2.2,s)*(1-.55*ss(3,7,s))*lift*(1-.72*pr[i])+.42*fr[i]*(1-.8*pr[i])*ss(0,1.4,s)*ss(5.2,2.4,s);Q,NN=grow(S,ri,nz(nr*(.35+.35*fr)[:,None]+F(e,nr,0,np.arange(n))),F,hh,np.full(n,9.),ds=.25,g=.45,smooth=6);return sink(Q,NN,1.,.10),NN,np.clip((L[0]*(1-top)+L[1]*top)*R.uniform(.80,1.16,n)*(1+.10*fr),.8,8.8),R
def fenichev(P,h,a,side):   # side — короткая стрижка по бокам и сзади с фотофактуры модели
    K=Pack(P);H=K.mesh('m13');S=Skin([(H,H['head'])]);E=S.emap();M=scalp(E,[0,1.2,2.6,3.6,4.6,5.6,6.4],[7.45,7.5,8.0,8.9,9.25,8.2,6.4],[-4,-.4,2.6,5.2,7.4,9.6],[-5.0,-4.7,-4.4,-4.1,-3.7,-2.5],noise=.38,seed=5);R=np.random.default_rng(8);c0,c1=map(np.array,FC)
    # лоб и залысины: кожа поднимается до новой линии волос
    sy=np.clip(2*186-Y,186,244).astype(int);sx=np.clip(512+np.sign(X-512)*np.clip(U*.90,0,146),0,1023).astype(int);k=ss(214,186,Y)*ss(214,196,U)*(1-M);h=lay(h,bl(k,3),h[sy,sx])
    h=clean(h,M,E);sd=ss(8.6,5.6,E[...,1]);h=lay(h,np.clip(bl(M,6)*1.5-.42,0,1)*(.80+.12*(1-sd)),side*sd[...,None]+(c0*.58+c1*.42)*.94*(1-sd)[...,None])
    n=9500;ri=S.roots(np.clip(bl(M,3)*1.15,0,1),n,R);e=S.P[ri]-EYE;an=.34*side_noise(e,21,.45)+.13*side_noise(e,22,1.2)+R.normal(0,.10,n);F=fen_flow(an);Q,_=grow(S,ri,F(e,S.N[ri],0,np.arange(n)),F,lambda s,i:np.full(len(i),.02),np.full(n,2.6),ds=.2,g=.6);top=ss(4.5,8.4,e[:,1]);L=(1.0+1.5*top)*R.uniform(.6,1.1,n)
    for i in range(n):k=int(L[i]/.2);Q[i,k+1:]=Q[i,min(Q.shape[1]-1,k+1)]
    k=np.clip(R.normal(.40,.26,n),0,1)[:,None];C,A=strokes(S,Q,(c0*(1-k)+c1*k)*R.uniform(.72,1.10,n)[:,None]*(.86+.14*top)[:,None],R.uniform(2.0,3.4,n));q=.92*(.50+.50*(1-sd));h=over(h,C*q[...,None],A*q);a=np.maximum(a*(1-(Y<430)*(1-M))+128*(Y<430)*(1-M),128+127*np.maximum(M,A*.9*(Y<430)))
    W=lambda e:ss(6.6,9.0,e[:,1])*(1+1.5*ss(-5,.5,e[:,2]))*ss(-11.5,-7.0,e[:,2])*(1-ss(1.9,3.7,e[:,0]+.22*np.maximum(0,-e[:,2]-3)));z=(.70,.62)
    J=[(*fen_locks(S,M,260,.10,(3.2,7.0),mul=W,seed=2),(1.7,2.5),[0],10,.05,z),(*fen_locks(S,M,230,.36,(3.6,7.6),mul=W,seed=3,jit=.07),(1.3,2.0),[1,2],10,.07,z),(*fen_locks(S,M,70,.80,(2.4,7.6),mul=lambda e:W(e)*(.2+1.7*ss(-4,0,e[:,2])),seed=6,jit=.09),(1.0,1.6),[2],10,.10,z),(*fen_locks(S,M,22,1.0,(2.2,6.4),mul=W,seed=4,jit=.26),(.5,.9),[3],8,.3,z)];return S,h,a,M,J
def fen_atlas():
    c0,c1=FC;f=lambda **k:dict(c0=c0,c1=c1,ep=.75,**k);return atlas([f(n=150,w=2.1,end=.55,cl=9,pull=.12,st=.05),f(n=120,w=1.9,end=.62,cl=7,pull=.25,st=.07),f(n=84,w=1.8,end=.68,cl=4,pull=.45,wav=.02,st=.10),f(n=10,w=1.5,end=.6,cl=2,pull=.6,wav=.05),dict(c0=(82,65,48),c1=(108,87,64),n=110,w=1.9,end=.75,ep=.7,cl=9,pull=.1,st=.10)],112,512,17)
# ── Оксимирон: под машинку. Короткая щётка по всей голове, растёт от макушки, линия лба почти ровная ──
OC=((30,26,24),(104,90,78))
def oxxxy(P,h,a):
    K=Pack(P);H=K.mesh('m11');S=Skin([(H,H['head'])]);E=S.emap();M=scalp(E,[0,1.5,3,4.2,5.2,6.0,6.8],[6.35,6.45,6.8,6.95,6.35,5.2,3.6],[-4,-.4,2.6,5.2,7.4,9.6],[-3.7,-3.7,-4.1,-3.9,-2.7,-1.4],noise=.40,seed=9);R=np.random.default_rng(12);c0,c1=map(np.array,OC)
    h=clean(h,M,E);v=np.array([.4,9.4,-9.5]);sk=h[180:235,440:584].reshape(-1,3).mean(0)*np.array([.78,.79,.83])
    # остатки старой причёски у ушей и на шее — в цвет кожи рядом
    g=nf(1024,(5,5),41)[...,None]-.5;er=(U>206)&(U<268)&(Y>296)&(Y<430);tc,tn=h[330:400,300:360].reshape(-1,3).mean(0),h[452:480,120:200].reshape(-1,3).mean(0);w=ss(-2.2,-3.1,E[...,2])*(Y<300)*(U<300);h=lay(h,bl(w*(1-M),3),tc*(1+.10*g));w=ss(448,424,Y)*(Y>250)*(U>268);h=lay(h,bl(w*(1-M)*(1-er),4),tn*(1+.10*g))
    d=np.clip(bl(M,5)*1.35-.30,0,1);h=lay(h,np.clip(bl(M,3)*1.2-.1,0,1)*.97,sk*(1-.80*d[...,None])+c0*1.35*.80*d[...,None])
    n=130000;ri=S.roots(np.clip(bl(M,2.2)*1.1-.05,0,1)**1.5,n,R);an=.22+.30*side_noise(S.P[ri]-EYE,31,.4)+R.normal(0,.22,n)
    def F(e,nn,s,i):t=e-v;t=nz(t-nn*(t*nn).sum(-1,keepdims=True));return spin(t,nn,an[i])
    Q,_=grow(S,ri,F(S.P[ri]-EYE,S.N[ri],0,np.arange(n)),F,lambda s,i:np.full(len(i),.02),np.full(n,.60),ds=.15,g=.5);L=np.maximum(1,(R.uniform(.28,.58,n)/.15).astype(int))
    for i in range(n):Q[i,L[i]+1:]=Q[i,L[i]]
    k=np.clip(R.normal(.40,.30,n),0,1)[:,None];C,A=strokes(S,Q,(c0*(1-k)+c1*k)*R.uniform(.7,1.15,n)[:,None],R.uniform(.9,1.6,n));h=over(h,C*.80,A*.80)
    return h,np.maximum(a*(1-(Y<430)*(1-M))+128*(Y<430)*(1-M),128+127*np.clip(M*.9+A*.2*(Y<430),0,1))
# ── Лепка головы: те же мягкие бугры, что в game/js/sculpt.js ──
def sculpt_table(P,k):
    import re
    return json.loads(re.search(r'SCULPT=(\{.*?\});',open(P+'../js/sculpt.js',encoding='utf8').read(),re.S).group(1))[k]
def warp(e,b):
    o=e.copy();ax=abs(e[:,0]);sg=np.sign(e[:,0])*ss(0,.5,ax)
    for x,y,z,rx,ry,rz,dx,dy,dz,sx in b:g=np.exp(-((ax-x)/rx)**2-((e[:,1]-y)/ry)**2-((e[:,2]-z)/rz)**2);o[:,0]+=g*(sg*dx+e[:,0]*sx);o[:,1]+=g*dy;o[:,2]+=g*dz
    return o
def sculpt(H,b,nb=()):   # глазные яблоки не трогаем, нормали считаем заново; nb — где их довернуть
    k=(np.isin(H['b'],(21,22))*H['w']).sum(1)>.5;e=H['p']-EYE;n=H['n'];t=nz(np.cross(n,np.where((abs(n[:,2])<.9)[:,None],[0,0,1.],[1.,0,0])));s=np.cross(n,t);p=warp(e,b);m=nz(np.cross(warp(e+t*.05,b)-p,warp(e+s*.05,b)-p))
    for x,y,z,rx,ry,rz,f,u,v,w in nb:g=(np.exp(-((abs(e[:,0])-x)/rx)**2-((e[:,1]-y)/ry)**2-((e[:,2]-z)/rz)**2)*f)[:,None];m=nz(m*(1-g)+np.stack([e[:,0]*u,0*e[:,0]+v,0*e[:,0]+w],1)*g)
    return dict(H,p=np.where(k[:,None],H['p'],p+EYE),n=np.where(k[:,None],n,m))
# ── Солодников: русые волосы коротко и растрёпанно, чуб вперёд и влево, залысины; короткая рыжеватая борода с голыми щеками ──
SC=((61,55,49),(106,96,86))
def sol_flow(a,qf):
    def flow(e,n,s,i):
        o=np.ones(len(e));sg=np.sign(e[:,0]);t=ss(5.0,8.0,e[:,1]+.25*np.maximum(-e[:,2]-7,0));f=ss(-9.5,-2.5,e[:,2]);q=nz(np.stack([e[:,0]-.6,0*o,e[:,2]+11.6],1));Ft=nz(q*(1-.80*f)[:,None]+np.stack([.74*f,.02*f-.10*(1-f),.44*f],1))
        bk=ss(-7,-12,e[:,2]);Fs=sol_down(e);F=nz(Ft*t[:,None]+Fs*(1-t)[:,None]);F=nz(F-n*(F*n).sum(1,keepdims=True));F=spin(F,n,a[i]*(.35+.65*t));k=qf[i][:,None];G=nz(np.stack([.88*o,.20-.95*ss(.6,3.2,s)*o,.42*o],1));return nz(F*(1-k)+spin(G,n,a[i]*.85)*k)   # чуб: от правой залысины влево и вниз на лоб
    return flow
def sol_pick(S,M,r,R,mul=None,n=5000):   # корни прядей через равные промежутки r
    c=S.roots(M,n,R,mul);p=S.P[c];rr=r(p-EYE) if callable(r) else np.full(n,float(r));k=[]
    for i in range(n):
        if not k or ((p[k]-p[i])**2).sum(1).min()>rr[i]**2:k.append(i)
    return c[k]
def sol_grow(S,ri,field,th,L,lo,hi,g=.42,ds=.25,smooth=5):   # field — куда зачёсано; th(t,i) — угол над кожей; lo, hi — не ближе и не дальше от кожи
    n=S.N[ri];p=S.P[ri]+n*.02;i=np.arange(len(ri));go=lambda p,n,s:(lambda F,a:nz(F*np.cos(a)+n*np.sin(a)))(field(p-EYE,n,s,i),th(np.clip(s/L,0,1),i)[:,None]);d=go(p,n,0.);Q=[p];NN=[n]
    for k in range(int(np.ceil(L.max()/ds))):
        s=(k+1)*ds;d=nz(d*(1-g)+go(p,n,s)*g);q=p+d*ds;D,n=S.near(q);q=q+n*(np.clip(lo(s,i)-D,0,1)-np.clip(D-hi(s,i),0,1)*.6)[:,None];d=nz(q-p);p=q;Q.append(p);NN.append(n)
    Q,NN=np.stack(Q,1),np.stack(NN,1);w=ss(.3,1.6,np.arange(Q.shape[1])*ds)[None,:,None];A=Q.copy()
    for _ in range(smooth):A[:,1:-1]=A[:,:-2]*.25+A[:,1:-1]*.5+A[:,2:]*.25
    return Q*(1-w)+A*w,NN
def sol_tuft(S,ri,Q,NN,L,k,R,rad=.8,pull=.8,frz=.14,ds=.25,cut=(.68,1.06)):   # прядь — пучок узких лент: у корня врозь, к кончику вместе; длина у каждой своя
    g,m=Q.shape[:2];j=S.TH.query(S.P[ri],k=max(4,int(rad*rad*63)))[1];j=S.H[j[np.arange(g)[:,None],R.integers(0,j.shape[1],(g,k))]];D0=S.P[j]-S.P[ri][:,None];t=np.clip(np.arange(m)*ds/L[:,None],0,1)
    P=Q[:,None]+D0[:,:,None]*(1-pull*ss(0,.85,t))[:,None,:,None]+(R.normal(0,frz,(g,k,3)))[:,:,None]*ss(.12,1,t)[:,None,:,None];N=nz(NN[:,None]+(D0/rad*1.15)[:,:,None]);P,N=P.reshape(-1,m,3),N.reshape(-1,m,3)
    D,n2=S.near(P.reshape(-1,3));P=P+(n2*np.clip(.03+.10*ss(0,1.2,np.tile(np.arange(m)*ds,g*k))-D,0,1.5)[:,None]).reshape(P.shape);return P,N,(L[:,None]*R.uniform(*cut,(g,k))).reshape(-1)*(.5/ds)
def sol_down(e):o=np.ones(len(e));return nz(np.stack([.10*np.sign(e[:,0]),-o*(.42+.58*ss(-4,-8.5,e[:,2])),-.95*ss(-12,-7,e[:,2])*ss(-9.5,-5.5,e[:,2])],1))   # у виска назад и вниз, за ухом вниз
def sol_side(e):return ss(5.4,8.6,e[:,1]+.25*np.maximum(-e[:,2]-7,0))   # 0 — бока и затылок, 1 — верх
def sol_tone(e,R,s=.07):   # оттенок плывёт крупными пятнами, а не от ленты к ленте: 0 тёмный … 1 песочный; спереди выгорел
    return np.clip(.42+.42*side_noise(e,41,1.25)+.20*side_noise(e,43,3.4)+.16*ss(-7,-1,e[:,2])*ss(6.5,9,e[:,1])-.12*ss(-8,-12,e[:,2])+R.normal(0,s,len(e)),0,.999)
def sol_groom(S,M,R):   # коротко: бока лежат плашмя, верх мягко взъерошен вперёд и набок, чуб клином от правого пробора к левому виску
    Mi=np.clip(bl(M,5)*2.2-1.0,0,1);J=[];TN=np.array([0,1,2,6])
    def field(a,b,ph,lat):   # от макушки вперёд; левее пробора — к левому виску, правее — наружу
        def f(e,n,s,i):
            o=np.ones(len(e));fr=ss(-12.5,-4.5,e[:,2]);q=nz(np.stack([e[:,0]+.6,0*o,e[:,2]+11.6],1));sd=ss(-6.4,-2.0,e[:,0]);T=nz(q*(1-.62*fr)[:,None]+np.stack([fr*(1.0*sd-.62*(1-sd))*lat[i],0*o,fr*(.30*sd*(1-3.0*ss(.8,4.4,e[:,0]))-.10*(1-sd)+.70*sd*(1-sd)*4*ss(-2,-3.6,e[:,0]))],1));t=sol_side(e);sg=np.sign(e[:,0]);bk=ss(-7,-12,e[:,2])
            F=sol_down(e);T=nz(T*t[:,None]+F*(1-t)[:,None]);T=nz(T-n*(T*n).sum(1,keepdims=True));return spin(T,n,a[i]+b[i]*np.sin(s*1.55+ph[i]))
        return f
    def lock(ri,Ln,th0,th1,mess,lat=(.7,1.25),hi=1.2,lo=.2,wave=.15,tip=.08):   # tip — доля одиночных торчащих прядей, только на макушке
        n=len(ri);e=S.P[ri]-EYE;a=mess*(.75*side_noise(e,31,.62)+.45*side_noise(e,32,1.5))+R.normal(0,.30*mess,n);L=np.clip(Ln,.7,6.4);x0,x1=th0+R.normal(0,.10,n),th1+R.normal(0,.10,n);tp=(R.random(n)<tip)*R.uniform(.2,.5,n)*ss(8.6,10.2,e[:,1])*ss(13.4,11.4,e[:,1])
        return (*sol_grow(S,ri,field(a,np.full(n,wave),R.uniform(0,6.3,n),R.uniform(*lat,n)),lambda t,i:x0[i]*(1-ss(0,.55,t))+x1[i]*ss(0,.55,t)+tp[i]*ss(.6,1,t),L,lambda s,i:.03+(lo if np.isscalar(lo) else lo[i])*ss(0,1.2,s),lambda s,i:.16+(hi if np.isscalar(hi) else hi[i])*ss(0,1.4,s)),L)
    Mo=bl(M,16);Me=bl(M,26);Mc=bl(M,4)
    def edge(P):q=np.clip((S.uv(P[:,0])*[2048,1024]).astype(int),0,1023);return ss(.97,.62,Me[q[:,1],q[:,0]])   # 1 — у самой линии волос
    def bare(P,l):   # прядь свисает на голый лоб больше чем на сантиметр — долой
        q=np.clip((S.uv(P.reshape(-1,3))*[2048,1024]).astype(int),0,1023);e=P-EYE;v=(e[...,2]>-7)&(e[...,1]>3)&(np.arange(P.shape[1])<l[:,None]/.5);return ~((Mo[q[:,1],q[:,0]].reshape(P.shape[:2])<R.uniform(.02,.15,len(P))[:,None])&v).any(1)&(((Mc[q[:,1],q[:,0]].reshape(P.shape[:2])<.25)&v).sum(1)<R.choice([2,2,3],len(P)))
    def put(ri,G,k,wd,rows,**o):
        P,N,l=sol_tuft(S,ri,*G,k,R,**o);v=bare(P,l);P,N,l=P[v],N[v],l[v];J.append((P,N,l,R,wd,TN[((lambda t,w,g:(t*w+.40*(1-w))*(1-.85*g)+.72*g)(sol_tone(P[:,0]-EYE,R),ss(6.6,9.0,ex(P[:,0]-EYE)),edge(P))*3.999).astype(int)],rows,.25,(.22,.14)))
    ex=lambda e:e[:,1]+.25*np.maximum(-e[:,2]-7,0);fq=lambda e:ss(-4.7,-3.7,e[:,0])*ss(4.6,3.6,e[:,0])*ss(-4.6,-3.4,e[:,2])*ss(7.6,8.6,e[:,1])
    # верх: мелкие прядки в три сантиметра, приподняты у корня и ложатся; к вискам и затылку короче и плотнее
    ri=sol_pick(S,Mi,lambda e:.58+.14*ss(-9,-13,e[:,2]),R,lambda e:ss(6.0,7.6,ex(e))*(1-.93*fq(e)),9000);e=S.P[ri]-EYE;u=ss(5.6,9.2,ex(e))*ss(-15.5,-9,e[:,2]);fr=ss(-4.5,-1.5,e[:,2]);cr=ss(-6.5,-11,e[:,2]);rt=ss(-3.4,-5.4,e[:,0])*ss(6.2,8.0,e[:,1])*ss(-13,-9,e[:,2]);n=len(ri)
    put(ri,lock(ri,(1.45+1.75*u-.40*fr-.35*cr)*R.uniform(.82,1.18,n),.30+.25*u-.06*cr+.12*rt,.02+.05*u+.10*fr+.04*rt,.36+.12*u,hi=.20+.92*u-.40*cr*u+.35*rt,lo=.05+.32*u-.12*cr*u+.22*rt,tip=.025),4,(.22,.40),5,rad=.40,pull=.55,frz=.12,cut=(.66,1.06))
    # чуб: корни у пробора справа, длинные тонкие пряди идут рядом влево и у виска чуть свисают
    ri=sol_pick(S,Mi,.66,R,fq);e=S.P[ri]-EYE;n=len(ri);put(ri,lock(ri,np.minimum(np.clip(5.5-.60*(e[:,0]+3)+R.normal(0,.45,n),1.6,5.9),np.maximum((3.5-e[:,0])/.86,1.0)),.68,.03,.28,lat=(1.9,3.6),hi=1.25,lo=.30,wave=.20,tip=.06),7,(.22,.38),9,rad=.52,pull=.60,frz=.15,cut=(.55,1.05))
    # бока и затылок: сантиметр с небольшим, прижаты, книзу сходят на нет
    ri=sol_pick(S,Mi,lambda e:.60+.24*ss(5,2.5,e[:,1]),R,lambda e:ss(2.0,4.4,ex(e))*ss(8.8,6.8,ex(e))*ss(-14.8,-12.5,e[:,2])*(1-ss(4.8,3.9,abs(e[:,0]))*ss(-5,-3.8,e[:,2])*(e[:,1]>7)));e=S.P[ri]-EYE;n=len(ri);u=ss(3.0,8.0,ex(e))
    P,N,L=sol_tuft(S,ri,*lock(ri,(.68+.70*u)*R.uniform(.85,1.2,n)+.15,.18+.18*u,.01,.22,hi=.06+.36*u,lo=.03+.15*u,wave=.06,tip=0),5,R,.46,.30,.06,cut=(.70,1.1));v=bare(P,L);P,N,L=P[v],N[v],L[v];J.append((P,N,L,R,(.13,.24),np.where(sol_tone(P[:,0]-EYE,R)+.5*edge(P)<.40,7,4),4,.20,(.25,.14)))
    return J,Mi
def sol_mask(E):   # линия волос несимметрична: справа глубокая залысина, чуб мысом к левому виску
    g=lambda s,hx,hy,zz:scalp(E,hx,hy,[-4,-.4,2.6,5.2,7.4,9.6],zz,noise=.42,seed=s);w=ss(-.15,.15,E[...,0])
    return g(15,[0,1.5,3,4.3,5.4,6.3,7.2],[8.85,9.45,10.0,10.25,10.2,9.6,8.0],[-4.6,-4.2,-3.9,-4.0,-4.8,-4.4])*(1-w)+g(15,[0,.9,2.0,3.0,3.9,4.7,5.5,6.2,7],[8.85,8.4,8.2,8.6,9.2,9.3,8.3,6.7,4.7],[-4.6,-4.2,-3.8,-3.5,-3.4,-2.6])*w
def detail(c,r,k0,g):   # рельеф прядей с фотофактуры библиотеки, без её цвета
    L=c@np.array([.3,.59,.11],np.float32);return np.clip(k0+(L/np.maximum(bl(L/255,r)*255,1)-1)*g,0,1)[...,None]
def solodnikov(P,h,a,tx):   # tx — фактура m16: растрёпанные короткие волосы
    K=Pack(P);T=sculpt_table(P,'sol');H=sculpt(K.mesh(T['from']),T['b'],T['nb']);S=Skin([(H,H['head'])]);E=S.emap();R=np.random.default_rng(12);c0,c1=map(np.array,SC);M=sol_mask(E);ear=ss(200,214,U)*ss(304,296,U)*ss(303,309,Y)*ss(440,430,Y);top=ss(5.4,8.4,E[...,1])
    k=detail(tx,16,.46,1.5);sd=c0*(1-k)+c1*k;q=ss(-6.5,-9.5,E[...,2]);fd=.56+.44*ss(.6-5.4*q,6.0-7.0*q,E[...,1]);h=lay(h,np.clip(bl(M,13)*1.75-.52,0,1)*(1-ear)*.96*fd,sd*(1-.22*top[...,None]))
    h=h*(1-(np.clip(bl(M,15)*1.7,0,1)*(1-np.clip(bl(M,4),0,1))*ss(-6.5,-4,E[...,2])*ss(5,7.5,E[...,1]))[...,None]*np.array([.16,.19,.19]))
    # тонкие волоски по краю, чтобы линия не была вырезанной
    ed=np.clip(bl(M,9)*1.9,0,1)*ss(1.02,.74,bl(M,14));n=9000;ri=S.roots(ed,n,R);e=S.P[ri]-EYE;an=.30*side_noise(e,31,.62)+R.normal(0,.20,n);F=sol_flow(an,np.zeros(n));Q,_=grow(S,ri,F(e,S.N[ri],0,np.arange(n)),F,lambda s,i:np.full(len(i),.02),np.full(n,2.2),ds=.2,g=.6);L=R.uniform(.4,1.2,n)
    for i in range(n):k=int(L[i]/.2);Q[i,k+1:]=Q[i,min(Q.shape[1]-1,k+1)]
    k=np.clip(R.normal(.42,.24,n),0,1)[:,None];C,A=strokes(S,Q,c0*(1-k)+c1*k,R.uniform(.8,1.4,n));w=(1-ear)*.46*ss(.01,.34,bl(M,11));h=over(h,C*w[...,None],A*w);a=np.maximum(a*(1-(Y<440)*(1-M))+128*(Y<440)*(1-M),128+127*np.maximum(M,A*.7*(Y<440))*(1-ear))
    # бока и затылок: сантиметровая стрижка, каждый волосок виден
    sm=np.clip(bl(M,6)*1.8-.6,0,1)*(1-ear)*(1-ss(8.0,9.6,E[...,1]))*(.35+.65*fd);n=16000;ri=S.roots(sm,n,R);e=S.P[ri]-EYE;nn=S.N[ri];q=sol_down(e);q=spin(nz(q-nn*(q*nn).sum(1,keepdims=True)),nn,.35*side_noise(e,33,.8)+R.normal(0,.16,n));k=np.clip(R.normal(.50,.30,n),0,1.15)[:,None];C,A=sol_hairs(S,E,ri,q,R.uniform(.5,1.2,n)*(.6+.4*ss(0,5,e[:,1])),np.array([61,54,49])*(1-k)+np.array([118,106,94])*k,R.uniform(.9,1.7,n),R.normal(0,.12,n));h=over(h,C*.52,A*.52)
    J,Mi=sol_groom(S,M,np.random.default_rng(7))
    return S,E,h,a,M,J
def sol_beard_flow(e,n,s,i):
    sg=np.sign(e[:,0]);ax=abs(e[:,0]);o=np.ones(len(e));mu=ss(-7.6,-6.8,e[:,1])*ss(4.2,3.2,ax)*ss(0,1.5,e[:,2]);dn=ss(-12.2,-13.4,e[:,1]);F=nz(np.stack([sg*(.05+.10*ss(1,4,ax))-sg*.30*dn*ss(1,4,ax),-o*(1-.35*dn),.08+.55*dn],1));return nz(F*(1-mu)[:,None]+np.stack([sg*(.30+.75*ss(0,2.6,ax)),-.95*o,0*o],1)*mu[:,None])
def sol_hairs(S,E,ri,D,L,cols,w,bend,size=4096):   # короткие волоски прямо по развёртке: сантиметры в точки через наклон карты, без дрожи
    g=[np.stack([gf(q[...,j],5) for j in range(3)],-1) for q in(np.gradient(E,axis=1),np.gradient(E,axis=0))];p=S.U[ri]*[2048,1024];i=np.clip(p.astype(int),0,1023);a,b=[q[i[:,1],i[:,0]] for q in g];aa,ab,bb,ad,bd=[(x*y).sum(1) for x,y in((a,a),(a,b),(b,b),(a,D),(b,D))];k=np.maximum(aa*bb-ab*ab,1e-7);v=np.stack([(ad*bb-bd*ab)/k,(bd*aa-ad*ab)/k],1);v=v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True)/45,1)*L[:,None]
    C=Image.new('RGB',(size,size));A=Image.new('L',(size,size),0);dc,da=ImageDraw.Draw(C),ImageDraw.Draw(A);f=size/1024;o=np.stack([-v[:,1],v[:,0]],1)*bend[:,None];Q=np.stack([p+v*t+o*t*t for t in(0,.35,.7,1)],1)*f
    for q,c,x in zip(Q,cols,w):
        c=tuple(int(max(0,min(255,y))) for y in c)
        for k in range(3):y=x*(1-.30*k);z=max(1,int(round(y)));dc.line([*q[k],*q[k+1]],fill=c,width=z);da.line([*q[k],*q[k+1]],fill=255 if y>=1 else int(255*y),width=z)
    r=lambda I:np.asarray(I.resize((1024,1024),Image.BOX)).astype(np.float32);return r(C),r(A)/255
def sol_beard(S,E,h,a,J,tx):   # tx — фактура m05. По щекам редкая, кожа просвечивает; гуще к подбородку; тон пёстрый: русый, тёмный, у подбородка седина
    R=np.random.default_rng(19);dk,md,lt,gr=[np.array(c,float) for c in((49,41,37),(88,75,67),(124,108,98),(170,162,154))];x=abs(E[...,0]);y=E[...,1];z=E[...,2];w=(nf(1024,(5,9),41)-.5)*.7+(nf(1024,(3,5),42)-.5)*.35;w2=(nf(1024,(22,26),45)-.5)*.8
    ck=np.interp(x,[0,3.0,4.1,5.2,6.1,6.8,7.4,8.0],[-7.6,-7.9,-8.0,-7.2,-6.0,-4.2,-1.6,2.4]);lo=np.interp(x,[0,2.4,4.2,5.8,6.8,7.6,8.2,8.7,9.2],[-14.5,-14.4,-13.9,-13.2,-12.4,-11.6,-10.8,-9.8,-8.6]);jaw=ss(-1.5,2.7,ck-y+w*1.1+w2)*ss(-.5,1.0,y-lo+w*.5)*ss(-7.2,-5.0,z+w*.7)
    mt=np.interp(x,[0,1,2,3,3.6,4.2],[-5.45,-5.40,-5.75,-6.5,-7.4,-8.6]);mus=ss(.30,-.45,y-mt+w*.35)*ss(-10.6,-9.0,y)*np.where(y>-7.9,ss(4.4,3.3,x+w*.5),ss(1.05,.15,abs(x-3.5-.12*(-8-y))+w*.35))*(z>-1)*(1-.18*ss(.5,.1,x)*ss(-7.0,-6.2,y));lip=ss(1.10,.90,np.hypot(x/2.50,(y+7.80)/np.where(y>-7.80,.84-.12*ss(.5,0,x),1.40)))*(z>0);sp=ss(1.40,.80,np.hypot(x/2.0,(y+10.05)/.74)+w*.4)*.92
    bare=np.maximum(.60*ss(1.45,.2,np.hypot((x-2.15)/.95,(y+9.75)/.95)+w*.5),.40*ss(1.3,.3,np.hypot(x/1.9,(y+10.85)/.36)));m=np.clip(np.maximum(np.maximum(jaw*(1-.72*bare),mus),sp*.95)*(1-lip),0,1)*np.where(U>135,ss(298,316,Y),Y>330)*(Y<640)*(1-ss(198,213,U)*ss(304,296,U)*ss(300,306,Y)*ss(446,424,Y))*(U<330)
    pt=(nf(1024,(12,15),43)-.5)*1.1+(nf(1024,(5,8),44)-.5)*.7;ch=ss(-8.6,-11.2,y)*ss(6.2,3.4,x);cn=np.maximum(np.maximum(ss(-5.0,-10.2,y),1.15*ss(5.0,3.7,x)*ss(-5,-6,y)),.45*ss(-3.8,-1.2,y));dn=m*np.clip((.41+.51*cn)*(1+pt*(.30-.06*cn)),0,1)
    # подложка: мягкая тень и рельеф, цвет плывёт от тёмного к русому
    k=detail(tx,7,.36,1.5)[...,0];tn=np.clip(.55+(nf(1024,(16,20),46)-.5)*.6+(k-.36)*.7-.04*ch+.24*ss(-7.9,-7.2,y)*ss(4.4,3.3,x),0,1)[...,None];cl=dk*(1-tn)+md*tn;A=np.clip(bl(dn,4)*(.96+.06*cn)+(k-.36)*.30*ss(.05,.4,dn)*ss(1.0,.6,dn),0,.92);h=lay(h,A,cl);a=np.maximum(a,128+127*np.clip(bl(dn,3)*1.05,0,1)*(Y<700))
    # волоски: короткие и прямые, сначала тонкие, потом покрупнее; тон плывёт участками
    td=nf(1024,(18,22),47)-.5;gn=(.34+.66*ss(.25,.75,bl(dn,5)))[...,None]   # на щеке волоски бледнее: зерно, а не чёрточки
    for n,wd,l0,l1,al,pr,sd,mk in((36000,(.8,1.3),.16,.42,.52,(.36,.46,.15,.03),.26,1),(11000,(1.2,2.0),.30,.65,.50,(.32,.42,.20,.06),.30,1),(3400,(1.3,2.2),.50,1.0,.62,(.30,.22,.36,.12),.20,np.clip(mus+.8*ss(-9.4,-10.8,y)*ss(6.8,4.4,x),0,1))):
        ri=S.roots(np.clip(dn,0,1)**.85*ss(.02,.10,dn)*mk,n,R);e=S.P[ri]-EYE;nn=S.N[ri];q=sol_beard_flow(e,nn,0,0);q=spin(nz(q-nn*(q*nn).sum(1,keepdims=True)),nn,R.normal(0,sd,n));L=R.uniform(l0,l1,n)*(.85+.45*ss(-8,-11.5,e[:,1]))
        u=np.clip((S.U[ri]*[2048,1024]).astype(int),0,1023);v=td[u[:,1],u[:,0]]*2;gc=ss(4.2,1.2,abs(e[:,0]))*ss(-9.4,-11.0,e[:,1]);p=np.array(pr)[None]*np.stack([(1+.55*gc)*np.exp(-1.3*v),1-.15*gc,(1+.2*gc)*np.exp(1.3*v),1+3.6*gc],1);c=(R.random(n)[:,None]>np.cumsum(p/p.sum(1,keepdims=True),1)).sum(1).clip(0,3)
        C,q=sol_hairs(S,E,ri,q,L,np.stack([dk*.92,md,lt,gr])[c]*R.uniform(.82,1.14,n)[:,None],R.uniform(*wd,n),R.normal(0,.22,n));h=over(h,C*al*gn,q*al*gn[...,0])
    # короткие прядки: рельеф на щеке и неровный нижний край
    for n,mk,r,l,wd,cols in((120,lambda e:ss(-9.0,-10.4,e[:,1])*ss(4.6,5.6,abs(e[:,0]))*ss(-6.5,-4.5,e[:,2]),(.03,.08),(.50,.85),(.18,.32),[5]),(220,lambda e:ss(-10.6,-12.2,e[:,1])*ss(6.4,4.6,abs(e[:,0]))*ss(-14.2,-13.4,e[:,1])*ss(-3.0,-1.0,e[:,2]),(.07,.20),(.75,1.20),(.18,.36),[5,5,8])):
        ri=S.roots(ss(.30,.80,dn),n,R,mk);e=S.P[ri]-EYE;an=R.normal(0,.30,n);F=lambda e,nn,s,i:spin(sol_beard_flow(e,nn,s,i),nn,an[i]);q=ss(-9.6,-12.4,e[:,1]);h0=R.uniform(*r,n)+.20*q*R.random(n);Q,NN=grow(S,ri,nz(sol_beard_flow(e,0,0,0)+S.N[ri]*(.24+.34*q)[:,None]),F,lambda s,i:.02+h0[i]*ss(0,.8,s),np.full(n,2.0),ds=.1,g=.45);J.append((Q,NN,R.uniform(*l,n)+.40*q*R.random(n),R,wd,cols,4,.22,(.12,.25)))
    return h,a,np.clip(dn*1.25,0,1)
def skin_w(S,G,k,r):   # прядка бороды держится за кожу, из которой растёт: ходит с ней и так же освещена
    H=S.head;f=lambda i:(np.isin(H['b'],(i,))*H['w']).sum(1);v=np.unique(H['head']);T=cKDTree(H['p'][v]);q=np.concatenate([np.repeat(G['p'][-k:][o:o+a*b*2].reshape(a,b*2,3)[:,:2].mean(1),b*2,0) for (a,b),o in zip(r,np.cumsum([0]+[2*a*b for a,b in r]))]);d,j=T.query(q,k=4);w=1/(d+.05);w=w/w.sum(1,keepdims=True);g=lambda x:(x[v[j]]*(w if x.ndim<2 else w[...,None])).sum(1)
    G['n'][-k:]=nz(g(H['n'])*.75+G['n'][-k:]*.25);G['a'][-k:]=np.clip(g(H['a']),.35,.95);return np.stack([g(f(4)),g(f(3))],1)
def sol_atlas():   # 0,1,2,6 — верх от тёмного к песочному; 3 — запас; 4,7 — бока; 5,8 — борода
    f=lambda a,b,**k:dict(c0=a,c1=b,ep=.75,**k);g=dict(n=46,w=3.2,end=.42,cl=3,pull=.66,wav=.04,st=.28,bs=.17);q=dict(n=40,w=3.2,end=.42,cl=3,pull=.50,wav=.03,st=.30,bs=.09);d=dict(end=.55,cl=6,pull=.35,st=.2,bs=.10)
    T=atlas([f((53,47,41),(78,70,62),**g),f((58,51,45),(89,79,70),**g),f((63,56,50),(100,89,79),**g),f((80,67,55),(130,110,90),n=8,w=1.6,end=.6,cl=2,pull=.6,wav=.06),f((86,77,69),(108,97,87),**q),f((63,55,50),(84,74,67),n=42,w=3.0,**d),f((69,61,54),(113,101,89),**g),f((76,68,61),(94,84,76),**q),f((68,61,56),(99,89,82),n=40,w=3.0,**d)],112,512,27)
    for j in range(9):q=T[:,j*112:j*112+112];w=q[...,3:]/255;m=(q[...,:3]*w).sum((0,1))/w.sum();q[...,:3]=q[...,:3]*w+(m*.9)*(1-w)   # между волосками — их же цвет, иначе вдали прядка чернеет
    return T
def sol_brows(S,m,h):   # брови русые, редкие и прямые: волоски от переносицы наружу и чуть вверх; края растушёваны
    R=np.random.default_rng(23);c0,c1=np.array([60,46,39]),np.array([112,93,79]);n=2300;ri=S.roots(np.clip(m,0,1)**1.1,n,R);e=S.P[ri]-EYE
    def F(e,nn,s,i):sg=np.sign(e[:,0]);x=abs(e[:,0]);u=ss(3.0,1.4,x)*.75-.16*ss(3.8,5.6,x);return nz(np.stack([sg*np.ones(len(e)),u+.30*(1.75-e[:,1]),0*u],1))
    Q,_=grow(S,ri,F(e,0,0,0),F,lambda s,i:np.full(len(i),.02),np.full(n,.9),ds=.1,g=.7);L=R.uniform(.40,.85,n)
    for i in range(n):k=min(Q.shape[1]-1,int(L[i]/.1)+1);Q[i,k:]=Q[i,k]
    k=R.random(n)[:,None]**1.1;h=lay(h,bl(np.clip(m,0,1),4.5)*(.80-.40*ss(3.4,5.6,abs(S.emap()[...,0]))),c0*.55+c1*.45);C,A=strokes(S,Q,(c0*(1-k)+c1*k)*R.uniform(.92,1.08,n)[:,None],R.uniform(.9,1.4,n));w=.72*ss(.05,.42,bl(np.clip(m,0,1),5));return over(h,C*w[...,None],A*w),A
