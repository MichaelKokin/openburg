# Сборка памятника: конь с седоком на камне, змея, надписи; потёртость и впадины на каждую точку; упаковка в rider_data.js
import bpy,bmesh,math,struct,base64,sys,numpy as np
from mathutils import Vector,noise as NZ
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
B='/tmp/neva/bl/';OUT=sys.argv[sys.argv.index('--')+1]
NH,NM,NG=19300,25300,9500
bpy.ops.wm.open_mainfile(filepath=B+'kamen.blend');C=bpy.context;SC=C.scene;ro=bpy.data.objects['rock']
with bpy.data.libraries.load(B+'sedok.blend') as(f,t):t.objects=['horse','man','headp']
P3=[bpy.data.objects[n] for n in('horse','man','headp')]
for o in P3:SC.collection.objects.link(o)
def act(o):bpy.ops.object.select_all(action='DESELECT');o.select_set(True);C.view_layer.objects.active=o
def co(o):a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',a);return a.reshape(-1,3)
def nr(o):a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('normal',a);return a.reshape(-1,3)
def tri(o):o.data.calc_loop_triangles();a=np.empty(len(o.data.loop_triangles)*3,int);o.data.loop_triangles.foreach_get('vertices',a);return a.reshape(-1,3)
def bvh(o):return BVHTree.FromPolygons([Vector(q) for q in co(o)],[p.vertices[:] for p in o.data.polygons])
tr=bvh(ro)
def hz(x,y):
    h=tr.ray_cast(Vector((x,y,9)),Vector((0,0,-1)));return h[0].z if h[0] else 0
KS=1.2;hp=co(P3[0]);Q=np.column_stack([hp[:,0]*KS,hp[:,1]*KS-.1,hp[:,2]*KS]);low=Q[(np.abs(hp[:,2])<.20)&(hp[:,1]>.05)]
# копыта: у каждой опоры своя высота камня
from scipy.cluster.vq import kmeans2
np.random.seed(1);ce,lb=kmeans2(low[:,:2],2,minit='++');dz=[]
for k in range(2):
    g=low[lb==k];i=np.argmin(g[:,2]);dz.append(hz(*g[i,:2])-g[i,2]);print('опора',g[i].round(2),'камень',round(hz(*g[i,:2]),2),'точек',len(g))
D=float(np.mean(dz))-.03;print('поднять на',round(D,3),np.round(dz,3))
for o in P3:
    p=co(o);p=np.column_stack([p[:,0]*KS,p[:,1]*KS-.1,p[:,2]*KS+D]);o.data.vertices.foreach_set('co',p.ravel());o.data.update()
# ── впадины и выпуклости по густой сетке ──
import scipy.sparse as sp
def lap(P,E,it):
    n=len(P);A=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();W=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    for _ in range(it):P=P+(W@P-P)*.7
    return P
def cav(o):
    P=co(o);N=nr(o);E=np.empty(len(o.data.edges)*2,int);o.data.edges.foreach_get('vertices',E);E=E.reshape(-1,2);el=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1).mean();k=0
    for r_,w in((.030,.55),(.085,.45)):
        it=int(max(2,(r_/el)**2*1.4));d=((P-lap(P,E,it))*N).sum(1);k=k+w*np.clip(d/(np.percentile(np.abs(d),88)+1e-9),-1,1)
    return k
KV=[cav(o) for o in P3];hi=[(co(o),k) for o,k in zip(P3,KV)]
for o,n in zip(P3,(NH,NM,NG)):
    act(o);m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,n/(2*len(o.data.polygons) if len(o.data.polygons[0].vertices)==4 else len(o.data.polygons)));m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d');print(o.name,len(o.data.vertices),len(o.data.polygons))
bpy.ops.object.select_all(action='DESELECT')
for o in P3:o.select_set(True)
C.view_layer.objects.active=P3[0];bpy.ops.object.join();br=P3[0];br.name='bronze'
# ── змея ──
cu=bpy.data.curves.new('sn','CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=2;s=cu.splines.new('POLY');N=64;s.points.add(N-1);tail=low[low[:,1]<low[:,1].min()+.12].mean(0);print('хвост',tail.round(2))
for k in range(N):
    t=k/(N-1);y=-2.35+t*2.5;x=.62*math.sin(t*8.2)*(1-.25*t)-.08;z=hz(x,y)+.045+(.40*((t-.88)/.12)**1.2 if t>.88 else 0);s.points[k].co=(x,y,z,1);s.points[k].radius=(.014+.075*min(1,t*2.4))*(1 if t<.93 else 1.35 if t<.98 else .6)
sn=bpy.data.objects.new('snake',cu);SC.collection.objects.link(sn);act(sn);bpy.ops.object.convert(target='MESH');sn=C.object
# ── надписи: плоские литые буквы, высота прописных .21 м ──
F1=bpy.data.fonts.load(B+'garamond.ttf');CAP=.65;T=[]
def word(body,h,sp_):
    out=[];x=0
    for ch in body:
        if ch==' ':x+=h*.5;continue
        c=bpy.data.curves.new('tx','FONT');c.body=ch;c.font=F1;c.size=h/CAP;c.extrude=0;c.offset=h*.012;c.resolution_u=1;o=bpy.data.objects.new('tx',c);SC.collection.objects.link(o);act(o);bpy.ops.object.convert(target='MESH');o=C.object;p=co(o);w0,w1=p[:,0].min(),p[:,0].max();p[:,0]+=x-w0;o.data.vertices.foreach_set('co',p.ravel());o.data.update();out.append(o);x+=w1-w0+h*sp_
    return out,x-h*sp_
def line(side,yc,z0,tl,ws,gap):# слова одной строки по середине yc
    W=[word(b,h,.17) for b,h in ws];tot=sum(w for _,w in W)+gap*(len(W)-1);a0=-tot/2
    for (os_,w),(b,h) in zip(W,ws):
        for o in os_:
            m=o.modifiers.new('t','TRIANGULATE');bpy.ops.object.select_all(action='DESELECT');C.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='t')
            bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=h*.022);bmesh.ops.dissolve_limit(bm,angle_limit=math.radians(4),verts=bm.verts[:],edges=[e for e in bm.edges if not e.is_boundary]);bmesh.ops.triangulate(bm,faces=bm.faces[:])
            pts=[]
            for v in bm.verts:
                a=a0+v.co.x;yy=yc-side*(a*math.cos(tl)+v.co.y*math.sin(tl)*side*0);z=z0+(v.co.y-CAP*0)*NRM[2]-side*a*math.sin(tl)*side;pts.append((v,yy,z))
            xs=[]
            for v,yy,z in pts:
                q=tr.ray_cast(Vector((-9*side,yy,z)),Vector((side,0,0)));xs.append(q[0].x*side if q[0] else 0)
            # общая плоскость буквы: наклон стены, вынос по самой высокой точке камня
            sl=NRM[2]/NRM[0];zz=[z for _,_,z in pts];zm=sum(zz)/len(zz);b0=min(xs_+(zm-z)*sl for xs_,(_,_,z) in zip(xs,pts))
            r=bmesh.ops.extrude_face_region(bm,geom=bm.faces[:]);us={g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)}
            low_=[v for v,_,_ in pts];kd=KDTree(len(pts));[kd.insert(Vector((v.co.x,v.co.y,0)),i) for i,(v,_,_) in enumerate(pts)];kd.balance()
            new={}
            for v in bm.verts:
                i=kd.find(Vector((v.co.x,v.co.y,0)))[1];_,yy,z=pts[i];x=b0-(zm-z)*sl;new[v]=Vector((side*(x-(.040 if v in us else -.045)),yy,z))
            for v,c_ in new.items():v.co=c_
            bmesh.ops.delete(bm,geom=[f for f in bm.faces if all(v not in us for v in f.verts)],context='FACES_ONLY');bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
            # лицо буквы должно смотреть наружу
            f=max(bm.faces,key=lambda f:f.calc_area() if all(v in us for v in f.verts) else 0)
            if f.normal.x*side>0:bmesh.ops.reverse_faces(bm,faces=bm.faces[:])
            bm.to_mesh(o.data);bm.free();T.append(o)
        a0+=w+gap
NRM=(.425,0,.905);NRM=(.905,0,.905);sl_=.425/.905;NRM=(1.0,0,.905)
import types
NRM=(.905/.425*.905,0,.905)   # наклон боковой плоскости: на метр вверх — .47 м внутрь
tl=math.radians(5);H=.24
for sd,(a_,b_,c_,d_,e_) in((1,('PETRO','PRIMO','CATHARINA','SECUNDA','MDCCLXXXII')),(-1,('ПЕТРУ','ПЕРЬВОМУ','ЕКАТЕРИНА','ВТОРАЯ','ЛѢТА 1782'))):
    line(sd,.55,4.19,sd*tl,[(a_,H),(b_,H*.67)],.22);line(sd,.50,3.75,sd*tl,[(c_,H),(d_,H*.67)],.24);line(sd,.50,3.39,sd*tl,[(e_,H*.69)],0)
bpy.ops.object.select_all(action='DESELECT')
for o in[sn]+T:o.select_set(True)
C.view_layer.objects.active=sn;bpy.ops.object.join();sn.name='letters';act(sn);m=sn.modifiers.new('t','TRIANGULATE');bpy.ops.object.modifier_apply(modifier='t');print('буквы',len(sn.data.polygons))
bpy.ops.wm.save_as_mainfile(filepath=B+'mon2.blend')
# ── затенение впадин: лучи по полусфере ──
rs=np.random.default_rng(5);DR=rs.normal(size=(40,3));DR/=np.linalg.norm(DR,axis=1,keepdims=True)
tb=bvh(br)
def ao(P,N,trees,R):
    o=np.zeros(len(P))
    for i,(p,n) in enumerate(zip(P,N)):
        s=0;w=0;p0=Vector(p+n*.006)
        for d in DR:
            c=d@n
            if c<0:d=-d;c=-c
            if c<.12:continue
            w+=c;v=Vector(d)
            for t,r in trees:
                h=t.ray_cast(p0,v,r)
                if h[0]:s+=c*(1-h[3]/r);break
        o[i]=1-s/w if w else 1
    return o
out=b'';kd=KDTree(sum(len(p) for p,_ in hi));allk=np.concatenate([k for _,k in hi]);[kd.insert(Vector(q),i) for i,q in enumerate(np.concatenate([p for p,_ in hi]))];kd.balance()
own=np.empty(len(ro.data.vertices));ro.data.attributes['own'].data.foreach_get('value',own);sd=np.empty(len(ro.data.vertices));ro.data.attributes['sd'].data.foreach_get('value',sd)
for o,ang in((br,180),(ro,27),(sn,30)):
    P_=co(o);T_=tri(o);e1=P_[T_[:,1]]-P_[T_[:,0]];e2=P_[T_[:,2]]-P_[T_[:,0]];fn=np.cross(e1,e2);ar=np.linalg.norm(fn,axis=1);keep=ar>1e-8;T_=T_[keep];fn=fn[keep]/ar[keep][:,None];ar=ar[keep]
    vf=[[] for _ in P_]
    for i,t in enumerate(T_):
        for k in t:vf[k].append(i)
    ca=math.cos(math.radians(ang));mp={};PV=[];NV=[];I=[];SRC=[]
    for i,t in enumerate(T_):
        for k in t:
            f=vf[k]
            if ang<180:f=[j for j in f if fn[j]@fn[i]>ca]
            n=(fn[f]*ar[f][:,None]).sum(0);n/=np.linalg.norm(n)+1e-9;key=(k,)+tuple((n*(24 if ang<180 else 1)).round().astype(int) if ang<180 else (0,0,0))
            if key not in mp:mp[key]=len(PV);PV.append(P_[k]);NV.append(n);SRC.append(k)
            I.append(mp[key])
    PV=np.array(PV);NV=np.array(NV);SRC=np.array(SRC)
    if o is br:
        a=ao(PV,NV,[(tb,.42)],.42);k=np.array([allk[kd.find(Vector(p))[1]] for p in PV]);K=np.clip((.5+.5*k)*.55+a*.45-(1-a)*.35,0,1);print('потёртость',np.percentile(K,[5,25,50,75,95]).round(2),'тень',np.percentile(a,[5,50,95]).round(2))
    elif o is ro:
        a=ao(PV,NV,[(tr,1.5)],1.5);K=np.clip(a*np.clip(.60+sd[SRC]/.17*.40,.60,1),0,1);K=np.round(K*84)/255+own[SRC].astype(int)*85/255.
    else:K=np.where(PV[:,2]>9,1,.7)
    print(o.name,'вершин',len(PV),'тр',len(T_),PV.min(0).round(2),PV.max(0).round(2));assert len(PV)<65536
    G_=np.column_stack([PV[:,0],PV[:,2],-PV[:,1]]);GN=np.column_stack([NV[:,0],NV[:,2],-NV[:,1]]);pad=lambda b:b+b'\0'*(-len(b)%4)
    out+=struct.pack('<II',len(PV),len(I))+pad((G_*3000).round().astype('<i2').tobytes())+pad((GN*127).round().astype('i1').tobytes())+pad(np.array(I,'<u2').tobytes())+pad((K*255).round().astype('u1').tobytes())
open(OUT,'w').write('// Медный всадник и Гром-камень: конь — Poly Haven (CC0), седок — Microsoft Rocketbox (MIT). Лепка: tools/src/rider_*.py\n// три сетки подряд: число точек и углов, места ×3000, нормали ×127, углы, потёртость (у камня ещё и номер глыбы)\nexport default "'+base64.b64encode(out).decode()+'";\n');print('размер',len(out)//1024,'КБ')
