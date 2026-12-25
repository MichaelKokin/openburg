# упрощение сеток скульптур Исаакия: python isaac_thin.py ПАПКА [имена через запятую] [картинки]
import bpy,sys,os,struct,numpy as np,math
D=sys.argv[1];W=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else [f[:-4] for f in sorted(os.listdir(D)) if f.endswith('.bin') and not f.endswith('.thin.bin')];PIC=len(sys.argv)>3
bpy.ops.wm.read_factory_settings(use_empty=True)
for k in W:
    b=open(f'{D}/{k}.bin','rb').read();n,ni,want=struct.unpack('<III',b[:12]);P=np.frombuffer(b,'<f4',n*3,12).reshape(-1,3);I=np.frombuffer(b,'<u4',ni,12+n*12).reshape(-1,3)
    me=bpy.data.meshes.new(k);me.from_pydata(P.tolist(),[],I.tolist());o=bpy.data.objects.new(k,me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
    # доля подбирается так, чтобы осталось столько вершин, сколько просили
    r=want/n
    for q in range(4):
        m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,r);m.use_collapse_triangulate=True
        dg=bpy.context.evaluated_depsgraph_get();got=len(o.evaluated_get(dg).data.vertices)
        if abs(got-want)<want*.03 or q==3:break
        o.modifiers.remove(m);r*=want/max(1,got)
    bpy.ops.object.modifier_apply(modifier=m.name);me=o.data
    V=np.empty(len(me.vertices)*3,'<f4');me.vertices.foreach_get('co',V);T=np.array([p.vertices[:] for p in me.polygons if len(p.vertices)==3],'<u4')
    open(f'{D}/{k}.thin.bin','wb').write(struct.pack('<II',len(V)//3,T.size)+V.tobytes()+T.astype('<u4').tobytes());print(k,n,'→',len(V)//3,len(T),flush=True)
if PIC:
    import mathutils
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=10;s.cycles.device='CPU';s.render.resolution_x=960;s.render.resolution_y=540
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.7,.8,1)
    l=bpy.data.lights.new('l','SUN');l.energy=3.5;lo=bpy.data.objects.new('l',l);lo.rotation_euler=(.9,.3,.6);bpy.context.collection.objects.link(lo)
    c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(co);s.camera=co
    mt=bpy.data.materials.new('m');mt.use_nodes=True;mt.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.28,.42,.33,1)
    for k in W:
        o=bpy.data.objects[k];o.data.materials.append(mt);o.rotation_euler=(math.pi/2,0,0)
        for p in o.data.polygons:p.use_smooth=True
    bpy.context.view_layer.update()
    for k in W:
        for q in W:bpy.data.objects[q].hide_render=q!=k
        o=bpy.data.objects[k];B=np.array([v[:] for v in o.bound_box]);ctr=(B.min(0)+B.max(0))/2;tall=(B.max(0)-B.min(0))[1]>1.6*(B.max(0)-B.min(0))[0];s.render.resolution_x,s.render.resolution_y=(700,1200) if tall else (960,540);sz=max((B.max(0)-B.min(0))[0]*(1.71 if tall else 1),(B.max(0)-B.min(0))[1]*(1.08 if tall else 1.78))
        C=mathutils.Vector((ctr[0],-ctr[2],ctr[1]))
        for j,a in enumerate((.0,.75) if sz<14 else (.0,)):
            dv=mathutils.Vector((math.sin(a),-math.cos(a),-.12))*sz*1.72;co.location=C+dv;co.rotation_euler=(-dv).to_track_quat('-Z','Y').to_euler();c.lens=58
            s.render.filepath=f'{D}/{k}_{j}.png';bpy.ops.render.render(write_still=True)
