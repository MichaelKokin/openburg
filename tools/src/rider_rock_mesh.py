import bpy,numpy as np,sys
n=int(sys.argv[sys.argv.index('--')+1])
bpy.ops.wm.read_factory_settings(use_empty=True);d=np.load('kamen.npz');me=bpy.data.meshes.new('rock');me.from_pydata(d['V'].tolist(),[],d['Q'].tolist());me.update();o=bpy.data.objects.new('rock',me);bpy.context.scene.collection.objects.link(o)
bpy.context.view_layer.objects.active=o;o.select_set(True)
for k,a in(('own',d['own'].astype(float)),('sd',np.minimum(d['sd'],9))):
    t=me.attributes.new(k,'FLOAT','POINT');t.data.foreach_set('value',a.astype(np.float32))
m=o.modifiers.new('t','TRIANGULATE');bpy.ops.object.modifier_apply(modifier='t');m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,n/len(o.data.polygons));bpy.ops.object.modifier_apply(modifier='d');print('камень',len(o.data.vertices),len(o.data.polygons),[a.name for a in o.data.attributes])
bpy.ops.wm.save_as_mainfile(filepath='/tmp/neva/bl/kamen.blend')
