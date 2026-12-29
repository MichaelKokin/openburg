// Одна октава. Ноты синтезирует инструмент места, записи не нужны.
const names=['До','До-диез','Ре','Ре-диез','Ми','Фа','Фа-диез','Соль','Соль-диез','Ля','Ля-диез','Си','До ↑'];
const codes='AWSEDFTGYHUJK';
export function keys(ui,play,answer){
 const panel=ui.sheet('Рояль',ui.touch?'Можно играть двумя руками.':'Белые клавиши A S D F G H J K. Чёрные W E T Y U.');
 const kb=document.createElement('div'),buttons=[];
 kb.className='piano';kb.setAttribute('role','group');kb.setAttribute('aria-label','Клавиатура рояля');
 let white=0;
 function down(i){
  if(!ui.open||!kb.isConnected)return;
  const b=buttons[i];
  clearTimeout(b.off);b.classList.add('down');
  b.off=setTimeout(()=>b.classList.remove('down'),180);
  play(i)
 }
 names.forEach((name,i)=>{
  const flat=name.includes('диез'),b=document.createElement('button');
  b.type='button';b.setAttribute('aria-label',name);
  b.className=flat?'sharp':'natural';
  if(flat)b.style.left=white*12.5+'%';else white++;
  b.textContent=flat?(ui.touch?'':codes[i]):name;
  b.onpointerdown=e=>{
   if(e.button!==0)return;
   e.preventDefault();b.focus({preventScroll:true});down(i)
  };
  // Пробел, Enter и действие VoiceOver приходят без нажатия указателя.
  b.onclick=e=>{if(e.detail===0)down(i)};
  buttons.push(b);kb.append(b)
 });
 const echo=document.createElement('button');echo.type='button';echo.className='go2 q';
 echo.textContent='Пусть рояль ответит';echo.onclick=()=>{ui.close(true);answer()};
 panel.append(kb,echo);
 panel.onkeydown=e=>{
  if(!kb.isConnected||!ui.open||e.altKey||e.ctrlKey||e.metaKey||!e.code.startsWith('Key'))return;
  const i=codes.indexOf(e.code.slice(3));
  if(i<0)return;
  e.stopPropagation();e.preventDefault();if(!e.repeat)down(i)
 };
 buttons[0].focus({preventScroll:true})
}
