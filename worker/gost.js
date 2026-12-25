// Гостя узнаём по отпечатку адреса, сам адрес нигде не храним и не пишем в журнал.
// Адреса нет или он служебный (запрос пришёл от другого воркера) — отвечаем null: иначе все гости сошли бы за одного.
export const hex=a=>[...a].map(b=>b.toString(16).padStart(2,'0')).join('');
export const sha=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
export async function gost(q,sol){let a=q.headers.get('cf-connecting-ip')??'';if(!a||a.startsWith('2a06:98c0:3600:'))return null;if(a.includes(':'))a=a.split(':',4).join(':');return hex(await sha(a+'|'+sol)).slice(0,24)}
// писать и гулять можно только со страницы этой же игры
export const svoj=q=>q.headers.get('origin')===new URL(q.url).origin;
