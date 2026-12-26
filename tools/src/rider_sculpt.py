# Медный всадник, вторая лепка: грива по ветру вместо шипов, плащ и рубаха в складках, лицо, кудри, венок. y вперёд, z вверх
src=open('/tmp/neva/bl/rider.py').read().split("bpy.ops.wm.save_as_mainfile")[0]
for a,b in(('radians(-11)','radians(-15)'),('SEAT=Vector((0,.05,2.92))','SEAT=Vector((0,.10,2.62))'),('KM=1.72','KM=1.78'),(".62,.62,-.48",".60,.74,-.30"),("-.02,-.22,-.97","-.10,-.10,-.97"),("lx*.02,-.22,-.97","lx*.10,-.10,-.97"),("'L Hand','R Hand'","'L Hand','R Hand','L Forearm','R Forearm'")):
    src=src.replace(a,b)
exec(src)
import random,scipy.sparse as sp;random.seed(4)
from mathutils import noise as NZ
from mathutils.bvhtree import BVHTree
pi=math.pi;V3=Vector;L_=J['L UpperArm'].x>0 and 1 or -1;print('лево',L_)
def lap(o,sel,it,k=1.0):# сгладить выбранные точки, остальные держат край
    me=o.data;n=len(me.vertices);P=np.empty(n*3);me.vertices.foreach_get('co',P);P=P.reshape(-1,3);E=np.array([e.vertices[:] for e in me.edges]);A=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();W=sp.diags(1/np.maximum(A.sum(1).A1 if hasattr(A.sum(1),'A1') else np.asarray(A.sum(1)).ravel(),1))@A
    for _ in range(it):Q=W@P;P[sel]+=(Q[sel]-P[sel])*k
    return P,A
def setco(o,P):o.data.vertices.foreach_set('co',P.ravel());o.data.update()
lerp=lambda a,b,t:a+(b-a)*t
# ── конь: снять «снег», шипы гривы разгладить ──
bm=bmesh.new();bm.from_mesh(h.data);Rt=Matrix.Rotation(TILT,3,'X');bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=Rt@V3((0,0,.05)),plane_no=Rt@V3((0,0,1)),clear_inner=True);_L=lambda z:float(np.interp(z,[-.1,0,.2,.4,.6,.8,.95,1.25,1.62],[.02,.02,-.02,-.12,-.28,-.37,-.46,-.63,-.70]))
bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<1.60 and (v.co.y<_L(v.co.z) or (v.co.z<.78 and v.co.x<-.60))],context='VERTS')   # завиток хвоста с подставки фарфорового коня — долой, хвост свой
bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary]);bmesh.ops.triangulate(bm,faces=bm.faces[:]);bm.to_mesh(h.data);bm.free()
_p=np.array([v.co[:] for v in h.data.vertices]);_w=np.clip((_p[:,1]-1.66)/.40,0,1);_w=_w*_w*(3-2*_w)*np.clip((_p[:,2]-2.48)/.16,0,1);_a=math.radians(19)*_w;_y=_p[:,1]-1.80;_z=_p[:,2]-3.26;_p[:,1]=1.80+_y*np.cos(_a)-_z*np.sin(_a);_p[:,2]=3.26+_y*np.sin(_a)+_z*np.cos(_a);h.data.vertices.foreach_set('co',_p.ravel());h.data.update()
bh=BVHTree.FromPolygons([V3(q) for q in _p],[p.vertices[:] for p in h.data.polygons]);n=len(h.data.vertices);P=np.array([v.co[:] for v in h.data.vertices]);N_=np.array([v.normal[:] for v in h.data.vertices])
th=np.full(n,9.)
for i in range(n):
    if P[i,2]>2.45 and P[i,1]>.2:
        r_=bh.ray_cast(V3(P[i]-N_[i]*.004),V3(-N_[i]),2)
        if r_[0]:th[i]=r_[3]
mzi=np.argmax(np.where(P[:,2]>2.9,P[:,1],-9));MZ=P[mzi];print('морда',MZ.round(2),'верх',P[np.argmax(P[:,2])].round(2))
# середина шеи: от затылка к холке
POLL=np.array([0,MZ[1]-.86,MZ[2]+.42])
nk=np.array([[POLL[1],POLL[2]],[POLL[1]-.42,POLL[2]-.36],[POLL[1]-.70,POLL[2]-.82],[POLL[1]-.86,POLL[2]-1.22]])
d_mz=np.hypot(P[:,1]-MZ[1],P[:,2]-MZ[2])
sel=(th<.17)&(P[:,2]>2.6)&(d_mz>.46)&(P[:,1]>.25)
_,A=lap(h,np.array([0]),0);s=sel.astype(float)
for _ in range(2):s=np.minimum(1,A@s)
sel=np.where((s>0)&(d_mz>.40)&(P[:,2]>2.55))[0];print('шипов точек',len(sel))
Pn,_=lap(h,sel,900);setco(h,Pn)
# мышцы резче: добавить разницу с приглаженным конём
Ps,_=lap(h,np.arange(n),14);d=Pn-Ps;dl=np.linalg.norm(d,axis=1,keepdims=True);w=np.ones(n);w[sel]=.0;w[Pn[:,2]<.9]*=.35;Pn=Pn+d*np.minimum(1,.035/np.maximum(dl,1e-6))*.75*w[:,None];setco(h,Pn)
bh=BVHTree.FromPolygons([V3(q) for q in Pn],[p.vertices[:] for p in h.data.polygons]);bmn=BVHTree.FromPolygons([v.co.copy() for v in r.data.vertices],[p.vertices[:] for p in r.data.polygons])
cx=lambda y_,z_,R=.24:(lambda m_:float(Pn[m_,0].mean()) if m_.sum()>5 else 0.)(np.hypot(Pn[:,1]-y_,Pn[:,2]-z_)<R)
def cast(b,o,d,l=5):
    q=b.ray_cast(V3(o),V3(d).normalized(),l);return q[0]
parts={'h':[h],'m':[r],'g':[]}
def reg(o,k):parts[k].append(o);return o
def mk(nm,v,f,k):
    m=bpy.data.meshes.new(nm);m.from_pydata([tuple(q) for q in v],[],f);m.update();o=bpy.data.objects.new(nm,m);SC.collection.objects.link(o);return reg(o,k)
def tube(P,R_,k,sq=1.0,up=None,seg=8,closed=False):# труба по точкам, сама закрытая с концов; sq — сплющить поперёк
    P=[V3(q) for q in P];n=len(P);R_=R_ if hasattr(R_,'__len__') else [R_]*n;v=[];f=[];ref=V3(up) if up is not None else V3((0,0,1))
    for i in range(n):
        t=(P[(i+1)%n]-P[i-1]) if closed else (P[min(i+1,n-1)]-P[max(i-1,0)]);t.normalize();a=ref-t*ref.dot(t)
        if a.length<1e-3:a=V3((1,0,0))-t*t.x
        a.normalize();b=t.cross(a)
        for j in range(seg):g=j/seg*2*pi;v.append(P[i]+a*(math.cos(g)*R_[i]*sq)+b*(math.sin(g)*R_[i]))
    m=n if closed else n-1
    for i in range(m):
        for j in range(seg):f.append((i*seg+j,i*seg+(j+1)%seg,((i+1)%n)*seg+(j+1)%seg,((i+1)%n)*seg+j))
    if not closed:f.append(tuple(range(seg))[::-1]);f.append(tuple((n-1)*seg+j for j in range(seg)))
    return mk('t',v,f,k)
def ball(p,s,rot,k,seg=10):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2+1,radius=1,location=p,rotation=rot,scale=s);o=C.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);return reg(o,k)
# ── грива: пряди от гребня шеи назад и вниз ──
def crest(t):
    q=t*(len(nk)-1);i=min(int(q),len(nk)-2);c=nk[i]+(nk[i+1]-nk[i])*(q-i);d=nk[min(i+1,len(nk)-1)]-nk[i];d=d/np.hypot(*d);b=V3((0,d[1],-d[0]));b=b if b.y<0 else -b   # наружу от шеи: назад и вверх
    x_=cx(c[0]-b.y*-.02,c[1],.30);o=V3((x_,c[0],c[1]))+b*.75;p=cast(bh,o,-b,1.4);return (p if p else V3((x_,c[0],c[1]))),b,V3((0,d[0],d[1]))
CR=[crest(t)[0]-crest(t)[1]*.03 for t in np.linspace(0,.98,16)];tube(CR,[.05]*3+[.062]*10+[.05]*3,'h',.8)
for i in range(46):
    t=(i+.5)/46;p,b,d=crest(t*.98)
    for sd in(-1,1):
        ln=(.30+.40*math.sin(pi*min(1,t*1.05+.10)))*random.uniform(.78,1.18);wv=random.uniform(0,6);P_=[];R_=[];out=random.uniform(.25,1.0);lat=random.uniform(.35,1.0)
        for j in range(10):
            q=j/9;s_=q*ln;c=p-b*(.02+.13*lat*q**1.3)+V3((sd*(.05+.145*lat)*math.sin(min(1.57,q*2.6)),0,0))+b*(out*.17*math.sin(q*1.45))+d*(s_*.90)+V3((0,-.06*q*q,-.05*q*q))+b*(.018*math.sin(q*9+wv))+V3((.016*sd*math.sin(q*8+wv),0,0))
            P_.append(c);R_.append(.047*(1-.85*q**1.8)*(.8+.4*min(1,q*5)))
        tube(P_,R_,'h',.66,b)
# хвост: длинные пряди от крупа вниз до змеи на камне
TL=[V3((-.05,-.66,1.72)),V3((-.04,-.93,1.63)),V3((-.02,-1.10,1.22)),V3((-.06,-1.04,.60)),V3((-.13,-1.08,.02)),V3((-.12,-1.36,-.70))]
def tl_(t):
    q=t*(len(TL)-1);i=min(int(q),len(TL)-2);f=q-i;a_,b_,c_,d_=TL[max(0,i-1)],TL[i],TL[i+1],TL[min(len(TL)-1,i+2)];return .5*((b_*2)+(c_-a_)*f+(a_*2-b_*5+c_*4-d_)*f*f+(b_*3-a_-c_*3+d_)*f*f*f)
for i in range(38):
    g=random.uniform(0,2*pi);ro_=math.sqrt(random.random());wv=random.uniform(0,6);e_=random.uniform(.72,1.0);P_=[];R_=[]
    for j in range(13):
        q=j/12*e_;w_=.065+.165*math.sin(pi*min(1,q*.92+.05))**.8*(1-.30*q);P_.append(tl_(q)+V3((math.cos(g)*ro_*w_+(.015+.045*q)*math.sin(q*8.5+wv*.35+i*.4),math.sin(g)*ro_*w_*.9+(.012+.040*q)*math.sin(q*7+wv*.4+i*.7),0)));R_.append(.050*(1-.78*(j/12)**2)*(.8+.4*min(1,q*6)))
    tube(P_,R_,'h',.7,(math.cos(g),math.sin(g),0))
# уши и чёлка
for sd in(-1,1):
    PX=cx(POLL[1]+.05,POLL[2]-.08,.2);e=V3((PX+sd*.105,POLL[1]+.045,POLL[2]));q=cast(bh,e+V3((0,0,.6)),(0,0,-1),1.5);q=q or e;tube([q+V3((0,0,-.05)),q+V3((sd*.012,.015,.05)),q+V3((sd*.026,.035,.13)),q+V3((sd*.018,.065,.21)),q+V3((sd*.002,.085,.265))],[.045,.056,.054,.034,.008],'h',.55,(sd,.4,0))
for i in range(7):
    x_=(i-3)*.03;q=cast(bh,V3((PX+x_,POLL[1]+.10,POLL[2]+.6)),(0,0,-1),1.5) or V3((PX+x_,POLL[1]+.1,POLL[2]));fw=V3((x_*1.4+(MZ[0]-PX)*.4,.26,-.17-.03*abs(i-3)));tube([q+V3((0,-.05,-.01)),q+fw*.33+V3((0,0,.075)),q+fw*.72+V3((.01*(-1)**i,0,.055)),q+fw+V3((.03*(-1)**i,0,-.02))],[.03,.034,.026,.006],'h',.7)
# глаза коня: веко валиком
for sd in(-1,1):
    EX=lerp(PX,MZ[0],.36);e=V3((EX+sd*.6,MZ[1]-.43,MZ[2]+.40));q=cast(bh,e,(-sd,0,0),1)
    if q:ball(q+V3((-sd*.008,0,0)),(.030,.045,.036),(0,0,0),'h');tube([q+V3((sd*.004,-.075,-.004)),q+V3((sd*.018,-.02,.048)),q+V3((sd*.012,.055,.022))],[.012,.021,.010],'h')
# уздечка, поводья, нагрудный ремень
def ring(b,c,ax_,R=.9,m=26,up=None):
    c=V3(c);ax_=V3(ax_).normalized();u=ax_.orthogonal().normalized();w_=ax_.cross(u);O=[]
    for i in range(m):
        g=i/m*2*pi;dd=u*math.cos(g)+w_*math.sin(g);q=cast(b,c,dd,R);O.append(q+dd*.004 if q else None)
    return [q for q in O if q]
fd=V3((MZ[0]-PX,MZ[1]-POLL[1],MZ[2]-POLL[2])).normalized()
for s_ in(.60,.90):
    c=V3((PX,POLL[1],POLL[2]))+fd*s_*.86+V3((0,-.05,-.09));O=ring(bh,c,fd,.5)
    if len(O)>16:tube([q+(q-c).normalized()*.004 for q in O],.020,'h',closed=True)
bit=V3(MZ)+V3((-MZ[0],-.17,-.045));LH=J['L Hand']
for sx in(-1,1):
    q=cast(bh,bit+V3((sx*.5,0,0)),(-sx,0,0),1) or bit;ball(q,(.02,.045,.045),(0,0,0),'h');B=LH+V3((.03*sx,.10,-.01));tube([q.lerp(B,t)+V3((sx*.15*math.sin(t*pi),0,-.15*math.sin(t*pi))) for t in np.linspace(0,1,14)],  .025,'h')
O=ring(bh,V3((cx(nk[3][0]+.3,nk[3][1]-.1),nk[3][0]+.30,nk[3][1]-.10)),V3((0,.62,.60)),1.0,34)
if len(O)>24:tube(O,.030,'h',closed=True)
# ── медвежья шкура под седоком ──
bm=bmesh.new();bm.from_mesh(h.data);keep=[]
for f_ in list(bm.faces):
    c=f_.calc_center_median();e=.13*NZ.noise(c*5)+.05*NZ.noise(c*13);ok=-.98+e<c.y<.42+e and c.z>1.72+e*2 and f_.normal.z>-.35 and c.z<3.3
    if not ok:keep.append(f_)
bmesh.ops.delete(bm,geom=keep,context='FACES');bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=1,use_grid_fill=True);bm.normal_update()
for v in bm.verts:v.co+=v.normal*(.050+.040*NZ.noise(v.co*V3((9,9,4)) )+.026*NZ.noise(v.co*22))
m=bpy.data.meshes.new('skin');bm.to_mesh(m);bm.free();o=bpy.data.objects.new('skin',m);SC.collection.objects.link(o);act(o);md=o.modifiers.new('s','SOLIDIFY');md.thickness=.09;md.offset=0;bpy.ops.object.modifier_apply(modifier='s');reg(o,'h')
# ── плащ: от плеч назад на круп, глубокие складки ──
LS,RS=J['L UpperArm'],J['R UpperArm'];S0=(LS+RS)/2;wa=(LS-RS).length/2;NX,NY=112,54;v=[]
for j in range(NY):
    t=j/(NY-1)
    for i in range(NX):
        u=i/(NX-1);a=pi*(-.10+1.20*u);ca,sa=math.cos(a),math.sin(a)
        sb=max(0,sa);T=S0+V3((L_*ca*(wa+.13),-sa*.24+.03,.10+.05*sb));M_=V3((L_*ca*.60,-.10-.36*max(-.2,sa),2.62));B=V3((L_*ca*.80,-.42-.66*max(-.2,sa),1.50+.24*sb+.07*math.sin(u*17)))
        g=t**.92;p=T*(1-g)**2+M_*2*g*(1-g)+B*g*g;am=(.014+.120*t**.70)*(.70+.75*NZ.noise(V3((u*5.5,t*1.2,3))))
        ph=2*pi*(6.8*u+.42*math.sin(2*pi*(1.7*u+.15))+.16*math.sin(2*pi*(3.9*u+.3*t)))+1.2*math.sin(2.7*t+u*5);fo=(1-abs(math.sin(ph*.5)))*2-.75+.38*math.sin(2.1*ph+1.3)*t
        p+=V3((L_*ca,-max(.25,sa),0)).normalized()*am*fo;p.z+=.03*math.sin(ph*.5)*t
        if p.y<.45:
            q=bh.ray_cast(V3((p.x,p.y,3.6)),V3((0,0,-1)),3)
            if q[0] and abs(q[1].z)>.25 and p.z<q[0].z+.085 and p.z>q[0].z-.55:p.z=q[0].z+.085+.045*(fo*.5+.5)
            elif q[0]:
                q2=bh.find_nearest(p)
                if q2[0] and (p-q2[0]).dot(q2[1])<.085:p=q2[0]+q2[1]*(.085+.04*(fo*.5+.5))
        v.append(p)
o=mk('cloak',v,[(j*NX+i,j*NX+i+1,(j+1)*NX+i+1,(j+1)*NX+i) for j in range(NY-1) for i in range(NX-1)],'m');act(o);md=o.modifiers.new('s','SOLIDIFY');md.thickness=.055;md.offset=0;bpy.ops.object.modifier_apply(modifier='s')
O=[]
for i in range(17):
    a=pi*(-.06+1.12*i/16);O.append(S0+V3((L_*math.cos(a)*(wa+.10),-math.sin(a)*.20+.03,.115+.055*math.sin(a)+.012*math.sin(i*2.3))))
tube(O,[.045+.014*math.sin(i*1.9) for i in range(17)],'m')
# ── рубаха: складки лучами от правого плеча к левому бедру, рукава, подол ──
PV=V3((0,.10,2.62));NK=J['Neck'];AX=(NK-PV)
def tor(t,ph):# точка на теле: t — высота от таза к шее, ph — вокруг: 0 грудь, + налево
    c=PV+AX*t;d=V3((L_*math.sin(ph),math.cos(ph),0));q=cast(bmn,c,d,.8);return (q if q else c+d*.27),d
for k in range(11):
    P_=[];R_=[]
    for j in range(15):
        s=j/14;q,d=tor(lerp(1.0-.035*k,.74-.072*k,s**1.15),math.radians(lerp(-62+3*k,88-3*k,s)));P_.append(q+d*(.012+.012*math.sin(s*7+k)));R_.append(.016+.032*math.sin(pi*min(1,s*.9+.1))*(1+.35*math.sin(k*2.1)))
    tube(P_,R_,'m')
for k in range(5):# плащ через грудь, жгутом к левому плечу
    P_=[];R_=[]
    for j in range(13):
        s=j/12;q,d=tor(lerp(.90-.05*k,1.02-.03*k,s),math.radians(lerp(-78,84,s)));P_.append(q+d*(.05-.018*abs(k-2))+V3((0,0,.02*math.sin(s*9+k*2))));R_.append(.040+.014*math.sin(k*3+s*5))
    tube(P_,R_,'m')
O=[tor(.10+.02*math.sin(i*.9),i/30*2*pi) for i in range(30)];tube([q+d*.012 for q,d in O],.034,'m',.7,closed=True)   # пояс
def limb(a,b,s,ps,b_=bmn,R=.5):
    ax_=(b-a).normalized();c=a.lerp(b,s);u=V3((0,0,1));u=(u-ax_*u.dot(ax_));u=u.normalized() if u.length>.05 else ax_.orthogonal().normalized();w_=ax_.cross(u);d=u*math.cos(ps)+w_*math.sin(ps);q=cast(b_,c,d,R);return (q if q else c+d*.11),d
for sd in('L','R'):
    U,F_=J[sd+' UpperArm'],J[sd+' Forearm']
    for s,r_,t_ in((.22,.034,.5),(.38,.036,-.45),(.53,.036,.55),(.68,.038,-.5),(.82,.040,.4),(.97,.046,0)):# рукав: косые кольца
        O=[]
        for i in range(18):
            g=i/18*2*pi;q,d=limb(U,F_,min(1.05,max(.02,s+.075*t_*math.sin(g))),g,R=.3);O.append(q+d*(.012+.02*s))
        tube(O,r_,'m',closed=True)
    K_=J[sd+' Calf'];HP=PV+V3((K_.x*.30,0,0));AN=J[sd+' Foot']
    for k in range(8):# подол по бедру
        P_=[];R_=[]
        for j in range(9):
            s=j/8;q,d=limb(HP,K_,lerp(.16,.80,s),lerp(-1.9,1.9,k/7)+.22*math.sin(s*4+k*1.7),R=.45);P_.append(q+d*.014);R_.append(.020+.026*s)
        tube(P_,R_,'m')
    O=[];
    for i in range(20):q,d=limb(HP,K_,.80+.03*math.sin(i*1.9),i/20*2*pi,R=.45);O.append(q+d*(.022+.012*math.sin(i*1.9)))
    tube(O,.036,'m',closed=True)
    for s,r_ in((.24,.034),(.30,.022)):# голенище
        O=[]
        for i in range(16):q,d=limb(K_,AN,s,i/16*2*pi,R=.3);O.append(q+d*.012)
        tube(O,r_,'m',closed=True)
# меч у левого бедра
a=PV+V3((L_*.36,.16,.16));tube([a,a+V3((L_*.10,-.28,-.36)),a+V3((L_*.15,-.52,-.74))],[.032,.034,.024],'m');tube([a+V3((0,.02,.02)),a+V3((-L_*.03,.20,.14))],[.022,.030],'m');tube([a+V3((L_*.02,-.03,.09)),a+V3((-L_*.01,.06,-.08))],.022,'m')
# ── голова отдельно и мельче: лицо крупнее, кудри, лавровый венок ──
HD=J['Head'];NKz=NK.z+.05
def shut(bm):
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=2e-4);bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=0);bmesh.ops.triangulate(bm,faces=bm.faces[:]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
bm=bmesh.new();bm.from_mesh(r.data);hv=np.array([v.co[:] for v in bm.verts]);top=hv[:,2].max();hc=V3((HD.x,HD.y+.05,top-.205));print('голова',hc[:],top)
bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<NKz-.10 or (v.co-hc).length>.62],context='VERTS');shut(bm);print('дыр в голове',sum(e.is_boundary for e in bm.edges))
bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=1,use_grid_fill=True)
# куда смотрит лицо: нос — самая дальняя от затылка точка
F=[v for v in bm.verts if abs(v.co.z-(hc.z-.06))<.16];ns=max(F,key=lambda v:(v.co-hc).xy.dot(V3((0,1,0)).xy));fwd=(ns.co-hc);fwd.z=0;fwd.normalize();rt=V3((fwd.y,-fwd.x,0));print('нос',ns.co[:],fwd[:])
for v in bm.verts:
    q=v.co-hc;a=q.dot(fwd);b=q.dot(rt);zz=q.z
    lo=min(1,max(0,(-.108-zz)/.045));lo=lo*lo*(3-2*lo);mid=min(1,max(0,(-.030-zz)/.035))*(1-lo)                     # ниже носа лицо не тянем вперёд, рот чуть глубже: иначе выходит морда
    if a>.04:v.co+=fwd*((a-.04)*(.36-.24*mid*(1-math.exp(-(b/.026)**2))-.40*lo)+.014*math.exp(-(b/.020)**2-((zz+.092)/.024)**2)-.010*math.exp(-((zz+.150)/.030)**2-(b/.085)**2)-.030*sum(math.exp(-((b-e_)/.036)**2-((zz+.042)/.026)**2) for e_ in(-.066,.066)))     # лоб, нос и подбородок рельефнее, глазницы глубже
    v.co+=rt*(b*(.12*math.exp(-((zz+.085)/.055)**2)-.10*lo))   # щёки
m=bpy.data.meshes.new('head');bm.to_mesh(m);bm.free();hd=bpy.data.objects.new('head',m);SC.collection.objects.link(hd);reg(hd,'g');bhd=BVHTree.FromPolygons([v.co.copy() for v in hd.data.vertices],[p.vertices[:] for p in hd.data.polygons])
def fp(a,z):# точка лица: a — вбок, z — вверх от середины головы
    o_=hc+rt*a+V3((0,0,z))+fwd*.8;q=cast(bhd,o_,-fwd,1.2);return q
for sd in(-1,1):
    P_=[fp(sd*x_,z_) for x_,z_ in((.030,-.008),(.062,.010),(.098,.002),(.125,-.020))]
    if all(P_):tube([q+fwd*.004 for q in P_],[.013,.021,.018,.008],'g')      # брови
    q=fp(sd*.066,-.040)
    if q:ball(q-fwd*.014,(.031,.026,.019),(0,0,0),'g');tube([q+rt*(sd*-.032)+fwd*.002,q+V3((0,0,.017))+fwd*.010,q+rt*(sd*.034)+V3((0,0,-.002))],[.006,.009,.006],'g')                       # глаза
    P_=[fp(sd*x_,z_) for x_,z_ in((.010,-.150),(.042,-.147),(.075,-.158),(.095,-.150))]
    if all(P_):tube([q+fwd*.006 for q in P_],[.012,.016,.011,.005],'g')      # усы
q=fp(0,-.205)
if q:ball(q-fwd*.022,(.045,.040,.030),(0,0,0),'g')
for k in range(230):# кудри до воротника
    a=random.uniform(-2.35,2.35)+pi;e=random.uniform(-1.05,1.45)
    if e<-.1 and abs(a-pi)>1.75:continue
    d=rt*math.sin(a)*math.cos(e)+fwd*math.cos(a)*math.cos(e)+V3((0,0,math.sin(e)));rr=.172;p=hc+V3((0,0,.02))+(rt*(d.dot(rt)*rr*.95)+fwd*(d.dot(fwd)*rr*1.10)+V3((0,0,d.z*rr*1.06 if e>0 else e*.255)));t_=V3((d.y,-d.x,-.9)).normalized();s=random.uniform(.030,.046);w=random.uniform(0,6)
    tube([p-t_*s*1.5,p-t_*s*.5+d*s*.75,p+t_*s*.6+d*s*.55*math.cos(w),p+t_*s*1.6],[s*.35,s*.72,s*.66,s*.22],'g',.8,d,6)
for k in range(34):# листья венка в два ряда, остриём вперёд и вверх
    a=(k//2+.5)/17*2*pi;row=k%2;d=rt*math.sin(a)+fwd*math.cos(a);fr=max(0,math.cos(a));o_=hc+V3((0,0,.080+.040*math.cos(a)+(row-.5)*.022));p=(cast(bhd,o_+d*.6,-d,.6) or o_+d*.19)+d*(.010+.016*(1-fr));sg=1 if math.sin(a)>0 else -1;tn=(fwd*abs(math.sin(a))-rt*math.cos(a)*sg*.9);tn=(tn+V3((0,0,.62 if row else -.05))+d*(.40-.34*fr)).normalized();tube([p-tn*.045,p+tn*.012,p+tn*.055,p+tn*.098],[.008,.027,.023,.004],'g',.34,d,8)
O=[]
for i in range(24):
    a=i/24*2*pi;d=rt*math.sin(a)+fwd*math.cos(a);o_=hc+V3((0,0,.080+.040*math.cos(a)));O.append((cast(bhd,o_+d*.6,-d,.6) or o_+d*.18)+d*.008)
tube(O,.015,'g',closed=True)
for i in range(9):# пряди на лбу под венком
    a=(i-4)*.21;d=rt*math.sin(a)+fwd*math.cos(a);o_=hc+V3((0,0,.105));p=(cast(bhd,o_+d*.6,-d,.6) or o_+d*.17);w=(-1)**i;tube([p+d*.004,p+d*.014+V3((0,0,-.022))+rt*(w*.010),p+d*.012+V3((0,0,-.046))+rt*(w*-.004)],[.014,.015,.005],'g',.8,d,6)
# срезать старую голову с тела
bm=bmesh.new();bm.from_mesh(r.data);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=V3((0,0,NKz)),plane_no=V3((0,0,1)));bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z>NKz+1e-4 and (v.co-hc).length<.6],context='VERTS');shut(bm);print('дыр в теле',sum(e.is_boundary for e in bm.edges));bm.to_mesh(r.data);bm.free()
# ── слить каждую часть в сплошную форму ──
for k,vx,it in(('h',.0185,2),('m',.0135,3),('g',.0072,2)):
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts[k]:
        if o.data.shape_keys:o.shape_key_clear()
        o.modifiers.clear();o.vertex_groups.clear();o.select_set(True)
    C.view_layer.objects.active=parts[k][0]
    if len(parts[k])>1:bpy.ops.object.join()
    o=C.view_layer.objects.active;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);md=o.modifiers.new('v','REMESH');md.mode='VOXEL';md.voxel_size=vx;bpy.ops.object.modifier_apply(modifier='v');md=o.modifiers.new('sm','SMOOTH');md.factor=.45;md.iterations=it;bpy.ops.object.modifier_apply(modifier='sm');o.name={'h':'horse','m':'man','g':'headp'}[k];print(o.name,len(o.data.vertices))
bpy.ops.wm.save_as_mainfile(filepath='/tmp/neva/bl/sedok.blend')
