/* Mylo JavaScript module: mylo-interface.js. IIFE order follows index.html. */
/* Controller: mylo-visual-viewport-manager */
(()=>{
 const home=document.getElementById('home');
 if(!home)return;
 const viewport=window.visualViewport;
 let lastHeight=0;
 const syncViewport=()=>{
  const height=Math.max(240,Math.round(viewport?.height||window.innerHeight||document.documentElement.clientHeight));
  if(Math.abs(height-lastHeight)>1){
   lastHeight=height;
   home.style.setProperty('--mylo-viewport-height',height+'px');
  }
 };
 syncViewport();
 viewport?.addEventListener('resize',syncViewport,{passive:true});
 viewport?.addEventListener('scroll',syncViewport,{passive:true});
 window.addEventListener('resize',syncViewport,{passive:true});
 const input=document.getElementById('mylo-chat-input');
 const history=document.getElementById('mylo-chat-messages');
 input?.addEventListener('focus',()=>{
  syncViewport();
  requestAnimationFrame(()=>{if(history)history.scrollTop=history.scrollHeight});
 });
 input?.addEventListener('input',()=>{
  requestAnimationFrame(()=>{if(history&&document.activeElement===input)history.scrollTop=history.scrollHeight});
 });
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncViewport()});
})();

/* Controller: mylo-intro-controller */
(()=>{const intro=document.getElementById('intro'),auth=document.getElementById('auth');if(!intro||!auth)return;let done=false;const finish=()=>{if(done)return;done=true;intro.classList.remove('active');auth.classList.add('active');};const skip=document.getElementById('intro-skip');skip?.addEventListener('click',finish);intro.addEventListener('click',finish);const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;window.setTimeout(finish,reduced?350:2350);})();

/* Controller: mylo-page-icons-controller */
(()=>{
 const icons={
  inicio:'<svg viewBox="0 0 24 24"><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/></svg>',
  biblioteca:'<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M8 7h8m-8 4h8"/></svg>',
  memoria:'<svg viewBox="0 0 24 24"><path d="M12 3a7 7 0 0 0-4 12.75V19h8v-3.25A7 7 0 0 0 12 3Z"/><path d="M9 22h6m-5-6h4m-2-9v5"/></svg>',
  perfil:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  configuracoes:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="m19 12 2-1-2-4-2 1a7 7 0 0 0-2-1l-.3-2h-5L9 7a7 7 0 0 0-2 1L5 7l-2 4 2 1v2l-2 1 2 4 2-1a7 7 0 0 0 2 1l.7 2h5l.3-2a7 7 0 0 0 2-1l2 1 2-4-2-1z"/></svg>',
  personalizar:'<svg viewBox="0 0 24 24"><path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3"/><path d="M2 14h4m4-6h4m4 8h4"/></svg>'
 };
 document.querySelectorAll('#home [data-panel]').forEach(panel=>{
  const key=panel.getAttribute('data-panel');
  const heading=panel.querySelector('.mylo-page-heading h1');
  if(!heading||!icons[key]||heading.querySelector('.mylo-page-title-icon'))return;
  const icon=document.createElement('span');
  icon.className='mylo-page-title-icon';
  icon.setAttribute('aria-hidden','true');
  icon.innerHTML=icons[key];
  heading.prepend(icon);
 });
})();

/* Controller: mylo-twenty-improvements-controller */
(()=> {
 const home=document.getElementById('home');
 const chat=home?.querySelector('[data-panel="chat"]');
 const scroll=home?.querySelector('#mylo-chat-messages');
 const input=document.getElementById('mylo-chat-input');
 const form=document.getElementById('mylo-chat-form');
 if(!home||!chat||!scroll||!input||!form||window.__myloTwentyController)return;
 window.__myloTwentyController=true;
 // 1. Indicador contextual para voltar ao fim da conversa.
 const jump=document.createElement('button');
 jump.type='button';jump.className='mylo-chat-jump-bottom';jump.setAttribute('aria-label','Ir para a mensagem mais recente');jump.title='Ir para a mensagem mais recente';
 jump.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15m-6-6 6 6 6-6"/></svg>';
 chat.appendChild(jump);
 const nearBottom=()=>scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<130;
 const syncJump=()=>jump.classList.toggle('visible',!nearBottom()&&scroll.scrollHeight>scroll.clientHeight+180);
 scroll.addEventListener('scroll',syncJump,{passive:true});
 jump.addEventListener('click',()=>scroll.scrollTo({top:scroll.scrollHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
 new MutationObserver(()=>requestAnimationFrame(syncJump)).observe(scroll,{childList:true,subtree:true,characterData:true});
 // 2. Campo de mensagem cresce conforme o texto, sem expandir a página.
 const resizeInput=()=>{input.style.height='auto';input.style.height=Math.min(input.scrollHeight,180)+'px';input.style.overflowY=input.scrollHeight>180?'auto':'hidden'};
 input.addEventListener('input',resizeInput);resizeInput();
 // 3. Atalhos de teclado para navegação sem atrapalhar campos de texto.
 document.addEventListener('keydown',event=>{
  const key=event.key.toLowerCase();
  if((event.ctrlKey||event.metaKey)&&key==='k'){
   event.preventDefault();document.getElementById('mylo-open-menu')?.click();
   setTimeout(()=>document.getElementById('mylo-chat-search-input')?.focus(),80);return;
  }
  if((event.ctrlKey||event.metaKey)&&event.shiftKey&&key==='o'){
   event.preventDefault();document.getElementById('mylo-menu-new-chat')?.click();return;
  }
  if(event.key==='Escape'){
   const menu=document.getElementById('mylo-menu-panel');
   if(menu?.classList.contains('open'))document.getElementById('mylo-close-menu')?.click();
   const level=document.getElementById('mylo-level-menu');
   if(level&&!level.hidden)document.getElementById('mylo-level-trigger')?.click();
  }
 });
 // 4. Feedback acessível para o leitor de tela ao atualizar a conversa.
 scroll.setAttribute('aria-label','Mensagens da conversa');
 scroll.setAttribute('aria-live','polite');
 scroll.setAttribute('aria-atomic','false');
 // 5. Evita que o teclado virtual cubra o campo ativo em celulares.
 input.addEventListener('focus',()=>setTimeout(()=>input.scrollIntoView({block:'nearest',behavior:'smooth'}),180));
 // 6. Mantém o botão de envio sincronizado com o conteúdo após colar texto.
 input.addEventListener('paste',()=>setTimeout(()=>{input.dispatchEvent(new Event('input',{bubbles:true}));resizeInput()},0));
 // 7. Atalho explícito para enviar com Ctrl/Cmd+Enter, preservando Shift+Enter para quebra de linha.
 input.addEventListener('keydown',event=>{
  if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();form.requestSubmit()}
 });
 // 8. Respeita a preferência do sistema quando a janela muda de tamanho.
 window.addEventListener('resize',()=>{if(document.activeElement===input)resizeInput()},{passive:true});
 syncJump();
})();
