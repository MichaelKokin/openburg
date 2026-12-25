// Книга жалоб и пожеланий на открытом сайте.
//   GET  kniga            — отобранные записи
//   POST kniga            — новая запись, видна только хозяину
//   GET  kniga/stol       — стол хозяина: пустить, убрать
// Нужен секрет STOL — длинный пароль от стола. Без него книга закрыта, а игра работает.
// Адреса гостей не храним: от них остаётся отпечаток на минуту, чтобы не писали пачками.
import {DurableObject} from 'cloudflare:workers';import {gost,hex,sha,svoj} from './gost.js';
const MAX=400,KEEP=500;
const J=(o,s=200,h={})=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...h}});
const clean=(s,n)=>String(s??'').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,' ').replace(/ {2,}/g,' ').replace(/\n{2,}/g,'\n').trim().slice(0,n);
const same=async(a,b)=>{const[x,y]=[await sha(a),await sha(b)];let d=0;for(let i=0;i<32;i++)d|=x[i]^y[i];return d===0};
const body=async q=>{try{const t=await q.text();return t.length>4000?null:JSON.parse(t||'{}')}catch{return null}};

export class Kniga extends DurableObject{
 constructor(c,env){super(c,env);
  this.q('CREATE TABLE IF NOT EXISTS zapisi(id TEXT PRIMARY KEY,t TEXT,n TEXT,c TEXT,w INTEGER,at INTEGER)');   // w — когда написали, at — когда пустили; 0 — ждёт
  this.q('CREATE TABLE IF NOT EXISTS pauza(k TEXT PRIMARY KEY,n INTEGER,til INTEGER)')}
 q(s,...a){return this.ctx.storage.sql.exec(s,...a).toArray()}
 async fetch(q){
  const p=new URL(q.url).pathname.replace(/^\/kniga\/?/,''),m=q.method,STOL=this.env.STOL;
  if(!STOL)return J({error:'Книга ещё не заведена.'},503);
  if(p==='')return m==='GET'?J({list:this.list()},200,{'cache-control':'public, max-age=60'}):m==='POST'?this.add(q):J({error:'Так нельзя.'},405);
  if(p==='stol'&&m==='GET')return desk();
  if(p.startsWith('stol/')&&m==='POST'){
   const g=await gost(q,STOL),k='p'+g,a=q.headers.get('authorization')??'';
   if(g&&this.raz(k)>=10)return J({error:'Слишком много попыток. Подождите десять минут.'},429);
   if(!a.startsWith('Bearer ')||!await same(a.slice(7),STOL)){if(g)await this.eshe(k,6e5);return J({error:'Пароль не тот.'},401)}
   const id=String((await body(q))?.id??'');
   if(p==='stol/list')return J({wait:this.q('SELECT id,t,n,c,w AS at FROM zapisi WHERE at=0 ORDER BY w LIMIT 200'),list:this.list()});
   if(p==='stol/ok')return this.q("UPDATE zapisi SET at=?,c='' WHERE id=? AND at=0 RETURNING id",Date.now(),id).length?J({ok:1}):J({error:'Такой записи уже нет.'},404);
   if(p==='stol/drop'||p==='stol/out'){this.q('DELETE FROM zapisi WHERE id=?',id);return J({ok:1})}
  }
  return J({error:'Нет такой страницы.'},404)}
 list(){return this.q('SELECT id,t,n,w,at FROM zapisi WHERE at>0 ORDER BY at DESC LIMIT '+KEEP)}
 async add(q){
  if(!svoj(q))return J({error:'Писать можно только со страницы игры.'},403);
  const b=await body(q),t=clean(b?.t,MAX),g=await gost(q,this.env.STOL),k='z'+g;if(t.length<3)return J({error:'Пусто. Напишите хоть что-нибудь.'},400);
  if(g&&this.raz(k))return J({error:'Не так быстро. Чернила сохнут.'},429);
  if(this.q('SELECT count(*) AS n FROM zapisi WHERE at=0')[0].n>=KEEP)return J({error:'Книга исписана. Загляните завтра.'},503);
  if(g)await this.eshe(k,6e4);
  const w=Date.now(),id=/^[a-z0-9]{6,24}$/.test(b.id??'')?b.id:w.toString(36)+hex(crypto.getRandomValues(new Uint8Array(3)));
  this.q('INSERT OR IGNORE INTO zapisi VALUES(?,?,?,?,?,0)',id,t,clean(b.n,40),clean(b.c,60),w);return J({ok:1})}
 // сколько раз гость уже приходил за последнее время; отпечатки с истёкшим сроком стираем
 raz(k){return this.q('SELECT n FROM pauza WHERE k=? AND til>?',k,Date.now())[0]?.n??0}
 eshe(k,ms){this.q('DELETE FROM pauza WHERE til<=?',Date.now());this.q('INSERT INTO pauza VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1',k,Date.now()+ms);return this.alarm()}
 async alarm(){this.q('DELETE FROM pauza WHERE til<=?',Date.now());const t=this.q('SELECT min(til) AS t FROM pauza')[0].t;if(t)await this.ctx.storage.setAlarm(t+1)}
}

// стол хозяина: простая страница, весь чужой текст вставляется только как текст
function desk(){const nonce=hex(crypto.getRandomValues(new Uint8Array(12)));return new Response(`<!DOCTYPE html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Стол: книга жалоб</title>
<style>body{margin:0 auto;max-width:720px;padding:24px 18px 60px;font:17px/1.5 Georgia,serif;color:#211c1a;background:#f3f3f0}h1,h2{font:700 26px/1.2 sans-serif;color:#b83b17}h2{font-size:20px;margin:32px 0 8px}article{margin:10px 0;padding:12px 14px;background:#fff;border-left:4px solid #b83b17}p{margin:0 0 6px;white-space:pre-line;overflow-wrap:anywhere}small{color:#5d5755}button{min-height:44px;margin:8px 8px 0 0;padding:0 16px;border:1px solid #b83b17;background:#fff;color:#b83b17;font:16px sans-serif}button.y{background:#b83b17;color:#fff}input{width:100%;box-sizing:border-box;height:48px;padding:0 14px;font:17px sans-serif}</style>
<h1>Книга жалоб и пожеланий</h1><form id="f"><label>Пароль от стола <input id="k" type="password" autocomplete="current-password"></label><button class="y">Открыть</button></form><div id="o" aria-live="polite"></div>
<script nonce="${nonce}">
const $=i=>document.getElementById(i),el=(t,x,c)=>{const e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e};let K='';
const api=async(p,b)=>{const r=await fetch('stol/'+p,{method:'POST',headers:{authorization:'Bearer '+K,'content-type':'application/json'},body:JSON.stringify(b||{})});const j=await r.json();if(!r.ok)throw new Error(j.error||'Не вышло');return j};
const row=(r,B)=>{const a=el('article');a.append(el('p',r.t),el('small',(r.n||'без подписи')+', '+new Date(r.w||r.at).toLocaleString('ru-RU')+(r.c?', ответить: '+r.c:'')),el('br'));for(const[n,p,c]of B){const b=el('button',n,c);b.onclick=async()=>{b.disabled=true;try{await api(p,{id:r.id});a.remove()}catch(e){b.disabled=false;b.textContent=e.message}};a.append(b)}return a};
const show=async()=>{const d=await api('list'),o=$('o');o.replaceChildren(el('h2',d.wait.length?'На проверке: '+d.wait.length:'На проверке пусто'),...d.wait.map(r=>row(r,[['Пустить','ok','y'],['Убрать','drop']])),el('h2','В книге: '+d.list.length),...d.list.map(r=>row(r,[['Убрать из книги','out']])));$('f').hidden=true};
$('f').onsubmit=async e=>{e.preventDefault();K=$('k').value;try{await show();sessionStorage.setItem('stol',K)}catch(x){$('o').replaceChildren(el('p',x.message))}};
K=sessionStorage.getItem('stol')||'';if(K)show().catch(()=>{});
</script></html>`,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','content-security-policy':`default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'`}})}
