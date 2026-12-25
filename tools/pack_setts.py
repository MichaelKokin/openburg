# Брусчатка Сенатской: cobblestone_square с polyhaven.com (CC0) → game/assets/tex/16.webp. python3 -I pack_setts.py <папка> <куда>
import sys,os,numpy as np
from PIL import Image
I,O=sys.argv[1:3];N=1024
im=lambda m,g=0:np.asarray(Image.open(f'{I}/cobblestone_square_{m}_1k.jpg').convert('L' if g else 'RGB').resize((N,N),Image.LANCZOS),np.float32)[::-1]/255
c=im('diff');c=np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4);n=im('nor_gl')*2-1;n=n[...,:2]/np.maximum(n[...,2:],.2);q=im('rough',1)
# рельеф восстанавливаем из нормалей (интегрирование через Фурье)
f=np.fft.fftfreq(N)*2*np.pi;X,Y=np.meshgrid(f,f);d=X*X+Y*Y;d[0,0]=1;H=(-1j*X*np.fft.fft2(-n[...,0])-1j*Y*np.fft.fft2(-n[...,1]))/d;H[0,0]=0;r=np.sqrt(d);H*=1-np.exp(-(r/(2*np.pi*3/N))**2);h=np.fft.ifft2(H).real
lo,hi=np.percentile(h,[2,98]);h=np.clip((h-lo)/(hi-lo),0,1);y=c.mean(2);print('связь высоты и яркости',np.corrcoef(h.ravel(),y.ravel())[0,1])
c=c/c.mean((0,1));y=c.mean(2,keepdims=True);c=y+(c-y)*.6;c=np.clip(c,.02,None)**1.15;c/=c.mean((0,1));A=np.sqrt(np.clip(c*np.array([.335,.32,.30])/1.5,0,1))
B=np.dstack([np.clip(n*1.3*.31+.5,0,1),np.clip(.72+(q-q.mean())*.7,.3,1)]);X=Image.fromarray((np.vstack([A,B,np.repeat(h[...,None],3,2)])*255+.5).astype('u1'));X.save(f'{O}/16.webp',quality=74,method=6);print(os.path.getsize(f'{O}/16.webp')//1024,'КБ')
