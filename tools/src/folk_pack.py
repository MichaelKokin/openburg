# сетки, скелеты и движения людей → folk.webp + folk.json
import numpy as np,json,glob,os,sys
from PIL import Image
S='/tmp/neva/';OUT=sys.argv[1]
SHORT={'Male_Adult_':'m','Female_Adult_':'f','Business_Male_':'bm','Business_Female_':'bf','Delivery_Male_':'dm','Female_Party_':'fp'}
def sid(n):
    for k,v in SHORT.items():
        if n.startswith(k):return v+n[len(k):]
buf=bytearray();CH=[]
def put(a):
    o=len(buf);buf.extend(a.tobytes());return o
def d16(a):# дельта по столбцам, старшие байты отдельно от младших
    a=np.nan_to_num(a).astype(np.int64);d=np.diff(a,axis=0,prepend=np.zeros((1,a.shape[1]),int));d=((d+32768)&65535)-32768;z=((d<<1)^(d>>63))&0xffff;return np.concatenate([(z.T.reshape(-1)&255).astype('u1'),(z.T.reshape(-1)>>8).astype('u1')])
def d8(a):
    a=a.astype(np.int64);d=np.diff(a,axis=0,prepend=np.zeros((1,a.shape[1]),int))&255;return d.T.reshape(-1).astype('u1')
def oct8(n):
    n=np.where(np.isfinite(n).all(1,keepdims=True),n,[0,1,0]);n=n/np.maximum(np.abs(n).sum(1,keepdims=True),1e-9);x,y,z=n.T;s=z<0;ox=np.where(s,(1-abs(y))*np.where(x<0,-1,1),x);oy=np.where(s,(1-abs(x))*np.where(y<0,-1,1),y);return np.round(np.stack([ox,oy],1)*127).astype(int)+127
def mesh(z,near,ao):
    T=[z[k].astype(int).reshape(-1,3) for k in('t1','t0','t2')];tri=np.concatenate(T);P=z['P'];n=len(P)
    # порядок вершин по первому использованию: голова, тело, волосы
    seen=-np.ones(n,int);o=[];
    # треугольники внутри группы — по высоте, чтобы соседи были рядом
    TT=[]
    for t in T:
        TT.append(t)
        for i in t.reshape(-1):
            if seen[i]<0:seen[i]=len(o);o.append(i)
    o=np.array(o);nh=len(set(T[0].reshape(-1)))
    uv=z['uv'][o].copy();kd=z['kd'][o];u=uv[:,0]%1.0000001;v=1-uv[:,1]%1.0000001;uu=np.where(kd==1,u*.5,np.where(kd==0,.5+u*.5,u))
    w=z['w'][o];ix=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,ix,1);ww/=ww.sum(1,keepdims=True);q=np.round(ww*255).astype(int);q[:,0]+=255-q.sum(1);ix=np.where(q>0,ix,ix[:,:1])
    r={'n':len(o),'nh':nh,'t':[len(x) for x in T]}
    r['p']=put(d16(np.round(P[o]*128)));r['a']=put(d8(np.round(ao[o].clip(0,1)*127).reshape(-1,1)));r['r']=put(d8(oct8(z['N'][o])));r['u']=put(d16(np.round(np.stack([uu,v],1)*65535).clip(0,65535)));r['b']=put(d8(ix));r['w']=put(d8(q))
    if near:
        m=z['mo'][:,o][:,:nh];r['m']=put(d8(np.round(np.clip(m.transpose(1,0,2).reshape(nh,12)/2.6,-1,1)*127).astype(int)))
    I=seen[np.concatenate(TT)].reshape(-1,1);r['i']=put(d16(I));return r
NOHAIR={'f01','f04','f15','f17','m08','m11','m05','dm01','m17','f13','bm04','bm07','m16','m03','f08'};NOTOP={'f05'}
for f in sorted(glob.glob(S+'ftex/*.npz')):
    n=os.path.basename(f)[:-4];z=np.load(S+'folk/'+n+'.npz');l=np.load(S+'folk/'+n+'_L.npz');t=np.load(f);i=sid(n)
    c={'id':i,'f':int(i[0]=='f' or i=='bf03'),'H':round(float(z['H']),1),'top':np.round(t['top'],4).tolist(),'bot':np.round(t['bot'],4).tolist(),'hair':[0,0,0] if i in NOHAIR else np.round(t['hair'],4).tolist(),'skin':np.round(t['skin'],4).tolist(),'N':mesh(z,1,np.load(S+'fao/'+n+'.npy')),'L':mesh(l,0,np.load(S+'fao/'+n+'_L.npy')),'op':int(len(z['t2'])>0)}
    if i in NOTOP:c['nt']=1
    h=OUT+'/folk/'+i+'_h.webp'   # средний цвет приклеенных прядей: у них своя яркость, не та, что у кожи под ними
    if os.path.exists(h):q=np.asarray(Image.open(h).convert('RGBA'),float)/255;c['hc']=np.round((q[...,:3][q[...,3]>.5]**2.2).mean(0),4).tolist()
    CH.append(c)
SK={g:{'J':np.round(np.load(S+'folk/'+q+'.npz')['J'],3).reshape(-1).tolist(),'W':np.round(np.load(S+'folk/'+q+'.npz')['W'],4).reshape(-1).tolist()} for g,q in(('m','Male_Adult_11'),('f','Female_Adult_08'))}
CL=[]
for f in sorted(glob.glob(S+'clipz/*.npz')):
    n=os.path.basename(f)[:-4];z=np.load(f);Q=z['Q'].copy();T=z['T'].copy();fps=float(z['fps']);wk='walk' in n;sp=0
    if wk:
        N=len(Q)-1;d=(T[-1]-T[0])/N;sp=float(np.hypot(d[0],d[2])*fps);T=T-np.arange(N+1)[:,None]*np.array([d[0],0,d[2]]);T[:,[0,2]]-=T[:N,[0,2]].mean(0);Q=Q[:N];T=T[:N]
    else:
        K=15 if len(Q)>60 else 8;N=len(Q)-K;a=(np.arange(K)+.5)/K;a=(a*a*(3-2*a))
        q=Q[:N].copy();t=T[:N].copy();s=np.sign((Q[N:]*Q[:K]).sum(-1,keepdims=True));s[s==0]=1
        q[:K]=Q[N:]*s*(1-a)[:,None,None]+Q[:K]*a[:,None,None];t[:K]=T[N:]*(1-a)[:,None]+T[:K]*a[:,None];q/=np.linalg.norm(q,axis=-1,keepdims=True);Q=q;T=t;T[:,[0,2]]-=T[:,[0,2]].mean(0)
    Q=np.where(Q[...,3:]<0,-Q,Q);A=np.concatenate([np.round(Q[...,:3]*32767).reshape(len(Q),-1),np.round(T*128)],1)
    CL.append({'n':n,'f':len(Q),'fps':fps,'sp':round(sp,1),'o':put(d16(A))})
raw=len(buf);W=2048;h=-(-raw//(W*3));a=np.zeros(W*3*h,'u1');a[:raw]=np.frombuffer(bytes(buf),'u1');Image.fromarray(a.reshape(h,W,3)).save(OUT+'/folk.webp',lossless=True,quality=100,method=6)
json.dump({'bytes':raw,'sk':SK,'ch':CH,'cl':CL},open(OUT+'/folk.json','w'),separators=(',',':'))
import zlib
print('сырых',raw//1024,'КБ; webp',os.path.getsize(OUT+'/folk.webp')//1024,'КБ; zlib',len(zlib.compress(bytes(buf),9))//1024,'КБ; json',os.path.getsize(OUT+'/folk.json')//1024,'людей',len(CH),'движений',len(CL))
