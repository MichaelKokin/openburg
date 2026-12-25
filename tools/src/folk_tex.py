# текстуры людей: цвет (голова|тело) + маска в альфе, нормали+блеск, волосы
import sys,glob,os
import numpy as np
from PIL import Image,ImageFilter
S='/tmp/neva/'
def raster(uv,tri,val,n):
    # растеризуем треугольники развёртки со значением вершины
    o=np.zeros((n,n));w=np.zeros((n,n),bool);p=np.stack([uv[:,0]%1*n,(1-uv[:,1]%1)*n],1)
    for t in tri:
        a,b,c=p[t[0]],p[t[1]],p[t[2]];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)
        x0=max(x0,0);y0=max(y0,0);x1=min(x1,n-1);y1=min(y1,n-1)
        if x1<x0 or y1<y0:continue
        d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5)
        u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;m=(u>=-.02)&(v>=-.02)&(u+v<=1.02)
        q=val[t[0]]*(1-u-v)+val[t[1]]*u+val[t[2]]*v;s=o[y0:y1+1,x0:x1+1];s[m]=q[m];w[y0:y1+1,x0:x1+1]|=m
    return o,w
def lab(a):
    a=(a/255.)**2.2;m=np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]]);x=a@m.T/np.array([.95,1,1.089]);f=np.where(x>.008856,np.cbrt(np.maximum(x,1e-6)),7.787*x+16/116);return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
def run(n):
    d=glob.glob(S+'rb/'+n+'/*_body_color.tga')[0][:-15];z=np.load(S+'folk/'+n+'.npz');N=1024
    im=lambda k,s:Image.open(d+'_'+k+'.tga').convert('RGB').resize((s,s),Image.LANCZOS)
    B=im('body_color',N);H=im('head_color',N);b=np.array(B).astype(float);h=np.array(H).astype(float)
    uv=z['uv'];P=z['P'];w=z['w'];n2=N//2
    # кожа кистей — эталон для маски одежды
    hand=w[:,[7,10]].sum(1)+w[:,23:].sum(1);hv,cov=raster(uv,z['t0'],hand,n2)
    bs=np.array(B.resize((n2,n2),Image.BOX)).astype(float);L=lab(bs);ref=np.median(L[(hv>.7)&cov],0)
    dd=np.sqrt(((L[...,1:]-ref[1:])**2).sum(-1)*1.0+((L[...,0]-ref[0])*.28)**2)
    skin=np.clip((15-dd)/5,0,1)
    hy,_=raster(uv,z['t0'],P[:,1],n2);shoe=np.clip((12-hy)/2,0,1)*cov
    m=Image.fromarray((skin*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1));skin=np.maximum(np.array(m)/255.,np.clip(hv*2-1,0,1))
    cloth=(1-skin)
    # волосы на голове: цвет далеко от кожи лица, и не глаза/рот
    HS=np.array(H.resize((n2,n2),Image.BOX)).astype(float);LH=lab(HS);py,ch=raster(uv,z['t1'],P[:,1],n2);pz,_=raster(uv,z['t1'],P[:,2],n2);px,_=raster(uv,z['t1'],np.abs(P[:,0]),n2);ey,_=raster(uv,z['t1'],w[:,21]+w[:,22],n2)
    hj=z['J'][4];face=ch&(py>hj[1]-2)&(py<hj[1]+5)&(pz>hj[2]+6)&(px<5)&(px>2.2);rf=np.median(LH[face],0)
    dh=np.sqrt(((LH[...,1:]-rf[1:])**2).sum(-1)*.8+(np.minimum(LH[...,0]-rf[0],0)*.75)**2+(np.maximum(LH[...,0]-rf[0],0)*.3)**2);hair=np.clip((dh-17)/9,0,1)
    front=(pz>hj[2]+6.5)&(px<5.5);eyes=front&(py<hj[1]+3.2)&(py>hj[1]-9)
    hair=np.where((ey>.02)|~ch,0,hair);hair=np.array(Image.fromarray((hair*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1)))/255.
    # дырка в маске того же тона, что волосы вокруг, — тоже волосы, иначе на затылке пятно некрашеной «кожи»
    from scipy import ndimage as nd
    lb,k=nd.label(hair<=.5)
    for i in range(1,k+1):
        m=lb==i;r=nd.binary_dilation(m,iterations=3)&(hair>.5)
        if 150<m.sum()<2300 and r.any() and np.where(m)[0].max()<.47*n2 and np.where(m)[0].min()>0 and abs(LH[...,0][m].mean()-LH[...,0][r].mean())<2:hair[nd.binary_dilation(m,iterations=2)]=1
    A=np.concatenate([hair*(1-eyes*.0),cloth],1);A=np.array(Image.fromarray((A*255).astype('uint8')).resize((N*2,N),Image.BILINEAR))
    C=Image.fromarray(np.concatenate([np.array(H),np.array(B),],1));C.putalpha(Image.fromarray((128+A.astype(int)//2).astype('uint8')));C.save(S+'ftex/'+n+'_c.webp',quality=82,alpha_quality=60,method=4,exact=True)
    # нормали и блеск
    def ns(k,s):
        a=np.array(im(k+'_normal',s)).astype(float);q=np.array(im(k+'_specular',s)).astype(float).max(-1);return np.dstack([a[...,0],a[...,1],np.clip(q*1.6,0,255)]).astype('uint8')
    Image.fromarray(np.concatenate([ns('head',n2),ns('body',n2)],1)).save(S+'ftex/'+n+'_n.webp',quality=84,method=6)
    o=glob.glob(d+'_opacity_color.tga');hs=0
    if o and len(z['t2']):
        q=Image.open(o[0]).convert('RGBA').resize((512,512),Image.LANCZOS);q.save(S+'ftex/'+n+'_h.webp',quality=80,alpha_quality=80,method=4,exact=True);hs=os.path.getsize(S+'ftex/'+n+'_h.webp')
    top=(hy>100)|(raster(uv,z['t0'],w[:,[5,6,8,9]].sum(1),n2)[0]>.3);lum=bs@np.array([.3,.59,.11]);cl=cov&(cloth>.6);
    lin=(bs/255)**2.2;a1=lin[cl&top].mean(0) if (cl&top).any() else [0,0,0];a2=lin[cl&~top&(hy>14)].mean(0) if (cl&~top&(hy>14)).any() else [0,0,0];hh=((HS/255)**2.2)[hair>.8].mean(0) if (hair>.8).any() else [0,0,0]
    np.savez(S+'ftex/'+n+'.npz',top=a1,bot=a2,hair=hh,skin=((bs/255)**2.2)[(hv>.7)&cov].mean(0),area=(hair>.8).mean())
    print('T',n,os.path.getsize(S+'ftex/'+n+'_c.webp')//1024,os.path.getsize(S+'ftex/'+n+'_n.webp')//1024,hs//1024,'верх',np.round(a1,3),'низ',np.round(a2,3),'волосы',np.round(hh,3),flush=True)
for n in sys.argv[1:]:run(n)
