# Упаковка света в картинку (вершина = пиксель) и зондов в json
import sys,json,numpy as np
from PIL import Image
raw=open(sys.argv[1],'rb').read();n,p=np.frombuffer(raw[:8],np.uint32);a=np.frombuffer(raw[8:8+n*20],np.float32).reshape(n,5);pr=np.frombuffer(raw[8+n*20:],np.float32).reshape(p,6,5)
NM=sys.argv[4] if len(sys.argv)>4 else 'light';MAX=8.0;enc=lambda v,m:np.clip(np.power(np.clip(v/m,0,1),1/2.2)*255+.5,0,255).astype(np.uint8)
W=2048;H=(n+W-1)//W;im=np.zeros((H*2,W,3),np.uint8);f=np.zeros((H*W,3),np.uint8);f[:n]=enc(a[:,:3],MAX);im[:H]=f.reshape(H,W,3);f[:]=0;f[:n,0]=enc(a[:,3],1.0);f[:n,1]=enc(a[:,4],MAX);im[H:]=f.reshape(H,W,3)
Image.fromarray(im).save(sys.argv[2]+'/'+NM+'.webp',lossless=True,quality=60,method=4)
json.dump({'n':int(n),'n0':int(open(sys.argv[3]).read()),'h':int(H),'max':MAX,'p':[[round(float(x),3) for x in q.reshape(-1)] for q in pr]},open(sys.argv[2]+'/'+NM+'.json','w'),separators=(',',':'))
print('вершин',n,'яркость медиана',np.median(a[:,:3]),'99%',np.percentile(a[:,:3],99),'небо 99%',np.percentile(a[:,3],99))
