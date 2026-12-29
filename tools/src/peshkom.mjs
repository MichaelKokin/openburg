// Небольшое извлечение из OSM. У каждого пути сохраняются исходные ID узлов.
// Геометрическое пересечение линий (мост, набережная под ним) не образует проход.
import assert from 'node:assert/strict';
export function footgraph(osm,project){
 const points=new Map(),edges=new Map();
 for(const [way,[kind,line]] of Object.entries(osm.ways)){
  if(!['sidewalk','crossing','footway','pedestrian','steps','path','traffic_island','bridge'].includes(kind))continue;
  const ids=osm.nodes[way];
  assert.equal(ids.length,line.length,'число узлов '+way);
  for(let i=0;i<line.length;i++){
   const id=ids[i],xy=project(line[i]);
   if(points.has(id))assert.deepEqual(points.get(id),xy,'разные координаты узла '+id);
   else{points.set(id,xy);edges.set(id,[])}
   if(!i)continue;
   const prev=ids[i-1],[x,z]=points.get(prev),len=Math.hypot(xy[0]-x,xy[1]-z);
   edges.get(id).push({to:prev,kind,way,len});edges.get(prev).push({to:id,kind,way,len})
  }
 }
 // Для нескольких сотен узлов на квартал. В игру уходит только утверждённая линия.
 function path(from,to){
  assert.ok(points.has(from)&&points.has(to),'Нет узла '+from+' или '+to+' в выборке');
  const todo=new Set([from]),length=new Map([[from,0]]),parent=new Map();
  while(todo.size){
   let id;
   for(const v of todo)if(id===undefined||length.get(v)<length.get(id))id=v;
   if(id===to)break;
   todo.delete(id);
   for(const e of edges.get(id)){
    const d=length.get(id)+e.len;
    if(d>=(length.get(e.to)??Infinity))continue;
    todo.add(e.to);length.set(e.to,d);parent.set(e.to,{id,way:e.way,kind:e.kind})
   }
  }
  assert.ok(length.has(to),'Нет непрерывной дороги '+from+' → '+to);
  const ids=[to],vias=[];
  while(ids.at(-1)!==from){
   const {id,way,kind}=parent.get(ids.at(-1));
   if(vias.at(-1)?.way!==way)vias.push({way,kind});
   ids.push(id)
  }
  ids.reverse();
  return {meters:+length.get(to).toFixed(2),vias:vias.reverse(),ids,line:ids.map(i=>points.get(i))}
 }
 return {path,points}
}
