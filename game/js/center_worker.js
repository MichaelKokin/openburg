// Центр строится отдельно и только тогда, когда туда едут
import './mat.js';import {buildCenter,CCIRC,ROAD,WALK,SEATS} from './center.js';
const m=buildCenter(),o={n:m.n,ni:m.ni,pos:m.pos.slice(0,m.n*3),nrm:m.nrm.slice(0,m.n*4),uv:m.uv.slice(0,m.n*2),col:m.col.slice(0,m.n*4),idx:m.idx.slice(0,m.ni),gidx:Uint32Array.from(m.gidx),chunks:m.chunks,lights:m.lights,probes:m.probes};
postMessage({m:o,circ:CCIRC,road:ROAD,walk:WALK,seats:SEATS},[o.pos.buffer,o.nrm.buffer,o.uv.buffer,o.col.buffer,o.idx.buffer,o.gidx.buffer]);close();
