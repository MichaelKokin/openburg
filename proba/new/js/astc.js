// Сжатые картинки для телефона. Видеокарта айфона читает ASTC прямо сжатым: лист вывесок занимает 11 мегабайт вместо 43 и при этом вдвое чётче.
// Пекутся заранее (tools/pack_astc.mjs) и лежат в assets/t/astc. Нет файла, поддержки или разошлась раскладка — телефон рисует по-старому.
const CODE={4:0x93B0,5:0x93B2,6:0x93B4,8:0x93B7},wait=()=>new Promise(r=>setTimeout(r,0));
// чем качать: телефон подставляет своё (что-то уже могло приехать заранее). calm — подождать, пока видеокарта заберёт отданное: крупное кладём не залпом
export const net={get:u=>fetch(u),calm:()=>wait()};
export const can=gl=>typeof DecompressionStream!=='undefined'&&!!gl.getExtension('WEBGL_compressed_texture_astc');
export const bytes=async u=>{const r=await net.get('assets/t/astc/'+u+'.bin');if(!r.ok||!r.body)throw new Error('нет '+u);return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
// читает файл по мере скачивания: описание, потом уровни от мелкого к полному
export async function open(u){const r=await net.get('assets/t/astc/'+u+'.bin');if(!r.ok||!r.body)throw new Error('нет '+u);
 const rd=r.body.pipeThrough(new DecompressionStream('gzip')).getReader();let q=[],n=0;
 const take=async k=>{while(n<k){const{done,value}=await rd.read();if(done)throw new Error('файл оборвался: '+u);q.push(value);n+=value.length}const o=new Uint8Array(k);let j=0;while(j<k){const v=q[0],m=Math.min(v.length,k-j);o.set(m<v.length?v.subarray(0,m):v,j);j+=m;if(m<v.length)q[0]=v.subarray(m);else q.shift()}n-=k;return o};
 const l=new DataView((await take(4)).buffer).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(await take(l)));let i=0;
 return{J,next:()=>i<J.L.length?take(J.L[i++][2]):null,get left(){return J.L.length-i}}}
// завести картинку на видеокарте: n уровней, полный — w×h
export function make(gl,J,w,h,n,an=0){const T=J.d>1?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,f=CODE[J.b]+(J.s?0x20:0),t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T,t);if(J.d>1)gl.texStorage3D(T,n,f,w,h,J.d);else gl.texStorage2D(T,n,f,w,h);
 gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(an){const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(T,e.TEXTURE_MAX_ANISOTROPY_EXT,an)}return t}
export function put(gl,J,t,v,w,h,d,y=0){const T=J.d>1?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,f=CODE[J.b]+(J.s?0x20:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T,t);if(J.d>1)gl.compressedTexSubImage3D(T,v,0,0,0,w,h,J.d,f,d);else gl.compressedTexSubImage2D(T,v,0,y,w,h,f,d)}
// несколько слоёв одного уровня: большой слой кладём понемногу, чтобы кадр не вздрагивал
export function slab(gl,J,t,v,l,w,h,k,d){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY,v,0,0,l,w,h,k,CODE[J.b]+(J.s?0x20:0),d)}
// целиком
export async function whole(gl,u,an=4,mx=99){const f=await open(u),J=f.J,a=J.L.length,n=Math.min(a,mx),t=make(gl,J,J.w,J.h,n,an);try{for(let i=0;i<a;i++){const d=await f.next();if(a-1-i<n)put(gl,J,t,a-1-i,J.L[i][0],J.L[i][1],d);if(d.length>1e6)await net.calm()}}catch(e){gl.deleteTexture(t);throw e}return t}
