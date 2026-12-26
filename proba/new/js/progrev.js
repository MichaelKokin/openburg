// ─── Прогрев. Видеокарта собирает программу при первом рисунке, и страница в это время стоит. Сборка своя у каждого сочетания:
// программа, куда рисуем, сглаживание, прозрачность, сетка человека. Поэтому рисуем крошечные пробные кадры, в каждом ровно один
// ещё не виданный рисунок: между ними страница живёт, а процент идёт. Что уже собрано, второй раз не собираем ───
const D4=['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'],MAIN=/^(st|lf|fl|sg|dy|dg|pp|sky|glow)/;
// дождаться, пока видеокарта разберётся с отданным: страница при этом живёт
export const calm=async(gl,ms=12e3)=>{if(gl.isContextLost())return;const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0),e=performance.now()+ms;gl.flush();while(f&&performance.now()<e){await new Promise(q=>setTimeout(q,8));if(gl.clientWaitSync(f,0,0)!==gl.TIMEOUT_EXPIRED)break}gl.deleteSync(f)};
export function progrev(say=()=>{}){const pipe=new Set();
 // ok — ещё нужно? draw — нарисовать пробный кадр, rest — дождаться его, step — что сделать, когда собрали ещё один
 const drip=async(r,ok,draw,rest,step)=>{const gl=r.gl,P=WebGL2RenderingContext.prototype,by=new Map(Object.entries(r.progs).map(([n,q])=>[q.p,n]));let S,nm,re,k,left,more;
  const own={useProgram:p=>{nm=by.get(p)??'?'},bindFramebuffer:(t,f)=>{re=f===r.fRf?1:0},bindVertexArray:v=>{k=v?.k|0},enable:c=>{S[c]=1},disable:c=>{S[c]=0},blendFunc:(a,b)=>{S.f=a+'.'+b}},H={};
  for(const n in own){const q=P[n];H[n]=(...a)=>{own[n](...a);return q.apply(gl,a)}}
  for(const n of D4){const q=P[n];H[n]=(...a)=>{const id=MAIN.test(nm)?nm+(k?'б':'')+re+(S[gl.BLEND]?S.f:'')+(S[gl.SAMPLE_ALPHA_TO_COVERAGE]?'а':'')+(r.fM&&!re?'с'+r.q.msaa:''):nm;if(pipe.has(id))return;if(!left){more=1;return}left=0;pipe.add(id);say('рисунок '+id);q.apply(gl,a)}}
  // подмена живёт только внутри кадра: между кадрами видеокарте рисуют и другие, например стены
  try{for(let i=0;i<40&&ok();i++){S={};nm='';re=k=more=0;left=1;Object.assign(gl,H);try{draw()}finally{for(const n in H)delete gl[n]}await rest();if(left)break;await step?.();if(!more)break}}finally{r.sk=[null,null]}};
 // все рисунки, какие могут понадобиться в эту сторону: M — какие бывают сглаживания. pr — пробный кадр (render.js): отражение включено всегда, первый встречный рисуется обеими сетками
 drip.all=async(r,ok,M,draw,rest,step,full=1)=>{const q=r.q,{msaa,ao}=q;try{for(const m of M)for(let i=full;i>=0&&ok();i--){q.msaa=m;q.ao=1;q.pr=1+i;await drip(r,ok,draw,rest,step)}}finally{Object.assign(q,{msaa,ao,pr:0})}};
 drip.pipe=pipe;return drip}
