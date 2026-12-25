# затенение складок: сколько неба видит каждая вершина (в позе покоя)
import bpy,sys,glob,os
import numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
S='/tmp/neva/';rng=np.random.default_rng(5);D=rng.normal(size=(56,3));D/=np.linalg.norm(D,axis=1,keepdims=True)
for f in sys.argv[sys.argv.index('--')+1:]:
    z=np.load(f);P=z['P'];N=np.nan_to_num(z['N'],nan=0.);T=np.concatenate([z['t1'].reshape(-1,3),z['t0'].reshape(-1,3)]).astype(int);nh=len(z['t2'])
    bv=BVHTree.FromPolygons([tuple(p) for p in P],[tuple(t) for t in T]);o=np.zeros(len(P));cache={}
    for i in range(len(P)):
        k=(tuple(np.round(P[i],2)),tuple(np.round(N[i],1)))
        if k in cache:o[i]=cache[k];continue
        n=N[i];s=0;w=0;q=Vector(P[i]+n*.35)
        for d in D:
            c=d@n
            if c<0:d=-d;c=-c
            if c<.08:continue
            w+=c;h=bv.ray_cast(q,Vector(d),45.)
            if h[0] is None:s+=c
            else:s+=c*min(1,h[3]/45.)**1.5*.8
        o[i]=cache[k]=s/max(w,1e-6)
    np.save(f[:-4].replace('/folk/','/fao/')+'.npy',o);print('AO',os.path.basename(f),round(o.mean(),2),round(o.min(),2),flush=True)
