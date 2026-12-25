# упрощение сеток скульптур: python singer_thin.py ПАПКА [картинки]
import bpy,sys,struct,numpy as np,math
D=sys.argv[1];R={'pair':.42,'maid':.42,'eagle':.42,'cart':.40,'roll':.40,'bag':.45}
bpy.ops.wm.read_factory_settings(use_empty=True)
for k,r in R.items():
    b=open(f'{D}/{k}.bin','rb').read();n,ni=struct.unpack('<II',b[:8]);P=np.frombuffer(b,'<f4',n*3,8).reshape(-1,3);I=np.frombuffer(b,'<u4',ni,8+n*12).reshape(-1,3)
    me=bpy.data.meshes.new(k);me.from_pydata(P.tolist(),[],I.tolist());o=bpy.data.objects.new(k,me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
    m=o.modifiers.new('d','DECIMATE');m.ratio=r;m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d');me=o.data
    V=np.empty(len(me.vertices)*3,'<f4');me.vertices.foreach_get('co',V);T=np.array([p.vertices[:] for p in me.polygons if len(p.vertices)==3],'<u4')
    open(f'{D}/{k}.thin.bin','wb').write(struct.pack('<II',len(V)//3,T.size)+V.tobytes()+T.astype('<u4').tobytes());print(k,n,'→',len(V)//3,len(T))
if len(sys.argv)>2:
    import mathutils
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.device='CPU';s.render.resolution_x=560;s.render.resolution_y=700
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.7,.8,1)
    l=bpy.data.lights.new('l','SUN');l.energy=3.5;lo=bpy.data.objects.new('l',l);lo.rotation_euler=(.9,.3,.6);bpy.context.collection.objects.link(lo)
    c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(co);s.camera=co
    mt=bpy.data.materials.new('m');mt.use_nodes=True;mt.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.28,.42,.33,1)
    for k in R:
        for q in R:bpy.data.objects[q].hide_render=q!=k
        o=bpy.data.objects[k];o.data.materials.clear();o.data.materials.append(mt);o.rotation_euler=(math.pi/2,0,0)
        B=np.array([v[:] for v in o.bound_box]);ctr=(B.min(0)+B.max(0))/2;sz=max((B.max(0)-B.min(0))[0],(B.max(0)-B.min(0))[1]*.82)
        C=mathutils.Vector((ctr[0],-ctr[2],ctr[1]))
        for j,a in enumerate((.0,.9)):
            dv=mathutils.Vector((math.sin(a),-math.cos(a),.12))*sz*2.2;co.location=C+dv;co.rotation_euler=(-dv).to_track_quat('-Z','Y').to_euler();c.lens=58
            s.render.filepath=f'{D}/{k}_{j}.png';bpy.ops.render.render(write_still=True)
