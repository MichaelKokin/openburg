// Листы под картой: карта стоит, листы едут поверх. Плакат ведёт к манифесту, «К карте» обратно
import {REPO} from './places.js';
const $=i=>document.getElementById(i);
export class Listy{
 constructor(){$('poster').onclick=()=>this.to($('man'));$('up').onclick=()=>this.to();
  const s=$('start'),cur=()=>document.body.classList.toggle('read',s.scrollTop>innerHeight*.8);s.addEventListener('scroll',cur,{passive:true});cur();
  // слова про гитхаб становятся ссылками, когда у игры есть свой репозиторий
  if(REPO)for(const a of document.querySelectorAll('[data-gh]')){a.href=REPO+(a.dataset.gh?'/blob/main/'+a.dataset.gh:'');a.target='_blank';a.rel='noopener';a.hidden=false}}
 // долистать до листа e или обратно к карте
 to(e){const s=$('start'),y=e?e.getBoundingClientRect().top+s.scrollTop:0;s.scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});let n=0;return new Promise(r=>{const f=()=>Math.abs(s.scrollTop-y)<2||++n>90?r():requestAnimationFrame(f);f()})}
}
