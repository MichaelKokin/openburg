import bpy,sys,os,math
import numpy as np
S='/tmp/neva/'
CB=['Pelvis','Spine','Spine2','Neck','Head','L Clavicle','L UpperArm','L Forearm','L Hand','R Clavicle','R UpperArm','R Forearm','R Hand','L Thigh','L Calf','L Foot','R Thigh','R Calf','R Foot','L Toe0','R Toe0']
C=np.array([[1,0,0],[0,0,1],[0,-1,0]],float)
def quat(M):
    from mathutils import Matrix
    q=Matrix(M.tolist()).to_quaternion();return np.array([q.x,q.y,q.z,q.w])
for f in sys.argv[sys.argv.index('--')+1:]:
    n=os.path.basename(f).split('.')[0]
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.fbx(filepath=f)
    a=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];act=a.animation_data.action if a.animation_data else None
    acts=[x for x in bpy.data.actions];r0=min(x.frame_range[0] for x in acts);r1=max(x.frame_range[1] for x in acts)
    walk='walk' in n;step=1 if walk else 2;nf=int(r1-r0)+1;mx=300
    if not walk and nf>mx:r1=r0+mx-1
    Q=[];T=[];sc=bpy.context.scene
    for fr in np.arange(r0,r1+.01,step):
        sc.frame_set(int(fr));A=np.array(a.matrix_world);AR=A[:3,:3]/np.linalg.norm(A[:3,0]);q=[]
        for b in CB:
            m=np.array(a.pose.bones['Bip01 '+b].matrix)[:3,:3];m=m/np.linalg.norm(m,axis=0);q.append(quat(C@AR@m))
        Q.append(q);T.append(C@(A[:3,:3]@np.array(a.pose.bones['Bip01 Pelvis'].head[:])+A[:3,3])*100)
    Q=np.array(Q);T=np.array(T)
    for i in range(1,len(Q)):
        s=np.sign((Q[i]*Q[i-1]).sum(-1,keepdims=True));s[s==0]=1;Q[i]*=s
    ft=[C@(A[:3,:3]@np.array(a.data.bones['Bip01 L Calf'].head_local[:])+A[:3,3])*100]
    np.savez(S+'clipz/'+n+'.npz',Q=Q,T=T,fps=30/step,full=nf);print('CL',n,'кадров',len(Q),'из',nf,'сдвиг',np.round(T[-1]-T[0],1),'высота таза',np.round([T[:,1].min(),T[:,1].max()],1))
