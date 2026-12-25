# фото неба (Poly Haven, CC0) → assets/sky/N.webp: верхняя полусфера, корень из яркости, солнце убрано; рядом json с цветом рассеянного света
import sys,json,os;sys.path.insert(0,'/tmp/neva/bl')
import numpy as np;from hdr import read;from PIL import Image,ImageFilter
S='/tmp/neva/sky/k4/';OUT='../../game/assets/sky/';os.makedirs(OUT,exist_ok=True)
i=int(sys.argv[1]);n,qual=[('belfast_sunset_puresky',84),('overcast_soil_puresky',74),('snow_field_puresky',74),('kloofendal_48d_partly_cloudy_puresky',84),('evening_road_01_puresky',84)][i]
a=read(S+n+'.hdr');H,W,_=a.shape;h=a[:H//2+H//64];K=h.shape[0];l=h@np.array([.21,.72,.07]);sm=np.array(Image.fromarray(l.astype('f4')).resize((512,K//8),Image.BOX));y,x=np.unravel_index(np.argmax(sm),sm.shape);az=(x+.5)/512*360;el=90-(y+.5)*8/H*180
med=np.median(l);M=med*7.
# солнечный диск гасим: дальше его рисует игра
c=h*np.minimum(1,M/np.maximum(h.max(2),1e-6))[...,None]
th=(np.arange(K)+.5)/H*np.pi;w=(np.sin(th)*np.maximum(np.cos(th),0))[:,None]*np.ones((1,W));amb=(c*w[...,None]).sum((0,1))/w.sum()
hor=c[int(H/2*.86):int(H/2*.99)].mean((0,1));gl=c[int(H/2*.80):int(H/2*.99),max(0,int(az/360*W)-W//24):int(az/360*W)+W//24].mean((0,1));zen=c[:H//8].mean((0,1))
v=np.sqrt(np.clip(c/M,0,1));rng=np.random.default_rng(1);im=Image.fromarray(np.clip(v*255+rng.uniform(0,1,v.shape),0,255).astype('uint8')).resize((3072,int(3072*K/W)),Image.LANCZOS);im.save(OUT+f'{i}.webp',quality=qual,method=6)
im.resize((512,int(512*K/W)),Image.BOX).save(OUT+f'{i}s.webp',quality=88,method=6)
r=lambda q:[round(float(z/amb.mean()),4) for z in q]
json.dump({'n':n,'az':round(az,1),'el':round(el,1),'M':round(float(M/amb.mean()),4),'amb':r(amb),'hor':r(hor),'glow':r(gl),'zen':r(zen),'v':round(K/(H/2),5)},open(f'/tmp/neva/sky/{i}.json','w'))
print(open(f'/tmp/neva/sky/{i}.json').read(),os.path.getsize(OUT+f'{i}.webp')//1024,'КБ',im.size)
