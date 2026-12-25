import bpy,math,sys,os,numpy as np,bmesh
from mathutils import Vector,Matrix,Euler,noise
S='/tmp/neva/';MAN=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'Male_Adult_11'
bpy.ops.wm.read_factory_settings(use_empty=True);C=bpy.context;SC=C.scene
def act(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);C.view_layer.objects.active=o
# ── конь ──
bpy.ops.import_scene.gltf(filepath=S+'hs/horse_statue_01/horse_statue_01_1k.gltf')
h=[o for o in bpy.data.objects if o.type=='MESH'][0];act(h);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bm=bmesh.new();bm.from_mesh(h.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5)
# без деревянной подставки и без «снега» под копытами
bm.verts.ensure_lookup_table();seen=set();
for v in list(bm.verts):
    if v in seen:continue
    st=[v];seen.add(v);c=[]
    while st:
        q=st.pop();c.append(q)
        for e in q.link_edges:
            w=e.other_vert(q)
            if w not in seen:seen.add(w);st.append(w)
    if len(c)<2000:bmesh.ops.delete(bm,geom=c,context='VERTS')
K=22.6;TILT=math.radians(-11)
# лицом к +y, хвост к −y; y вперёд, z вверх
R=Matrix.Rotation(math.radians(-90),4,'Z');P0=Vector((.018,0,.021))
for v in bm.verts:
    p=v.co-P0;p=R@p;p=Matrix.Rotation(TILT,4,'X')@p;v.co=p*K
bm.to_mesh(h.data);bm.free();h.data.materials.clear();h.name='horse'
co=np.array([v.co[:] for v in h.data.vertices]);print('конь',co.min(0).round(2),co.max(0).round(2))
# ── всадник ──
d=S+'rb/'+MAN+'/';f=d+MAN+'.fbx'
bpy.ops.import_scene.fbx(filepath=f,use_anim=False)
man=[o for o in bpy.data.objects if o.type=='MESH' and o!=h][0];arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
C.view_layer.update()
def W(b):return arm.matrix_world@arm.pose.bones['Bip01 '+b].head
def turn(b,R3):# поворот кости вокруг её начала в мировых осях
    pb=arm.pose.bones['Bip01 '+b];A=arm.matrix_world;M=A@pb.matrix;p=M.translation.copy();T=Matrix.Translation(p)@R3.to_4x4()@Matrix.Translation(-p);pb.matrix=A.inverted()@(T@M);C.view_layer.update()
def aim(b,ch,dr,tw=0):
    a=(W(ch)-W(b)).normalized();q=a.rotation_difference(Vector(dr).normalized()).to_matrix();turn(b,q)
    if tw:turn(b,Matrix.Rotation(math.radians(tw),3,Vector(dr).normalized()))
print('стоит: таз',W('Pelvis')[:],'лицом',(W('L Toe0')-W('L Foot'))[:],'лев плечо',W('L UpperArm')[:])
fw=(W('L Toe0')-W('L Foot'));fw.z=0
Rz=Matrix.Rotation(math.atan2(fw.x,fw.y),3,'Z') # повернуть лицом к +y
arm.matrix_world=(Rz.to_4x4())@arm.matrix_world;C.view_layer.update();print('лицом',(W('L Toe0')-W('L Foot'))[:],'лево',(W('L UpperArm')-W('R UpperArm'))[:])
lx=1 if (W('L UpperArm')-W('R UpperArm')).x>0 else -1
aim('L Thigh','L Calf',(lx*.62,.62,-.48));aim('L Calf','L Foot',(-lx*.02,-.22,-.97));aim('L Foot','L Toe0',(lx*.25,.85,-.45))
aim('R Thigh','R Calf',(-lx*.62,.62,-.48));aim('R Calf','R Foot',(lx*.02,-.22,-.97));aim('R Foot','R Toe0',(-lx*.25,.85,-.45))
# правая рука простёрта вперёд, ладонь вниз; левая держит повод
aim('R UpperArm','R Forearm',(-lx*.42,.9,.10));aim('R Forearm','R Hand',(-lx*.20,.97,.13));aim('R Hand','R Finger2',(-lx*.12,.98,.05))
aim('L UpperArm','L Forearm',(lx*.42,.30,-.85));aim('L Forearm','L Hand',(-lx*.35,.90,.10));
turn('Head',Matrix.Rotation(math.radians(-lx*12),3,'Z'));turn('Spine2',Matrix.Rotation(math.radians(-lx*5),3,'Z'))
for i in range(5):
    for q in('','1','2'):
        n=f'L Finger{i}{q}'
        if 'Bip01 '+n in arm.pose.bones and i:turn(n,Matrix.Rotation(math.radians(-55),3,'X'))
dg=C.evaluated_depsgraph_get();ev=man.evaluated_get(dg);me=bpy.data.meshes.new_from_object(ev);MW=man.matrix_world.copy();pel=W('Pelvis').copy();J={b:W(b).copy() for b in('Head','Neck','L UpperArm','R UpperArm','L Hand','R Hand','L Calf','R Calf','L Foot','R Foot','Spine2')}
KM=1.72;SEAT=Vector((0,.05,2.92))
G=Matrix.Translation(SEAT)@Matrix.Rotation(math.radians(3),4,'X')@Matrix.Scale(KM,4)@Matrix.Translation(-pel)
me.transform(G@MW);J={k:G@v for k,v in J.items()}
r=bpy.data.objects.new('rider',me);SC.collection.objects.link(r);r.data.materials.clear()
for o in(man,arm):bpy.data.objects.remove(o,do_unlink=True)
co=np.array([v.co[:] for v in r.data.vertices]);print('всадник',co.min(0).round(2),co.max(0).round(2),{k:tuple(round(x,2) for x in v) for k,v in J.items()})
bpy.ops.wm.save_as_mainfile(filepath=S+'hs/rider0.blend')
import json;json.dump({k:v[:] for k,v in J.items()},open(S+'hs/J.json','w'))
