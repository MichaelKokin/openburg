# Гром-камень по фотографии: профиль сбоку, сколы плоскостями, буквы из бронзы. Потом упаковка всадника и камня.
import bpy,math,sys,base64,json,numpy as np,bmesh,struct
from mathutils import Vector,noise
from mathutils.bvhtree import BVHTree
from shapely.geometry import Polygon,Point
import shapely
S='/tmp/neva/'
H=5.0
top=[(6.85,-1),(6.8,.35),(6.62,.95),(6.0,1.72),(4.75,2.35),(3.75,2.62),(3.3,2.72),(3.16,3.0),(3.22,3.25),(3.65,3.62),(3.98,4.05),(4.12,4.72),(3.55,5.12),(2.5,5.47),(1.6,5.3),(.55,5.02),(-.6,4.86),(-1.45,4.2),(-2.3,3.35),(-3.2,2.25),(-4.3,1.15),(-5.05,.75),(-5.35,.3),(-5.4,-1)]
P=Polygon(top);st=.09
Y=np.arange(-6,7.6,st);Z=np.arange(-.35,6,st);X=np.arange(-4.1,4.2,st)
ax=np.abs(X)
dz=np.interp(ax,[0,.75,1.25,1.8,2.4,2.9,3.3,3.8],[0,.05,.38,1.25,2.5,3.6,4.8,7])   # как опускается верх к бокам
sy=np.interp(ax,[0,1,2,3,3.8],[1,.985,.93,.82,.55])
YY,ZZ=np.meshgrid(Y,Z,indexing='ij');F=np.zeros((len(X),len(Y),len(Z)),np.float32)
bd=P.boundary
for i in range(len(X)):
    pts=shapely.points(YY/sy[i],np.maximum(ZZ,.0)+dz[i]);d=shapely.distance(bd,pts);ins=shapely.contains(P,pts);F[i]=np.where(ins,-d,d)
rs=np.random.default_rng(11)
G=np.stack(np.meshgrid(X,Y,Z,indexing='ij'),-1)
# крупные волны
def nz(p,f,o):return noise.noise(Vector((p[0]*f+o,p[1]*f,p[2]*f)))
near=np.abs(F)<.55;ix=np.argwhere(near);q=G[near];n1=np.array([nz(p,.42,3)*.30+nz(p,1.1,9)*.12+nz(p,3.1,1)*.035 for p in q]);F[near]+=n1
# сколы
C0=np.array([0,.6,2.2])
for n_,d in [((-.93,-.05,.36),2.42),((-.80,-.52,.30),2.75),((-.86,.42,.28),2.95),((.92,.10,.38),2.45),((.80,-.50,.32),2.75),((.84,.45,.30),2.95),((-.55,-.72,.42),3.55),((.5,-.75,.43),3.6),((-.62,.60,.50),4.15),((.60,.62,.50),4.2),((-.45,.88,.15),5.35),((.4,.9,.18),5.4)]:
    n_=np.array(n_)/np.linalg.norm(n_);w=(G-C0)@n_-d
    m=np.abs(w)<.7;F=np.maximum(F,w*.9)
# линия склейки глыб спереди — неглубокая борозда
yy=G[...,1];zz=G[...,2];seam=np.interp(zz,[0,1.2,2.0,2.45,2.75],[-.4,.25,.75,1.9,3.3]);F+=.09*np.exp(-((yy-seam)/.15)**2)*(zz<2.8)*(np.abs(F)<.4)
near=np.abs(F)<.3;q=G[near];F[near]+=np.array([nz(p,1.7,5)*.07+nz(p,4.2,2)*.03 for p in q])
F[:,:,0]=1
# сетка по полю (surface nets)
sg=F<0;nx,ny,nz_=F.shape
cs=np.zeros((nx-1,ny-1,nz_-1),int)
for a in(0,1):
    for b in(0,1):
        for c in(0,1):cs+=sg[a:nx-1+a,b:ny-1+b,c:nz_-1+c]
act=(cs>0)&(cs<8);idx=-np.ones(act.shape,int);cells=np.argwhere(act);idx[act]=np.arange(len(cells))
acc=np.zeros((len(cells),3));cnt=np.zeros(len(cells))
E=[((0,0,0),(1,0,0)),((0,1,0),(1,1,0)),((0,0,1),(1,0,1)),((0,1,1),(1,1,1)),((0,0,0),(0,1,0)),((1,0,0),(1,1,0)),((0,0,1),(0,1,1)),((1,0,1),(1,1,1)),((0,0,0),(0,0,1)),((1,0,0),(1,0,1)),((0,1,0),(0,1,1)),((1,1,0),(1,1,1))]
for a,b in E:
    A=cells+a;B=cells+b;fa=F[A[:,0],A[:,1],A[:,2]];fb=F[B[:,0],B[:,1],B[:,2]];m=(fa<0)!=(fb<0);t=np.where(m,fa/np.where(fa==fb,1,fa-fb),0)[:,None];acc+=np.where(m[:,None],A+(B-A)*t,0);cnt+=m
V=acc/cnt[:,None]*st+[X[0],Y[0],Z[0]];Q=[]
for ax_ in range(3):
    o=[0,0,0];o[ax_]=1;A=np.argwhere(sg[:-1 if ax_==0 else None,:-1 if ax_==1 else None,:-1 if ax_==2 else None]!=sg[1 if ax_==0 else 0:,1 if ax_==1 else 0:,1 if ax_==2 else 0:])
    u,v=[(1,2),(2,0),(0,1)][ax_]
    for p in A:
        if p[u]<1 or p[v]<1 or p[u]>=F.shape[u]-1 or p[v]>=F.shape[v]-1:continue
        c=[]
        for du,dv in((-1,-1),(0,-1),(0,0),(-1,0)):
            k=p.copy();k[u]+=du;k[v]+=dv;c.append(idx[tuple(k)])
        if min(c)<0:continue
        Q.append(c if sg[tuple(p)] else c[::-1])
bpy.ops.wm.open_mainfile(filepath=S+'hs/rider1.blend');C=bpy.context;SC=C.scene
for o in list(bpy.data.objects):
    if o.name!='bronze':bpy.data.objects.remove(o,do_unlink=True)
br=bpy.data.objects['bronze']
def act_(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);C.view_layer.objects.active=o
def dec(o,n):
    act_(o);m=o.modifiers.new('t','TRIANGULATE');bpy.ops.object.modifier_apply(modifier='t');m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,n/len(o.data.polygons));bpy.ops.object.modifier_apply(modifier='d');print(o.name,len(o.data.polygons),len(o.data.vertices))
me=bpy.data.meshes.new('rock');me.from_pydata(V.tolist(),[],Q);me.update();ro=bpy.data.objects.new('rock',me);SC.collection.objects.link(ro);act_(ro);m=ro.modifiers.new('sm','SMOOTH');m.factor=.5;m.iterations=2;bpy.ops.object.modifier_apply(modifier='sm');dec(ro,15000)
tr=BVHTree.FromObject(ro,C.evaluated_depsgraph_get())
def hz(x,y):r=tr.ray_cast(Vector((x,y,9)),Vector((0,0,-1)));return r[0].z if r[0] else 0
print('верх камня',[(y,round(hz(0,y),2)) for y in(2.4,1,.6,0,-.6,-1)])
hv=np.array([v.co[:] for v in br.data.vertices]);lo=hv[hv[:,2]<.12];print('низ коня',lo.min(0).round(2),lo.max(0).round(2))
ZH=5.0
KS=1.2
for v in br.data.vertices:v.co=Vector((v.co.x*KS,v.co.y*KS-.1,v.co.z*KS+ZH-.02))
# змея лежит на камне
import random
cu=bpy.data.curves.new('sn','CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=2;s=cu.splines.new('POLY');N=60;s.points.add(N-1)
for k in range(N):
    t=k/(N-1);y=-2.1+t*2.4;x=.7*math.sin(t*8.5)*(1-.25*t)-.1;z=hz(x,y)+.05+(.42*((t-.88)/.12)**1.2 if t>.88 else 0);s.points[k].co=(x,y,z,1);s.points[k].radius=(.015+.08*min(1,t*2.4))*(1 if t<.93 else 1.3 if t<.98 else .6)
sn=bpy.data.objects.new('snake',cu);SC.collection.objects.link(sn);act_(sn);bpy.ops.object.convert(target='MESH');sn=C.object
F1=bpy.data.fonts.load(S+'hs/font/CormorantSC-Bold.ttf')
def text(side,rows):
    out=[]
    for body,size,y0,z0,tl in rows:
        c=bpy.data.curves.new('tx','FONT');c.body=body;c.font=F1;c.size=size;c.extrude=0;c.offset=.004;c.align_x='LEFT';c.resolution_u=2;o=bpy.data.objects.new('tx',c);SC.collection.objects.link(o);act_(o);bpy.ops.object.convert(target='MESH');o=C.object
        m=o.modifiers.new('t','TRIANGULATE');bpy.ops.object.modifier_apply(modifier='t')
        bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>.2],cuts=1);r=bmesh.ops.extrude_face_region(bm,geom=bm.faces[:]);up=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]
        us=set(up)
        for v in bm.verts:
            a,b=v.co.x,v.co.y;y=y0-side*a*math.cos(tl)*1;z=z0+b*math.cos(tl)-a*math.sin(tl);yy=y0-a if side>0 else y0+a
            h_=tr.ray_cast(Vector((-9 if side>0 else 9,yy,z)),Vector((side,0,0)));x=h_[0].x if h_[0] else 0
            v.co=Vector((x-side*(.055 if v in us else -.02),yy,z))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(o.data);bm.free();out.append(o)
    return out
tl=math.radians(8)
T=text(1,[('PETRO',.50,.62,3.93,tl),('primo',.36,-.86,3.76,tl),('CATHARINA',.50,1.25,3.42,tl),('secunda',.34,-1.05,3.12,tl),('MDCCLXXXII',.33,.45,2.92,tl)])
T+=text(-1,[('ПЕТРУ',.50,-.95,3.80,-tl),('перьвому',.36,.62,4.0,-tl),('ЕКАТЕРИНА',.50,-1.65,3.2,-tl),('вторая',.34,1.1,3.57,-tl),('лѣта 1782',.33,-.6,2.92,-tl)])
dec(br,40000)
act_(sn);
for o in[br]+T:o.select_set(True)
bpy.ops.object.select_all(action='DESELECT')
for o in[sn]+T:o.select_set(True)
C.view_layer.objects.active=sn;bpy.ops.object.join();sn.name='letters';act_(sn);m=sn.modifiers.new('t','TRIANGULATE');bpy.ops.object.modifier_apply(modifier='t');print('буквы',len(sn.data.polygons))
bpy.ops.wm.save_as_mainfile(filepath=S+'hs/mon.blend')
out=b'';info=[]
for o,ang in((br,180),(ro,38),(sn,30)):
    me=o.data;me.calc_loop_triangles();P_=np.array([v.co[:] for v in me.vertices]);T_=np.array([t.vertices[:] for t in me.loop_triangles]);fn=np.array([t.normal[:] for t in me.loop_triangles]);ar=np.array([t.area for t in me.loop_triangles])
    keep=ar>1e-8;T_=T_[keep];fn=fn[keep];ar=ar[keep]
    vf=[[] for _ in P_]
    for i,t in enumerate(T_):
        for k in t:vf[k].append(i)
    ca=math.cos(math.radians(ang));mp={};PV=[];NV=[];I=[]
    for i,t in enumerate(T_):
        for k in t:
            f=vf[k]
            if ang<180:f=[j for j in f if fn[j]@fn[i]>ca]
            n=(fn[f]*ar[f][:,None]).sum(0);n/=np.linalg.norm(n)+1e-9;key=(k,)+tuple((n*24).round().astype(int))
            if key not in mp:mp[key]=len(PV);PV.append(P_[k]);NV.append(n)
            I.append(mp[key])
    PV=np.array(PV);NV=np.array(NV);print(o.name,'вершин',len(PV),'тр',len(T_),PV.min(0).round(2),PV.max(0).round(2));assert len(PV)<65536
    # y вперёд, z вверх → в игре: −z вперёд, y вверх
    G_=np.column_stack([PV[:,0],PV[:,2],-PV[:,1]]);GN=np.column_stack([NV[:,0],NV[:,2],-NV[:,1]])
    a=(G_*3000).round().astype('<i2').tobytes();a+=b'\0'*(-len(a)%4);b=(GN*127).round().astype('i1').tobytes();b+=b'\0'*(-len(b)%4);c=np.array(I,'<u2').tobytes();c+=b'\0'*(-len(c)%4);out+=struct.pack('<II',len(PV),len(I))+a+b+c
open('../../game/js/rider_data.js','w').write('// Медный всадник и Гром-камень: конь — Poly Haven (CC0), седок — Microsoft Rocketbox (MIT). Собрано tools/rider.py\nexport default "'+base64.b64encode(out).decode()+'";\n');print('размер',len(out)//1024,'КБ')
