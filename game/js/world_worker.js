// Улица строится в стороне, чтобы карта не замирала
import './mat.js';import {buildWorld} from './world.js';import {V} from './venues.js';import {CARS} from './street.js';import {LBOX,LCIRC} from './liteyny.js';
const m=buildWorld();const o={n:m.n,ni:m.ni,pos:m.pos.slice(0,m.n*3),nrm:m.nrm.slice(0,m.n*4),uv:m.uv.slice(0,m.n*2),col:m.col.slice(0,m.n*4),idx:m.idx.slice(0,m.ni),gidx:Uint32Array.from(m.gidx),chunks:m.chunks,lights:m.lights,probes:m.probes};
postMessage({m:o,V:JSON.parse(JSON.stringify(V)),CARS,LBOX,LCIRC},[o.pos.buffer,o.nrm.buffer,o.uv.buffer,o.col.buffer,o.idx.buffer,o.gidx.buffer]);close();
