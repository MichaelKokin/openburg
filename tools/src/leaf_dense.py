# гуще ветки: за каждой веткой — ещё две повёрнутые и притенённые копии (клетки 0–3 и 6)
import numpy as np,sys
from PIL import Image,ImageFilter
P='../../game/assets/leaf.webp'
im=Image.open(sys.argv[1]).convert('RGBA');W=np.asarray(im).astype(np.float32)/255;O=W.copy();S=512
def bb(z,r):
    for ax in(0,1):
        k=2*r+1;q=np.pad(z,[(r+1,r) if i==ax else (0,0) for i in range(3)]);c=np.cumsum(q,ax,dtype=np.float64);n=z.shape[ax];z=((np.take(c,range(k,n+k),ax)-np.take(c,range(0,n),ax))/k).astype(np.float32)
    return z
def fill(a):
    c=a[...,:3]*a[...,3:];w=a[...,3:].copy();o=c.copy();W=w.copy()
    for r in(1,2,4,8,16,32,64):
        f=lambda z:bb(z,r)
        cb,wb=f(c),f(w);m=W<.02;o=np.where(m,cb/np.maximum(wb,1e-6)*np.minimum(1,wb*1e3),o);W=np.where(m,np.minimum(1,wb*1e3),W)
    k=a[...,3:]>.02;return np.where(k,a[...,:3],o)
def rot(c,a,s,dx=0,flip=False):
    if flip:c=c[:,::-1]
    pm=np.dstack([c[...,:3]*c[...,3:],c[...,3]]);I=Image.fromarray((np.clip(pm,0,1)*255).astype(np.uint8),'RGBA')
    # поворот вокруг низа стебля
    J=Image.new('RGBA',(S*2,S*2));k=int(S*s);J.paste(I.resize((k,k),Image.LANCZOS),(S-k//2+dx,S*3//2-k));J=J.rotate(a,Image.BICUBIC,center=(S+dx,S*3//2));J=J.crop((S//2,S//2,S*3//2,S*3//2))
    return np.asarray(J).astype(np.float32)/255
for cx,cy in [(0,0),(1,0),(2,0),(3,0),(2,1)]:
    c=W[cy*S:cy*S+S,cx*S:cx*S+S];base=np.dstack([c[...,:3]*c[...,3:],c[...,3]])
    o2=W[0:S,((cx+1)%3)*S:((cx+1)%3)*S+S] if cy==0 and cx<3 else c
    acc=np.zeros((S,S,4),np.float32)
    for a,s,sh,fl,src in [(33,.86,.50,True,c),(-31,.88,.56,False,o2),(15,.95,.70,True,o2),(-13,.93,.80,True,c)]:
        L=rot(src,a,s,0,fl);L=L.copy();L[...,:3]*=sh;acc=L+acc*(1-L[...,3:])
    acc=base+acc*(1-base[...,3:]);A=acc[...,3];rgb=acc[...,:3]/np.maximum(A[...,None],1e-3)
    # цвет под прозрачным — от ближайшего листа
    rgb=fill(np.dstack([rgb,A]))
    e=np.minimum(np.minimum(np.arange(S),S-1-np.arange(S)),6)/6.;A=A*e[None,:]*np.minimum(1,np.arange(S)/6.)[:,None]
    O[cy*S:cy*S+S,cx*S:cx*S+S,:3]=rgb;O[cy*S:cy*S+S,cx*S:cx*S+S,3]=A;print(cx,cy,'покрытие',round(float((c[...,3]>.5).mean()),3),'→',round(float((A>.5).mean()),3))
Image.fromarray((np.clip(O,0,1)*255+.5).astype(np.uint8),'RGBA').save(P,quality=88,method=6,exact=True,alpha_quality=92)
b=Image.new('RGB',(2048,1024),(150,180,220));g=Image.open(P);b.paste(g,mask=g.split()[-1]);b.resize((1400,700)).save('lf2.jpg')
