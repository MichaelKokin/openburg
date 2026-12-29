// Сжатые картинки для телефона. Видеокарта айфона читает ASTC прямо сжатым: лист вывесок занимает 11 мегабайт вместо 43 и при этом вдвое чётче.
// Пекутся заранее (tools/pack_astc.mjs) и лежат в assets/t/astc. Нет файла, поддержки или разошлась раскладка — телефон рисует по-старому.
import {reader,head} from './bayty.js';
const CODE={4:0x93B0,5:0x93B2,6:0x93B4,8:0x93B7},wait=()=>new Promise(r=>setTimeout(r,0));
// чем качать: телефон подставляет своё (что-то уже могло приехать заранее). calm — подождать, пока видеокарта заберёт отданное: крупное кладём не залпом
export const net={get:u=>fetch(u),calm:()=>wait()};
export const can=gl=>typeof DecompressionStream!=='undefined'&&!!gl.getExtension('WEBGL_compressed_texture_astc')&&way(gl)<2;
export const bytes=async u=>{const r=await net.get('assets/t/astc/'+u+'.bin');if(!r.ok||!r.body)throw new Error('нет '+u);return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
// читает файл по мере скачивания: описание, потом уровни от мелкого к полному
export async function open(u){const r=await net.get('assets/t/astc/'+u+'.bin');if(!r.ok||!r.body)throw new Error('нет '+u);
 const take=reader(r.body,u),J=await head(take);let i=0;
 return{J,next:()=>i<J.L.length?take(J.L[i++][2]):null,get left(){return J.L.length-i}}}
// Каким способом класть. Обычно (0) заводим место сразу под все уровни и заполняем его. Но симулятор айфона при этом теряет уменьшенные копии: вблизи человек как человек, отошёл — чёрный. Бывает ли так на настоящих телефонах, не знаем, поэтому каждую видеокарту один раз
// проверяем на белом квадратике. Потеряла — кладём каждый уровень отдельным вызовом (1): там всё доезжает, но на время загрузки картинка лежит в памяти дважды, и всем подряд так нельзя. Не вышло и это (2) — рисуем по-старому, несжатым
const ways=new WeakMap();
export function way(gl){let k=ways.get(gl);if(k===undefined){if(!gl.getExtension('WEBGL_compressed_texture_astc')){ways.set(gl,2);return 2}k=0;try{while(k<2&&!white(gl,k))k++}catch(e){k=0;console.warn('проверка сжатых картинок',e)}ways.set(gl,k)}return k}
export function white(gl,k,b=4,N=64){const T=gl.TEXTURE_2D,J={b,s:1,d:1},n=Math.log2(N)+1,F=gl.FRAMEBUFFER,P=gl.createProgram(),S=[[gl.VERTEX_SHADER,'void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}'],[gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D s;out vec4 o;void main(){o=textureLod(s,vec2(.5),floor(gl_FragCoord.x));}']].map(([t,c])=>{const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\n'+c);gl.compileShader(h);gl.attachShader(P,h);return h}),t=make(gl,J,N,N,n,0,k),o=gl.createTexture(),f=gl.createFramebuffer(),px=new Uint8Array(n*4);
 // белый блок ASTC одинаков для клетки любого размера
 for(let v=0;v<n;v++){const w=N>>v,d=new Uint8Array(Math.ceil(w/b)**2*16).fill(255);for(let i=0;i<d.length;i+=16){d[i]=252;d[i+1]=253}put(gl,J,t,v,w,w,d,undefined,k)}
 // в одной строке по точке на уровень
 gl.bindTexture(T,o);gl.texStorage2D(T,1,gl.RGBA8,n,1);gl.bindFramebuffer(F,f);gl.framebufferTexture2D(F,gl.COLOR_ATTACHMENT0,T,o,0);gl.viewport(0,0,n,1);gl.linkProgram(P);gl.useProgram(P);gl.bindTexture(T,t);gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,n,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
 gl.useProgram(null);gl.bindFramebuffer(F,null);gl.bindTexture(T,null);gl.deleteFramebuffer(f);gl.deleteTexture(o);gl.deleteTexture(t);S.forEach(h=>gl.deleteShader(h));gl.deleteProgram(P);return gl.isContextLost()||px.every(v=>v>250)}
// Свет лежит по три байта на точку. Метал таких картинок не знает, и Сафари раскладывает их в четыре байта сам, построчно и мимо общей очереди. Симулятор так теряет картинку целиком: стены выходили чёрными. Где способ не обычный, раскладываем сами
let U4;export const four=(d,at,n)=>{if(!U4||U4.length<n)U4=new Uint32Array(n);for(let i=0;i<n;i++,at+=3)U4[i]=d[at]|d[at+1]<<8|d[at+2]<<16|0xff000000;return new Uint8Array(U4.buffer,0,n*4)};
// завести картинку на видеокарте: n уровней, полный — w×h
export function make(gl,J,w,h,n,an=0,k=J.d>1?0:way(gl)){const T=J.d>1?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,f=CODE[J.b]+(J.s?0x20:0),t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T,t);if(k===1)gl.texParameteri(T,gl.TEXTURE_MAX_LEVEL,n-1);else if(J.d>1)gl.texStorage3D(T,n,f,w,h,J.d);else gl.texStorage2D(T,n,f,w,h);
 gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(an){const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(T,e.TEXTURE_MAX_ANISOTROPY_EXT,an)}return t}
// уровень v целиком, а если дан y — полоса внутри него
export function put(gl,J,t,v,w,h,d,y,k=J.d>1?0:way(gl)){const T=J.d>1?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,f=CODE[J.b]+(J.s?0x20:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T,t);if(J.d>1)gl.compressedTexSubImage3D(T,v,0,0,0,w,h,J.d,f,d);else if(k===1&&y===undefined)gl.compressedTexImage2D(T,v,f,w,h,0,d);else gl.compressedTexSubImage2D(T,v,0,y??0,w,h,f,d)}
// целиком
export async function whole(gl,u,an=4,mx=99){const f=await open(u),J=f.J,a=J.L.length,n=Math.min(a,mx),t=make(gl,J,J.w,J.h,n,an);try{for(let i=0;i<a;i++){const d=await f.next();if(a-1-i<n)put(gl,J,t,a-1-i,J.L[i][0],J.L[i][1],d);if(d.length>1e6)await net.calm()}}catch(e){gl.deleteTexture(t);throw e}return t}
