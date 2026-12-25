# Карта города для входа: python city.py ПАПКА_С_ДАННЫМИ. Данные — Overture Maps (© участники OpenStreetMap, ODbL): water.json, land_use.json, segment.json
import json,sys,math
from shapely.geometry import shape,box,MultiPolygon,Polygon,LineString
from shapely.ops import unary_union,linemerge,transform
D=sys.argv[1];W,S,E,N=30.17,59.893,30.44,59.988;K=2.0;cx=math.cos(math.radians(59.94))*111320/K;cy=111320/K
pr=lambda g:transform(lambda x,y,z=None:((x-W)*cx,(N-y)*cy),g);BB=box(-400,-400,(E-W)*cx+400,(N-S)*cy+400)
L=lambda k:json.load(open(f'{D}/{k}.json'))
def enc(pts):
    o=[];a=b=0
    for x,y in pts:
        x=round(x);y=round(y)
        if o and x==a and y==b: continue
        o+=[x-a,y-b];a,b=x,y
    return o
def polys(gs,tol,mn):
    u=unary_union([g.buffer(0) for g in gs]).intersection(BB).simplify(tol);u=u.geoms if hasattr(u,'geoms') else [u];o=[]
    for p in u:
        if p.geom_type!='Polygon' or p.area<mn: continue
        o.append([enc(p.exterior.coords)]+[enc(r.coords) for r in p.interiors if Polygon(r).area>mn*.4])
    return o
wa=[pr(shape(a['g'])) for a in L('water') if 'Polygon' in a['g']['type'] and a['c'] not in('swimming_pool','wastewater','fountain')]
pk=[pr(shape(a['g'])) for a in L('land_use') if 'Polygon' in a['g']['type'] and a['c'] in('park','garden','cemetery')]
sg=L('segment');R={}
for k,cs,tol,mn in(('a',('motorway','trunk','primary'),2,14),('b',('secondary','tertiary'),2.5,14),('c',('residential','unclassified','living_street','pedestrian'),3,20),('t',('standard_gauge',),4,90)):
    m=linemerge(unary_union([pr(shape(a['g'])) for a in sg if a['c'] in cs]));R[k]=[enc(l.simplify(tol).coords) for l in (m.geoms if hasattr(m,'geoms') else [m]) if l.length>mn]
J={'k':[W,N,cx,cy],'w':round((E-W)*cx),'h':round((N-S)*cy),'water':polys(wa,2,60),'park':polys(pk,4,900),'road':R}
json.dump(J,open('game/assets/city.json','w'),separators=(',',':'));print(J['w'],J['h'],len(J['water']),len(J['park']),{k:len(v) for k,v in R.items()})
