#!/bin/bash
# Свет только для изменённого куска улицы: tools/bake_part.sh ЛУЧЕЙ КОРОБКА ОТ ХВОСТ
#   КОРОБКА — x0,x1,y0,y1,z0,z1; ОТ — первая вершина куска, ХВОСТ — сколько вершин после него не менялось.
#   Всё до ОТ и хвост берётся из старого light.webp байт в байт, зонды — новые только внутри коробки.
#   Троицкий мост: tools/bake_part.sh 64 2500,1e9,-1e9,1e9,-1e9,1e9 2370048 11227
set -e;cd "$(dirname "$0")";T=${TMPDIR:-/tmp}/neva-bake;mkdir -p "$T";g++ -O3 -march=native -ffast-math -pthread -std=c++17 bake.cpp -o "$T/bake";S="$T/scene_p.bin";L="$T/light_p.bin";node dump.mjs "$S";time BOX="$2" "$T/bake" "$S" "$L" "$1"
python3 - "$L" "$S" ../game/assets "$2" "$3" "$4" <<'E'
import sys,json,subprocess,os,tempfile,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
L,S,D,box,a,tail=sys.argv[1:7];a=int(a);tail=int(tail);box=[float(v) for v in box.split(',')];t=tempfile.mkdtemp()
subprocess.run([sys.executable,'pack.py',L,t,S+'.n0','new'],check=True)
def rd(p):
    j=json.load(open(p+'.json'));im=np.array(Image.open(p+'.webp').convert('RGB'));h=j['h'];return j,im[:h].reshape(-1,3),im[h:].reshape(-1,3)
O,oa,ob=rd(D+'/light');N,na,nb=rd(t+'/new');n,m=N['n'],O['n'];assert O['max']==N['max'] and len(O['p'])==len(N['p']),'набор зондов другой: нужен полный пересчёт'
for x,y in((na,oa),(nb,ob)):
    x[:a]=y[:a]
    if tail:x[n-tail:n]=y[m-tail:m]
W=2048;f=open(S,'rb');h=[int(v) for v in np.frombuffer(f.read(16),np.uint32)];f.seek(16+h[0]*36+h[1]*12+h[2]*32);P=np.frombuffer(f.read(h[3]*12),np.float32).reshape(-1,3);assert os.path.getsize(S)==f.tell()+h[0]
im=np.concatenate([na.reshape(-1,W,3),nb.reshape(-1,W,3)])
k=0
for i,p in enumerate(P):
    if all(box[2*c]<=p[c]<=box[2*c+1] for c in range(3)):k+=1
    else:N['p'][i]=O['p'][i]
Image.fromarray(im).save(D+'/light.webp',lossless=True,quality=60,method=4);json.dump(N,open(D+'/light.json','w'),separators=(',',':'));print('вершин',n,'было',m,'новых зондов',k,'из',len(P))
E
