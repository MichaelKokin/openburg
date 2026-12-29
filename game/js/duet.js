// «Две гитары на Некрасова». Своя короткая перекличка, без записей и сетевых запросов.
// Один монофонический буфер на 7 с. Создаём только по нажатию, не в игровом цикле.
const rate=22050;
export function duet(c){
 const b=c.createBuffer(1,rate*7,rate),out=b.getChannelData(0);
 // Щипок струны. Дробная часть задержки сохраняет строй на верхних нотах.
 function string(beat,note,beats,gain){
  const hz=440*2**((note-69)/12),period=rate/hz-.5;
  const n=Math.floor(period),f=period-n,ring=new Float32Array(n+1);
  let seed=23+note,prev=0;
  for(let i=0;i<ring.length;i++){
   seed=seed*16807%2147483647;
   const a=2*Math.PI*i/period;
   ring[i]=.63*Math.sin(a)+.21*Math.sin(2*a)+.11*Math.sin(3*a)+.27*(seed/2147483647-.5)
  }
  const start=Math.round((.46+.302*beat)*rate),len=Math.min(out.length-start,Math.round(beats*.302*rate));
  for(let i=0,j=0;i<len;i++){
   const k=j===n?0:j+1;
   const v=ring[k]*(1-f)+ring[j]*f;
   ring[j]=.494*(prev+v);prev=v;j=k;
   out[start+i]+=gain*v*Math.min(1,i/55,(len-i)/980)
  }
 }
 // Низ ведёт размер, второй голос сначала отвечает, потом подхватывает в терцию.
 for(const [t,n] of [[0,45],[2.5,52],[4,43],[6.5,50],[8,41],[10.5,48],[12,40],[14,47],[16,45]]){
  string(t,n,t===16?4.8:2.1,.25)
 }
 for(const [t,n,d] of [[0,64,1],[1,71,1.5],[2.55,69,2],[4.5,62,1],[5.5,67,1.4],[7,71,.8],
  [8,69,1.4],[9.5,64,.55],[10.1,65,1.8],[12,62,.85],[13,68,1.4],[14.5,71,1],[16,69,4.6]]){
  string(t,n,d,.21)
 }
 for(const [t,n] of [[8.04,65],[9.55,60],[10.16,62],[12.04,59],[13.07,64],[14.55,68],[16.05,64]]){
  string(t,n,t>16?4.5:1.28,.14)
 }
 return b
}
