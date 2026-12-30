// Управление занимает экран только на время добровольного раунда в подвале.
// Подключается вместе с клубом. Само место работает только с P, как и для рояля.
export function sparring(G,ui,stand,here){
 return ({at,y,dir,pit,arms,input})=>{
  const w=here();
  if(!w||w.id!=='ring'||G.hand?.k!=='ring:glove'||w.round)return null;
  const prev={...G.p},hud=document.getElementById('hud'),item=G.hand;
  const root=document.createElement('section');
  root.id='spar';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
  root.setAttribute('aria-label','Дружеский спарринг с Костей');
  const make=(tag,container,cls,label='')=>{
   const el=document.createElement(tag);el.className=cls;el.textContent=label;container.append(el);return el
  };
  make('style',root,'',`
#spar{position:fixed;inset:0;z-index:12;display:flex;flex-direction:column;justify-content:space-between;align-items:center;color:var(--pap);background:linear-gradient(180deg,#100d0b77,transparent 23%,transparent 66%,#0a0c12b8);padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));touch-action:none}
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
@media (max-width:350px){#spar .tab{padding:7px;min-width:126px}#spar .quit{padding:0 8px;font-size:14px}}
@media (max-height:490px) and (orientation:landscape){
 #spar{padding-block:7px max(7px,env(safe-area-inset-bottom))}
 #spar .row-s,#spar .low,#spar .buttons{width:100%}
 #spar .tab{padding:5px 9px}
 #spar .buttons button{flex:0 0 24%;min-height:52px;font-size:18px}
 #spar .coach{position:absolute;bottom:max(10px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);margin:0;max-width:44%;font-size:17px}
}
`);
  const row=make('div',root,'row-s'),tab=make('div',row,'tab');
  const count=make('small',tab,''),score=make('strong',tab,'');
  const low=make('div',root,'low'),msg=make('div',low,'coach'),buttons=make('div',low,'buttons');
  msg.setAttribute('role','status');
  let done=false;
  function press(id){
   if(done||here()!==w||item!==G.hand||!G.play||ui.open)return;
   input(id)
  }
  function button(parent,cls,label,key){
   const el=make('button',parent,cls,label);el.type='button';
   if(!ui.touch&&key)make('kbd',el,'',key);
   el.onclick=()=>press(cls);return el
  }
  const quit=button(row,'quit','Сойти с ринга','Esc');
  const guard=button(buttons,'guard','Блок','F'),strike=button(buttons,'strike','Удар','E');
  function keys(e){
   if(done||e.ctrlKey||e.altKey||e.metaKey||!['keydown','keyup'].includes(e.type))return;
   e.stopImmediatePropagation();
   if(e.code==='Tab'){
    if(e.target===strike&&!e.shiftKey){quit.focus();e.preventDefault()}
    else if(e.target===quit&&e.shiftKey){strike.focus();e.preventDefault()}
    return
   }
   if(e.code==='Enter'||e.code==='Space'){if(e.repeat)e.preventDefault();return}
   e.preventDefault();
   const a=({KeyE:'strike',KeyF:'guard',Escape:'quit',KeyM:'quit'})[e.code];
   if(e.type==='keydown'&&!e.repeat&&a)press(a)
  }
  function unlock(){if(document.pointerLockElement)document.exitPointerLock?.()}
  const events=new AbortController(),opt={capture:true,signal:events.signal};
  document.addEventListener('pointerlockchange',unlock,opt);
  for(const k of ['keydown','keyup'])addEventListener(k,keys,opt);
  // При уходе в другую вкладку цикл игры засыпает. Не копим нажатия и не догоняем таймер.
  addEventListener('wheel',e=>e.stopImmediatePropagation(),opt);
  document.body.append(root);hud.hidden=true;ui.resetInput();G.go=G.near=G.sit=G.anim=null;
  unlock();stand(at[0],at[1],y);G.p.yaw=dir;G.p.pit=pit;item.boxing=arms;
  guard.focus({preventScroll:true});
  const match=w.round={
   show(i,n,a,b,hint,light){
    if(done)return;
    count.textContent='Обмен '+i+' из '+n;
    score.textContent='Вы  '+a+' : '+b+'  Костя';
    msg.textContent=hint;
    guard.classList.toggle('lit',light==='guard');strike.classList.toggle('lit',light==='strike')
   },
   close(){
    if(done)return;
    done=true;events.abort();root.remove();hud.hidden=false;ui.resetInput();
    delete item.boxing;w.round=null;
    if(here()===w&&G.play){
     Object.assign(G.p,prev,{vx:0,vz:0});G.snap=2;G.ey=undefined;G.near=null
    }
   }
  };
  return match
 }
}
