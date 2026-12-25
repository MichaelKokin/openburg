# Земля у Исаакия: сквер, площадь, тротуары, бордюры, где можно ходить → game/js/isaac_data.js
# python isaac_ground.py ПАПКА_OVERTURE ../../game/js [plan.png]
import json,math,struct,base64,sys,re,numpy as np,shapely
from shapely.geometry import shape,Point,Polygon,LineString,box
from shapely.ops import unary_union,linemerge,polygonize
D,OUT=sys.argv[1:3];L0=(30.30222,59.93639);RG=(50,150,400,500);REG=box(*RG);WIDE=box(-60,40,520,620)
def pl(g):return shapely.transform(shape(g),lambda a:np.column_stack([(a[:,0]-L0[0])*55660,-(a[:,1]-L0[1])*111320]))
fix=lambda g:g if g.is_valid else g.buffer(0)
polys=lambda g:[] if g is None or g.is_empty else [g] if g.geom_type=='Polygon' else [h for q in getattr(g,'geoms',[]) for h in polys(q)]
lines=lambda g:[] if g.is_empty else [g] if g.geom_type in('LineString','LinearRing') else [h for q in getattr(g,'geoms',[]) for h in lines(q)]
def J(f):
    r=[]
    for q in json.load(open(f'{D}/{f}.json')):
        g=pl(q['g'])
        if g.intersects(WIDE):r.append((q,g))
    return r
A=.638;CA,SA=math.cos(A),math.sin(A);ic=lambda x,z:(219+x*CA+z*SA,257-x*SA+z*CA)
rect=lambda x0,z0,x1,z1:Polygon([ic(x0,z0),ic(x1,z0),ic(x1,z1),ic(x0,z1)])
B=J('building');bd=unary_union([fix(g) for q,g in B if not q.get('is_underground') and q.get('class')!='cathedral' and 'Polygon' in g.geom_type and g.centroid.distance(Point(219,257))>45])
bd=unary_union([Polygon(p.exterior) for p in polys(bd.buffer(1.2).buffer(-1.2))])
wat=unary_union([fix(g) for q,g in J('water') if 'Polygon' in g.geom_type])
LU=J('land_use');L2=J('land2');INF=J('infra');SEG=J('segment')
sq=max((g for q,g in LU if q.get('class')=='park' and g.distance(Point(287,365))<1),key=lambda g:g.area)
beds=[fix(g) for q,g in L2 if q.get('class')=='wood' and sq.buffer(3).contains(g.centroid)]
lawn=[g for q,g in LU if q.get('class')=='grass' and sq.contains(g.centroid)];lawn.sort(key=lambda g:-g.area);round_,second=lawn[:2]
park=unary_union([fix(g) for q,g in LU if q.get('class') in('park','garden') and 'Polygon' in g.geom_type and not g.intersects(sq.buffer(-5)) and g.area<4e5])
grass=unary_union([fix(g) for q,g in LU if q.get('class') in('grass','flowerbed') and 'Polygon' in g.geom_type and not sq.buffer(2).intersects(g)])
wood=unary_union([fix(g) for q,g in L2 if q.get('class') in('wood','forest','scrub') and 'Polygon' in g.geom_type and not sq.buffer(2).intersects(g)])
seg=[(q.get('class'),q.get('subclass'),g) for q,g in SEG if g.geom_type=='LineString']
ringW=max((g for c,s,g in seg if c=='footway' and g.distance(Point(219,257))<75 and g.length>380),key=lambda g:g.length)
isl=Polygon(ringW.coords).buffer(1.9)
fen=[(q,g) for q,g in INF if q.get('class')=='fence' and g.geom_type=='LineString']
fcat,fc2=sorted((g for q,g in fen if g.distance(Point(219,257))<75),key=lambda g:-g.length)[:2] # кольцо в OSM из двух кусков, между ними киоск
FC=list(fcat.coords)[1:]+list(fc2.coords)[:2]
mon=Point(345.8,476.2)
walkline=unary_union([g.buffer(2.0) for c,s,g in seg if c=='footway' and s=='sidewalk']+[g.buffer(1.5) for c,s,g in seg if c in('footway','steps') and s!='crosswalk' and g.intersects(park.buffer(6)) ])
pave=unary_union([bd.buffer(5.0,join_style='mitre',mitre_limit=2),isl,sq.buffer(3.4,join_style='mitre',mitre_limit=2),park.buffer(4.4),walkline.intersection(bd.buffer(11))]).buffer(1.2).buffer(-1.2)
free=REG.difference(bd).difference(wat)
pl4=mon.buffer(24,quad_segs=10)
road=free.difference(pave).difference(park).difference(sq).difference(mon.buffer(13))
road=unary_union([p for p in polys(road.buffer(-1).buffer(1)) if p.area>1500 or p.touches(REG.boundary) and p.area>200]).buffer(0)
road=unary_union([p.simplify(.18) for p in polys(road)]).buffer(0)
plinth=Polygon([ic(x,z) for x,z in[(21.7,39.5),(21.7,34.4),(29.1,34.4),(29.1,27.3),(42.9,27.3),(42.9,21.7),(48.2,21.7),(48.2,-21.7),(42.9,-21.7),(42.9,-27.3),(29.1,-27.3),(29.1,-34.4),(21.7,-34.4),(21.7,-39.5),(-21.7,-39.5),(-21.7,-34.4),(-29.1,-34.4),(-29.1,-27.3),(-42.9,-27.3),(-42.9,-21.7),(-48.2,-21.7),(-48.2,21.7),(-42.9,21.7),(-42.9,27.3),(-29.1,27.3),(-29.1,34.4),(-21.7,34.4),(-21.7,39.5)]])
fp=Polygon(FC)
strip=unary_union([rect(s*36-8.5,z*31.2-3.2,s*36+8.5,z*31.2+3.2) for s in(-1,1) for z in(-1,1)]).intersection(fix(fp).buffer(-.5)).difference(plinth.buffer(.7))
beds_u=unary_union(beds).intersection(sq);belt=round_.buffer(.2).difference(round_.buffer(-1.55)) # розы снаружи газона
rose=round_.buffer(-.55).difference(round_.buffer(-2.05))
C={};rest=free.difference(plinth.buffer(-.3))
def take(k,g):
    global rest
    q=rest.intersection(g).buffer(0);C[k]=q;rest=rest.difference(g).buffer(0)
foot=unary_union([g.buffer(1.5,quad_segs=2) for c,s,g in seg if c in('footway','path') and s not in('sidewalk','crosswalk')])
take(0,road);take(6,rose);take(5,round_.union(second));take(2,beds_u.union(strip));take(7,sq);take(8,isl)
take(3,foot.intersection(park.union(grass)));take(2.5,park.union(grass).union(wood));take(4,mon.buffer(13));take(1,rest)
C[2]=C[2];CL=[0,1,2,3,4,5,6,7,8];C[2]=unary_union([C[2],C.pop(2.5)])
print({k:round(v.area) for k,v in C.items()})
# сетка: у сквера мельче, чтобы ложились свет и тень
SQC=Point(287,372)
def cells(k):
    st={6:4,5:5,7:5,2:6.25}.get(k)
    for x0 in range(RG[0],RG[2],50):
        for z0 in range(RG[1],RG[3],50):
            c=box(x0,z0,x0+50,z0+50);d=min(c.distance(sq),c.distance(plinth))
            s=st if st and c.intersects(sq) else 12.5 if d<30 else 25;n=int(round(50/s))
            for i in range(n):
                for j in range(n):yield(x0+i*s,z0+j*s,x0+(i+1)*s,z0+(j+1)*s)
G=b'';ng=nt=nv=0
for k in CL:
    GP=[p for p in polys(C[k]) if p.area>.6]
    if not GP:continue
    TG=shapely.STRtree(GP)
    for c in cells(k):
        for h in TG.query(box(*c),predicate='intersects'):
            for p in polys(shapely.clip_by_rect(GP[h],*c)):
                if p.area<.05:continue
                p=p.simplify(.04);V=[];key={};T=[]
                for t in shapely.constrained_delaunay_triangles(p).geoms:
                    t=shapely.geometry.polygon.orient(t,1);q=[]
                    for x,z in list(t.exterior.coords)[:3]:
                        u=(round((x-RG[0])*50),round((z-RG[1])*50))
                        if u not in key:key[u]=len(V);V.append(u)
                        q.append(key[u])
                    if len(set(q))==3:T.append(q)
                if not T or len(V)>255:
                    if T:print('много вершин',len(V));
                    continue
                G+=struct.pack('<BBH',k,len(V),len(T))+np.array(V,'<u2').tobytes()+np.array(T,'u1').tobytes();ng+=1;nt+=len(T);nv+=len(V)
print('кусков',ng,'вершин',nv,'тр',nt,'байт',len(G))
R2=lambda L,n=2:[[round(x,n),round(z,n)] for x,z in L]
# бордюры: граница проезжей части внутри куска
kr=C[0].boundary.difference(REG.boundary.buffer(.05)).difference(bd.buffer(.1))
KB=[R2(l.simplify(.12).coords) for l in lines(linemerge(lines(kr))) if l.length>1]
# где ходить
wk=box(60,60,398,498).difference(bd.buffer(.55)).difference(wat.buffer(1.2)).difference(mon.buffer(11.1)).difference(beds_u.buffer(.25)).difference(round_.buffer(.12))
S_=lambda a,b,c,d:rect(a,b,c,d)
# лестница южного портика — между третьей и четвёртой колоннами, против калитки в ограде: так в OSM и на снимке 2015 года
stairs=S_(-6.65,37.2,-4.15,49).union(S_(-6.65,40.3,-3.3,49));porch=S_(-20.2,23.05,20.2,38.9)
fz=fix(fp).buffer(.35).difference(stairs)
wk=wk.difference(fz).union(porch).union(stairs)
for s in(-1,1):wk=wk.difference(S_(min(s*7.3,s*20.4),21,max(s*7.3,s*20.4),22.4))
old=json.loads(re.search(r'"walk":(\[\[\[.*?\]\]\])',open(OUT+'/center_data.js').read()).group(1));ow=Polygon(old[0],old[1:]);print('старое',round(ow.area),len(old))
# за границы старой области пускаем только по саду и площади; дальние углы площади закрыты
lim=Polygon([(60,60),(205,60),(262,90),(303,92),(309,108),(284,131),(262,152),(330,232),(352,232),(352,262),(357,300),(357,425),(330,452),(300,455),(272,455),(205,372),(150,358),(118,300),(92,262),(60,215)])
wk=wk.intersection(lim).union(ow).buffer(0)
wk=max(polys(wk),key=lambda q:q.area).simplify(.12);HL=[r for r in wk.interiors if Polygon(r).area>1];print('гулять',round(wk.area),len(wk.exterior.coords),len(HL))
tr=[(round(g.x,1),round(g.y,1)) for q,g in L2 if q.get('class')=='tree' and g.geom_type=='Point' and REG.contains(g)]
# деревья сквера: шары на грядках, места по площади грядок [?]
rg=np.random.default_rng(5);TR=[]
for b in sorted(beds,key=lambda g:-g.area):
    c=b.intersection(sq).buffer(-1.9);shapely.prepare(c);x0,z0,x1,z1=c.bounds
    for r in(4.1,3.4,2.7):
        for _ in range(900):
            q=Point(rg.uniform(x0,x1),rg.uniform(z0,z1))
            if c.contains(q) and all(math.hypot(q.x-a,q.y-e)>(r+f)*.86 for a,e,f in TR):
                # с севера, перед портиком, деревья ниже и с просветом: так на фотографиях
                a=np.array([q.x-219,q.y-257]);u=a[0]*CA-a[1]*SA
                if q.y<345 and q.x<300 and abs(u)<15 and r>3:continue
                TR.append((q.x,q.y,r*(.92+rg.random()*.16)))
print('деревья сквера',len(TR),'улицы',len(tr))
bench=[(round(g.x,2),round(g.y,2)) for q,g in INF if q.get('class')=='bench' and g.geom_type=='Point' and sq.buffer(4).contains(g)]
lamp=[(round(g.x,2),round(g.y,2)) for q,g in INF if q.get('class')=='street_lamp' and g.geom_type=='Point' and REG.contains(g)]
cross=[[R2(g.coords),0] for c,s,g in seg if c=='footway' and s=='crosswalk' and REG.contains(g)]
cl=[[c,R2(g.simplify(.3).coords,1)] for c,s,g in seg if c in('primary','secondary','tertiary','residential','unclassified') and g.intersects(REG)]
edge=lambda g:[R2(p.exterior.simplify(.1).coords) for p in polys(g)]
E={'walk':[R2(r.coords[:-1]) for r in [wk.exterior]+HL],'kerb':KB,'beds':edge(beds_u),'park':edge(sq)[0],'second':edge(second)[0],'round':[287.1,365.4,19],'fence':[R2(FC[:-2]),R2(FC[-2:])],'tree':[[round(x,1),round(z,1),round(r,1)] for x,z,r in TR],'str':tr,'bench':bench,'lamp':lamp,'cross':cross,'road':cl,'strip':edge(strip)}
print({k:len(v) for k,v in E.items()})
open(OUT+'/isaac_data.js','w').write('// Сквер у Исаакия и площадь: земля, бордюры, дорожки — © участники OpenStreetMap (ODbL), через Overture Maps. Собрано tools/src/isaac_ground.py\nexport const N=%d,RG=%s;\nexport const E=%s;\nexport const G="%s";\n'%(ng,json.dumps(RG),json.dumps(E,ensure_ascii=False,separators=(',',':')),base64.b64encode(G).decode()))
import os;print('файл',os.path.getsize(OUT+'/isaac_data.js')//1024,'КБ')
if len(sys.argv)>3:
    from PIL import Image,ImageDraw
    k=3.4;im=Image.new('RGB',(int(350*k),int(350*k)),(120,100,85));d=ImageDraw.Draw(im);q=lambda c:[((x-RG[0])*k,(z-RG[1])*k) for x,z in c]
    col={0:(110,110,112),1:(200,195,185),2:(70,120,60),3:(190,150,120),4:(150,140,150),5:(120,170,70),6:(170,40,50),7:(215,160,140),8:(225,190,175)}
    for c in CL:
        for p in polys(C[c]):
            d.polygon(q(p.exterior.coords),fill=col[c])
    for c in reversed(CL):
        for p in polys(C[c]):
            m=Image.new('L',im.size,0);e=ImageDraw.Draw(m);e.polygon(q(p.exterior.coords),fill=255)
            for h in p.interiors:e.polygon(q(h.coords),fill=0)
            im.paste(col[c],mask=m)
    for p in polys(bd):
        if p.intersects(REG):d.polygon(q(p.exterior.coords),fill=(120,100,85))
    d.polygon(q(plinth.exterior.coords),fill=(160,90,80))
    for r in [wk.exterior]+HL:d.line(q(r.coords),fill=(255,0,255),width=2)
    for x,z,r in TR:d.ellipse([(x-r-RG[0])*k,(z-r-RG[1])*k,(x+r-RG[0])*k,(z+r-RG[1])*k],outline=(20,60,20))
    for x,z in bench:d.ellipse([(x-RG[0])*k-3,(z-RG[1])*k-3,(x-RG[0])*k+3,(z-RG[1])*k+3],fill=(20,20,230))
    for x,z in lamp:d.ellipse([(x-RG[0])*k-3,(z-RG[1])*k-3,(x-RG[0])*k+3,(z-RG[1])*k+3],fill=(250,230,20))
    d.line(q(FC),fill=(0,0,0),width=2)
    im.save(sys.argv[3])
