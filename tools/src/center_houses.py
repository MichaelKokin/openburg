# Центр Петербурга из открытых контуров Overture/OpenStreetMap → game/js/center_data.js
import json,math,struct,base64,sys,collections,numpy as np,shapely
from shapely.geometry import shape,Point,Polygon,MultiPolygon,LineString,box
from shapely.ops import unary_union
from shapely.strtree import STRtree
D,OUT=sys.argv[1],sys.argv[2];L0=(30.30222,59.93639)
def pl(g):return shapely.transform(shape(g),lambda a:np.column_stack([(a[:,0]-L0[0])*55660,-(a[:,1]-L0[1])*111320]))   # x на восток, z на юг
J=lambda f:json.load(open(D+'/'+f+'.json'))
polys=lambda g:[] if g is None or g.is_empty else [g] if g.geom_type=='Polygon' else [h for q in getattr(g,'geoms',[]) for h in polys(q)]
A0,A1=Point(0,0),Point(1318,66)                       # всадник, Зингер
near=lambda g:min(g.distance(A0),g.distance(A1))
WX0,WX1,WZ0,WZ1=-1200,3500,-2150,1550
R=np.random.default_rng(3);out=bytearray()
B=J('building');P=J('building_part');ids={b['id']:b for b in B}
HAND={'Дом Зингера','Исаакиевский собор','Казанский собор','Собор Воскресения Христова на Крови','Адмиралтейство','Главное Адмиралтейство','Зимний дворец_','Кунсткамера'}
print('рядом с Адмиралтейством:',[(b.get('name'),b.get('num_floors'),round(pl(b['g']).area),[round(v) for v in pl(b['g']).bounds]) for b in B if pl(b['g']).distance(Point(320,-130))<140 and pl(b['g']).area>800])
def hgt(n):return {0:4,1:4.6,2:8.6,3:12.6,4:16.6,5:20.2,6:23.4,7:26.4}.get(n,3.3*n+3)
rec=[];hand={}
par=collections.defaultdict(list)
for p in P:par[p['building_id']].append(p)
for b in B:
    if b.get('is_underground'):continue
    g=pl(b['g']);nm=b.get('name') or ''
    if not g.is_valid:g=g.buffer(0)
    d=near(g)
    if nm in HAND:hand[nm]=g;continue
    pp=par.get(b['id'],[]);use=[p for p in pp if p.get('height')]
    if len(use)>=4 and nm!='Большой Гостиный Двор':
        for p in use:
            q=pl(p['g']);rec.append((q if q.is_valid else q.buffer(0),p.get('num_floors') or 0,p['height'],p.get('min_height') or 0,p.get('roof_shape') or 'flat',p.get('roof_height') or 0,p.get('facade_color'),p.get('roof_color'),near(q),nm,1))
        continue
    n=b.get('num_floors') or 0
    if not n:n=1 if g.area<130 else 5 if d<1100 else 4
    if g.area<20 or d>900 and g.area<70 or d>1500 and g.area<160:continue
    h=b.get('height') or hgt(n)+(R.random()-.5)*1.4
    if b.get('height') and not b.get('num_floors'):n=max(1,round((h-1.5)/3.8))
    ar=Point(-29,98).distance(g)<8 and g.area<130;rec.append((g,n,h+(2.5 if ar else 0),9.6 if ar else 0,'city',0,'#e6c878' if ar else b.get('facade_color'),b.get('roof_color'),d,nm if not ar else 'Здание Сената',0))
print('домов',len(rec),'руками',{k:(round(v.area),[round(c) for c in v.bounds]) for k,v in hand.items()})
json.dump({k:[list(map(lambda q:[round(q[0],2),round(q[1],2)],h.exterior.coords)) for h in polys(v.simplify(.2))]+[[list(map(lambda q:[round(q[0],2),round(q[1],2)],i.coords)) for i in h.interiors] for h in polys(v)] for k,v in hand.items()},open(D+'/hand.json','w'),ensure_ascii=False)
OX=1100
def ring(r):
    a=np.array(r.coords)[:-1]
    return a
STY={'Здание Сената':1,'Здание Синода':1,'Зимний дворец':2}
COL={'Здание Сената':'#e6c878','Здание Синода':'#e6c878','Зимний дворец':'#8fb3a4'}
def pack(g,n,h,mh,rs,rh,fc,rc,d,nm,part):
    tol=.25 if d<350 else .5 if d<700 else 1.1 if d<1400 else 1.8
    g=g.simplify(tol)
    if not g.is_valid:g=g.buffer(0)
    r=b'';cnt=0
    for p in polys(g):
        p=shapely.geometry.polygon.orient(p,1)
        ho=[i for i in p.interiors if Polygon(i).area>(12 if d<700 else 60 if d<1400 else 1e9)]
        rs_=[ring(p.exterior)]+[ring(i) for i in ho];p=Polygon(rs_[0],rs_[1:])
        if not p.is_valid or p.area<3 or sum(map(len,rs_))>250:
            if p.area<3:continue
            p=p.buffer(0);
            if p.geom_type!='Polygon' or p.is_empty:continue
            rs_=[ring(p.exterior)]+[ring(i) for i in p.interiors]
        # крыша: скаты вовнутрь кольцами
        V=[];T=[];base=[tuple(q) for q in rs_ for q in q];key={(round(x,2),round(z,2)):i for i,(x,z) in enumerate(base)};V=[(x,z,0.) for x,z in base]
        def tri(poly,zf):
            for t in shapely.constrained_delaunay_triangles(poly).geoms:
                t=shapely.geometry.polygon.orient(t,1);q=[]
                for x,z in list(t.exterior.coords)[:3]:
                    k=(round(x,2),round(z,2))
                    if k not in key:key[k]=len(V);V.append((x,z,zf(x,z)))
                    q.append(key[k])
                if len(set(q))==3:T.append(q)
        if rs=='city' and p.area>60 and n>1:
            steps=[0,2.4,4.8,7.0] if d<900 else [0,4.2];cur=p;sl=.46
            for i in range(1,len(steps)):
                nx=p.buffer(-steps[i],join_style='mitre',mitre_limit=3).simplify(.35 if d<700 else .8);nx=nx.intersection(cur) if not nx.is_empty else nx
                nx=unary_union([q for q in polys(nx) if q.area>4])
                z0,z1=steps[i-1]*sl,steps[i]*sl;bd=cur.boundary
                band=cur.difference(nx) if not nx.is_empty else cur
                for q in polys(band):
                    if q.area<.02:continue
                    tri(q,lambda x,z:z1 if (not nx.is_empty and nx.distance(Point(x,z))<.03) else z0)
                cur=nx
                if nx.is_empty:break
            for q in polys(cur):tri(q,lambda x,z:steps[-1]*sl)
        else:tri(p,lambda x,z:0.)
        if len(V)>65000:continue
        shp={'city':0,'flat':1,'dome':2,'onion':3,'pyramidal':4,'round':5,'gabled':6,'skillion':1,'hipped':4,'half_hipped':4,'mansard':1,'gambrel':6}.get(rs,1)
        hx=lambda c:bytes(int(c[i:i+2],16) for i in(1,3,5)) if c and c[0]=='#' and len(c)==7 else b'\0\0\0'
        w=lambda v,o:max(-32768,min(32767,round((v-o)*10)))
        lod=0 if d<330 else 1 if d<900 else 2
        fc=COL.get(nm,fc)
        r+=struct.pack('<BBHHHBB',shp|(part<<4)|(STY.get(nm,0)<<5),min(n,15),round(h*10),round(mh*10),round(rh*10),lod,len(rs_))+hx(fc)+hx(rc)+struct.pack('<H',int(R.integers(65536)))
        for q in rs_:r+=struct.pack('<H',len(q))+b''.join(struct.pack('<hh',w(x,OX),w(z,0)) for x,z in q)
        nb=len(base);r+=struct.pack('<HH',len(V)-nb,len(T))+b''.join(struct.pack('<hhB',w(x,OX),w(z,0),min(255,round(y*20))) for x,z,y in V[nb:])+(np.array(T,'<u2').tobytes() if len(V)>255 else np.array(T,'u1').tobytes())
        cnt+=1
    return r,cnt
bb=b'';N=0;S=collections.Counter()
for q in sorted(rec,key=lambda q:q[8]):
    x,c=pack(*q);bb+=x;N+=c
print('записей',N,'байт',len(bb))
json.dump({'bb':base64.b64encode(bb).decode(),'n':N},open(D+'/bb.json','w'))
