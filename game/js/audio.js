// Звук: музыка из дверей, гул голосов, шаги, звон стаканов
import {BARS} from './data.js';import {V,toW} from './venues.js';
const LEN={hroniki:62.609,redrum:65.455,vino:63.471,books:58.182,guitar:39.184,crowd:24,city:30,rain:16};
export class Sound{
 constructor(){this.on=false;this.buf={};this.src={};this.vol=.8}
 // Вызывать прямо из нажатия. Safari после звонка может дать interrupted.
 resume(){const c=this.ctx;if(!c||!this.vol||c.state==='running')return;if(c.state==='closed'){this.start();return}
  try{c.resume().catch(()=>this.changed?.())}catch{this.changed?.()}}
 start(){if(this.ctx?.state==='closed'){this.hush();this.src={};this.w=this.an=this.out=this.ctx=null}
  if(this.ctx){this.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{const c=this.ctx=new C({latencyHint:'interactive'});this.out=c.createGain();this.out.gain.value=this.vol;const cp=c.createDynamicsCompressor();cp.threshold.value=-10;cp.ratio.value=3;this.out.connect(cp).connect(c.destination);c.onstatechange=()=>this.changed?.();this.resume();const n=c.sampleRate*1.5|0;this.nb=c.createBuffer(1,n,c.sampleRate);const d=this.nb.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.on=true}catch(e){this.out=this.ctx=null}}
 mute(m){this.vol=m?0:.8;
  if(!m){for(const k in this.src)if(this.src[k].err)delete this.src[k];this.start()}
  if(this.out)this.out.gain.setTargetAtTime(this.vol,this.ctx.currentTime,.05);
  this.changed?.()}
 dec(a){return this.ctx.decodeAudioData(a)}
 // дорожка грузится, только когда к ней подошли
 track(k){let s=this.src[k];if(s)return s;s=this.src[k]={g:null,t0:0};const c=this.ctx;(async()=>{try{s.abort=new AbortController();const r=await fetch('assets/'+k+'.mp3',{signal:s.abort.signal});if(!r.ok)throw Error('audio '+r.status);const a=await r.arrayBuffer();if(s.err||this.ctx!==c)return;
  const b=await this.dec(a);if(s.err||this.ctx!==c||this.src[k]!==s)return;const q=c.createBufferSource();q.buffer=b;q.loop=true;const L=LEN[k];if(b.duration>=L+.03){q.loopStart=.03;q.loopEnd=.03+L}s.f=c.createBiquadFilter();s.f.type='lowpass';s.f.frequency.value=600;s.g=c.createGain();s.g.gain.value=0;s.p=c.createStereoPanner?c.createStereoPanner():c.createGain();q.connect(s.f).connect(s.g).connect(s.p).connect(this.out);q.start(0,.03);s.n=q;s.t0=c.currentTime-.03;if(this.src.city?.err)this.changed?.()}catch(e){s.err=1;s.g=null;this.changed?.()}})();return s}
 set(k,g,f=18000,pan=0){if(!this.ctx)return;if(g<(this.low?.02:.004)&&!this.src[k])return;const s=this.track(k);if(!s.g)return;const t=this.ctx.currentTime;if(this.low?.(k,s,g,t))return;s.g.gain.setTargetAtTime(g,t,.18);s.f.frequency.setTargetAtTime(f,t,.15);s.p.pan?.setTargetAtTime(Math.max(-1,Math.min(1,pan)),t,.12)}
 beat(z){const B=BARS[z];if(!B||!B.dj)return 0;const s=this.src[B.trk];const t=s?.g?this.ctx.currentTime-s.t0:performance.now()/1000;const p=(t*B.bpm/60)%1;return Math.exp(-p*4.5)}
 noise(d,o={}){if(!this.ctx||!this.vol)return;const c=this.ctx,t=c.currentTime+(o.dl??0),q=c.createBufferSource();q.buffer=this.nb;const f=c.createBiquadFilter();f.type=o.type??'bandpass';f.frequency.setValueAtTime(o.f??800,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+d);f.Q.value=o.q??1;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v??.2,t+(o.a??.004));g.gain.exponentialRampToValueAtTime(.0005,t+d);q.connect(f).connect(g).connect(this.out);q.start(t,Math.random());q.stop(t+d+.05)}
 tone(fr,d,o={}){if(!this.ctx||!this.vol)return;const c=this.ctx,t=c.currentTime+(o.dl??0),q=c.createOscillator();q.type=o.type??'sine';q.frequency.setValueAtTime(fr,t);if(o.f2)q.frequency.exponentialRampToValueAtTime(o.f2,t+d);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v??.1,t+(o.a??.002));g.gain.exponentialRampToValueAtTime(.0003,t+d);q.connect(g).connect(this.out);q.start(t);q.stop(t+d+.05)}
 step(k){const v=.05+Math.random()*.025;if(k==='wood'){this.noise(.09,{f:240,q:1.4,v:v*2.4});this.noise(.03,{f:1700,v:v*.5})}else if(k==='snow'){this.noise(.17,{f:2600,f2:1200,q:.7,v:v*1.3,a:.03})}else{this.noise(.06,{f:900,q:.8,v:v*1.3});this.noise(.03,{f:3200,v:v*.6});if(k==='wet')this.noise(.16,{f:4200,f2:1800,q:.6,v:v*.7,a:.02})}}
 clink(){for(const[f,v]of[[2350,.09],[3710,.06],[5480,.04],[7120,.02]])this.tone(f*(1+Math.random()*.02),.5,{v})}
 coin(dl=0,v=.06){const k=1+Math.random()*.12;for(const[f,a,d]of[[4150,1,.16],[6230,.6,.12],[8870,.35,.08]])this.tone(f*k,d,{v:v*a,dl});this.tone(4150*k*1.02,.1,{v:v*.4,dl:dl+.07})}
 pour(){this.noise(1.7,{f:700,f2:2100,q:2.2,v:.12,a:.15});this.noise(1.7,{f:3000,q:.8,v:.03,a:.2})}
 sip(){this.noise(.22,{f:1500,f2:700,q:3,v:.06,a:.06});this.tone(210,.12,{f2:120,v:.06,dl:.3})}
 page(){this.noise(.28,{f:2500,f2:5200,q:.7,v:.07,a:.09})}
 meow(){this.tone(620,.5,{f2:430,v:.05,a:.12,type:'triangle'});this.tone(1240,.45,{f2:870,v:.02,a:.12})}
 stamp(){this.tone(120,.12,{f2:70,v:.2});this.noise(.05,{f:1200,v:.12})}
 bell(){for(let i=0;i<9;i++){this.tone(1480,.06,{v:.05,dl:i*.045,type:'square'});this.tone(2210,.05,{v:.03,dl:i*.045})}}
 clap(){for(let i=0;i<46;i++)this.noise(.05,{f:1100+Math.random()*900,q:1.2,v:.03+Math.random()*.05,dl:Math.random()*3+Math.random()*.3})}
 // чтение стихов: звук идёт от чтеца, время титров берётся из записи
 voice(k,ready){
  const s={ok:!!this.ctx};if(!s.ok){ready();return s}
  const c=this.ctx,request=new AbortController();let q=null,g=null,p=null,t0=0,dead=0;
  (async()=>{try{
   const data=await(await fetch('assets/'+k+'.mp3',{signal:request.signal})).arrayBuffer();if(dead)return;
   const b=await this.dec(data);if(dead)return;
   q=c.createBufferSource();q.buffer=b;g=c.createGain();g.gain.value=.9;p=c.createStereoPanner?c.createStereoPanner():c.createGain();this.an??=c.createAnalyser();this.an.fftSize=512;q.connect(this.an);q.connect(g).connect(p).connect(this.out);
   t0=c.currentTime+.6;q.start(t0);s.pos=()=>c.currentTime-t0;ready()
  }catch{if(!dead){s.ok=false;ready()}}})();
  s.stop=()=>{dead=1;request.abort();try{q?.stop();q?.disconnect()}catch{}};
  s.at=(d,pan)=>{if(!g)return;const t=c.currentTime;g.gain.setTargetAtTime(1.15/(1+(d/7)**2),t,.12);p.pan?.setTargetAtTime(pan*.5,t,.12)};return s
 }
 level(an=this.an){if(!an)return .5;const a=this.lv??=new Float32Array(512);an.getFloatTimeDomainData(a);let e=0;for(let i=0;i<512;i+=2)e+=a[i]*a[i];return Math.min(1,Math.sqrt(e/256)*3.4)}
 // реплики прохожих: все записи подряд в одном файле, оглавление [начало, байты, секунды] рядом; раскрываем по одной
 async talks(){if(this.tl)return;this.tl=1;this.tn=performance.now();try{const o={signal:AbortSignal.timeout?.(9e4)},j=await(await fetch('assets/voice/chat.json',o)).json(),r=await fetch('assets/voice/chat.mp3',o);if(!r.ok)throw Error('voice '+r.status);const b=await r.arrayBuffer();this.tj=j;this.tb=b}catch{this.tl=0}}
 speak(id,n){/* голоса не доехали с первого раза — просим ещё */if(this.tn&&!this.tl&&performance.now()-this.tn>1e4)this.talks();const e=this.tp?.[id]??this.tj?.[id];if(!e||!this.ctx)return;this.hush();if(!this.vol)return{d:e[2]};const c=this.ctx,s=this.sp={n,dead:0,to:c.currentTime+e[2]+1};const done=()=>{if(this.sp===s)this.sp=null};
  c.decodeAudioData((e[3]??this.tb).slice(e[0],e[0]+e[1])).then(b=>{if(this.sp!==s||s.dead)return;const q=s.q=c.createBufferSource(),g=s.g=c.createGain(),p=s.p=c.createStereoPanner?c.createStereoPanner():c.createGain(),a=s.an=c.createAnalyser();a.fftSize=512;q.buffer=b;q.connect(a);g.gain.value=n?1:.9;let o=q;if(!n){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=2300;q.connect(f);o=f}o.connect(g).connect(p).connect(this.out);q.onended=done;q.start();s.to=c.currentTime+b.duration}).catch(done);return{d:e[2]}}
 // Ждём и декодирование, и конец звука. При выключенном звуке и прерывании Safari ответ идёт сразу.
 speaking(n){const s=this.sp;return !!(s&&this.vol&&this.ctx?.state==='running'&&(n===undefined||s.n===n)&&this.ctx.currentTime<s.to)}
 hush(){const s=this.sp;if(s){s.dead=1;try{s.q?.stop()}catch{}this.sp=null}}
 lip(n){const s=this.sp;if(!s||s.n!==n||!s.an)return this.tb&&this.vol?0:undefined;return this.level(s.an)}
 // трамвайный звонок, чайки, полуденная пушка
 tram(){for(const dl of[0,.32])for(const[f,v]of[[1180,.05],[2360,.03],[3190,.02],[4730,.012]])this.tone(f,.75,{v,dl})}
 gull(pan=0){const n=2+Math.random()*4|0,f0=1350+Math.random()*450,v=.012+Math.random()*.02;for(let i=0;i<n;i++){const dl=i*(.24+Math.random()*.06),f=f0*(1-i*.03);this.tone(f*.8,.09,{f2:f*1.28,v,a:.03,dl,type:'triangle'});this.tone(f*1.28,.17,{f2:f*.72,v:v*1.2,a:.01,dl:dl+.075,type:'triangle'});this.tone(f*2.5,.14,{f2:f*1.5,v:v*.35,a:.01,dl:dl+.08})}}
 gun(){this.noise(2.6,{type:'lowpass',f:420,f2:60,q:.7,v:.9,a:.004});this.tone(62,1.3,{f2:28,v:.5});this.noise(3.6,{type:'lowpass',f:260,f2:70,q:.5,v:.22,a:.3,dl:.7})}
 // ветер над Невой: шум через два медленно гуляющих фильтра
 wind(g){if(!this.ctx)return;const c=this.ctx,t=c.currentTime;if(!this.w){if(g<.01)return;const q=c.createBufferSource();q.buffer=this.nb;q.loop=true;const f=c.createBiquadFilter(),h=c.createBiquadFilter(),k=c.createGain();f.type='bandpass';f.Q.value=.7;f.frequency.value=330;h.type='lowpass';h.frequency.value=900;k.gain.value=0;q.connect(f).connect(h).connect(k).connect(this.out);q.start();this.w={f,k,n:0}}const w=this.w;if(t<w.n&&Math.abs(g-(w.g??0))<.05)return;w.n=t+1.1;w.g=g;w.f.frequency.setTargetAtTime(210+Math.random()*330,t,.9);w.k.gain.setTargetAtTime(g*(.5+Math.random()*.7),t,.8)}
 // общий микс за кадр
 mix(s){if(!this.ctx)return;const{x,z,yaw,zone,env}=s;const sp=this.sp,tn=this.ctx.currentTime;if(sp&&tn>sp.to)this.sp=null;else if(sp?.g&&sp.n){const dx=sp.n.x-x,dz=sp.n.z-z,d=Math.hypot(dx,dz);sp.g.gain.setTargetAtTime(1.25/(1+(d/3.4)**2),tn,.1);sp.p.pan?.setTargetAtTime(Math.sin(Math.atan2(dx,-dz)-yaw)*.55*Math.min(1,d),tn,.1)}const dk=this.sp?.55:1;const inn=!!V[zone]&&s.inside;const hs=inn&&BARS[zone].house,sh=inn&&BARS[zone].shop;const T={};for(const id in V){const v=V[id],k=BARS[id].trk;let g=0,f=500,pan=0;if(inn&&zone===id){const dd=v.djw;const d=dd?Math.hypot(dd[0]-x,dd[2]-z):4;g=.62/(1+d*.05);f=hs?900:19000;if(dd)pan=Math.sin(Math.atan2(dd[0]-x,-(dd[2]-z))-yaw)*.35}else if(!inn&&(v.zone===zone)){const w=toW(v,v.door.x,0),d=Math.hypot(w[0]-x,w[1]-z);if(d<34){g=.5/(1+(d/3.2)**1.7);f=420+2600/(1+d*.5);pan=Math.sin(Math.atan2(w[0]-x,-(w[1]-z))-yaw)*.8}}if(BARS[id].shop)g*=.55;if(!T[k]||T[k][0]<g)T[k]=[g,f,pan]}for(const k in T){T[k][0]*=dk;this.set(k,...T[k])}
  const bar=inn&&!sh&&!hs;const rm=inn||s.room;this.set('crowd',zone==='p:ring'?.215*dk:bar?.55*dk:inn?.07:rm?0:s.crowd*.22,bar?16000:1400);const br=!s.room&&(zone==='br'||zone==='cen'&&(x<-1800||s.high)||s.sea);this.set('city',rm?.12:br?.3:.75,rm?300:br?2600:9000);this.wind(br?(s.ride?.05:.3):!rm&&env.snow?.09:0);if(br&&!s.ride&&!env.snow&&this.vol){this.gu=(this.gu??2)-(s.dt??.016);if(this.gu<0){this.gu=3+Math.random()*9;this.gull()}}this.set('rain',env.rain===1?(rm?.07:.5):0,rm?700:14000);const g=s.gtr;this.set('guitar',g?g[0]:0,g?6000:800,g?g[1]:0)}
}
