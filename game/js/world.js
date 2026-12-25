// Порядок сборки мира. Менять порядок = заново считать свет (tools/bake.sh).
import {Mesh} from './mesh.js';import {street,monument} from './street.js';import {venues} from './venues.js';import {liteyny} from './liteyny.js';import {bridge} from './bridge.js';import './podp.js';
export function buildWorld(m=new Mesh()){street(m);venues(m,['f451','hroniki','redrum','par','vino']);liteyny(m);venues(m,['podp']);bridge(m);monument(m);return m}
