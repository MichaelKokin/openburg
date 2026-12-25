# листва и трава: собираем ветку из настоящих (фотограмметрия, CC0) веточек и снимаем сверху ровным светом → плитка 512×512 с прозрачностью
import bpy,sys,math,random
from mathutils import Matrix,Vector,Euler
S='/tmp/neva/tr/';what,k=sys.argv[1],int(sys.argv[2]);random.seed(k*7+3)
src={'elm':'tree_small_02','oak':'island_tree_02','g1':'grass_medium_01','g2':'grass_medium_02'}[what]
bpy.ops.wm.open_mainfile(filepath=S+src+'_d/'+src+'.blend')
D=bpy.data;sc=D.scenes.new('w');me={o.name:o.data for o in D.objects if o.type=='MESH'}
def put(name,M):
    o=D.objects.new('i',me[name]);o.matrix_world=M;sc.collection.objects.link(o);return o
def stick(P,r):
    c=D.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;s=c.splines.new('POLY');s.points.add(len(P)-1)
    for i,p in enumerate(P):s.points[i].co=(*p,1);s.points[i].radius=1-.75*i/(len(P)-1)
    m=D.materials.get('bark') or D.materials.new('bark');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.09,.065,.045,1);c.materials.append(m);o=D.objects.new('c',c);sc.collection.objects.link(o)
R=random.uniform
if what in('elm','oak'):
    T=[n for n in me if ('leaves_' in n and 'LOD0' in n)];print(T)
    # ветка идёт вдоль +y от нижнего края, веточки по обе стороны, вторичные ветки
    main=[(R(-.03,.03)*i*.5,-.56+i*.105,R(-.02,.02)*i) for i in range(10)];stick(main,.007)
    br=[(main,1.0)]
    for i in range(2,9):
        a=main[i];sd=1 if i%2 else -1;L=R(.28,.46)*(1-.45*abs(i-4)/6);an=R(.55,.95);P=[(a[0]+sd*math.sin(an)*L*t/4,a[1]+math.cos(an)*L*t/4*(1-.1*t/4),a[2]+R(-.05,.07)*t/4) for t in range(5)];stick(P,.0035);br.append((P,.9))
    n=0
    for P,q in br:
        N=11 if q==1 else 6
        for i in range(N):
            t=(i+.6)/N*(len(P)-1);j=min(int(t),len(P)-2);f=t-j;p=Vector(P[j]).lerp(Vector(P[j+1]),f);d=(Vector(P[j+1])-Vector(P[j])).normalized();sd=1 if i%2 else -1
            an=math.atan2(-d.x,d.y)+sd*R(.35,1.15)*(-1 if i<N-1 else 0);s=R(.62,.9)*(1.0 if what=='elm' else 1.15)
            M=Matrix.Translation(p+Vector((0,0,R(-.05,.05))))@Matrix.Rotation(an,4,'Z')@Matrix.Rotation(R(-.5,.35),4,'X')@Matrix.Rotation(R(-.6,.6),4,'Y')@Matrix.Scale(s,4)
            # у исходных веточек основание в нуле, рост вдоль ±y
            put(random.choice(T),M);n+=1
    scale=1.24;cam=Matrix.Translation((0,0,3))
else:
    T=[n for n in me if ('LOD0' in n and ('tall' in n or 'small' in n or 'medium' in n)) or (what=='g2' and n[-1] in 'abcde' and '_geo' not in n)];print(T)
    for i in range(46 if what=='g1' else 26):
        put(random.choice(T),Matrix.Translation((R(-.42,.42),R(-.12,.12),0))@Matrix.Rotation(R(0,6.28),4,'Z')@Matrix.Rotation(R(-.15,.15),4,'X')@Matrix.Scale(R(.8,1.25),4))
    scale=1.0;cam=Matrix.Translation((0,-3,.49))@Matrix.Rotation(math.pi/2,4,'X')
c=D.cameras.new('c');c.type='ORTHO';c.ortho_scale=scale;co=D.objects.new('cam',c);co.matrix_world=cam;sc.collection.objects.link(co);sc.camera=co
w=D.worlds.new('w');w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.;sc.world=w
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=18;sc.cycles.max_bounces=2;sc.cycles.transparent_max_bounces=12;sc.cycles.use_denoising=False;sc.render.threads_mode='FIXED';sc.render.threads=1;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=640;sc.render.resolution_percentage=100;sc.view_settings.view_transform='Standard';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.filepath=S+f'tw_{what}_{k}.png'
bpy.context.window.scene=sc if bpy.context.window else sc
bpy.ops.render.render(write_still=True,scene='w')
