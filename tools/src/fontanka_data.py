# Мост Белинского и вокруг: контуры домов, вода, земля, деревья из Overture/OpenStreetMap → game/js/fontanka_data.js
# python fontanka_data.py папка_со_слоями game/js/fontanka_data.js   (слои скачивает overture.py)
import json,math,struct,base64,sys,collections,numpy as np,shapely
from shapely.geometry import shape,Point,Polygon,LineString,MultiLineString,box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union,substring,linemerge
D,OUT=sys.argv[1],sys.argv[2];L0=(30.3432,59.9381)
def pl(g):return shapely.transform(shape(g),lambda a:np.column_stack([(a[:,0]-L0[0])*55770,-(a[:,1]-L0[1])*111320]))   # x на восток, z на юг, начало у моста
J=lambda f:json.load(open(D+'/'+f+'.json'))
polys=lambda g:[] if g is None or g.is_empty else [g] if g.geom_type=='Polygon' else [h for q in getattr(g,'geoms',[]) for h in polys(q)]
lines=lambda g:[] if g.is_empty else [g] if g.geom_type in('LineString','LinearRing') else [h for q in getattr(g,'geoms',[]) for h in lines(q)]
fix=lambda g:g if g.is_valid else g.buffer(0)
def cdt(p):   # узкие щепки иногда не режутся: чуть округляем и пробуем снова
    for k in(0,.02,.1):
        try:return [g for q in polys(p if not k else fix(shapely.set_precision(p,k))) for g in shapely.constrained_delaunay_triangles(q).geoms]
        except shapely.errors.GEOSException:pass
    return []
W0=box(-430,-520,430,620);b64=lambda x:base64.b64encode(x).decode();R=np.random.default_rng(5)
# ── вода и мост ──
wat=unary_union([fix(pl(q['g'])) for q in J('water') if 'Polygon' in q['g']['type']]).intersection(W0).buffer(0)
wat=unary_union([p.simplify(.2) for p in polys(wat) if p.area>150]).buffer(0)
BR=Polygon([(-28.75,-.25),(24.25,-11),(28.25,8.5),(-25.25,19)])   # между решётками моста, по плану
# где человек: мост, набережные, Белинского до Литейного — отсюда меряем подробность
QN=[[(-115,-140),(-31,-12),(-28,0)],[(-51,-140),(20,-31),(24,-11)],[(-25,19),(13,205)],[(28,8),(69,200)]]
SP=unary_union([LineString([(-105,-8),(-37,9),(35,-3),(105,-16),(276,-16)])]+[LineString(q) for q in QN]);near=lambda g:g.distance(SP)
# ── дома ──
B=J('building');P=J('building_part');par=collections.defaultdict(list)
for p in P:par[p['building_id']].append(p)
HAND={'Большой Санкт-Петербургский государственный цирк':'cirk','Церковь Симеона Богоприимца и Анны Пророчицы':'church','Часовня Симеона Богоприимца и Анны Пророчицы':'chapel'}
hgt=lambda n:{1:4.8,2:9,3:13.4,4:17.2,5:20.8,6:24,7:27}.get(n,3.3*n+3)
# по фотографиям: точка внутри дома → цвет, рисунок фасада, этажи, высота
KNOW=[(-306,-300,'#c9785c',7,3,21),(-306,-200,'#c9785c',7,3,21),(-360,-250,'#c9785c',7,3,21),(-250,-250,'#c9785c',7,3,21),(-145,-110,'#c4b79c',0,4,19),(76,568,'#b5694a',7,3,19),(-190,560,'#d9b46a',3,3,18),(-60,38,'#b3c7b2',1,5,21.5),(-60,95,'#dcbb6e',3,3,15.5),(-50,117,'#d9c8a2',2,4,0),(-40,146,'#cfae8c',1,4,0),(-125,10,'#d99a66',3,3,18.6),(-125,150,'#d99a66',3,3,18.6),(-150,60,'#d9b98c',2,2,0),(-225,125,'#dfc07e',3,1,11),(-256,0,'#c98260',3,3,14.5),(-188,-27,'#c98260',3,3,14.5),
 (62,75,'#dcab52',1,4,18.4),(100,2,'#cfc0a4',1,4,18.2),(130,2,'#aaa69c',2,6,24.5),(240,100,'#cdbf9f',2,5,21.5),(90,-54,'#e6cfb2',2,5,20.5),(60,-85,'#d8b697',2,6,23.5),(40,-55,'#b98264',1,4,18.2),(0,-104,'#dcc07e',3,4,18.8),(-20,-140,'#c8a27a',1,5,20.4),(-30,-200,'#d2c3a6',2,5,20),(120,-75,'#8e7c6b',2,6,24),(125,-95,'#c7b08a',1,4,17),(200,-40,'#e2bd6a',1,3,14.2),(140,250,'#dfcf9a',3,3,16)]
rec=[];hand={}
for b in B:
    if b.get('is_underground'):continue
    g=fix(pl(b['g']))
    if not g.intersects(W0) or g.area<14:continue
    nm=b.get('name') or ''
    if nm in HAND:hand[HAND[nm]]=g;continue
    d=near(g)
    if g.area<40 and d>120 or g.area<160 and d>260:continue
    n=b.get('num_floors') or (1 if g.area<150 else 5)
    ps=[(fix(pl(p['g'])),p.get('num_floors') or n) for p in par.get(b.get('id'),[]) if not p.get('is_underground')] if d<40 else []
    if ps:
        for a,f in ps:rec.append((a,f,hgt(f),b.get('facade_color'),0,d))
        g=fix(g.difference(unary_union([a.buffer(.05) for a,_ in ps])));g=unary_union([q for q in polys(g) if q.area>40])
        if g.is_empty:continue
    k=next((q for q in KNOW if g.buffer(.5).contains(Point(q[0],q[1]))),None)
    if k:rec.append((g,k[4],k[5] or hgt(k[4]),k[2],k[3],d))
    else:rec.append((g,n,(b.get('height') or hgt(n))+(R.random()-.5)*1.2,b.get('facade_color'),0,d))
# угловой дом на Фонтанке: угол розоватый, дальше вдоль реки жёлтый
out=[]
for q in rec:
    if q[0].contains(Point(62,40)):
        c=Polygon([(30,40.5),(90,30),(90,-20),(30,-20)]);k=Point(52.5,18.5).buffer(13);rd_=q[0].buffer(-6).buffer(6,quad_segs=4);g=fix(q[0].difference(k).union(rd_.intersection(k).buffer(.01)))
        out.append((fix(g.intersection(c)),4,19.6,'#d4b5a2',1,q[5]));out.append((fix(g.difference(c)),4,18.4,'#dcab52',1,q[5]))
    else:out.append(q)
rec=out;print('домов',len(rec),'руками',{k:[round(c,1) for c in v.bounds] for k,v in hand.items()})
def pack(g,n,h,fc,sty,d):
    tol=.15 if d<70 else .5 if d<180 else 1.1;g=fix(g.simplify(tol));r=b'';cnt=0
    for p in polys(g):
        if p.area<12:continue
        p=orient(p,1);ho=[i for i in p.interiors if Polygon(i).area>(12 if d<120 else 90 if d<260 else 1e9)]
        ring=lambda q:np.array(q.coords)[:-1];rs=[ring(p.exterior)]+[ring(i) for i in ho];p=Polygon(rs[0],rs[1:])
        if not p.is_valid:
            p=max(polys(p.buffer(0)),key=lambda q:q.area);rs=[ring(p.exterior)]+[ring(i) for i in p.interiors]
        base=[tuple(q) for q in rs for q in q];V=[(x,z,0.) for x,z in base];key={(round(x,2),round(z,2)):i for i,(x,z) in enumerate(base)};T=[]
        def tri(poly,zf):
            for t in cdt(poly):
                t=orient(t,1);q=[]
                for x,z in list(t.exterior.coords)[:3]:
                    k=(round(x,2),round(z,2))
                    if k not in key:key[k]=len(V);V.append((x,z,zf(x,z)))
                    q.append(key[k])
                if len(set(q))==3:T.append(q)
        if p.area>60 and n>1:
            st=[0,2.4,4.8,7.0] if d<180 else [0,4.2];cur=p;sl=.46
            for i in range(1,len(st)):
                nx=p.buffer(-st[i],join_style='mitre',mitre_limit=3).simplify(.35 if d<120 else .8);nx=nx.intersection(cur) if not nx.is_empty else nx;nx=unary_union([q for q in polys(nx) if q.area>4]);z0,z1=st[i-1]*sl,st[i]*sl
                for q in polys(cur.difference(nx) if not nx.is_empty else cur):
                    if q.area>.02:tri(q,lambda x,z:z1 if not nx.is_empty and nx.distance(Point(x,z))<.03 else z0)
                cur=nx
                if nx.is_empty:break
            for q in polys(cur):tri(q,lambda x,z:st[-1]*sl)
        else:tri(p,lambda x,z:0.)
        hx=lambda c:bytes(int(c[i:i+2],16) for i in(1,3,5)) if c and c[0]=='#' and len(c)==7 else b'\0\0\0'
        w=lambda v:max(-32768,min(32767,round(v*10)))
        r+=struct.pack('<BBHBB',sty,min(n,15),round(h*10),0 if d<70 else 1 if d<220 else 2,len(rs))+hx(fc)+struct.pack('<H',int(R.integers(65536)))
        for q in rs:r+=struct.pack('<H',len(q))+b''.join(struct.pack('<hh',w(x),w(z)) for x,z in q)
        nb=len(base);r+=struct.pack('<HH',len(V)-nb,len(T))+b''.join(struct.pack('<hhB',w(x),w(z),min(255,round(y*20))) for x,z,y in V[nb:])+(np.array(T,'<u2').tobytes() if len(V)>255 else np.array(T,'u1').tobytes());cnt+=1
    return r,cnt
bb=b'';NB=0
for q in sorted(rec,key=lambda q:q[5]):x,c=pack(*q);bb+=x;NB+=c
# ── земля ──
WD={'primary':15,'secondary':9,'tertiary':8.6,'residential':7.5,'unclassified':8,'living_street':6,'service':3.6};WN={'улица Белинского':13.4,'площадь Белинского':9,'мост Белинского':13,'Литейный проспект':17,'Караванная улица':9.5,'Инженерная улица':10,'Моховая улица':8}
road=[];br=[];foot=[]
for q in J('segment'):
    if q.get('subtype')=='rail':continue
    g=pl(q['g'])
    if not g.intersects(W0):continue
    c=q.get('class');w=WD.get(c,0);w=WN.get(q.get('name'),w) if c not in('footway','path','steps') else 0;br_=[f['between'] for f in q.get('road_flags',[]) if 'is_bridge' in f['values']]
    for b in br_:
        s=substring(g,*(b or [0,1]),normalized=True)
        if s.length>1:br.append(s.buffer(max(w,2.6)/2+(2.4 if w>8 else .6),cap_style='flat'))
    if w and (c!='service' or g.length>14):road.append(g.buffer(w/2,quad_segs=4))
    elif c in('footway','path') and q.get('subclass') not in('sidewalk','crosswalk'):foot.append(g.buffer(1.4,quad_segs=2))
SQ=Polygon([(-103,-6),(-66,-33),(-52,-22),(-41,4),(-36,14),(-40,27),(-88,37)])   # площадь перед цирком: асфальт и стоянка
road=unary_union(road+[SQ]).buffer(2.5,quad_segs=4).buffer(-2.5,quad_segs=4);foot=unary_union(foot)
dk=unary_union([q for q in polys(unary_union(br).buffer(2).buffer(-2).intersection(wat.buffer(1.2))) if not q.intersects(BR)])
bd=unary_union([fix(pl(q['g'])) for q in B if not q.get('is_underground')]);lu=J('land_use');ld=J('land2')
ar=lambda L,k:unary_union([fix(pl(q['g'])) for q in L if q.get('class') in k and 'Polygon' in q['g']['type']]).intersection(W0)
park=ar(lu,('park','garden'));gr=ar(lu,('grass','flowerbed'));wood=ar(ld,('wood','forest','scrub'))
land=W0.difference(wat);qw=wat.buffer(2.6)          # вдоль воды — плиты
lawn=Polygon([(-115,-140),(-31,-12),(-34,-8),(-49,-27),(-62,-49),(-124,-140)]).difference(qw)   # газон у цирка, между плитами и мостовой (v_nw)
ax=np.array([.9801,-.1986]);no=np.array([.1986,.9801]);cc=np.array([-.35,4.05]);bx=lambda a,b,c,d:Polygon([tuple(cc+ax*s+no*t) for s,t in((a,c),(b,c),(b,d),(a,d))])
LAND=Polygon([(57.3,157.6),(63.7,190.2),(68.6,189.2),(62.1,157.4)])   # спуск к воде у Шереметевского дворца
gr=unary_union([gr,lawn]);road=road.difference(wat.buffer(2.7)).union(bx(-36,36,-6.5,6.5)).difference(wat);C={};rest=land.difference(bd.buffer(-.4)).difference(LAND)
def take(k,g):
    global rest
    C[k]=rest.intersection(g).buffer(0);rest=rest.difference(g).buffer(0)
take(0,road.difference(gr));take(3,foot.intersection(park.union(gr)));take(2,gr.union(wood).union(park));take(1,rest)
print('земля',{k:round(v.area) for k,v in C.items()})
def cells():
    for x0 in range(-450,450,50):
        for z0 in range(-550,650,50):
            c=box(x0,z0,x0+50,z0+50);d=near(c);n=1 if d>90 else 2 if d>45 else 0
            if n:
                for i in range(n):
                    for j in range(n):yield box(x0+i*50/n,z0+j*50/n,x0+(i+1)*50/n,z0+(j+1)*50/n)
                continue
            for i in range(5):
                for j in range(5):
                    b=box(x0+i*10,z0+j*10,x0+i*10+10,z0+j*10+10);m=4 if near(b)<13 else 2 if near(b)<32 else 1;e=10/m
                    for a in range(m):
                        for f in range(m):yield box(x0+i*10+a*e,z0+j*10+f*e,x0+i*10+a*e+e,z0+j*10+f*e+e)
CL=list(cells());G=b'';ng=nt=nv=0
for k,g in list(C.items())+[(5,dk)]:
    g=unary_union([p.simplify(.08 if near(p)<60 else .4) for p in polys(g) if p.area>(.6 if near(p)<60 else 12)]).buffer(0);GP=polys(g);TG=shapely.STRtree(GP)
    for c in CL:
        for h in TG.query(c,predicate='intersects'):
            for p in polys(shapely.clip_by_rect(GP[h],*c.bounds)):
                d=near(p)
                if p.area<(.04 if d<60 else 3):continue
                V=[];key={};T=[]
                for t in cdt(p):
                    t=orient(t,1);q=[]
                    for x,z in list(t.exterior.coords)[:3]:
                        u=(round(x*20),round(z*20))
                        if u not in key:key[u]=len(V);V.append(u)
                        q.append(key[u])
                    if len(set(q))==3:T.append(q)
                if not T:continue
                w=len(V)>255;G+=struct.pack('<BBHH',k,int(w),len(V),len(T))+np.array(V,'<i2').tobytes()+np.array(T,'<u2' if w else 'u1').tobytes();ng+=1;nt+=len(T);nv+=len(V)
print('кусков земли',ng,'тр',nt,'верш',nv)
# ── берег: 0 — решётка набережной, 2 — под мостом; 3 — бордюр у проезжей части ──
Q=b'';nq=0
def put(f,s):
    global Q,nq
    c=list(s.coords)
    for i in range(0,len(c)-1,250):
        k=c[i:i+251];Q+=struct.pack('<BH',f,len(k))+b''.join(struct.pack('<hh',round(x*20),round(z*20)) for x,z in k);nq+=1
edge=W0.exterior.buffer(1)
for p in polys(wat):
    for r in [p.exterior]+list(p.interiors):
        l=LineString(r.coords)
        if l.length<40:continue
        l=l.difference(LAND.buffer(.3));u=dk.union(BR.buffer(.6))
        for a,f in((l.difference(u).difference(edge),0),(l.intersection(u).difference(edge),2)):
            for s in lines(linemerge(lines(a)) if len(lines(a))>1 else a):
                if s.length>.3:put(f,s)
kr=C[0].boundary.intersection(SP.buffer(75)).difference(wat.buffer(1.2)).difference(BR.buffer(2)).difference(bd.buffer(.6))
for s in lines(linemerge(lines(kr))):
    s=s.simplify(.06)
    if s.length>1:put(3,s)
# ── где гулять ──
inf=J('infra');fen=[s for q in inf if q.get('class') in('fence','hedge','wall') for s in lines(pl(q['g']) if 'Line' in q['g']['type'] else pl(q['g']).boundary) if near(s)<55 and not s.intersects(BR.buffer(1.5)) and not s.intersects(wat.buffer(1))]
zone=unary_union([box(-112,-46,60,46),box(30,-96,282,14),LineString(QN[0]).buffer(26),LineString(QN[1]).buffer(26),LineString([(-25,19),(-6.75,110)]).buffer(26),LineString([(28,8),(69,196)]).buffer(24)])
wk=zone.intersection(box(-135,-140,281,200)).difference(bd.buffer(.5)).difference(wat.union(LAND).buffer(.75)).difference(unary_union([f.buffer(.14) for f in fen]))
wk=wk.union(bx(-30,29,-9.45,9.45)).difference(bx(-26.4,26.4,-7,-6.5)).difference(bx(-26.4,26.4,6.5,7))
wk=wk.union(Polygon([(58.9,155.6),(61.6,155.1),(68,191.2),(65.2,191.8)]))   # по спуску можно сойти к воде
wk=max(polys(wk),key=lambda q:q.area).simplify(.08);print('гулять',round(wk.area),len(wk.exterior.coords),len(wk.interiors),[round(v) for v in wk.bounds])
# ── деревья ──
TR=[]
for q in ld:
    if q['g']['type']=='Point' and q.get('class')=='tree':
        p=pl(q['g'])
        if p.within(W0):TR.append((p.x,p.y))
    if q.get('class')=='tree_row':
        l=pl(q['g'])
        for s in np.arange(0,l.length,7):
            p=l.interpolate(s)
            if p.within(W0):TR.append((p.x,p.y))
have=shapely.STRtree([Point(t) for t in TR]);bad=unary_union([road.buffer(2),foot,bd.buffer(3),wat.buffer(3)])
for p in polys(unary_union([wood,park]).difference(bad)):
    shapely.prepare(p);x0,z0,x1,z1=p.bounds;st=8.5
    for x in np.arange(x0,x1,st):
        for z in np.arange(z0,z1,st):
            q=Point(x+R.random()*st*.8,z+R.random()*st*.8)
            if p.contains(q) and have.query(q.buffer(4.5)).size==0 and R.random()<.8:TR.append((q.x,q.y))
Tb=b''.join(struct.pack('<hhB',round(x*20),round(z*20),int(R.integers(256))) for x,z in TR);print('деревьев',len(TR),collections.Counter(int(near(Point(t))//50)*50 for t in TR).most_common(6))
rd=lambda c:[[round(float(x),2),round(float(z),2)] for x,z in c]
pt=lambda c,r:[rd([(p.x,p.y)])[0] for p in (pl(q['g']) for q in inf if q.get('class')==c and q['g']['type']=='Point') if near(p)<r]
def rings(g):return [rd(orient(h.simplify(.1),1).exterior.coords)[:-1] for h in polys(g)]
rail=[rd(s.simplify(.05).coords) for q in J('segment') if q.get('subtype')=='rail' for s in lines(pl(q['g']).intersection(SP.buffer(45))) if s.length>8]   # трамвайные пути: трамвая нет с 2007-го, рельсы остались
E={'rail':rail,'lamp':pt('street_lamp',90),'bench':pt('bench',60),'fence':[rd(f.simplify(.05).coords) for f in fen],'grass':[rd(orient(p,1).exterior.coords)[:-1] for p in polys(gr.difference(road)) if near(p)<30 and p.area>8],'hand':{k:rings(v) for k,v in hand.items()},'walk':[rd(r.coords)[:-1] for r in [wk.exterior]+[i for i in wk.interiors if Polygon(i).area>.3]]}
print({k:len(v) for k,v in E.items()},'байт: дома',len(bb),'земля',len(G),'линии',len(Q))
open(OUT,'w').write('// Мост Белинского и вокруг: контуры домов, вода, земля, деревья — © участники OpenStreetMap (ODbL), через Overture Maps. Собрано tools/src/fontanka_data.py\nexport const N={B:%d,G:%d,Q:%d,T:%d};\nexport const E=%s;\nexport const B="%s";\nexport const G="%s";\nexport const Q="%s";\nexport const T="%s";\n'%(NB,ng,nq,len(TR),json.dumps(E,ensure_ascii=False,separators=(',',':')),b64(bb),b64(G),b64(Q),b64(Tb)))
import os;print('файл',os.path.getsize(OUT)//1024,'КБ')
