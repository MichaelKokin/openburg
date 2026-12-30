// Управление занимает экран только на время добровольного раунда в подвале.
// Подключается вместе с клубом. Само место работает только с P, как и для рояля.
export function sparring(G,ui,stand,here){
 return ({at,y,dir,pit,arms,input,watch=false})=>{
  const w=here();
  if(!w||w.id!=='ring'||(!watch&&G.hand?.k!=='ring:glove')||w.round)return null;
  const prev={...G.p},hud=document.getElementById('hud'),item=G.hand;
  const root=document.createElement('section');
  root.id='spar';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
  root.setAttribute('aria-label',watch?'У ринга':'Дружеский спарринг с Костей');
  const make=(tag,container,cls,label='')=>{
   const el=document.createElement(tag);el.className=cls;el.textContent=label;container.append(el);return el
  };
  make('style',root,'',`
#spar{position:fixed;inset:0;z-index:12;display:flex;flex-direction:column;justify-content:space-between;align-items:center;color:var(--pap);background:radial-gradient(ellipse 75% 65% at 50% 46%,transparent 35%,#110f0d26 72%,#0b09076b),linear-gradient(180deg,#100d0b77,transparent 23%,transparent 66%,#0a0c12b8);padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));touch-action:none}
#spar .row-s,#spar .buttons{display:flex;align-items:center;justify-content:space-between;width:min(100%,520px);gap:10px}
#spar .tab{line-height:1.28;padding:8px 13px;background:#141916dc;border-radius:6px;min-width:140px;text-align:center}
#spar .tab small{display:block;font-size:13px;color:#dfc39b}
#spar .tab strong{font-size:clamp(16px,4vw,20px);font-variant-numeric:tabular-nums;white-space:pre}
#spar button{border:1px solid #fff4d557;background:#141916e8;border-radius:7px;min-height:48px;font-weight:600;touch-action:manipulation;user-select:none;padding:0 12px}
#spar .low{width:min(100%,435px);text-align:center}
#spar .coach{display:inline-block;background:#121514e3;border-radius:6px;font-size:clamp(16px,4.7vw,21px);line-height:1.2;padding:9px 14px;margin-bottom:12px}
#spar .buttons button{min-height:61px;flex:1;font-size:21px;color:#fff4db;box-shadow:0 3px 4px #0005}
#spar .buttons .guard{background:#1b4672}
#spar .buttons .strike{background:#8e2c22}
#spar .buttons .lit{box-shadow:inset 0 0 0 3px #ffd67d,0 0 12px #ffcc6638}
#spar button:active{transform:translateY(2px);filter:brightness(1.3)}
#spar kbd{font:500 14px/1 "Golos Text",sans-serif;border:1px solid #fff9;border-radius:4px;padding:3px 7px;margin-left:12px}
#spar .tab{position:relative}
#spar .fan{position:absolute;left:1px;top:calc(100% + 6px);color:#fff3ce;background:linear-gradient(90deg,#9d3424 15%,#d1a761 15% 19%,#922d1f 19% 81%,#d1a761 81% 85%,#a03521 85%);transform:rotate(-6deg);font:700 14px/26px Georgia,serif;text-transform:uppercase;letter-spacing:1px;width:86px;clip-path:polygon(0 6%,14% 30%,21% 0,79% 0,86% 30%,100% 6%,100% 94%,86% 70%,79% 100%,21% 100%,14% 70%,0 94%)}
#spar [hidden]{display:none!important}
#spar .options{display:flex;justify-content:center;gap:7px;flex-wrap:wrap}
#spar .options button{flex:1;padding:5px 8px;font-size:clamp(14px,3.8vw,17px);margin-bottom:10px;background:#1a1b19ef;color:#fff4db}
#spar .options button:before{content:"";display:inline-block;width:12px;height:12px;background:var(--dye,#ab372b);border:1px solid #fff5;border-radius:50%;margin-right:5px}
#spar .options .blue{--dye:#416ca4}
#spar .options .pair1{--dye:#c78d4d}
#spar .options .pair2{--dye:#535653}
#spar .options button:disabled{opacity:1;pointer-events:none}
#spar .options [aria-pressed=true]{border-color:#f8cc88;box-shadow:inset 0 0 0 1px #f8cc88}
#spar .buttons :is(.wrap,.ring,.bump){background:#e2c28e;color:#221c13}
#spar .buttons .bump{font-size:clamp(16px,4.6vw,20px)}
#spar :focus-visible{outline:2px solid #ffe2aa;outline-offset:3px}
#spar[data-stage=watch] .coach{font-size:16px}
#spar .tab strong{font-size:clamp(15px,4.4vw,19px)}
@media (max-width:350px){#spar .tab{padding:7px;min-width:126px}#spar .quit{padding:0 8px;font-size:14px}}
@media (max-height:490px) and (orientation:landscape){
 #spar{padding-block:7px max(7px,env(safe-area-inset-bottom))}
 #spar .row-s,#spar .low,#spar .buttons{width:100%}
 #spar .tab{padding:5px 9px}
 #spar .options{justify-content:flex-end;align-items:flex-end;flex-direction:column;position:absolute;right:max(12px,env(safe-area-inset-right));bottom:66px}
 #spar .options button{margin:0;font-size:14px;min-height:44px}
 #spar .buttons :is(.bump,.wrap){flex-basis:34%;font-size:16px;padding:0 6px}
 #spar .buttons :is(.bump,.wrap) kbd{display:none}
 #spar:not([data-stage=fight]) .coach{font-size:15px;left:46%;max-width:45%}
 #spar:is([data-stage=watch],[data-stage=salute]) .coach{left:69%;max-width:54%}
 #spar .buttons button{flex:0 0 24%;min-height:52px;font-size:18px}
 #spar .coach{position:absolute;bottom:max(10px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);margin:0;max-width:44%;font-size:17px}
}
#spar .buttons .slip{background:#2b574c}
#spar[data-stage=fight] .buttons button{font-size:clamp(16px,4.6vw,19px);padding:0 6px}
#spar:is([data-stage=watch],[data-stage=live],[data-stage=done]) .buttons button{font-size:clamp(14px,4.05vw,17px);padding:2px 6px;min-height:54px}
#spar .options .blue{background:#1b4672}
#spar .options .red{background:#86281d}
#spar .options :is(.blue,.red):before{display:none}
#spar .options :is(.blue,.red)[aria-pressed=true]:after{content:" ✓";font-weight:700;color:#ffdf94}
#spar .tab small{font-size:clamp(11px,3.2vw,13px)}
#spar .buttons :is(.gong,.again,.cheer){background:#2a3935}
@media (max-height:490px) and (orientation:landscape){
 #spar:is([data-stage=watch],[data-stage=live],[data-stage=done]) .coach{bottom:9px;left:50%;max-width:38%;font-size:14px}
 #spar:is([data-stage=watch],[data-stage=live],[data-stage=done]) .buttons button{flex-basis:29%;font-size:14px}
 #spar[data-stage=fight] .buttons{gap:7px;justify-content:center}
 #spar[data-stage=fight] .buttons button{flex-basis:21%;min-height:44px}
 #spar[data-stage=fight] .coach{bottom:61px;max-width:70%;font-size:14px}
}
`);
  const row=make('div',root,'row-s'),tab=make('div',row,'tab');
  const count=make('small',tab,''),score=make('strong',tab,'');
  const low=make('div',root,'low'),msg=make('div',low,'coach'),options=make('div',low,'options'),buttons=make('div',low,'buttons');
  msg.setAttribute('role','status');
  let done=false;
  const actions=new Map();
  function press(id){
   const b=actions.get(id);
   if(done||here()!==w||!G.play||ui.open||!b||b.hidden||b.disabled)return;
   if(id!=='quit'&&item!==G.hand)return;
   input(id)
  }
  function button(parent,cls,label,key){
   const el=make('button',parent,cls,label);el.type='button';
   if(!ui.touch&&key)make('kbd',el,'',key);
   el.onclick=()=>press(cls);actions.set(cls,el);return el
  }
  const candy=make('span',tab,'fan','Бокс');
  candy.setAttribute('aria-label','Памятный фантик клуба');candy.hidden=true;
  const quit=button(row,'quit','В зал','Esc');
  const teams=[button(options,'red','За Гришу','1'),button(options,'blue','За Костю','2')];
  const pairs=['Вишня','Табак','Графит'].map((name,i)=>button(options,'pair'+i,name,String(i+1)));
  button(buttons,'gong','Начать бой','G');button(buttons,'again','Новый бой','G');
  button(buttons,'cheer','Поддержать','G');button(buttons,'wrap','Намотать бинты','E');
  button(buttons,'ring','На ринг','E');button(buttons,'bag','К груше','F');
  button(buttons,'bump','Коснуться перчаток','E');
  const guard=button(buttons,'guard','Блок','F'),slip=button(buttons,'slip','Уклон','A'),strike=button(buttons,'strike','Удар','E');
  function layout(s){
   if(root.dataset.stage===s)return;
   root.dataset.stage=s;
   const commands={watch:['red','blue','gong','wrap'],live:['cheer','wrap'],done:['again','wrap'],pick:['pair0','pair1','pair2','ring','bag'],salute:['bump'],fight:['guard','slip','strike']}[s]||[];
   for(const [id,b] of actions)b.hidden=id!=='quit'&&!commands.includes(id);
   quit.firstChild.nodeValue=s==='fight'?'Сойти с ринга':'В зал';
   if(!root.contains(document.activeElement)||document.activeElement?.hidden){
    const focus={watch:'wrap',live:'wrap',done:'wrap',pick:'ring',salute:'bump',fight:'guard'}[s];
    (actions.get(focus)||quit).focus({preventScroll:true})
   }
  }
  function title(a,b,c){count.textContent=a;score.textContent=b;msg.textContent=c;msg.hidden=!c}
  function keys(e){
   if(done||e.ctrlKey||e.altKey||e.metaKey)return;
   e.stopImmediatePropagation();
   if(e.code==='Tab'){
    const all=[...actions.values()].filter(b=>!b.hidden&&!b.disabled);
    if(e.target===all.at(-1)&&!e.shiftKey){quit.focus();e.preventDefault()}
    else if(e.target===quit&&e.shiftKey){all.at(-1).focus();e.preventDefault()}
    return
   }
   if(e.code==='Enter'||e.code==='Space'){if(e.repeat)e.preventDefault();return}
   e.preventDefault();
   const s=root.dataset.stage;
   const a=({KeyE:({watch:'wrap',live:'wrap',done:'wrap',pick:'ring',salute:'bump',fight:'strike'})[s],KeyF:s==='pick'?'bag':'guard',
    KeyG:({watch:'gong',live:'cheer',done:'again'})[s],KeyA:'slip',KeyD:'slip',Digit1:s==='pick'?'pair0':'red',Digit2:s==='pick'?'pair1':'blue',Digit3:'pair2',Escape:'quit',KeyM:'quit'})[e.code];
   if(e.type==='keydown'&&!e.repeat&&a)press(a)
  }
  function unlock(){if(document.pointerLockElement)document.exitPointerLock?.()}
  const events=new AbortController(),opt={capture:true,signal:events.signal};
  document.addEventListener('pointerlockchange',unlock,opt);
  for(const k of ['keydown','keyup'])addEventListener(k,keys,opt);
  // При уходе в другую вкладку цикл игры засыпает. Не копим нажатия и не догоняем таймер.
  addEventListener('wheel',e=>e.stopImmediatePropagation(),opt);
  document.body.append(root);hud.hidden=true;ui.resetInput();G.go=G.near=G.sit=G.anim=null;
  unlock();stand(at[0],at[1],y);G.p.yaw=dir;G.p.pit=pit;if(watch)G.ringside=true;else item.boxing=arms;
  const center=G.p.x;
  const match=w.round={
   // Координаты камеры относительно центра ринга и уровня настила.
   view(dx,dz,dy,yaw,pitch){
    if(done||here()!==w)return;
    Object.assign(G.p,{x:center+dx,z:at[1]+dz,y:y+dy,yaw,pit:pitch,vx:0,vz:0})
   },
   // В начале кадра места hid сброшен. На прямом ракурсе ринга пропускаем
   // расчёт костей только у тех, кто заведомо за кадром. Запас на вытянутую руку.
   ringside(){
    if(done||G.fov||G.p.yaw!==0||Math.abs(G.p.pit)>.25)return;
    const spread=.8*innerWidth/innerHeight;
    for(const n of w.npc){
     const depth=G.p.z-n.z;
     if(depth< -1.35||Math.abs(n.x-G.p.x)>1.05+(depth+1.4)*spread)n.hid=true
    }
   },
   seats(i,red,blue,chosen,hint,phase,fan,next=false,queued=null){
    if(done)return;
    const warm=phase==='warm',end=phase==='done';
    layout(warm?'watch':phase);candy.hidden=!fan;
    title(warm?'Персонажи игры · разминка':end&&chosen?'Ваш прогноз · '+(chosen==='red'?'Гриша':'Костя'):end?'Итог · персонажи игры':'Персонажи игры · '+i+'/7',
     'Гриша  '+red+' : '+blue+'  Костя',hint);
    for(const b of teams){
     b.hidden=!warm&&!next;
     b.setAttribute('aria-pressed',String((next?queued:chosen)===b.className))
    }
    actions.get('gong').firstChild.nodeValue=chosen?'Начать бой':'Без прогноза';
    actions.get('again').firstChild.nodeValue=queued?'Следующий бой':chosen?'Ещё прогноз':'Новый бой'
   },
   prep(step,top,name,hint,selected){
    if(done)return;
    layout(step);title(top,name,hint);
    pairs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)))
   },
   show(i,n,a,b,hint,light){
    if(done)return;
    layout('fight');title('Обмен '+i+' из '+n,'Вы  '+a+' : '+b+'  Костя',hint);
    guard.classList.toggle('lit',light==='guard');slip.classList.toggle('lit',light==='guard');strike.classList.toggle('lit',light==='strike')
   },
   close(){
    if(done)return;
    done=true;events.abort();root.remove();hud.hidden=false;ui.resetInput();
    if(watch)G.ringside=false;else{item.leather=arms.pair;delete item.boxing}
    w.round=null;
    if(here()===w&&G.play){
     Object.assign(G.p,prev,{vx:0,vz:0});G.snap=2;G.ey=undefined;G.near=null
    }
   }
  };
  return match
 }
}
