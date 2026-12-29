// node tools/src/kanal.mjs [--check]. Не тянет карту при каждой правке.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {footgraph} from './peshkom.mjs';
const osm=JSON.parse(fs.readFileSync(new URL('./kanal-osm.json',import.meta.url)));
const dst=new URL('../../game/js/kanal_data.js',import.meta.url);
const xy=([lon,lat])=>[+(55660*(lon-30.30222)).toFixed(2),+(111320*(59.93639-lat)).toFixed(2)];
// Задаём начало и конец каждого прохода. Промежуточные точки и состав путей выбирает граф.
const t=performance.now(),graph=footgraph(osm,xy);
if(process.argv[2]==='--route'){
 const [from,to]=process.argv.slice(3).map(Number);
 console.log(JSON.stringify(graph.path(from,to)));
 process.exit(0)
}
const anchors={
 crossing:[1600974980,1600974929],south:[1600974956,4178308592],bridge:[11395665830,3590419969],
 steps:[1303412174,1303412219],east:[1303412209,1600974931],west:[1303412214,1600974956]
};
const lines=Object.entries(anchors).map(([k,ids])=>[k,graph.path(...ids)]);
const data=Object.fromEntries(lines.map(([k,r])=>[k,r.line]));
const gates=osm.gates.map(([id,x,y])=>{
 assert.deepEqual(graph.points.get(id),xy([x,y]));
 assert.ok(lines.some(([,r])=>r.ids.includes(id)),'Калитка вне дорожки '+id);
 return xy([x,y])
});
const out='// © OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright\n'+
 '// tools/src/kanal.mjs · '+osm.timestamps.join(', ')+'\n'+
 'export const paths='+JSON.stringify(data)+',gates='+JSON.stringify(gates)+';\n';
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(dst,'utf8'),out);else fs.writeFileSync(dst,out);
if(process.argv.includes('--bench'))console.log('Граф и шесть линий, мс',+(performance.now()-t).toFixed(2));
console.log(Object.keys(data).length,'маршрутов,',gates.length,'калитки,',Buffer.byteLength(out),'байт');
