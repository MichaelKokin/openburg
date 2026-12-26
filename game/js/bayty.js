// Байты вместо картинок. Посчитанный свет и выкройки людей — числа, а не рисунки, и отдавать их браузеру как картинку нельзя:
// Сафари раскрывает и режет картинки (createImageBitmap) в отдельном процессе, виснет на этом по пятнадцать секунд и отдаёт пустоту. Город стоял чёрный, люди пропадали.
// Файл — gzip: длина описания, описание {w,h,b,k}, дальше полосы по b строк. k=1: зелёный вычтен из красного и синего, от каждой точки взята разность с прошлой, цвета лежат порознь.
export const can=typeof DecompressionStream!=='undefined';
// читать поток ровно по столько байт, сколько просят
export const reader=(body,u='')=>{const rd=body.pipeThrough(new DecompressionStream('gzip')).getReader();let q=[],n=0;
 return async k=>{while(n<k){const{done,value}=await rd.read();if(done)throw new Error('файл оборвался: '+u);q.push(value);n+=value.length}const o=new Uint8Array(k);let j=0;while(j<k){const v=q[0],m=Math.min(v.length,k-j);o.set(m<v.length?v.subarray(0,m):v,j);j+=m;if(m<v.length)q[0]=v.subarray(m);else q.shift()}n-=k;return o}};
export const head=async take=>{const l=new DataView((await take(4)).buffer).getUint32(0,true);return JSON.parse(new TextDecoder().decode(await take(l)))};
export const packed=async b=>{const h=new Uint8Array(await b.slice(0,2).arrayBuffer());return h[0]===31&&h[1]===139};
// полосы картинки по порядку: {y,n,d} — с какой строки, сколько строк, сами точки (RGB)
export async function rows(blob){const take=reader(blob.stream()),{w,h,b:B,k}=await head(take);let y=0,r=0,g=0,b=0;
 return{w,h,async next(){if(y>=h)return null;const n=Math.min(B,h-y),N=n*w,s=await take(N*3),o={y,n,d:s};y+=n;if(!k)return o;const d=o.d=new Uint8Array(N*3);for(let i=0,j=0;i<N;i++){r=r+s[i]&255;g=g+s[N+i]&255;b=b+s[2*N+i]&255;d[j++]=r+g;d[j++]=g;d[j++]=b+g}return o}}}
// целиком одним куском: выкройки людей
export async function whole(b){const z=await rows(b),o=new Uint8Array(z.w*z.h*3);for(let q;(q=await z.next());)o.set(q.d,q.y*z.w*3);return{px:o,width:z.w,height:z.h}}
// обычная <img>: её Сафари раскрывает прямо в странице и ничего не теряет
export async function pic(b){const i=new Image(),u=URL.createObjectURL(b);i.src=u;try{await i.decode()}finally{URL.revokeObjectURL(u)}return i}
export const APPLE=typeof navigator!=='undefined'&&!!navigator.vendor?.startsWith('Apple');
export const bitmap=(b,o)=>APPLE?pic(b):createImageBitmap(b,o);
// Холст. В Сафари он живёт в видеопроцессе, и первый штрих на новом холсте иногда ждёт ответа пятнадцать секунд: карта стоит, а потом Сафари закрывает видеопроцесс вместе с городом.
// С пометкой willReadFrequently холст лежит в памяти страницы, и ждать некого. Вид тот же. Пометку решает самый первый getContext, поэтому холсты заводим только отсюда.
export const g2=(c,o)=>c.getContext('2d',APPLE?{willReadFrequently:true,...o}:o);
