exec(open('/tmp/neva/bl/rider.py').read().split("bpy.ops.wm.save_as_mainfile")[0].replace('radians(-11)','radians(-15)').replace('SEAT=Vector((0,.05,2.92))','SEAT=Vector((0,.10,2.62))').replace('KM=1.72','KM=1.78').replace(".62,.62,-.48",".60,.74,-.30").replace("-.02,-.22,-.97","-.10,-.10,-.97").replace("lx*.02,-.22,-.97","lx*.10,-.10,-.97"))
import random;random.seed(4)
from mathutils.bvhtree import BVHTree
def mk(n,v,f):
    m=bpy.data.meshes.new(n);m.from_pydata(v,[],f);m.update();o=bpy.data.objects.new(n,m);SC.collection.objects.link(o);return o
# срезать «снег» подставки: плоскость под копытами в исходных осях
bm=bmesh.new();bm.from_mesh(h.data);Rt=Matrix.Rotation(TILT,3,'X');bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=Rt@Vector((0,0,.05)),plane_no=Rt@Vector((0,0,1)),clear_inner=True);bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary]);bm.to_mesh(h.data);bm.free()
bh=BVHTree.FromObject(h,C.evaluated_depsgraph_get())
def down(x,y,z=5):
    r=bh.ray_cast(Vector((x,y,z)),Vector((0,0,-1)));return r[0].z if r[0] else None
print('спина',[(y,down(0,y,3.2 if y<.3 else 5)) for y in(-1.2,-.9,-.6,-.3,0,.15,.3)])
extra=[]
# шкура под седоком
bm=bmesh.new();bm.from_mesh(h.data);keep=[]
for f_ in list(bm.faces):
    c=f_.calc_center_median();a=math.atan2(abs(c.x),c.z-1.95);e=.12*noise.noise(c*5)
    ok=-.95+e<c.y<.42+e and c.z>1.75+e*2 and f_.normal.z>-.35 and c.z<3.3
    if not ok:keep.append(f_)
bmesh.ops.delete(bm,geom=keep,context='FACES');bm.normal_update()
for v in bm.verts:v.co+=v.normal*(.045+.035*noise.noise(v.co*9)+.02*noise.noise(v.co*24))
m=bpy.data.meshes.new('skin');bm.to_mesh(m);bm.free();o=bpy.data.objects.new('skin',m);SC.collection.objects.link(o);act(o);md=o.modifiers.new('s','SOLIDIFY');md.thickness=.08;md.offset=0;bpy.ops.object.modifier_apply(modifier='s');extra.append(o)
# плащ: ткань, закреплённая на плечах
hd=J['Head'];LS=J['L UpperArm'];RS=J['R UpperArm'];NX,NY=40,56;v=[];pin=[]
for j in range(NY):
    t=j/(NY-1)
    for i in range(NX):
        u=i/(NX-1);w=.98+1.5*t;x=(LS.x-.08)+(RS.x+.10-LS.x+.08)*u;x0=(LS.x+RS.x)/2;hump=math.sin(u*math.pi)
        x=x0+(x-x0)*w/.98;y=LS.y+.10*math.cos(u*math.pi*2)*.5-.10-hump*.05-t*2.35;z=max(LS.z,RS.z)+.10+hump*.10-.14*0-t*.35+.07*math.sin(u*31+t*2)*min(1,t*3)
        v.append((x,y,z))
        if j<2:pin.append(j*NX+i)
f=[(j*NX+i,j*NX+i+1,(j+1)*NX+i+1,(j+1)*NX+i) for j in range(NY-1) for i in range(NX-1)]
cl=mk('cloak',v,f);g=cl.vertex_groups.new(name='pin');g.add(pin,1,'REPLACE')
for o in(h,r):
    act(o);c=o.modifiers.new('c','COLLISION');o.collision.thickness_outer=.03;o.collision.cloth_friction=8
act(cl);c=cl.modifiers.new('cl','CLOTH');s=c.settings;s.quality=6;s.mass=.45;s.tension_stiffness=40;s.compression_stiffness=30;s.shear_stiffness=6;s.bending_stiffness=9;s.vertex_group_mass='pin';s.air_damping=1.5;c.collision_settings.distance_min=.03;c.collision_settings.use_self_collision=True;c.collision_settings.self_distance_min=.02
SC.frame_start=1;SC.frame_end=70;c.point_cache.frame_end=70
for fr in range(1,56):SC.frame_set(fr)
dg=C.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(cl.evaluated_get(dg));cl2=bpy.data.objects.new('cloak2',me);SC.collection.objects.link(cl2);bpy.data.objects.remove(cl,do_unlink=True)
for o in(h,r):o.modifiers.clear()
act(cl2);md=cl2.modifiers.new('sm','SMOOTH');md.factor=.5;md.iterations=4;bpy.ops.object.modifier_apply(modifier='sm');md=cl2.modifiers.new('sb','SUBSURF');md.levels=1;bpy.ops.object.modifier_apply(modifier='sb');md=cl2.modifiers.new('s','SOLIDIFY');md.thickness=.07;md.offset=1;bpy.ops.object.modifier_apply(modifier='s');extra.append(cl2)
def ball(p,sx,sy,sz,rot=(0,0,0),seg=10):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2+1,radius=1,location=p,rotation=rot,scale=(sx,sy,sz));extra.append(C.object)
# пластина плаща через грудь к левому плечу
for k in range(9):
    t=k/8;p=RS.lerp(LS,t)+Vector((0,.13+.10*math.sin(t*math.pi),-.05-.14*math.sin(t*math.pi)));ball(p,.09,.07,.06,(0,.3,0))
# кудри и лавровый венок
co=np.array([v_.co[:] for v_ in r.data.vertices]);top=co[:,2].max();hc=Vector((hd.x,hd.y+.06,top-.20));print('голова',hc[:],top)
yw=math.radians(12)
for k in range(150):
    a=random.uniform(-2.45,2.45)+math.pi;e=random.uniform(-.75,1.35);rr=.16
    if e<0 and abs(a-math.pi)>1.9:continue
    d_=Vector((math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),math.sin(e)))
    p=hc+Vector((d_.x*rr*.92,d_.y*rr*1.08,d_.z*rr*1.02 if e>0 else e*.34));s=random.uniform(.028,.044);ball(p,s,s*1.1,s*.9,(random.random()*3,random.random()*3,0),8)
for k in range(26):
    a=k/26*2*math.pi;d_=Vector((math.sin(a),math.cos(a),0));p=hc+Vector((d_.x*.182,d_.y*.208,.085+.035*math.cos(a)))
    ball(p,.017,.05,.026,(.9*(-1)**k,.15,-a+1.35),8)
def tube(P,R_,n=8,closed=False):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=2;s=cu.splines.new('POLY');s.points.add(len(P)-1)
    for q,p,ra in zip(s.points,P,R_ if hasattr(R_,'__len__') else [R_]*len(P)):q.co=(*p,1);q.radius=ra
    o=bpy.data.objects.new('t',cu);SC.collection.objects.link(o);act(o);bpy.ops.object.convert(target='MESH');bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.edge_face_add();bpy.ops.object.mode_set(mode='OBJECT');extra.append(o);return o
# морда: самая передняя часть головы выше груди
hc_=np.array([v_.co[:] for v_ in h.data.vertices]);q=hc_[hc_[:,2]>3.0];mz=q[np.argmax(q[:,1])];print('морда',mz)
mz=Vector(mz);bit=mz+Vector((-.02,-.16,-.02))
for sx in(-1,1):
    A=bit+Vector((sx*.15,0,0));B=J['L Hand']+Vector((.02*sx,.1,0));P=[A.lerp(B,t)+Vector((sx*.17*math.sin(t*math.pi),0,-.18*math.sin(t*math.pi))) for t in np.linspace(0,1,14)];tube(P,.026)
# змея под копытом и хвостом
P=[];Rr=[]
lo=hc_[hc_[:,2]<.35];print('копыта',lo.min(0),lo.max(0))
for k in range(60):
    t=k/59;P.append(Vector((.35*math.sin(t*9.5)*(1-.3*t),-1.75+t*2.3,.02+.05*math.sin(t*14)+(.35*(t-.86)/.14 if t>.86 else 0)+t*.55)));Rr.append(.02+.085*min(1,t*3)*(1 if t<.93 else 1.25 if t<.97 else .7))
snake=P
for o in extra:
    act(o);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.object.select_all(action='DESELECT')
for o in extra+[h,r]:
    if o.data.shape_keys:o.shape_key_clear()
    o.select_set(True)
C.view_layer.objects.active=h;bpy.ops.object.join();o=C.object
md=o.modifiers.new('v','REMESH');md.mode='VOXEL';md.voxel_size=.021;bpy.ops.object.modifier_apply(modifier='v');print('воксели',len(o.data.vertices))
md=o.modifiers.new('sm','CORRECTIVE_SMOOTH');md.iterations=2;md.factor=.4;md.use_only_smooth=False;o.modifiers.remove(md)
o.name='bronze';bpy.ops.wm.save_as_mainfile(filepath=S+'hs/rider1.blend')
