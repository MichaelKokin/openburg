# атлас листвы 2048×1024: четыре ветки сверху; трава двух видов и две ветки снизу. Цвет под прозрачным заливаем соседним, чтобы края не темнели
import numpy as np
from PIL import Image,ImageFilter
S='/tmp/neva/tr/';N=512;O=np.zeros((1024,2048,4),np.float32)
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
def load(n,grass=0):
    im=Image.open(S+'tw_'+n+'.png').convert('RGBA');a=np.array(im).astype(np.float32)/255
    if grass:# трава занимает низ снимка: растягиваем нижнюю часть на всю плитку
        h=a.shape[0];a=a[int(h*(1-grass)):]
    return np.array(Image.fromarray((a*255).astype('uint8')).resize((N-8,N-8),Image.LANCZOS)).astype(np.float32)/255
for i,(n,g) in enumerate([('elm_0',0),('elm_1',0),('elm_2',0),('oak_0',0),('g1_0',.42),('g2_0',.52),('oak_1',0)]):
    a=load(n,g);a[...,:3]=fill(a);y,x=(i//4)*N+4,(i%4)*N+4;O[y:y+N-8,x:x+N-8]=a
    print(n,'средний цвет',np.round((a[...,:3]**2.2*a[...,3:]).sum((0,1))/a[...,3].sum(),3),'покрытие',round(float(a[...,3].mean()),3))
b=np.array(Image.open(S+'bark_willow.jpg').convert('RGB').resize((N,N),Image.LANCZOS)).astype(np.float32)/255;O[N:,3*N:,:3]=b;O[N:,3*N:,3]=1
im=Image.fromarray((O*255+.5).clip(0,255).astype('uint8'));im.save('../../game/assets/leaf.webp',quality=84,alpha_quality=80,method=4,exact=True)
import os;print(os.path.getsize('../../game/assets/leaf.webp')//1024,'КБ')
