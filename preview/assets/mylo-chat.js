/* Mylo JavaScript module: mylo-chat.js. IIFE order follows index.html. */
/* Controller: mylo-chatgpt-textarea-autogrow */
(()=>{
 const input=document.getElementById('mylo-chat-input');
 if(!input)return;
 const resize=()=>{
  input.style.setProperty('height','28px','important');
  const max=window.matchMedia('(max-width:760px)').matches?120:140;
  const next=Math.min(input.scrollHeight,max);
  input.style.setProperty('height',Math.max(28,next)+'px','important');
  input.style.setProperty('overflow-y','hidden','important');
 };
 input.addEventListener('input',resize);
 input.addEventListener('change',resize);
 window.addEventListener('resize',resize,{passive:true});
 resize();
})();

/* Controller: mylo-chatgpt-menu-trigger */
(()=>{
 const header=document.querySelector('#home .mylo-chat-heading');
 const trigger=document.getElementById('mylo-chat-menu');
 if(!header||!trigger)return;
 trigger.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"></rect><path d="M9 4v16"></path></svg>';
 header.insertBefore(trigger,header.firstChild);
 const welcome=document.getElementById('mylo-chat-welcome');
 const messages=document.getElementById('mylo-chat-messages');
 if(welcome&&messages){
  const syncWelcome=()=>{
   const hasMessages=!!messages.querySelector('.mylo-chat-message');
   welcome.hidden=hasMessages;
   welcome.style.setProperty('display',hasMessages?'none':'','important');
  };
  new MutationObserver(syncWelcome).observe(messages,{childList:true,subtree:false});
  syncWelcome();
 }
})();

/* Controller: mylo-chatgpt-menu-search */
(()=> {
 const input=document.getElementById('mylo-chat-search-input');
 const list=document.getElementById('mylo-saved-chats');
 if(!input||!list)return;
 input.addEventListener('input',()=>{
  const term=input.value.trim().toLocaleLowerCase('pt-BR');
  list.querySelectorAll('.mylo-saved-chat-row').forEach(row=>{
   const title=row.querySelector('.mylo-saved-chat-title')?.textContent||'';
   row.hidden=!!term&&!title.toLocaleLowerCase('pt-BR').includes(term);
  });
  const empty=list.querySelector('.mylo-saved-empty');
  if(empty)empty.hidden=!!term;
 });
})();

/* Controller: mylo-chat-polish-v2-js */
(()=>{
 const $=id=>document.getElementById(id);
 const header=$('mylo-chat-menu')?.closest('.mylo-chat-heading');
 const actions=$('mylo-active-thread-more');
 if(actions&&header){
  header.style.position='relative';
  actions.addEventListener('click',()=>{
   $('mylo-active-thread-context')?.remove();
   const ctx=document.createElement('div');ctx.id='mylo-active-thread-context';
   const thread=(()=>{try{const raw=JSON.parse(localStorage.getItem('mylo-chat-threads-'+(window.myloUserId||''))||'[]');return raw.find(t=>t.id===window.myloActiveThreadId)}catch(e){return null}})();
   // Usa os identificadores internos da conversa ativa por meio do botão; o handler abaixo
   // resolve o estado real no escopo principal quando disponível.
   const rename=document.createElement('button');rename.type='button';rename.textContent='Renomear conversa';
   const del=document.createElement('button');del.type='button';del.className='danger';del.textContent='Excluir conversa';
   ctx.append(rename,del);header.appendChild(ctx);
   rename.addEventListener('click',()=>{ctx.remove();document.dispatchEvent(new CustomEvent('mylo:rename-active-thread'))});
   del.addEventListener('click',()=>{ctx.remove();document.dispatchEvent(new CustomEvent('mylo:delete-active-thread'))});
   const close=e=>{if(!ctx.contains(e.target)&&e.target!==actions){ctx.remove();document.removeEventListener('pointerdown',close,true)}};
   setTimeout(()=>document.addEventListener('pointerdown',close,true),0);
  });
 }
 $('mylo-header-new-chat')?.addEventListener('click',()=> $('mylo-menu-new-chat')?.click());
 const markLastMessage=()=>{
  const list=$('mylo-chat-messages');const last=list?.querySelector('.mylo-chat-message:last-of-type');
  if(last){last.classList.remove('message-enter');void last.offsetWidth;last.classList.add('message-enter')}
 };
 const target=$('mylo-chat-messages');
 if(target){const observer=new MutationObserver(records=>{if(records.some(r=>r.addedNodes.length))markLastMessage()});observer.observe(target,{childList:true})}
})();

/* Starter prompts: send the selected suggestion into the active chat. */
(()=>{
 const input=document.getElementById('mylo-chat-input');
 const form=document.getElementById('mylo-chat-form');
 const welcome=document.getElementById('mylo-chat-welcome');
 if(!input||!form||!welcome)return;
 welcome.querySelectorAll('.mylo-chat-suggestions [data-prompt]').forEach(button=>{
  button.addEventListener('click',()=>{
   const prompt=button.getAttribute('data-prompt')||button.textContent.trim();
   if(!prompt)return;
   input.value=prompt;
   input.dispatchEvent(new Event('input',{bubbles:true}));
   form.requestSubmit();
  });
 });
})();
