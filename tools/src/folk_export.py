# Rocketbox → наш скелет. Числа в сантиметрах, y вверх, лицом к +z.
import bpy,sys,os,glob,json,math
import numpy as np
S='/tmp/neva/';os.makedirs(S+'folk',exist_ok=True)
BN=['hips','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR','clavL','clavR','toeL','toeR','eyeL','eyeR']+[f'f{s}{i}{j}' for s in 'LR' for i in range(5) for j in (0,1)]
B={'Pelvis':'hips','Spine':'spine','Spine2':'chest','Neck':'neck','Head':'head','LEye':'eyeL','REye':'eyeR'}
for s in 'LR':
    B.update({f'{s} UpperArm':'arm'+s,f'{s} Forearm':'fore'+s,f'{s} Hand':'hand'+s,f'{s} Thigh':'thigh'+s,f'{s} Calf':'shin'+s,f'{s} Foot':'foot'+s,f'{s} Clavicle':'clav'+s,f'{s} Toe0':'toe'+s})
    for i in range(5):B.update({f'{s} Finger{i}':f'f{s}{i}0',f'{s} Finger{i}1':f'f{s}{i}1',f'{s} Finger{i}2':f'f{s}{i}1'})
IX={n:i for i,n in enumerate(BN)}
C=np.array([[1,0,0],[0,0,1],[0,-1,0]],float)
def run(n):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    d=S+'rb/'+n+'/';f=d+n+'_facial.fbx'
    if not os.path.exists(f):f=d+n+'.fbx'
    bpy.ops.import_scene.fbx(filepath=f,use_anim=False)
    ob=[o for o in bpy.data.objects if o.type=='MESH'][0];arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
    M=np.array(ob.matrix_world);A=np.array(arm.matrix_world);AR=A[:3,:3]/np.linalg.norm(A[:3,0])
    me=ob.data;me.calc_loop_triangles()
    P=np.array([v.co[:] for v in me.vertices]);P=(P@M[:3,:3].T+M[:3,3])@C.T*100
    H=P[:,1].max();y0=P[:,1].min();k=1;P=(P-[0,y0,0])*k
    J=np.zeros((len(BN),3));W=np.zeros((len(BN),3,3));raw={}
    for b in arm.data.bones:
        q=b.name.replace('Bip01 ','');p=(A[:3,:3]@np.array(b.head_local[:])+A[:3,3])@C.T*100;p=(p-[0,y0,0])*k;raw[q]=p
        if q in B and not q[-2:] in ('02','12','22','32','42'):J[IX[B[q]]]=p;W[IX[B[q]]]=C@AR@np.array(b.matrix_local)[:3,:3]
    # веса
    gn=[g.name.replace('Bip01 ','') for g in ob.vertex_groups];nb=len(BN);w=np.zeros((len(P),nb))
    for v in me.vertices:
        for g in v.groups:
            q=gn[g.group]
            if q=='Spine1':w[v.index,IX['spine']]+=g.weight*.5;w[v.index,IX['chest']]+=g.weight*.5
            else:w[v.index,IX[B.get(q,'head')]]+=g.weight
    s=w.sum(1,keepdims=True);w/=np.where(s>0,s,1)
    # мимика
    ks={x.name:x for x in (me.shape_keys.key_blocks if me.shape_keys else [])};base=np.array([v.co[:] for v in me.vertices])
    def key(names):
        o=np.zeros_like(P)
        for nm,a in names:
            q=[x for x in ks if x.endswith(nm)]
            if q:o+=a*(np.array([p.co[:] for p in ks[q[0]].data])-base)
        return o@M[:3,:3].T@C.T*100*k
    mo=[key([('EyeBlinkLeft',1),('EyeBlinkRight',1)]),key([('VI_10_aa',1)]),key([('VI_13_O',1)]),key([('MouthSmileLeft',1),('MouthSmileRight',1),('CheekSquintLeft',.5),('CheekSquintRight',.5)])]
    def dump(me,P,w,mo,name,extra):
     me.calc_loop_triangles();uv=me.uv_layers[0].data;nr=me.corner_normals;mats=[m.name.lower() if m else '' for m in me.materials]
     kind=[1 if 'head' in m else 2 if ('opac' in m or 'hair' in m) else 0 for m in mats]
     V={};out=[];tri=[[],[],[]]
     NM=np.linalg.inv(M[:3,:3]).T
     for t in me.loop_triangles:
         kd=kind[t.material_index];q=[]
         for li,vi in zip(t.loops,t.vertices):
             u=uv[li].uv;nv=nr[li].vector;a=(vi,round(u[0],5),round(u[1],5),round(nv[0],2),round(nv[1],2),round(nv[2],2),kd)
             if a not in V:V[a]=len(out);nn=C@(NM@np.array(nv[:]));out.append((vi,u[0],u[1],*(nn/np.linalg.norm(nn)),kd))
             q.append(V[a])
         tri[kd].append(q)
     o=np.array(out);vi=o[:,0].astype(int)
     np.savez(S+'folk/'+n+name+'.npz',P=P[vi],uv=o[:,1:3],N=o[:,3:6],kd=o[:,6].astype(int),w=w[vi],mo=np.array([m[vi] for m in mo]),t0=np.array(tri[0]).reshape(-1,3),t1=np.array(tri[1]).reshape(-1,3),t2=np.array(tri[2]).reshape(-1,3),vi=vi,**extra);return [len(o)]+[len(x) for x in tri]

    r=dump(me,P,w,mo,'',dict(J=J,W=W,k=k,H=(H-y0)))
    if me.shape_keys:ob.shape_key_clear()
    for q in list(ob.modifiers):ob.modifiers.remove(q)
    dm=ob.modifiers.new('d','DECIMATE');dm.ratio=.2
    dg=bpy.context.evaluated_depsgraph_get();m2=bpy.data.meshes.new_from_object(ob.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
    P2=np.array([v.co[:] for v in m2.vertices]);P2=((P2@M[:3,:3].T+M[:3,3])@C.T*100-[0,y0,0])*k;w2=np.zeros((len(P2),nb))
    for v in m2.vertices:
        for g in v.groups:
            q=gn[g.group]
            if q=='Spine1':w2[v.index,IX['spine']]+=g.weight*.5;w2[v.index,IX['chest']]+=g.weight*.5
            else:w2[v.index,IX[B.get(q,'head')]]+=g.weight
    s2=w2.sum(1,keepdims=True);w2/=np.where(s2>0,s2,1)
    r2=dump(m2,P2,w2,[np.zeros_like(P2)]*4,'_L',{})
    print('OK',n,r,r2)
for n in sys.argv[sys.argv.index('--')+1:]:
    try:run(n)
    except Exception as e:
        import traceback;print('FAIL',n,e);traceback.print_exc()
