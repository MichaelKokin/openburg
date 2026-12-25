# Земля, вода, деревья, фонари центра → вместе с домами в game/js/center_data.js
import json,math,struct,base64,sys,collections,numpy as np,shapely,time
from shapely.geometry import shape,Point,Polygon,LineString,box
from shapely.ops import unary_union,substring
D,OUT=sys.argv[1],sys.argv[2];L0=(30.30222,59.93639);T0=time.time()
def pl(g):return shapely.transform(shape(g),lambda a:np.column_stack([(a[:,0]-L0[0])*55660,-(a[:,1]-L0[1])*111320]))
J=lambda f:json.load(open(D+'/'+f+'.json'))
polys=lambda g:[] if g is None or g.is_empty else [g] if g.geom_type=='Polygon' else [h for q in getattr(g,'geoms',[]) for h in polys(q)]
lines=lambda g:[] if g.is_empty else [g] if 'LineString' in g.geom_type and g.geom_type!='MultiLineString' else [h for q in getattr(g,'geoms',[]) for h in lines(q)]
fix=lambda g:g if g.is_valid else g.buffer(0)
A0,A1=Point(0,0),Point(1318,66);near=lambda g:min(g.distance(A0),g.distance(A1))
W0=box(-1200,-2150,3500,1550);OX=1100
wat=unary_union([fix(pl(q['g'])) for q in J('water') if 'Polygon' in q['g']['type'] and q.get('class') in('river','canal','water','moat','pond')]).intersection(W0).buffer(0)
wat=unary_union([p.simplify(.25 if near(p)<400 else .5) for p in polys(wat) if p.area>150]).buffer(0)
seg=J('segment');WD={'primary':15,'secondary':11.5,'tertiary':9,'residential':7.5,'unclassified':7,'living_street':6,'service':3.6,'pedestrian':0,'footway':0,'path':0,'steps':0}
road=[];br=[];foot=[]
for q in seg:
    g=pl(q['g']);c=q.get('class')
    if q.get('subtype')=='rail':continue
    w=WD.get(c,0);sub=q.get('subclass');brs=[f['between'] for f in q.get('road_flags',[]) if 'is_bridge' in f['values']];tun=[f['between'] for f in q.get('road_flags',[]) if 'is_tunnel' in f['values']]
    for b in brs:
        b=b or [0,1];s=substring(g,b[0],b[1],normalized=True)
        if s.length>1:br.append(s.buffer(max(w,2.6)/2+(2.4 if w>8 else .6),cap_style='flat'))
    if tun:continue
    if w and c!='service' or w and g.length>12:road.append(g.buffer(w/2,quad_segs=3))
    elif c in('footway','path') and sub not in('sidewalk','crosswalk'):foot.append(g.buffer(1.5,quad_segs=2))
road=unary_union(road).buffer(1.5,quad_segs=3).buffer(-1.5,quad_segs=3);foot=unary_union(foot)
dk=unary_union(br).buffer(2).buffer(-2).intersection(wat.buffer(1.2))
bd=unary_union([fix(pl(q['g'])) for q in J('building') if not q.get('is_underground')])
lu=J('land_use');park=unary_union([fix(pl(q['g'])) for q in lu if q.get('class') in('park','garden') and 'Polygon' in q['g']['type']]);gr=unary_union([fix(pl(q['g'])) for q in lu if q.get('class') in('grass','flowerbed') and 'Polygon' in q['g']['type']])
ld=J('land2');wood=unary_union([fix(pl(q['g'])) for q in ld if q.get('class') in('wood','forest','scrub') and 'Polygon' in q['g']['type']])
print('слои',flush=True) or print('слои',round(time.time()-T0,1))
land=W0.difference(wat)
# площадь у Всадника: брусчатка между газонами, набережная — гранитные плиты
sq=Polygon([(-62,-12),(-4,-50),(48,-86),(52,-93),(-3,-55),(-8,-44),(4,-20)]).buffer(0)
plaza=box(-70,-60,40,40).intersection(shapely.buffer(LineString([(-26,-34),(2,8)]),31,cap_style='square')).union(LineString([(-62,-8),(78,-104)]).buffer(6)).difference(gr).difference(road)
C={};rest=land
def take(k,g):
    global rest
    q=rest.intersection(g).buffer(0);C[k]=q;rest=rest.difference(g).buffer(0)
bd2=bd.buffer(-.4)
rest=rest.difference(bd2)
take(4,plaza);take(0,road.difference(gr));take(3,foot.intersection(park.union(gr)));take(2,gr.union(wood).union(park));take(1,rest)
print('классы',{k:round(v.area) for k,v in C.items()},round(time.time()-T0,1))
# нарезка сеткой: ближе — мельче
def cells():
    for x0 in range(-1200,3500,300):
        for z0 in range(-2150,1550,300):
            c=box(x0,z0,min(x0+300,3500),min(z0+300,1550));d=near(c);s=None
            if d<60:
                for i in range(6):
                    for j in range(6):
                        b=box(x0+i*50,z0+j*50,x0+i*50+50,z0+j*50+50);dd=near(b)
                        if dd<95:
                            for a in range(10):
                                for e in range(10):yield box(x0+i*50+a*5,z0+j*50+e*5,x0+i*50+a*5+5,z0+j*50+e*5+5)
                        else:
                            for a in range(3):
                                for e in range(3):yield box(x0+i*50+a*50/3,z0+j*50+e*50/3,x0+i*50+(a+1)*50/3,z0+j*50+(e+1)*50/3)
            elif d<700:
                for a in range(6):
                    for e in range(6):yield box(x0+a*50,z0+e*50,x0+a*50+50,z0+e*50+50)
            else:yield c
CL=list(cells());G=b'';ng=0;nt=0
for k,g in list(C.items())+[(5,dk)]:
    g=unary_union([p.simplify(.12 if near(p)<250 else .5) for p in polys(g) if p.area>(1 if near(p)<300 else 25)]).buffer(0)
    GP=polys(g);TG=shapely.STRtree(GP)
    for c in range(len(CL)):
      for h in TG.query(CL[c],predicate='intersects'):
        for p in polys(shapely.clip_by_rect(GP[h],*CL[c].bounds)):
            d=near(p)
            if p.area<(.05 if d<250 else 6 if d<900 else 40):continue
            V=[];key={};T=[]
            for t in shapely.constrained_delaunay_triangles(p).geoms:
                t=shapely.geometry.polygon.orient(t,1);q=[]
                for x,z in list(t.exterior.coords)[:3]:
                    u=(round((x-OX)*20),round(z*20)) if 0 else (round((x-OX)*10),round(z*10))
                    if u not in key:key[u]=len(V);V.append(u)
                    q.append(key[u])
                if len(set(q))==3:T.append(q)
            for s in range(0,1):
                if not T:continue
                if len(V)>255:
                    G+=struct.pack('<BBHH',k,1,len(V),len(T))+np.array(V,'<i2').tobytes()+np.array(T,'<u2').tobytes()
                else:G+=struct.pack('<BBHH',k,0,len(V),len(T))+np.array(V,'<i2').tobytes()+np.array(T,'u1').tobytes()
                ng+=1;nt+=len(T)
print('земля',ng,'тр',nt,'байт',len(G),round(time.time()-T0,1))
# берег: линии по воде; флаг: 1 — большая вода (гранитный парапет), 0 — канал (решётка), 2 — разрыв под мостом
Q=b'';nq=0;big=wat.buffer(-22).buffer(22.5)
for p in polys(wat):
    for r in [p.exterior]+list(p.interiors):
        l=LineString(r.coords)
        if l.length<40:continue
        for a,f in((l.difference(dk),0),(l.intersection(dk),2)):
            for s in lines(a):
                if s.length<.3:continue
                m=s.interpolate(.5,normalized=True)
                if not(-1195<m.x<3495 and -2145<m.y<1545):continue
                ff=2 if f else (1 if big.distance(m)<.8 else 0);c=list(s.coords)
                Q+=struct.pack('<BH',ff,len(c))+b''.join(struct.pack('<hh',round((x-OX)*10),round(z*10)) for x,z in c);nq+=1
# бордюры у проезжей части рядом с обеими площадями
kr=C[0].boundary.intersection(Point(0,0).buffer(240).union(A1.buffer(170)))
from shapely.ops import linemerge
for s in lines(linemerge(lines(kr))):
    s=s.simplify(.1)
    if s.length<1:continue
    c=list(s.coords)
    for i in range(0,len(c)-1,250):
        k=c[i:i+251];Q+=struct.pack('<BH',3,len(k))+b''.join(struct.pack('<hh',round((x-OX)*10),round(z*10)) for x,z in k);nq+=1
# где можно гулять: площадь, сквер вокруг и набережная
wk=box(-215,-215,215,170).difference(bd.buffer(.55)).difference(wat.buffer(1.05)).difference(dk.buffer(3)).intersection(Point(0,0).buffer(205))
wk=max(polys(wk),key=lambda q:q.area).simplify(.15);print('гулять',round(wk.area),len(wk.exterior.coords),len(wk.interiors))
print('берег',nq,len(Q))
# деревья: настоящие точки + посадка в парках и рощах
rg=np.random.default_rng(8);TR=[]
for q in ld:
    if q.get('class')=='tree' and q['g']['type']=='Point':
        p=pl(q['g']);
        if near(p)<1500:TR.append((p.x,p.y,1))
    if q.get('class')=='tree_row':
        l=pl(q['g'])
        for s in np.arange(0,l.length,7):
            p=l.interpolate(s)
            if near(p)<1500:TR.append((p.x,p.y,1))
have=shapely.STRtree([Point(t[0],t[1]) for t in TR]) if TR else None
bad=unary_union([road.buffer(2),foot,bd.buffer(3),wat.buffer(4),plaza.buffer(2)])
gd=unary_union([wood,park.intersection(box(60,-90,560,420)),park.intersection(box(-20,-90,120,60)).difference(LineString([(-26,-34),(6,14)]).buffer(33))]).difference(bad)
print('роща',round(gd.area),'точек',len(TR))
for p in polys(gd):
    if near(p)>1400:continue
    shapely.prepare(p)
    x0,z0,x1,z1=p.bounds;st=7.5
    for x in np.arange(x0,x1,st):
        for z in np.arange(z0,z1,st):
            q=Point(x+rg.random()*st*.8,z+rg.random()*st*.8)
            if p.contains(q) and have.query(q.buffer(4.5)).size==0 and rg.random()<.82:TR.append((q.x,q.y,0))

Tb=b''.join(struct.pack('<hhB',round((x-OX)*10),round(z*10),int(rg.integers(256))) for x,z,_ in TR);print('деревьев',len(TR),collections.Counter(int(near(Point(t[0],t[1]))//300) for t in TR))
inf=J('infra')
pt=lambda c,R_:[(round(p.x,2),round(p.y,2)) for p in (pl(q['g']) for q in inf if q.get('class')==c and q['g']['type']=='Point') if near(p)<R_]
ln=lambda c,R_:[[(round(x,2),round(z,2)) for x,z in s.simplify(.1).coords] for q in inf if q.get('class')==c for s in lines(pl(q['g']) if 'Line' in q['g']['type'] else pl(q['g']).boundary) if near(s)<R_]
E={'lamp':pt('street_lamp',260),'bench':pt('bench',230),'hedge':ln('hedge',160),'fence':ln('fence',170),'hand':J('hand'),'walk':[[(round(x,2),round(z,2)) for x,z in r.coords[:-1]] for r in [wk.exterior]+[i for i in wk.interiors if Polygon(i).area>1]]}
print({k:len(v) for k,v in E.items()})
bb=J('bb');b=lambda x:base64.b64encode(x).decode()
open(OUT,'w').write('// Центр Петербурга: контуры домов, вода, земля, деревья — © участники OpenStreetMap (ODbL), через Overture Maps. Собрано tools/center.py\nexport const N={B:%d,G:%d,Q:%d,T:%d};\nexport const E=%s;\nexport const B="%s";\nexport const G="%s";\nexport const Q="%s";\nexport const T="%s";\n'%(bb['n'],ng,nq,len(TR),json.dumps(E,ensure_ascii=False,separators=(',',':')),bb['bb'],b(G),b(Q),b(Tb)))
import os;print('файл',os.path.getsize(OUT)//1024,'КБ',round(time.time()-T0,1),'с')
