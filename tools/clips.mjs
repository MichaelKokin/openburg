// Все реплики с голосом для каждой: talk.js и пасхалки (что модуль отдаёт как SAY: имя записи → [голос, текст]). node tools/clips.mjs > clips.json
const T=await import(new URL('../game/js/talk.js',import.meta.url));const o=[];
T.CHATS.forEach((q,i)=>{o.push(['c'+i,T.VO[i],q.s]);q.a.forEach((r,j)=>o.push(['c'+i+'bc'[j],T.VO[i],r[1]]))});
const D=['d0','d1','d2','d3','m1','f1'];T.DOORS.forEach((q,i)=>{o.push(['d'+i,D[i],q.s]);q.a.forEach((r,j)=>o.push(['d'+i+'bc'[j],D[i],r[1]]))});
const c={m:0,f:0};for(const k in T.NOTES)T.NOTES[k].forEach((q,j)=>o.push(['n_'+k+j,q[0]+c[q[0]]++%3,q[1]]));
import {readdirSync} from 'fs';const J=new URL('../game/js/',import.meta.url);for(const f of readdirSync(J).filter(f=>f.endsWith('.js')&&!/worker|_data/.test(f)).sort()){let S;try{S=(await import(new URL(f,J))).SAY}catch{continue}for(const k in S??{})if(Array.isArray(S[k])&&typeof S[k][1]==='string')o.push([k,S[k][0],S[k][1]])}
console.log(JSON.stringify(o));
