// Качать заранее: пока открыта карточка места, его файлы уже едут. Скачанное копится здесь же, а читать можно начать когда угодно.
// when — чего подождать, прежде чем начать; all — приехало целиком (или не приедет)
export function feed(u,when){const a=new AbortController(),q=[],f={er:null,r:null,all:null,on:!when,stop(){a.abort()}};let w=null,end=0,fin;f.all=new Promise(s=>{fin=s});const ring=()=>{w?.();w=null};
 const go=()=>{f.on=true;return fetch(u,{signal:a.signal}).then(r=>{if(!r.ok||!r.body)throw new Error(r.status+' '+u);const rd=r.body.getReader();(async()=>{try{for(;;){const{done,value}=await rd.read();if(done)break;q.push(value);ring()}}catch(e){f.er=e}end=1;ring();fin()})();
  const h={};for(const k of['content-length','content-type']){const v=r.headers.get(k);if(v)h[k]=v}
  return new Response(new ReadableStream({async pull(c){while(!q.length&&!end)await new Promise(s=>{w=s});if(q.length)c.enqueue(q.shift());else if(f.er)c.error(f.er);else c.close()}}),{headers:h})})};
 f.r=when?when.then(go):go();f.r.catch(e=>{f.er=e;fin()});return f}
// забрать: не доехало — обычный запрос
export const take=async(f,u)=>{if(f&&!f.er)try{const r=await f.r;if(!f.er)return r}catch{}return fetch(u)};
