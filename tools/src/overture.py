import pyarrow.dataset as ds,pyarrow.fs as fs,pyarrow.compute as pc,sys,json,os,time
from shapely import wkb
R,typ,theme=sys.argv[1:4];b=list(map(float,sys.argv[4].split(',')));out=sys.argv[5]
from urllib.parse import urlparse
px=os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
s=fs.S3FileSystem(anonymous=True,region='us-west-2',**({'proxy_options':px} if px else {}))
t=time.time();D=ds.dataset(f'overturemaps-us-west-2/release/{R}/theme={theme}/type={typ}/',filesystem=s,format='parquet')
f=(pc.field('bbox','xmin')<b[2])&(pc.field('bbox','xmax')>b[0])&(pc.field('bbox','ymin')<b[3])&(pc.field('bbox','ymax')>b[1])
cols=[c for c in ['id','geometry','height','num_floors','min_height','roof_shape','roof_height','has_parts','names','class','subtype','facade_color','building_id','roof_color','is_underground','road_flags','subclass','width_rules','surface','level'] if c in D.schema.names]
T=D.to_table(filter=f,columns=cols);o=[]
for r in T.to_pylist():
    g=wkb.loads(r.pop('geometry'));r['g']=g.__geo_interface__;n=r.pop('names',None);r['name']=(n or {}).get('primary');o.append({k:v for k,v in r.items() if v is not None})
json.dump(o,open(out,'w'),ensure_ascii=False);print(typ,len(o),round(time.time()-t),'с')
