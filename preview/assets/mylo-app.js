/* Mylo application bundle. Original IIFE execution order preserved. */

/* ===== 01: mylo-core ===== */
(() => {
 // Diagnóstico leve de erros do navegador para autenticação.
 const reportAuthRuntimeError = message => {
  const output = document.getElementById('auth-error');
  if (output && document.getElementById('auth')?.classList.contains('active')) {
   output.textContent = 'Erro interno do aplicativo: ' + String(message || 'falha desconhecida').slice(0, 220);
  }
 };
 window.addEventListener('error', event => {
  reportAuthRuntimeError(event.message || event.error?.message || 'Erro de execução');
 });
 window.addEventListener('unhandledrejection', event => {
  reportAuthRuntimeError(event.reason?.message || event.reason || 'Falha em operação assíncrona');
 });
 document.addEventListener('click', event => {
  const button = event.target.closest('#auth-submit, #auth .social-button[data-provider]');
  if (!button) return;
  const label = document.getElementById('auth-error');
  window.setTimeout(() => {
   if (!label || !document.getElementById('auth')?.classList.contains('active')) return;
   if (button.disabled || button.getAttribute('aria-busy') === 'true') return;
   if (label.textContent.trim()) return;
   label.textContent = 'O toque foi recebido, mas a autenticação não iniciou. Atualize a página e tente novamente; se persistir, envie esta mensagem.';
  }, 1400);
 }, true);
 const $ = id => document.getElementById(id);
 const auth = $('auth');
 const about = $('about');
 const home = $('home');
 const show = id => {
  document.getElementById('intro')?.classList.remove('active');
  auth.classList.toggle('active', id === 'auth');
  about.classList.toggle('active', id === 'about');
  home?.classList.toggle('active', id === 'home');
  if(id === 'home') history.replaceState(null,'',location.pathname+location.search+'#home');
  window.scrollTo({top:0,behavior:'instant'});
  if(id === 'auth') $('username')?.focus({preventScroll:true});
  history.replaceState(null,'',id === 'about' ? '#about' : id === 'home' ? '#home' : location.pathname + location.search);
 };
 let aboutReturnTarget='auth';
 const openAbout=()=>{aboutReturnTarget=home?.classList.contains('active')?'home':'auth';document.getElementById('mylo-close-menu')?.click();show('about');};
 $('about-back')?.addEventListener('click',()=>show(aboutReturnTarget));
 const chatInput=$('mylo-chat-input'),chatMessages=$('mylo-chat-messages'),chatForm=$('mylo-chat-form');
 const chatStoreKey=()=> 'mylo-chat-history-v1-'+(currentMyloUser?.id||'guest');
 const myloMemoryKey=()=> 'mylo-memory-v1-'+(currentMyloUser?.id||'guest');
 const myloMemoryEnabledKey=()=> 'mylo-memory-enabled-v1-'+(currentMyloUser?.id||'guest');
 const isMyloMemoryEnabled=()=>{try{return localStorage.getItem(myloMemoryEnabledKey())!=='false'}catch(e){return true}};
 const loadMyloMemories=()=>{try{const rows=JSON.parse(localStorage.getItem(myloMemoryKey())||'[]');return Array.isArray(rows)?rows.filter(row=>row&&typeof row.text==='string').slice(0,20):[]}catch(e){return []}};
 const saveMyloMemories=rows=>{try{localStorage.setItem(myloMemoryKey(),JSON.stringify(rows.slice(0,20)))}catch(e){showToast('Não foi possível salvar as memórias neste dispositivo.')}renderMyloMemories()};
 const renderMyloMemories=()=>{const list=$('mylo-memory-list');const rows=loadMyloMemories();const count=$('mylo-memory-count');if(count)count.textContent=rows.length+'/20';const toggle=$('mylo-memory-enabled');if(toggle)toggle.checked=isMyloMemoryEnabled();const caption=$('mylo-memory-toggle-caption');if(caption)caption.textContent=isMyloMemoryEnabled()?'A Mylo considera estas informações e pode salvar novas memórias úteis.':'A Mylo não recebe nem salva memórias enquanto esta opção estiver desligada.';const desc=$('mylo-memory-state-description');if(desc)desc.textContent=isMyloMemoryEnabled()?'Memória ativada. As informações salvas podem ser usadas nas respostas.':'Memória desativada. As informações permanecem guardadas, mas não são usadas.';if(!list)return;list.replaceChildren();if(!rows.length){const empty=document.createElement('p');empty.className='mylo-memory-empty';empty.textContent='Nenhuma memória salva.';list.append(empty);return}rows.forEach((memory,index)=>{const row=document.createElement('div');row.className='mylo-memory-row';const content=document.createElement('span');content.textContent=memory.text;const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Apagar memória');remove.addEventListener('click',()=>{const next=loadMyloMemories();next.splice(index,1);saveMyloMemories(next)});row.append(content,remove);list.append(row)})};
 const mergeMyloMemoryUpdates=(updates,removals)=>{if(!isMyloMemoryEnabled())return;let rows=loadMyloMemories();const removeSet=new Set((Array.isArray(removals)?removals:[]).filter(v=>typeof v==='string').map(v=>v.trim().toLocaleLowerCase('pt-BR')));if(removeSet.size)rows=rows.filter(row=>!removeSet.has(row.text.trim().toLocaleLowerCase('pt-BR')));(Array.isArray(updates)?updates:[]).forEach(value=>{if(typeof value!=='string')return;const text=value.trim().slice(0,220);if(text.length<5)return;if(!rows.some(row=>row.text.toLocaleLowerCase('pt-BR')===text.toLocaleLowerCase('pt-BR')))rows.push({text,updatedAt:Date.now()})});saveMyloMemories(rows.slice(-20))};
 $('mylo-memory-form')?.addEventListener('submit',event=>{event.preventDefault();const input=$('mylo-memory-input'),text=input?.value.trim();if(!text)return;const rows=loadMyloMemories();if(rows.some(row=>row.text.toLocaleLowerCase('pt-BR')===text.toLocaleLowerCase('pt-BR'))){showToast('Essa memória já está salva.');return}if(rows.length>=20){showToast('Limite de 20 memórias atingido.');return}rows.push({text:text.slice(0,220),updatedAt:Date.now()});saveMyloMemories(rows);input.value='';showToast('Memória adicionada.')});
 $('mylo-memory-clear')?.addEventListener('click',()=>{if(!confirm('Apagar todas as memórias da Mylo neste dispositivo?'))return;saveMyloMemories([]);showToast('Memórias apagadas.')});
 $('mylo-memory-enabled')?.addEventListener('change',event=>{try{localStorage.setItem(myloMemoryEnabledKey(),String(!!event.target.checked));renderMyloMemories();showToast(event.target.checked?'Memória ativada.':'Memória desativada.')}catch(e){event.target.checked=!event.target.checked;showToast('Não foi possível alterar essa configuração.')}});
 let selectedChatImage=null;
 const imageInput=$('mylo-chat-image'),imagePreview=$('mylo-image-preview');
 const clearSelectedImage=()=>{selectedChatImage=null;if(imageInput)imageInput.value='';if(imagePreview)imagePreview.hidden=true;};
 imageInput?.addEventListener('change',async()=>{const file=imageInput.files?.[0];if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)){imageInput.value='';alert('Use uma imagem PNG, JPG ou WebP.');return;}if(file.size>8*1024*1024){imageInput.value='';alert('Escolha uma imagem de até 8 MB.');return;}try{const bitmap=await createImageBitmap(file);const scale=Math.min(1,1440/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const context=canvas.getContext('2d');context.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();let dataUrl=canvas.toDataURL('image/webp',.78);if(dataUrl.length>1500000)dataUrl=canvas.toDataURL('image/jpeg',.66);selectedChatImage={dataUrl,mimeType:dataUrl.startsWith('data:image/webp')?'image/webp':'image/jpeg',name:file.name};$('mylo-image-preview-img').src=dataUrl;$('mylo-image-preview-name').textContent=file.name;imagePreview.hidden=false;updateComposer();}catch(error){console.error('Image processing:',error);imageInput.value='';alert('Não foi possível abrir essa imagem. Tente outra.');}});
 $('mylo-image-remove')?.addEventListener('click',()=>{clearSelectedImage();updateComposer();});
 let chatThreads=[],activeThreadId=null;
 const makeThread=()=>({id: 'chat-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),title:'Nova conversa',updatedAt:Date.now(),messages:[]});
 const loadThreads=()=>{try{const saved=JSON.parse(localStorage.getItem(chatStoreKey())||'[]');chatThreads=Array.isArray(saved)?saved:[]}catch(e){chatThreads=[]}if(!chatThreads.length)chatThreads=[makeThread()];activeThreadId=chatThreads[0].id;};
 const saveThreads=()=>{try{localStorage.setItem(chatStoreKey(),JSON.stringify(chatThreads.slice(0,30)))}catch(e){};renderThreadList();};
 const activeThread=()=>chatThreads.find(t=>t.id===activeThreadId);
 const renderThreadList=()=>{
  const list=$('mylo-saved-chats');if(!list)return;
  list.replaceChildren();
  const ordered=[...chatThreads].filter(thread=>(thread.messages||[]).length>0).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
  if(!ordered.length){const empty=document.createElement('p');empty.className='mylo-saved-empty';empty.textContent='Suas conversas aparecerão aqui.';list.appendChild(empty);return;}
  ordered.slice(0,30).forEach(thread=>{
   const row=document.createElement('div');row.className='mylo-saved-chat-row';
   const item=document.createElement('button');item.type='button';item.className='mylo-saved-chat'+(thread.id===activeThreadId?' active':'');item.dataset.threadId=thread.id;
   const title=document.createElement('span');title.className='mylo-saved-chat-title';title.textContent=thread.title||'Nova conversa';
   item.append(title);
   const more=document.createElement('button');more.type='button';more.className='mylo-thread-more';more.setAttribute('aria-label','Opções da conversa');more.title='Opções';more.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none"/></svg>';
   more.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();activeThreadId=thread.id;renderThreadList();const currentItem=Array.from(list.querySelectorAll('.mylo-saved-chat[data-thread-id]')).find(node=>node.dataset.threadId===thread.id);const currentRow=currentItem?.parentElement;const currentMore=currentRow?.querySelector('.mylo-thread-more');const rename=document.createElement('button');rename.type='button';rename.textContent='Renomear conversa';const del=document.createElement('button');del.type='button';del.className='danger';del.textContent='Excluir conversa';const context=document.createElement('div');context.className='mylo-thread-context';context.append(rename,del);currentRow?.appendChild(context);rename.addEventListener('click',()=>{context.remove();document.dispatchEvent(new CustomEvent('mylo:rename-active-thread'));});del.addEventListener('click',()=>{context.remove();document.dispatchEvent(new CustomEvent('mylo:delete-active-thread'));});const close=e=>{if(!context.contains(e.target)&&e.target!==currentMore){context.remove();document.removeEventListener('pointerdown',close,true)}};setTimeout(()=>document.addEventListener('pointerdown',close,true),0);});
   row.append(item,more);list.appendChild(row);
  });
 };
 const formatTime=value=>new Date(value).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
 const scrollChat=()=>{if(chatMessages)chatMessages.scrollTop=chatMessages.scrollHeight};
 const renderMessageContent=(target,raw)=>{
  const source=String(raw??'');
  if(window.marked?.parse&&window.DOMPurify?.sanitize){
   const parsed=window.marked.parse(source,{gfm:true,breaks:true});
   target.innerHTML=window.DOMPurify.sanitize(parsed,{USE_PROFILES:{html:true},FORBID_TAGS:['img','style','iframe','form','input','video','audio']});
   target.classList.add('markdown-body');
   target.querySelectorAll('a').forEach(link=>{link.target='_blank';link.rel='noopener noreferrer';});
  }else{
   target.textContent=source;
  }
 };
 const renderChat=()=>{
  if(!chatMessages)return;
  chatMessages.querySelectorAll('.mylo-chat-message,.mylo-chat-system-note').forEach(node=>node.remove());
  const thread=activeThread();const welcome=$('mylo-chat-welcome');
  if(welcome){const hasMessages=!!thread?.messages?.length;welcome.hidden=hasMessages;welcome.style.setProperty('display',hasMessages?'none':'','important');}
  (thread?.messages||[]).forEach(message=>{
   const bubble=document.createElement('div');bubble.className='mylo-chat-message '+(message.role==='user'?'user':'');bubble.setAttribute('data-message-id',message.id);
   if(message.image?.dataUrl){const image=document.createElement('img');image.className='chat-image';image.src=message.image.dataUrl;image.alt='Imagem enviada na conversa';bubble.appendChild(image);}
   if(message.text){const body=document.createElement('div');renderMessageContent(body,message.text);bubble.appendChild(body);}
   const meta=document.createElement('span');meta.className='message-time';meta.textContent=formatTime(message.createdAt);bubble.appendChild(meta);
   if(message.text){
    const copy=document.createElement('button');copy.type='button';copy.className='message-copy';copy.setAttribute('aria-label','Copiar mensagem');copy.title='Copiar';copy.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"></path></svg>';
    copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(message.text);copy.title='Copiado';copy.setAttribute('aria-label','Copiado');copy.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"></path></svg>';setTimeout(()=>{copy.title='Copiar';copy.setAttribute('aria-label','Copiar mensagem');copy.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"></path></svg>'},1400)}catch(e){copy.title='Não foi possível copiar'}});
    if(message.role==='assistant'){
     const actions=document.createElement('div');actions.className='mylo-message-actions';actions.appendChild(copy);
     const feedbackKey='mylo-feedback-'+message.id;let saved=null;try{saved=JSON.parse(localStorage.getItem(feedbackKey)||'null')}catch(e){}
     const makeAction=(kind,label,path)=>{const button=document.createElement('button');button.type='button';button.className='mylo-message-action';button.setAttribute('aria-label',label);button.title=label;button.setAttribute('aria-pressed',String(saved?.reaction===kind));button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>';button.addEventListener('click',()=>{const current=button.getAttribute('aria-pressed')==='true';actions.querySelectorAll('.mylo-message-action').forEach(item=>item.setAttribute('aria-pressed','false'));if(!current){button.setAttribute('aria-pressed','true');button.classList.remove('is-tapped');void button.offsetWidth;button.classList.add('is-tapped');try{localStorage.setItem(feedbackKey,JSON.stringify({reaction:kind,at:Date.now()}))}catch(e){}}else{try{localStorage.removeItem(feedbackKey)}catch(e){}}});return button};
     actions.append(makeAction('like','Boa resposta','<path d="M7 10v11H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3Zm0 0 5-8 1 1a4 4 0 0 1 0 4l-1 3h6a2 2 0 0 1 2 2l-1 7a2 2 0 0 1-2 2H7"/>'));
     actions.append(makeAction('dislike','Resposta não ajudou','<path d="M7 14V3H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3Zm0 0 5 8 1-1a4 4 0 0 0 0-4l-1-3h6a2 2 0 0 0 2-2l-1-7a2 2 0 0 0-2-2H7"/>'));
     const feedbackToggle=document.createElement('button');feedbackToggle.type='button';feedbackToggle.className='mylo-message-action mylo-feedback-thanks';feedbackToggle.title='Enviar feedback positivo';feedbackToggle.setAttribute('aria-label','Gostei do aplicativo');feedbackToggle.setAttribute('aria-pressed',String(saved?.feedbackThanks===true));feedbackToggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>';
     feedbackToggle.setAttribute('aria-pressed','false');feedbackToggle.addEventListener('click',()=>{if(feedbackToggle.dataset.thanked==='true')return;feedbackToggle.dataset.thanked='true';feedbackToggle.setAttribute('aria-pressed','true');try{localStorage.setItem(feedbackKey,JSON.stringify({...(JSON.parse(localStorage.getItem(feedbackKey)||'{}')),feedbackThanks:true,at:Date.now()}))}catch(e){}const toast=document.createElement('div');toast.className='mylo-feedback-toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');toast.textContent='Obrigado pelo feedback! É importante para melhorar a Mylo.';($('home')||document.body).appendChild(toast);requestAnimationFrame(()=>toast.classList.add('is-visible'));setTimeout(()=>{toast.classList.remove('is-visible');setTimeout(()=>toast.remove(),260)},2600)});
     actions.append(feedbackToggle);bubble.append(actions);
    }else{const actions=document.createElement('div');actions.className='mylo-message-actions';actions.appendChild(copy);bubble.appendChild(actions);}
   }
   chatMessages.appendChild(bubble);
  });
  renderThreadList();
  scrollChat();
 };
 const updateComposer=()=>{
  const value=chatInput?.value||'';const send=$('mylo-chat-send');const counter=$('mylo-chat-counter');
  if(send)send.disabled=isSending||(!value.trim()&&!selectedChatImage)||value.length>4000;
  if(counter)counter.textContent=value.length+'/4000';
  if(chatInput){chatInput.style.height='auto';chatInput.style.height=Math.min(chatInput.scrollHeight,180)+'px'}
 };
 let isSending=false;
 const sendChatMessage=async()=>{
  const text=chatInput?.value.trim()||'';const image=selectedChatImage?{...selectedChatImage}:null;if((!text&&!image)||text.length>4000||isSending||!supabaseClient)return;
  let thread=activeThread();if(!thread){thread=makeThread();chatThreads.unshift(thread);activeThreadId=thread.id}
  const threadId=thread.id;
  thread.messages.push({id:'msg-'+Date.now(),role:'user',text,image,createdAt:Date.now()});
  if(thread.title==='Nova conversa')thread.title=(text||'Imagem enviada').slice(0,36)+(text.length>36?'…':'');
  thread.updatedAt=Date.now();chatInput.value='';clearSelectedImage();isSending=true;updateComposer();saveThreads();renderChat();
  const notice=document.createElement('div');notice.className='mylo-chat-system-note';notice.setAttribute('aria-live','polite');
  const typing=document.createElement('div');typing.className='mylo-typing-copy';const statusText=document.createElement('span');statusText.textContent='Mylo está digitando';typing.appendChild(statusText);const dots=document.createElement('span');dots.className='mylo-typing-dots';dots.innerHTML='<i></i><i></i><i></i>';typing.appendChild(dots);notice.appendChild(typing);chatMessages.appendChild(notice);scrollChat();
  setAllMascotsPose('thinking');
  try{
   const {data,error}=await supabaseClient.functions.invoke('mylo-chat',{
    body:{messages:(()=>{const rows=thread.messages.slice(-8).map((message,index,array)=>({role:message.role,text:(message.text||'').slice(0,2500),image:index===array.length-1&&message.image?{mimeType:message.image.mimeType,data:message.image.dataUrl.split(',')[1]}:undefined}));const doc=window.myloPendingLibraryContext;if(doc&&rows.length){rows[rows.length-1].text=(rows[rows.length-1].text||'')+'\\n\\nARQUIVO PARA ANÁLISE: '+String(doc.name||'Documento').slice(0,120)+'\\n'+String(doc.text||'').slice(0,14000);window.myloPendingLibraryContext=null;}return rows;})(),aiLevel:(window.myloGetCustomProfile?.()||{}).aiLevel||'equilibrado',memory:isMyloMemoryEnabled()?loadMyloMemories().map(row=>row.text):[],personalization:window.myloGetCustomProfile?.()||{},workspace:{tasks:/tarefas?|agenda|compromissos?|organizar|organize|marque|crie|adicione|atualize|planeje|conclua|exclua/i.test(text)?workspaceTasks:[],events:/tarefas?|agenda|compromissos?|organizar|organize|marque|crie|adicione|atualize|planeje|conclua|exclua/i.test(text)?workspaceEvents:[],today:(()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')})()}}
   });
   if(error)throw error;
   if(!data?.answer)throw new Error(data?.error||'A Mylo não retornou uma resposta.');
   statusText.textContent='Mylo está digitando';
   if(isMyloMemoryEnabled())mergeMyloMemoryUpdates(data.memoryUpdates||[],data.memoryRemovals||[]);
   const actionSummary=applyAiWorkspaceActions(data.actions||[]);
   const finalAnswer=actionSummary?data.answer+'\\n\\n'+actionSummary:data.answer;
   thread.messages.push({id:'msg-'+Date.now()+'-assistant',role:'assistant',text:finalAnswer,createdAt:Date.now()});
   thread.updatedAt=Date.now();saveThreads();
   if(activeThreadId===threadId)renderChat();
  }catch(error){
   console.error('Mylo chat:',error);
   notice.textContent=error?.message?.includes('GEMINI_API_KEY')
    ?'A chave da IA ainda não foi configurada no servidor.'
    :'Não consegui responder agora. Verifique sua conexão e tente novamente.';
   notice.classList.add('is-error');
  }finally{
   isSending=false;updateComposer();
   window.clearTimeout(mascotThinkTimer);
   setAllMascotsPose('idle');
   if(activeThreadId===threadId)scrollChat();
  }
 };
 const startNewChat=()=>{const thread=makeThread();chatThreads.unshift(thread);activeThreadId=thread.id;saveThreads();renderChat();setMenu(false);chatInput?.focus({preventScroll:true});};
 chatInput?.addEventListener('input',updateComposer);
 chatInput?.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendChatMessage()}});
 chatForm?.addEventListener('submit',event=>{event.preventDefault();sendChatMessage()});
 document.querySelectorAll('.mylo-chat-suggestions button').forEach(button=>button.addEventListener('click',()=>{if(chatInput){chatInput.value=button.textContent.trim();updateComposer();sendChatMessage();}}));
 $('mylo-menu-new-chat')?.addEventListener('click',startNewChat);
 $('mylo-saved-chats')?.addEventListener('click',event=>{
  const item=event.target.closest('button.mylo-saved-chat[data-thread-id]');if(!item)return;
  activeThreadId=item.dataset.threadId;renderChat();setMenu(false);chatInput?.focus({preventScroll:true});
 });
 $('mylo-chat-search-input')?.addEventListener('input',event=>{
  const query=event.target.value.trim().toLocaleLowerCase('pt-BR');
  let visible=0;
  document.querySelectorAll('#mylo-saved-chats .mylo-saved-chat-row').forEach(row=>{
   const title=row.querySelector('.mylo-saved-chat-title')?.textContent||'';
   const match=!query||title.toLocaleLowerCase('pt-BR').includes(query);
   row.hidden=!match;if(match)visible++;
  });
  const empty=$('mylo-search-empty');if(empty)empty.hidden=!(query&&visible===0);
 });
 $('mylo-menu-explore-toggle')?.addEventListener('click',event=>{
  const button=event.currentTarget,list=$('mylo-menu-explore-list');
  const expanded=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!expanded));if(list)list.hidden=expanded;
 });


 
 const menuPanel=$('mylo-menu-panel'),menuBackdrop=$('mylo-menu-backdrop');
 const setMenu=open=>{menuPanel?.classList.toggle('open',open);menuBackdrop?.classList.toggle('open',open);};
 $('mylo-chat-menu')?.addEventListener('click',()=>setMenu(true));
 $('mylo-close-menu')?.addEventListener('click',()=>setMenu(false));
 menuBackdrop?.addEventListener('click',()=>setMenu(false));
 menuPanel?.addEventListener('click',event=>{
  const button=event.target.closest('button[data-menu-view]');
  if(!button||!menuPanel.contains(button))return;
  event.preventDefault();event.stopPropagation();
  const view=button.dataset.menuView;
  if(switchMyloView(view)){setMenu(false);}
 });
 document.querySelectorAll('[data-back-to-home]').forEach(button=>button.addEventListener('click',()=>switchMyloView('chat')));
 $('mylo-menu-logout')?.addEventListener('click',()=>{setMenu(false);signOutMylo();});
 $('mylo-settings-logout')?.addEventListener('click',()=>signOutMylo());
 document.addEventListener('mylo:rename-active-thread',()=>{
  const thread=activeThread();if(!thread)return;
  const value=prompt('Novo nome da conversa:',thread.title||'');
  if(value&&value.trim()){thread.title=value.trim().slice(0,60);thread.updatedAt=Date.now();saveThreads();}
 });
 document.addEventListener('mylo:delete-active-thread',()=>{
  const thread=activeThread();if(!thread)return;
  if(!confirm('Excluir esta conversa? Essa ação não pode ser desfeita.'))return;
  chatThreads=chatThreads.filter(item=>item.id!==thread.id);
  activeThreadId=chatThreads.find(item=>(item.messages||[]).length)?.id||null;
  if(!activeThreadId){const fresh=makeThread();chatThreads.unshift(fresh);activeThreadId=fresh.id;}
  saveThreads();renderChat();
 });

 document.querySelector('[data-settings-profile]')?.addEventListener('click',()=>switchMyloView('perfil'));

 const mascotPoses=[
  {id:'idle',file:'42823.png',label:'normal'},
  {id:'happy',file:'42824.png',label:'feliz'},
  {id:'thinking',file:'42825.png',label:'pensando'},
  {id:'walking',file:'42826.png',label:'caminhando'},
  {id:'sleeping',file:'42827.png',label:'dormindo'},
  {id:'excited',file:'42828.png',label:'comemorando'},
  {id:'waving',file:'42829.png',label:'acenando'},
  {id:'surprised',file:'42830.png',label:'surpreso'}
 ];
 const getMascotNodes=()=>Array.from(document.querySelectorAll('#home .mylo-mascot')).map(mascot=>{
  let image=mascot.querySelector('.mylo-mascot-image');
  if(!image){
   image=document.createElement('img');
   image.className='mylo-mascot-image';
   image.alt='Mascote 3D da Mylo';
   image.decoding='async';
   image.draggable=false;
   image.src='assets/42823.png';
   mascot.prepend(image);
   mascot.querySelector('svg')?.setAttribute('aria-hidden','true');
  }
  return mascot;
 });
 const setMascotPose=(mascot,poseId)=>{
  if(!mascot)return;
  const pose=mascotPoses.find(item=>item.id===poseId)||mascotPoses[0];
  const image=mascot.querySelector('.mylo-mascot-image');
  if(image&&image.dataset.pose!==pose.id){
   image.classList.add('is-changing');
   const nextSrc='assets/'+pose.file;
   const finish=()=>image.classList.remove('is-changing');
   image.onload=finish;
   image.onerror=finish;
   image.src=nextSrc;
   image.dataset.pose=pose.id;
   if(image.complete)finish();
  }
  mascot.dataset.pose=pose.id;
  mascot.setAttribute('aria-label','Mascote Mylo: '+pose.label);
 };
 const setAllMascotsPose=poseId=>getMascotNodes().forEach(mascot=>setMascotPose(mascot,poseId));
 let mascotThinkTimer=null;
 const showMascotThinking=()=>{
  window.clearTimeout(mascotThinkTimer);
  setAllMascotsPose('thinking');
  mascotThinkTimer=window.setTimeout(()=>setAllMascotsPose('idle'),3200);
 };
 getMascotNodes().forEach(mascot=>{
  mascot.dataset.pose='idle';
  mascot.querySelector('svg')?.removeAttribute('aria-hidden');
  mascot.removeAttribute('role');
  mascot.removeAttribute('tabindex');
 });
 // O mascote só pensa quando uma mensagem é enviada; digitar não dispara animação.
 $('mylo-chat-form')?.addEventListener('submit',event=>{
  event.preventDefault();
  const message=$('mylo-chat-input')?.value.trim();
  if(message)showMascotThinking();
 });
 $('mylo-prompt-form')?.addEventListener('submit',event=>{
  const message=$('mylo-prompt')?.value.trim();
  if(message)showMascotThinking();
 });
 // Se o usuário deixar o app em segundo plano por alguns minutos, o mascote adormece.
 const mascotAwayKey='mylo-mascot-away-at';
 const markMascotAway=()=>{try{localStorage.setItem(mascotAwayKey,String(Date.now()));}catch(e){}};
 const handleMascotReturn=()=>{
  let awayAt=0;
  try{awayAt=Number(localStorage.getItem(mascotAwayKey)||0);localStorage.removeItem(mascotAwayKey);}catch(e){}
  if(awayAt&&Date.now()-awayAt>=120000){
   window.clearTimeout(mascotThinkTimer);
   setAllMascotsPose('sleeping');
   window.setTimeout(()=>{if(!document.hidden)setAllMascotsPose('idle');},6500);
  }
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)markMascotAway();else handleMascotReturn();});
 window.addEventListener('pagehide',markMascotAway);
 window.addEventListener('pageshow',handleMascotReturn);
 const switchMyloView=view=>{
  const root=$('home');if(!root)return false;
  const panels=[...root.querySelectorAll('[data-panel]')];
  const target=panels.find(panel=>panel.dataset.panel===view);
  if(!target){console.warn('Mylo: página não encontrada:',view);return false;}
  panels.forEach(panel=>{const active=panel===target;panel.classList.toggle('active',active);panel.setAttribute('aria-hidden',String(!active));});
  root.querySelectorAll('[data-view]').forEach(button=>button.classList.toggle('active',button.dataset.view===view));
  root.querySelectorAll('[data-menu-view]').forEach(button=>button.classList.toggle('active',button.dataset.menuView===view));
  const chatScroll=root.querySelector('.mylo-chat-scroll');if(chatScroll&&view!=='chat')chatScroll.scrollTop=0;
  const pageScroll=target.querySelector('.mylo-page-scroll');if(pageScroll)pageScroll.scrollTop=0;
  root.dataset.currentView=view;
  return true;
 };
 const clearLegacyWallpaper=()=>{try{localStorage.removeItem('mylo-chat-wallpaper-v1');}catch(e){}try{const request=indexedDB.open('mylo-settings-db',1);request.onsuccess=()=>{const db=request.result;if(db.objectStoreNames.contains('assets')){const tx=db.transaction('assets','readwrite');tx.objectStore('assets').delete('chat-wallpaper');tx.oncomplete=()=>db.close();tx.onerror=()=>db.close();}else db.close();};}catch(e){}document.querySelector('#home .mylo-chat-wallpaper-layer')?.remove();document.querySelector('#home .mylo-chat-view')?.classList.remove('has-wallpaper');};
 clearLegacyWallpaper();
 const showToast=message=>{let toast=$('mylo-settings-toast');if(!toast){toast=document.createElement('div');toast.id='mylo-settings-toast';toast.className='mylo-feedback-toast';$('home').appendChild(toast);}toast.textContent=message;toast.classList.add('is-visible');window.clearTimeout(toast._hideTimer);toast._hideTimer=window.setTimeout(()=>toast.classList.remove('is-visible'),2300);};
 // A interface não oferece mais papel de parede; limpeza legada já foi executada acima.
 let currentMyloUser=null;
 const openMyloAfterAuth=user=>{currentMyloUser=user||currentMyloUser;loadThreads();renderChat();updateComposer();updateMyloIdentity(user);syncProfileForm();refreshSettingsData();show('home');switchMyloView('chat');if(typeof initWorkspace==='function')initWorkspace();if(typeof refreshGoogleWorkspaceAfterAuth==='function')refreshGoogleWorkspaceAfterAuth();};
 const refreshGoogleWorkspaceAfterAuth=()=>{if(typeof refreshGoogleWorkspaceStatus==='function')refreshGoogleWorkspaceStatus();};
 document.querySelectorAll('#home [data-view]').forEach(button=>button.addEventListener('click',()=>switchMyloView(button.dataset.view)));
 const exploreToggle=document.getElementById('mylo-explore-toggle'),exploreList=document.getElementById('mylo-explore-list');
 if(exploreToggle&&exploreList){
  exploreToggle.addEventListener('click',()=>{const open=exploreToggle.getAttribute('aria-expanded')!=='true';exploreToggle.setAttribute('aria-expanded',String(open));exploreList.hidden=!open;});
  exploreList.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>{exploreToggle.setAttribute('aria-expanded','false');exploreList.hidden=true;}));
 }

 // Atalhos das áreas criativas e de produtividade abrem a conversa com o contexto escolhido.
 document.querySelectorAll('#home [data-mylo-prompt]').forEach(button=>button.addEventListener('click',()=>{
  const prompt=button.getAttribute('data-mylo-prompt')||'';
  if(!prompt)return;
  switchMyloView('chat');
  const input=$('mylo-chat-input');
  if(input){input.value=prompt;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();}
 }));

 const signOutMylo=async()=>{const {error}=await supabaseClient.auth.signOut();if(error){$('auth-error').textContent=error.message;return;}show('auth');};
 $('account-logout')?.addEventListener('click',signOutMylo);$('profile-logout')?.addEventListener('click',signOutMylo);
 $('mylo-prompt-form')?.addEventListener('submit',event=>{event.preventDefault();const prompt=$('mylo-prompt').value.trim();if(!prompt)return;switchMyloView('chat');$('mylo-chat-input').value=prompt;$('mylo-prompt').value='';$('mylo-chat-input').focus();});
 const updateMyloIdentity=user=>{const email=user?.email||'Conta conectada';const name=(user?.user_metadata?.full_name||user?.user_metadata?.name||email.split('@')[0]||'Minha conta').trim();const first=name.split(/[ ._-]/)[0];const initial=(first||'M').charAt(0).toUpperCase();$('mylo-user-name').textContent=name;$('mylo-user-email').textContent=email;$('mylo-greeting-name').textContent=first;$('mylo-avatar').textContent=initial;$('mylo-profile-avatar').textContent=initial;$('mylo-profile-email').textContent=email;const menuName=$('mylo-menu-user-name'),menuEmail=$('mylo-menu-user-email'),menuAvatar=$('mylo-menu-avatar');if(menuName)menuName.textContent=name;if(menuEmail)menuEmail.textContent=email;if(menuAvatar)menuAvatar.textContent=initial;const settingsEmail=$('mylo-settings-email');if(settingsEmail)settingsEmail.textContent=email;const profileName=$('mylo-profile-name');if(profileName)profileName.textContent=name;};
 // Perfil: metadados no Supabase; avatar local neste navegador.
 const profileFeedback=(message,isError=false)=>{const node=$('mylo-profile-feedback');if(node){node.textContent=message;node.classList.toggle('error',isError)}};
 const avatarKey=()=> 'mylo-profile-avatar-v1-'+(currentMyloUser?.id||'guest');
 const applyProfileAvatar=()=>{let src='';try{src=localStorage.getItem(avatarKey())||''}catch(e){};['mylo-profile-avatar','mylo-avatar','mylo-menu-avatar'].forEach(id=>{const node=$(id);if(!node)return;if(src){node.style.backgroundImage='url("'+src+'")';node.style.backgroundSize='cover';node.style.backgroundPosition='center';node.textContent=''}else{node.style.backgroundImage='';const name=currentMyloUser?.user_metadata?.full_name||currentMyloUser?.email?.split('@')[0]||'M';node.textContent=name.trim().charAt(0).toUpperCase()||'M'}})};
 const syncProfileForm=()=>{const email=currentMyloUser?.email||'';const name=(currentMyloUser?.user_metadata?.full_name||currentMyloUser?.user_metadata?.name||email.split('@')[0]||'').trim();if($('mylo-profile-name-input'))$('mylo-profile-name-input').value=name;if($('mylo-profile-email-input'))$('mylo-profile-email-input').value=email;if($('mylo-profile-name'))$('mylo-profile-name').textContent=name||'Minha conta';applyProfileAvatar()};
 $('mylo-profile-name-form')?.addEventListener('submit',async event=>{event.preventDefault();const name=$('mylo-profile-name-input').value.trim();if(name.length<2){profileFeedback('Informe um nome com pelo menos 2 caracteres.',true);return}const button=$('mylo-profile-save-name');button.disabled=true;try{const {data,error}=await supabaseClient.auth.updateUser({data:{full_name:name}});if(error)throw error;currentMyloUser=data.user||currentMyloUser;updateMyloIdentity(currentMyloUser);syncProfileForm();profileFeedback('Nome atualizado com sucesso.')}catch(error){profileFeedback(error.message||'Não foi possível atualizar o nome.',true)}finally{button.disabled=false}});
 $('mylo-profile-email-form')?.addEventListener('submit',async event=>{event.preventDefault();const email=$('mylo-profile-email-input').value.trim();if(!email||email===currentMyloUser?.email){profileFeedback('Informe um novo endereço de e-mail.',true);return}const button=event.currentTarget.querySelector('button[type="submit"]');button.disabled=true;try{const {error}=await supabaseClient.auth.updateUser({email});if(error)throw error;profileFeedback('Solicitação enviada. Confirme a alteração pelo link enviado ao novo e-mail.')}catch(error){profileFeedback(error.message||'Não foi possível solicitar a alteração.',true)}finally{button.disabled=false}});
 $('mylo-profile-password-form')?.addEventListener('submit',async event=>{event.preventDefault();const password=$('mylo-profile-password-input').value,confirmPassword=$('mylo-profile-password-confirm').value;if(password.length<8){profileFeedback('A senha precisa ter pelo menos 8 caracteres.',true);return}if(password!==confirmPassword){profileFeedback('As senhas não coincidem.',true);return}const button=event.currentTarget.querySelector('button[type="submit"]');button.disabled=true;try{const {error}=await supabaseClient.auth.updateUser({password});if(error)throw error;$('mylo-profile-password-input').value='';$('mylo-profile-password-confirm').value='';profileFeedback('Senha atualizada com sucesso.')}catch(error){profileFeedback(error.message||'Não foi possível atualizar a senha.',true)}finally{button.disabled=false}});
 $('mylo-avatar-change')?.addEventListener('click',()=>$('mylo-avatar-file')?.click());
 $('mylo-avatar-file')?.addEventListener('change',event=>{const file=event.target.files?.[0];if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>2*1024*1024){profileFeedback('Escolha PNG, JPG ou WebP de até 2 MB.',true);event.target.value='';return}const reader=new FileReader();reader.onload=()=>{try{localStorage.setItem(avatarKey(),reader.result);applyProfileAvatar();profileFeedback('Foto atualizada neste dispositivo.')}catch(e){profileFeedback('Não foi possível salvar a foto neste navegador.',true)}};reader.onerror=()=>profileFeedback('Não foi possível abrir essa imagem.',true);reader.readAsDataURL(file);event.target.value=''});
 document.querySelector('[data-settings-password]')?.addEventListener('click',()=>{switchMyloView('perfil');setTimeout(()=>$('mylo-profile-password-input')?.focus(),80)});
 const refreshSettingsData=()=>{const node=$('mylo-settings-thread-count');if(node)node.textContent=chatThreads.filter(t=>(t.messages||[]).length).length+' conversas'};
 renderMyloMemories();
 $('mylo-export-threads')?.addEventListener('click',()=>{try{const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),account:currentMyloUser?.email||null,conversations:chatThreads},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mylo-conversas.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);showToast('Exportação preparada.')}catch(e){showToast('Não foi possível exportar o histórico.')}});
 $('mylo-clear-threads')?.addEventListener('click',()=>{if(!confirm('Apagar todas as conversas salvas neste navegador? Essa ação não pode ser desfeita.'))return;chatThreads=[makeThread()];activeThreadId=chatThreads[0].id;saveThreads();renderChat();refreshSettingsData();showToast('Histórico local apagado.')});
 document.querySelectorAll('[data-menu-view="perfil"],[data-menu-view="configuracoes"]').forEach(button=>button.addEventListener('click',()=>{if(button.dataset.menuView==='perfil')syncProfileForm();refreshSettingsData()}));
 document.querySelectorAll('[data-view="perfil"],[data-view="configuracoes"]').forEach(button=>button.addEventListener('click',()=>{if(button.dataset.view==='perfil')syncProfileForm();refreshSettingsData()}));
 document.addEventListener('mylo:preferences-changed',event=>{const node=$('mylo-settings-theme-value');if(node)node.innerHTML='<span class="mylo-settings-status-dot"></span> '+(event.detail.theme==='light'?'Claro':'Escuro')});

 const now=new Date();const dateFmt=new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'numeric',month:'long'});const myloDate=$('mylo-date');if(myloDate)myloDate.textContent=dateFmt.format(now);const myloShortDate=$('mylo-short-date');if(myloShortDate)myloShortDate.textContent=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short'}).format(now);const myloGreetingDate=$('mylo-greeting-date');if(myloGreetingDate)myloGreetingDate.textContent=dateFmt.format(now).toUpperCase();
 document.querySelectorAll('[data-page="about"]').forEach(button=>button.addEventListener('click',openAbout));
 $('guest-continue')?.addEventListener('click',()=>show('about'));
 let authMode='login';
 const setAuthMode=mode=>{
  authMode=mode;
  const registering=mode==='register';
  document.querySelectorAll('[data-auth-mode]').forEach(button=>{
   const active=button.dataset.authMode===mode;
   button.classList.toggle('active',active);
   button.setAttribute('aria-selected',String(active));
  });
  $('confirm-field').hidden=!registering;
  $('username-label').textContent='E-mail';
  $('username').placeholder='Digite seu e-mail';
  $('username').autocomplete=registering?'email':'username';
  $('password').autocomplete=registering?'new-password':'current-password';
  $('auth-submit').textContent=registering?'Criar conta':'Entrar';
  $('login-heading').querySelector('h1').textContent=registering?'Crie sua conta.':'Bom ter você de volta.';
  $('login-heading').querySelector('p:last-child').textContent=registering?'Comece a organizar sua rotina com a Mylo.':'Entre na sua conta para continuar.';
  $('auth-error').textContent='';$('auth-error').classList.remove('is-success','is-error');$('resend-confirmation').hidden=true;
 };
 document.querySelectorAll('[data-auth-mode]').forEach(button=>button.addEventListener('click',()=>setAuthMode(button.dataset.authMode)));
 const SUPABASE_URL='https://frtzetxvfqyydmtmmxzs.supabase.co';
 const SUPABASE_PUBLISHABLE_KEY='sb_publishable_EccVHIjlzUwfZQZ9JxaBqw_mHpPAChZ';
 const supabaseClient=window.supabase?.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
 const GOOGLE_WORKSPACE_FUNCTION=SUPABASE_URL+'/functions/v1/google-workspace';
 const googleWorkspaceButtons=[...document.querySelectorAll('[data-google-workspace-connect]')];
 let googleWorkspaceBusy=false;
 const setGoogleWorkspaceButtons=(connected,email='')=>{
  googleWorkspaceButtons.forEach(button=>{
   button.dataset.connected=String(connected);
   button.textContent=connected?'Conectado'+(email?' · '+email:''):'Conectar conta';
   button.setAttribute('aria-label',connected?'Conta Google conectada. Clique para atualizar o status ou desconectar.':'Conectar conta Google Workspace');
  });
 };
 const googleWorkspaceRequest=async action=>{
  if(!supabaseClient)throw new Error('Serviço de autenticação indisponível.');
  const {data:{session},error:sessionError}=await supabaseClient.auth.getSession();
  if(sessionError||!session?.access_token)throw new Error('Entre na sua conta Mylo antes de conectar o Google.');
  const response=await fetch(GOOGLE_WORKSPACE_FUNCTION,{
   method:'POST',
   headers:{'Content-Type':'application/json','Authorization':'Bearer '+session.access_token,'apikey':SUPABASE_PUBLISHABLE_KEY},
   body:JSON.stringify({action})
  });
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||'Não foi possível comunicar com o Google Workspace.');
  return result;
 };
 const refreshGoogleWorkspaceStatus=async()=>{
  if(!currentMyloUser)return;
  try{const result=await googleWorkspaceRequest('status');setGoogleWorkspaceButtons(!!result.connected,result.connection?.email||'');}
  catch(error){console.warn('Google Workspace status:',error.message);}
 };
 googleWorkspaceButtons.forEach(button=>button.addEventListener('click',async()=>{
  if(googleWorkspaceBusy)return;
  googleWorkspaceBusy=true;
  const original=button.textContent;
  googleWorkspaceButtons.forEach(item=>{item.disabled=true;item.textContent='Verificando...';});
  try{
   const status=await googleWorkspaceRequest('status');
   if(status.connected){
    const confirmed=window.confirm('A conta '+(status.connection?.email||'Google')+' já está conectada. Deseja desconectar?');
    if(confirmed){await googleWorkspaceRequest('disconnect');setGoogleWorkspaceButtons(false);if(typeof notifyWorkspace==='function')notifyWorkspace('Conta Google desconectada.');}
    else setGoogleWorkspaceButtons(true,status.connection?.email||'');
   }else{
    const result=await googleWorkspaceRequest('start');
    if(!result.authUrl)throw new Error('O Google não retornou o endereço de autorização.');
    window.location.assign(result.authUrl);
   }
  }catch(error){
   googleWorkspaceButtons.forEach(item=>{item.textContent=original;});
   if(typeof notifyWorkspace==='function')notifyWorkspace(error.message);else alert(error.message);
  }finally{googleWorkspaceBusy=false;googleWorkspaceButtons.forEach(item=>item.disabled=false);}
 }));
 const googleWorkspaceReturn=new URLSearchParams(location.search).get('google_workspace');
 if(googleWorkspaceReturn){
  const messages={connected:'Conta Google conectada com sucesso.',error:'O Google recusou a autorização.',setup_required:'A configuração OAuth está incompleta.',invalid_state:'A autorização expirou ou não é válida. Tente novamente.',token_exchange_failed:'Não foi possível concluir a autorização com o Google.',profile_failed:'Não foi possível consultar o perfil Google.',save_failed:'A conta foi autorizada, mas não foi possível salvar a conexão.'};
  if(messages[googleWorkspaceReturn])sessionStorage.setItem('mylo-google-workspace-notice',messages[googleWorkspaceReturn]);
  const cleanUrl=new URL(location.href);cleanUrl.searchParams.delete('google_workspace');history.replaceState(null,'',cleanUrl.pathname+cleanUrl.search+cleanUrl.hash);
 }
 const googleWorkspaceNotice=sessionStorage.getItem('mylo-google-workspace-notice');
 if(googleWorkspaceNotice){sessionStorage.removeItem('mylo-google-workspace-notice');setTimeout(()=>{if(typeof notifyWorkspace==='function')notifyWorkspace(googleWorkspaceNotice);else console.info(googleWorkspaceNotice);},500);}

 let authBusy=false;
  const setAuthBusy=busy=>{authBusy=busy;const button=$('auth-submit');if(!button)return;button.disabled=busy;button.setAttribute('aria-busy',String(busy));button.textContent=busy?'Conectando...':(authMode==='register'?'Criar conta':'Entrar');};
  const withAuthTimeout=promise=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('A conexão demorou mais que o esperado. Verifique sua internet e tente novamente.')),18000);Promise.resolve(promise).then(value=>{clearTimeout(timer);resolve(value);},reason=>{clearTimeout(timer);reject(reason);});});
  const setAuthMessage=(message,type='error')=>{const output=$('auth-error');output.textContent=message;output.classList.toggle('is-success',type==='success');output.classList.toggle('is-error',type==='error');};
 document.addEventListener('submit',async event=>{
  if(event.target?.id!=='auth-form')return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if(authBusy)return;
  const email=$('username').value.trim();
  const password=$('password').value;
  const error=$('auth-error');
  if(!supabaseClient){error.textContent='Serviço de autenticação indisponível. Atualize a página.';return;}
  if(!email||!password){error.textContent='Preencha seu e-mail e sua senha.';return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){error.textContent='Digite um endereço de e-mail válido.';return;}
  if(password.length<6){error.textContent='A senha precisa ter pelo menos 6 caracteres.';return;}
  if(authMode==='register'&&password!==$('confirm-password').value){error.textContent='As senhas não coincidem.';return;}
  setAuthMessage('');$('resend-confirmation').hidden=true;
  setAuthBusy(true);
  try{
   if(authMode==='register'){
    const {data,error:authError}=await withAuthTimeout(supabaseClient.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+'/'}}));
    if(authError)throw authError;
    if(data.session?.user){openMyloAfterAuth(data.session.user);}
    else{setAuthMessage('Conta criada. Enviamos um link de confirmação para seu e-mail. Confira também a pasta de spam.','success');$('resend-confirmation').hidden=false;}
   }else{
    const {data,error:authError}=await withAuthTimeout(supabaseClient.auth.signInWithPassword({email,password}));
    if(authError)throw authError;
    if(!data.session?.user)throw new Error('A autenticação não retornou uma sessão. Tente novamente.');
    openMyloAfterAuth(data.session.user);
   }
  }catch(e){
   const messages={'Invalid login credentials':'E-mail ou senha incorretos.','Email not confirmed':'Confirme seu e-mail antes de entrar.','User already registered':'Este e-mail já possui uma conta.','Password should be at least 6 characters':'A senha precisa ter pelo menos 6 caracteres.'};
   setAuthMessage(messages[e.message]||e.message||'Não foi possível concluir a operação.','error');
  }finally{setAuthBusy(false);}
},true);
$('resend-confirmation')?.addEventListener('click',async()=>{const email=$('username').value.trim();const button=$('resend-confirmation');if(!supabaseClient){setAuthMessage('Serviço de autenticação indisponível.','error');return;}if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)){setAuthMessage('Digite seu e-mail novamente para reenviar a confirmação.','error');return;}button.disabled=true;const old=button.textContent;button.textContent='Enviando...';try{const {error:resendError}=await withAuthTimeout(supabaseClient.auth.resend({type:'signup',email,options:{emailRedirectTo:window.location.origin+'/'}}));if(resendError)throw resendError;setAuthMessage('Novo e-mail de confirmação enviado. Verifique sua caixa de entrada.','success');}catch(e){setAuthMessage(e.message||'Não foi possível reenviar a confirmação. Aguarde um pouco e tente novamente.','error');}finally{button.disabled=false;button.textContent=old;}});
$('auth-submit')?.addEventListener('pointerdown',()=> $('auth-submit').classList.add('is-pressed'));
 ['pointerup','pointercancel','pointerleave'].forEach(type=>$('auth-submit')?.addEventListener(type,()=> $('auth-submit').classList.remove('is-pressed')));
 document.querySelectorAll('[data-provider]').forEach(button=>button.addEventListener('click',async()=>{
  const error=$('auth-error');
  if(!supabaseClient){error.textContent='Serviço de autenticação indisponível. Recarregue a página.';return;}
  if(button.disabled)return;
  error.textContent='';
  button.disabled=true;
  const label=button.querySelector('span:not(.last-used)');
  const originalLabel=label?.textContent||'Google';
  if(label)label.textContent='Abrindo Google...';
  try{
   const {error:authError}=await withAuthTimeout(supabaseClient.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.origin+window.location.pathname}}));
   if(authError)throw authError;
  }catch(e){
   error.textContent=e.message||'Não foi possível iniciar o acesso com Google.';
   button.disabled=false;
   if(label)label.textContent=originalLabel;
  }
 }));
 $('forgot-password')?.addEventListener('click',async()=>{
  const email=$('username').value.trim();
  const error=$('auth-error');
  if(!supabaseClient){error.textContent='Serviço de autenticação indisponível.';return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){error.textContent='Digite seu e-mail no campo acima para receber o link de recuperação.';return;}
  error.textContent='';
  try{
   const {error:resetError}=await supabaseClient.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin});
   if(resetError) throw resetError;
   setAuthMessage('Se esse e-mail estiver cadastrado, você receberá um link para redefinir a senha.','success');
  }catch(e){error.textContent=e.message||'Não foi possível enviar o e-mail de recuperação.';}
 });
 $('save-new-password')?.addEventListener('click',async()=>{
  const password=$('new-password').value;
  const error=$('auth-error');
  if(password.length<6){error.textContent='A nova senha precisa ter pelo menos 6 caracteres.';return;}
  try{
   const {error:updateError}=await supabaseClient.auth.updateUser({password});
   if(updateError) throw updateError;
   $('password-recovery').hidden=true;
   $('new-password').value='';
   setAuthMessage('Senha atualizada. Você já pode entrar com a nova senha.','success');
  }catch(e){error.textContent=e.message||'Não foi possível atualizar a senha.';}
 });
 if(location.hash.includes('type=recovery')) $('password-recovery').hidden=false;
 supabaseClient?.auth.onAuthStateChange((event,session)=>{
  if(event==='PASSWORD_RECOVERY'){$('password-recovery').hidden=false;return;}
  if(event==='SIGNED_OUT'){currentMyloUser=null;show('auth');return;}
  if(event==='SIGNED_IN'&&session?.user){openMyloAfterAuth(session.user);}
 });
 if(location.hash==='#about')show('about');
 else if(location.hash==='#home')show('auth');
 else if(location.hash.includes('type=recovery'))show('auth');
 // On a fresh visit, keep the intro visible until its controller advances to authentication.
 if(supabaseClient){supabaseClient.auth.getSession().then(({data,error})=>{if(!error&&data.session?.user){openMyloAfterAuth(data.session.user);}});}

 // Workspace local: os dados ficam isolados por conta e neste navegador.
 const workspaceKey=kind=>'mylo-'+kind+'-v1-'+(currentMyloUser?.id||'guest');
 const readWorkspace=kind=>{try{const value=JSON.parse(localStorage.getItem(workspaceKey(kind))||'[]');return Array.isArray(value)?value:[]}catch{return []}};
 const writeWorkspace=(kind,items)=>{try{localStorage.setItem(workspaceKey(kind),JSON.stringify(items));return true}catch{notifyWorkspace('Armazenamento cheio. Remova alguns itens e tente novamente.');return false}};
 const notifyWorkspace=message=>{let node=$('mylo-workspace-toast');if(!node){node=document.createElement('div');node.id='mylo-workspace-toast';node.className='mylo-feedback-toast';node.setAttribute('role','status');$('home')?.append(node)}node.textContent=message;node.classList.add('is-visible');clearTimeout(window.__myloWorkspaceToast);window.__myloWorkspaceToast=setTimeout(()=>node.classList.remove('is-visible'),2400)};
 let workspaceTasks=[],workspaceEvents=[],editingTaskId=null,editingEventId=null,calendarCursor=new Date(),selectedCalendarDate=new Date();
 const isoDate=d=>{const x=new Date(d);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-')};
 const dateLabel=value=>value?new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(value+'T12:00:00')):'Sem prazo';
 const safeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const taskFormReset=()=>{editingTaskId=null;$('task-form')?.reset();$('task-submit').textContent='Adicionar tarefa';$('task-cancel').hidden=true;$('task-create-panel')?.removeAttribute('open')};
 const eventFormReset=()=>{editingEventId=null;$('event-form')?.reset();$('event-date').value=isoDate(selectedCalendarDate);$('event-submit').textContent='Adicionar compromisso';$('event-cancel').hidden=true;$('event-create-panel')?.removeAttribute('open')};
 const renderTasks=()=>{
  const today=isoDate(new Date()),pending=workspaceTasks.filter(x=>!x.done),done=workspaceTasks.filter(x=>x.done),overdue=pending.filter(x=>x.date&&x.date<today);
  $('task-pending-count').textContent=pending.length;$('task-done-count').textContent=done.length;$('task-progress').textContent=(workspaceTasks.length?Math.round(done.length/workspaceTasks.length*100):0)+'%';$('home-task-count').textContent=pending.length;
  const q=$('task-search').value.trim().toLocaleLowerCase('pt-BR'),filter=$('task-filter').value,sort=$('task-sort').value;
  let list=workspaceTasks.filter(x=>x.title.toLocaleLowerCase('pt-BR').includes(q)||x.category.toLocaleLowerCase('pt-BR').includes(q));
  if(filter==='open')list=list.filter(x=>!x.done);if(filter==='done')list=list.filter(x=>x.done);if(filter==='overdue')list=list.filter(x=>!x.done&&x.date&&x.date<today);
  list.sort((a,b)=>sort==='priority'?({high:0,normal:1,low:2}[a.priority]-{high:0,normal:1,low:2}[b.priority]):sort==='created'?b.createdAt-a.createdAt:sort==='title'?a.title.localeCompare(b.title,'pt-BR'):(a.date||'9999').localeCompare(b.date||'9999'));
  const root=$('task-list');root.replaceChildren();
  if(!list.length){const empty=document.createElement('div');empty.className='workspace-empty';empty.textContent=q?'Nenhuma tarefa corresponde à busca.':filter==='done'?'Nenhuma tarefa concluída ainda.':'Nenhuma tarefa por aqui. Adicione a primeira acima.';root.append(empty);return}
  list.forEach(task=>{const row=document.createElement('article');row.className='workspace-item'+(task.done?' done':'')+(!task.done&&task.date&&task.date<today?' overdue':'');row.innerHTML='<input class="workspace-check" type="checkbox" aria-label="Marcar como concluída" '+(task.done?'checked':'')+'><div class="workspace-item-main"><span class="workspace-item-title">'+safeText(task.title)+'</span><div class="workspace-item-meta"><span class="workspace-tag '+(task.priority==='high'?'high':'')+'">'+({high:'Prioridade alta',normal:'Normal',low:'Baixa'}[task.priority]||'Normal')+'</span><span class="workspace-tag">'+safeText(task.category)+'</span><span>'+dateLabel(task.date)+'</span></div></div><div class="workspace-item-actions"><button type="button" data-edit aria-label="Editar tarefa">✎</button><button type="button" data-delete aria-label="Excluir tarefa">×</button></div>';
   row.querySelector('input').addEventListener('change',e=>{task.done=e.target.checked;writeWorkspace('tasks',workspaceTasks);renderTasks()});
   row.querySelector('[data-edit]').addEventListener('click',()=>{editingTaskId=task.id;$('task-title').value=task.title;$('task-priority').value=task.priority;$('task-category').value=task.category;$('task-date').value=task.date||'';$('task-submit').textContent='Salvar alterações';$('task-cancel').hidden=false;$('task-create-panel').open=true;$('task-title').focus()});
   row.querySelector('[data-delete]').addEventListener('click',()=>{if(!confirm('Excluir esta tarefa?'))return;workspaceTasks=workspaceTasks.filter(x=>x.id!==task.id);writeWorkspace('tasks',workspaceTasks);renderTasks();notifyWorkspace('Tarefa excluída.')});
   root.append(row);
  });
 };
 const renderEvents=()=>{
  const today=isoDate(new Date()),upcoming=workspaceEvents.filter(x=>x.date>=today);
  $('event-today-count').textContent=workspaceEvents.filter(x=>x.date===today).length;$('event-upcoming-count').textContent=upcoming.length;$('event-total-count').textContent=workspaceEvents.length;$('home-event-count').textContent=upcoming.length;
  const q=$('event-search').value.trim().toLocaleLowerCase('pt-BR'),filter=$('event-filter').value;
  let list=workspaceEvents.filter(x=>x.title.toLocaleLowerCase('pt-BR').includes(q)||x.category.toLocaleLowerCase('pt-BR').includes(q)||String(x.notes||'').toLocaleLowerCase('pt-BR').includes(q));
  if(filter==='upcoming')list=list.filter(x=>x.date>=today);if(filter==='past')list=list.filter(x=>x.date<today);
  list.sort((a,b)=>(a.date+'T'+(a.time||'23:59')).localeCompare(b.date+'T'+(b.time||'23:59')));
  $('event-selected-date').textContent='';$('event-list-heading').textContent=filter==='past'?'Compromissos anteriores':filter==='upcoming'?'Próximos compromissos':'Todos os compromissos';
  const root=$('event-list');root.replaceChildren();
  if(!list.length){const empty=document.createElement('div');empty.className='workspace-empty';empty.textContent=q?'Nenhum compromisso encontrado.':'Nenhum compromisso cadastrado. Adicione um acima.';root.append(empty);return}
  list.forEach(event=>{const row=document.createElement('article');row.className='workspace-item';row.innerHTML='<div class="workspace-item-main" style="grid-column:1/3"><span class="workspace-item-title">'+safeText(event.title)+'</span><div class="workspace-item-meta"><span>'+dateLabel(event.date)+'</span><span>'+(event.time?safeText(event.time):'Horário não definido')+'</span><span class="workspace-tag">'+safeText(event.category)+'</span></div>'+(event.notes?'<span class="workspace-item-meta">'+safeText(event.notes)+'</span>':'')+'</div><div class="workspace-item-actions"><button type="button" data-edit aria-label="Editar compromisso">✎</button><button type="button" data-delete aria-label="Excluir compromisso">×</button></div>';
   row.querySelector('[data-edit]').addEventListener('click',()=>{editingEventId=event.id;$('event-title').value=event.title;$('event-date').value=event.date;$('event-time').value=event.time||'';$('event-category').value=event.category;$('event-notes').value=event.notes||'';$('event-submit').textContent='Salvar alterações';$('event-cancel').hidden=false;$('event-title').focus()});
   row.querySelector('[data-delete]').addEventListener('click',()=>{if(!confirm('Excluir este compromisso?'))return;workspaceEvents=workspaceEvents.filter(x=>x.id!==event.id);writeWorkspace('events',workspaceEvents);renderWorkspace();notifyWorkspace('Compromisso excluído.')});
   root.append(row);
  });
 };
 const renderCalendar=()=>{
  const year=calendarCursor.getFullYear(),month=calendarCursor.getMonth(),first=new Date(year,month,1),start=new Date(year,month,1-first.getDay()),today=isoDate(new Date()),selected=isoDate(selectedCalendarDate);
  $('calendar-month').textContent=new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric'}).format(calendarCursor);
  const root=$('calendar-grid');root.replaceChildren();['D','S','T','Q','Q','S','S'].forEach(label=>{const n=document.createElement('span');n.className='calendar-day-label';n.textContent=label;root.append(n)});
  for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const key=isoDate(d),has=workspaceEvents.some(e=>e.date===key),button=document.createElement('button');button.type='button';button.className='calendar-day'+(d.getMonth()!==month?' muted':'')+(key===today?' today':'')+(key===selected?' selected':'')+(has?' has-events':'');button.textContent=d.getDate();button.setAttribute('aria-label',dateLabel(key)+(has?', possui compromissos':''));button.addEventListener('click',()=>{selectedCalendarDate=d;renderCalendar();$('event-date').value=key;$('event-selected-date').textContent=dateLabel(key);const dayEvents=workspaceEvents.filter(e=>e.date===key);if(dayEvents.length){$('event-list-heading').textContent='Compromissos de '+dateLabel(key);renderEventsForDate(key)}else{$('event-list-heading').textContent='Nenhum compromisso em '+dateLabel(key);$('event-list').innerHTML='<div class="workspace-empty">Dia livre. Você pode adicionar um compromisso para esta data.</div>'}});root.append(button)}
 };
 const renderEventsForDate=key=>{const root=$('event-list');root.replaceChildren();workspaceEvents.filter(e=>e.date===key).sort((a,b)=>(a.time||'').localeCompare(b.time||'')).forEach(event=>{const row=document.createElement('article');row.className='workspace-item';row.innerHTML='<div class="workspace-item-main" style="grid-column:1/3"><span class="workspace-item-title">'+safeText(event.title)+'</span><div class="workspace-item-meta"><span>'+(event.time?safeText(event.time):'Horário não definido')+'</span><span class="workspace-tag">'+safeText(event.category)+'</span></div></div><div class="workspace-item-actions"><button type="button" data-edit aria-label="Editar">✎</button><button type="button" data-delete aria-label="Excluir">×</button></div>';row.querySelector('[data-edit]').onclick=()=>{editingEventId=event.id;$('event-title').value=event.title;$('event-date').value=event.date;$('event-time').value=event.time||'';$('event-category').value=event.category;$('event-notes').value=event.notes||'';$('event-submit').textContent='Salvar alterações';$('event-cancel').hidden=false;$('event-create-panel').open=true};row.querySelector('[data-delete]').onclick=()=>{if(!confirm('Excluir este compromisso?'))return;workspaceEvents=workspaceEvents.filter(x=>x.id!==event.id);writeWorkspace('events',workspaceEvents);renderWorkspace()};root.append(row)})};
 const applyAiWorkspaceActions=actions=>{
  if(!Array.isArray(actions)||!actions.length)return '';
  let changed=false,done=[];
  const validDate=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value);
  for(const action of actions.slice(0,12)){
   if(!action||typeof action!=='object')continue;
   const type=String(action.type||'');
   if(type==='task_create'){
    const title=String(action.title||'').trim().slice(0,120);if(!title)continue;
    workspaceTasks.unshift({id:'task-ai-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),title,priority:['high','normal','low'].includes(action.priority)?action.priority:'normal',category:String(action.category||'Geral').slice(0,32),date:validDate(action.date)?action.date:'',done:false,createdAt:Date.now()});done.push('tarefa criada');changed=true;
   }else if(type==='task_update'||type==='task_complete'){
    const item=workspaceTasks.find(x=>x.id===action.id);if(!item)continue;
    if(type==='task_complete')item.done=action.done!==false;
    else{if(typeof action.title==='string')item.title=action.title.trim().slice(0,120)||item.title;if(['high','normal','low'].includes(action.priority))item.priority=action.priority;if(typeof action.category==='string')item.category=action.category.slice(0,32);if(action.date===''||validDate(action.date))item.date=action.date;}
    done.push('tarefa atualizada');changed=true;
   }else if(type==='task_delete'){
    const item=workspaceTasks.find(x=>x.id===action.id);if(!item)continue;
    if(!confirm('A Mylo quer excluir a tarefa “'+item.title+'”. Confirmar?'))continue;
    workspaceTasks=workspaceTasks.filter(x=>x.id!==item.id);done.push('tarefa excluída');changed=true;
   }else if(type==='event_create'){
    const title=String(action.title||'').trim().slice(0,120);if(!title||!validDate(action.date))continue;
    workspaceEvents.push({id:'event-ai-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),title,date:action.date,time:/^([01]\d|2[0-3]):[0-5]\d$/.test(action.time||'')?action.time:'',category:String(action.category||'Geral').slice(0,32),notes:String(action.notes||'').slice(0,240)});done.push('compromisso criado');changed=true;
   }else if(type==='event_update'){
    const item=workspaceEvents.find(x=>x.id===action.id);if(!item)continue;
    if(typeof action.title==='string')item.title=action.title.trim().slice(0,120)||item.title;if(validDate(action.date))item.date=action.date;if(action.time===''||/^([01]\d|2[0-3]):[0-5]\d$/.test(action.time||''))item.time=action.time;if(typeof action.category==='string')item.category=action.category.slice(0,32);if(typeof action.notes==='string')item.notes=action.notes.slice(0,240);done.push('compromisso atualizado');changed=true;
   }else if(type==='event_delete'){
    const item=workspaceEvents.find(x=>x.id===action.id);if(!item)continue;
    if(!confirm('A Mylo quer excluir o compromisso “'+item.title+'”. Confirmar?'))continue;
    workspaceEvents=workspaceEvents.filter(x=>x.id!==item.id);done.push('compromisso excluído');changed=true;
   }
  }
  if(!changed)return '';
  writeWorkspace('tasks',workspaceTasks);writeWorkspace('events',workspaceEvents);renderWorkspace();
  notifyWorkspace('A Mylo atualizou sua organização.');
  return 'Pronto — '+done.join(', ')+'.';
 };
 const renderWorkspace=()=>{renderTasks();renderEvents();renderCalendar()};
 const initWorkspace=()=>{workspaceTasks=readWorkspace('tasks');workspaceEvents=readWorkspace('events');renderWorkspace();eventFormReset();};
 $('task-form')?.addEventListener('submit',e=>{e.preventDefault();const title=$('task-title').value.trim();if(!title)return;const data={id:editingTaskId||'task-'+Date.now(),title,priority:$('task-priority').value,category:$('task-category').value,date:$('task-date').value,done:editingTaskId?(workspaceTasks.find(x=>x.id===editingTaskId)?.done||false):false,createdAt:editingTaskId?(workspaceTasks.find(x=>x.id===editingTaskId)?.createdAt||Date.now()):Date.now()};if(editingTaskId)workspaceTasks=workspaceTasks.map(x=>x.id===editingTaskId?data:x);else workspaceTasks.unshift(data);if(writeWorkspace('tasks',workspaceTasks)){taskFormReset();renderTasks();notifyWorkspace(editingTaskId?'Tarefa atualizada.':'Tarefa adicionada.')}});
 $('task-cancel')?.addEventListener('click',taskFormReset);['task-search','task-filter','task-sort'].forEach(id=>$(id)?.addEventListener(id==='task-search'?'input':'change',renderTasks));
 $('task-clear-done')?.addEventListener('click',()=>{const n=workspaceTasks.filter(x=>x.done).length;if(!n){notifyWorkspace('Não há tarefas concluídas.');return}if(!confirm('Remover '+n+' tarefa(s) concluída(s)?'))return;workspaceTasks=workspaceTasks.filter(x=>!x.done);writeWorkspace('tasks',workspaceTasks);renderTasks();notifyWorkspace('Tarefas concluídas removidas.')});
 $('event-form')?.addEventListener('submit',e=>{e.preventDefault();const title=$('event-title').value.trim(),date=$('event-date').value;if(!title||!date)return;const data={id:editingEventId||'event-'+Date.now(),title,date,time:$('event-time').value,category:$('event-category').value,notes:$('event-notes').value.trim()};if(editingEventId)workspaceEvents=workspaceEvents.map(x=>x.id===editingEventId?data:x);else workspaceEvents.push(data);if(writeWorkspace('events',workspaceEvents)){eventFormReset();renderWorkspace();notifyWorkspace(editingEventId?'Compromisso atualizado.':'Compromisso adicionado.')}});
 $('event-cancel')?.addEventListener('click',eventFormReset);['event-search','event-filter'].forEach(id=>$(id)?.addEventListener(id==='event-search'?'input':'change',renderEvents));
 $('calendar-prev')?.addEventListener('click',()=>{calendarCursor.setMonth(calendarCursor.getMonth()-1);renderCalendar()});$('calendar-next')?.addEventListener('click',()=>{calendarCursor.setMonth(calendarCursor.getMonth()+1);renderCalendar()});$('calendar-today')?.addEventListener('click',()=>{calendarCursor=new Date();selectedCalendarDate=new Date();$('event-date').value=isoDate(new Date());renderCalendar();renderEvents()});
 $('assistant-open-chat')?.addEventListener('click',()=>{switchMyloView('chat');$('mylo-chat-input')?.focus()});

})();


/* ===== 02: mylo-library-controller ===== */
(()=> {
 const home=document.getElementById('home');if(!home)return;
 const input=document.getElementById('mylo-library-input'),add=document.getElementById('mylo-library-add'),list=document.getElementById('mylo-library-list'),count=document.getElementById('mylo-library-count');
 if(!input||!add||!list)return;
 const dbName='mylo-library-v1';
 const openDb=()=>new Promise((resolve,reject)=>{const req=indexedDB.open(dbName,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('files'))req.result.createObjectStore('files',{keyPath:'id'})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
 const transact=async(mode,work)=>{const db=await openDb();return new Promise((resolve,reject)=>{const tx=db.transaction('files',mode),store=tx.objectStore('files');let result;try{result=work(store)}catch(e){db.close();reject(e);return}tx.oncomplete=()=>{db.close();resolve(result)};tx.onerror=()=>{db.close();reject(tx.error)};tx.onabort=()=>{db.close();reject(tx.error)}})};
 const bytes=n=>n<1024? n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';
 const render=async()=>{try{const db=await openDb();const rows=await new Promise((resolve,reject)=>{const q=db.transaction('files','readonly').objectStore('files').getAll();q.onsuccess=()=>resolve(q.result||[]);q.onerror=()=>reject(q.error)});db.close();count.textContent=rows.length+' arquivo'+(rows.length===1?'':'s');list.replaceChildren();if(!rows.length){const empty=document.createElement('div');empty.className='mylo-library-empty';empty.textContent='Nenhum arquivo salvo ainda.';list.append(empty);return}rows.sort((a,b)=>b.addedAt-a.addedAt).forEach(file=>{const row=document.createElement('div');row.className='mylo-library-item';const icon=document.createElement('span');icon.className='mylo-library-file-icon';icon.textContent=(file.name.split('.').pop()||'FILE').slice(0,4).toUpperCase();const meta=document.createElement('div');meta.className='mylo-library-file-meta';const name=document.createElement('strong');name.textContent=file.name;const info=document.createElement('small');info.textContent=bytes(file.size)+' · '+new Date(file.addedAt).toLocaleDateString('pt-BR');meta.append(name,info);const analyze=document.createElement('button');analyze.type='button';analyze.textContent='Analisar';analyze.setAttribute('aria-label','Analisar '+file.name+' com a Mylo');analyze.hidden=!['txt','md','csv','json'].includes((file.name.split('.').pop()||'').toLowerCase());analyze.addEventListener('click',async()=>{const ext=(file.name.split('.').pop()||'').toLowerCase();if(!['txt','md','csv','json'].includes(ext)){window.alert('A análise direta está disponível para TXT, MD, CSV e JSON.');return}try{const content=await file.blob.text();if(!content.trim()){window.alert('Este arquivo está vazio.');return}window.myloPendingLibraryContext={name:file.name,text:content.slice(0,16000)};document.querySelector('[data-view="chat"]')?.click();const input=document.getElementById('mylo-chat-input');window.setTimeout(()=>{if(input){input.value='Analise o arquivo anexado, explique os pontos principais e responda com base no conteúdo.';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus({preventScroll:true})}},80)}catch(e){window.alert('Não foi possível ler este arquivo.')}});const download=document.createElement('button');download.type='button';download.textContent='↓';download.setAttribute('aria-label','Baixar '+file.name);download.addEventListener('click',()=>{const url=URL.createObjectURL(file.blob),a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)});const del=document.createElement('button');del.type='button';del.textContent='×';del.setAttribute('aria-label','Excluir '+file.name);del.addEventListener('click',async()=>{await transact('readwrite',store=>store.delete(file.id));render()});row.append(icon,meta,analyze,download,del);list.append(row)})}catch(e){list.textContent='Não foi possível abrir a biblioteca neste navegador.'}};
 add.addEventListener('click',()=>input.click());
 input.addEventListener('change',async()=>{const files=[...input.files];for(const file of files){if(file.size>20*1024*1024){window.alert(file.name+' excede o limite de 20 MB.');continue}try{await transact('readwrite',store=>store.put({id:'file-'+Date.now()+'-'+Math.random().toString(36).slice(2),name:file.name,type:file.type,size:file.size,addedAt:Date.now(),blob:file}))}catch(e){window.alert('Não foi possível salvar '+file.name+'.')}}input.value='';render()});
 render();
})();


/* ===== 03: mylo-custom-profile-controller ===== */
(()=>{const key='mylo-custom-profile-v1';const ids=['nickname','occupation','about','style','warmth','enthusiasm','format','emojis','instructions','aiLevel'];const defaults={nickname:'',occupation:'',about:'',style:'balanced',warmth:'medium',enthusiasm:'medium',format:'adaptive',emojis:'some',instructions:'',aiLevel:'equilibrado'};const names={essencial:'Mylo Rápida',equilibrado:'Mylo Equilibrada',profundo:'Mylo Profunda'};const read=()=>{try{return {...defaults,...JSON.parse(localStorage.getItem(key)||'{}')}}catch(e){return {...defaults}}};const write=()=>{const current=read(),data={};ids.forEach(id=>{const node=document.getElementById('mylo-custom-'+id);data[id]=id==='aiLevel'?current.aiLevel:String(node?.value??defaults[id]).trim().slice(0,id==='about'?1200:id==='instructions'?1800:220)});try{localStorage.setItem(key,JSON.stringify(data))}catch(e){}return data};const fill=()=>{const data=read();ids.forEach(id=>{const node=document.getElementById('mylo-custom-'+id);if(node)node.value=data[id]??defaults[id]})};const syncLevel=()=>{const level=['essencial','equilibrado','profundo'].includes(read().aiLevel)?read().aiLevel:'equilibrado';const triggerName=document.getElementById('mylo-level-current-name');if(triggerName)triggerName.textContent=names[level];document.querySelectorAll('[data-mylo-level]').forEach(node=>{const selected=node.dataset.myloLevel===level;node.classList.toggle('selected',selected);node.setAttribute('aria-selected',String(selected))});};window.myloGetCustomProfile=()=>{const d=read();return {...Object.fromEntries(ids.filter(id=>id!=='aiLevel').map(id=>[id,String(d[id]||'').slice(0,id==='about'?1200:id==='instructions'?1800:220)])),aiLevel:['essencial','equilibrado','profundo'].includes(d.aiLevel)?d.aiLevel:'equilibrado'}};ids.filter(id=>id!=='aiLevel').forEach(id=>{const node=document.getElementById('mylo-custom-'+id);node?.addEventListener('change',write);node?.addEventListener('blur',write)});const picker=document.getElementById('mylo-level-picker'),trigger=document.getElementById('mylo-level-trigger'),menu=document.getElementById('mylo-level-menu');const close=()=>{if(!menu||!trigger)return;menu.hidden=true;picker?.classList.remove('open');trigger.setAttribute('aria-expanded','false')};trigger?.addEventListener('click',()=>{if(!menu)return;const opening=menu.hidden;menu.hidden=!opening;picker?.classList.toggle('open',opening);trigger.setAttribute('aria-expanded',String(opening))});document.querySelectorAll('[data-mylo-level]').forEach(node=>node.addEventListener('click',()=>{const data=read();data.aiLevel=node.dataset.myloLevel;try{localStorage.setItem(key,JSON.stringify(data))}catch(e){}syncLevel();close()}));document.addEventListener('pointerdown',event=>{if(picker&&!picker.contains(event.target))close()});document.addEventListener('keydown',event=>{if(event.key==='Escape')close()});document.getElementById('mylo-reset-custom-profile')?.addEventListener('click',()=>{if(!confirm('Limpar suas informações e instruções personalizadas?'))return;try{localStorage.removeItem(key)}catch(e){}fill();syncLevel();window.dispatchEvent(new CustomEvent('mylo:custom-profile-updated'))});fill();syncLevel();})();


/* ===== 04: mylo-visual-viewport-manager ===== */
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


/* ===== 05: mylo-intro-controller ===== */
(()=>{const intro=document.getElementById('intro'),auth=document.getElementById('auth');if(!intro||!auth)return;let done=false;const finish=()=>{if(done)return;done=true;intro.classList.remove('active');auth.classList.add('active');};const skip=document.getElementById('intro-skip');skip?.addEventListener('click',finish);intro.addEventListener('click',finish);const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;window.setTimeout(finish,reduced?350:2350);})();


/* ===== 06: mylo-page-icons-controller ===== */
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


/* ===== 07: mylo-twenty-improvements-controller ===== */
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


/* ===== 08: mylo-navigation-cleanup-v1-js ===== */
(()=>{
 const root=document.getElementById('home');
 if(!root||root.dataset.navigationCleanupV1==='true')return;
 root.dataset.navigationCleanupV1='true';
 const nav=root.querySelector('.mylo-side-nav');
 const explore=root.querySelector('#mylo-explore-list');
 const exploreToggle=root.querySelector('#mylo-explore-toggle');
 const sidebarBottom=root.querySelector('.mylo-sidebar-bottom');
 if(!nav||!explore||!sidebarBottom)return;
 const find=(selector)=>root.querySelector(selector);
 const chat=find('[data-view="chat"]');
 const create=find('[data-view="criar"]');
 const projects=find('[data-view="projetos"]');
 const library=find('[data-view="biblioteca"]');
 const legacy=[...root.querySelectorAll('[data-view="programar"],[data-view="estudar"]')];
 legacy.forEach(node=>node.remove());
 if(chat){chat.querySelector('span:last-child').textContent='Conversar';nav.prepend(chat);}
 if(create){create.querySelector('span:last-child').textContent='Criar';nav.append(create);}
 if(projects){projects.querySelector('span:last-child').textContent='Projetos';nav.append(projects);}
 if(exploreToggle){exploreToggle.querySelector('span').textContent='Explorar';nav.append(exploreToggle);}
 explore.replaceChildren();
 if(library){library.querySelector('span:last-child').textContent='Biblioteca';explore.append(library);}
 const personalize=document.createElement('button');
 personalize.type='button';
 personalize.className='mylo-nav-item';
 personalize.dataset.view='personalizar';
 personalize.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4"/><circle cx="12" cy="12" r="4"/></svg><span>Personalizar</span>';
 const profile=find('[data-view="perfil"]');
 if(profile)sidebarBottom.insertBefore(personalize,profile);else sidebarBottom.prepend(personalize);
 personalize.addEventListener('click',()=>{if(typeof window.myloSwitchView==='function')window.myloSwitchView('personalizar');else{const panel=root.querySelector('[data-panel="personalizar"]');if(!panel)return;root.querySelectorAll('[data-panel]').forEach(p=>{p.classList.toggle('active',p===panel);p.setAttribute('aria-hidden',String(p!==panel));});root.dataset.currentView='personalizar';}});
 // A área Criar fica dedicada a artefatos; estudo, escrita e aconselhamento continuam no chat central.
 const createPanel=root.querySelector('[data-panel="criar"]');
 if(createPanel){
  const heading=createPanel.querySelector('.mylo-page-heading p:last-child');
  if(heading)heading.textContent='Desenvolva sites, aplicativos e experiências visuais conversando com a Mylo. Ela entende sua ideia e conduz o trabalho por etapas.';
  const heroTitle=createPanel.querySelector('.mylo-feature-hero h2');
  if(heroTitle)heroTitle.textContent='O que vamos construir?';
  const heroText=createPanel.querySelector('.mylo-feature-hero p');
  if(heroText)heroText.textContent='Descreva o resultado que deseja. A Mylo ajuda a planejar, desenvolver e revisar cada etapa.';
  const cards=[...createPanel.querySelectorAll('.mylo-workspace-card')];
  const presets=[
   {title:'Criar um site',desc:'Páginas, identidade visual e funcionalidades.',prompt:'Quero criar um site. Faça as perguntas essenciais sobre objetivo, público e recursos; depois planeje e desenvolva comigo por etapas.'},
   {title:'Criar um aplicativo',desc:'Aplicativos Android, iOS e experiências web.',prompt:'Quero criar um aplicativo. Ajude-me a definir a ideia, funcionalidades, arquitetura e interface; depois vamos implementar e testar por etapas.'},
   {title:'Criar imagens e visuais',desc:'Conceitos visuais, identidade e direção de arte.',prompt:'Quero criar uma imagem ou identidade visual. Entenda o objetivo e desenvolva comigo o conceito, estilo, composição e resultado visual.'}
  ];
  cards.forEach((card,index)=>{
   const preset=presets[index];if(!preset)return;
   const title=card.querySelector('strong'),desc=card.querySelector('small');
   if(title)title.textContent=preset.title;
   if(desc)desc.textContent=preset.desc;
   card.dataset.myloPrompt=preset.prompt;
   const action=card.querySelector('.mylo-card-link');if(action)action.firstChild.textContent=index===0?'Desenvolver ':index===1?'Planejar ':'Criar ';
  });
  const footnote=createPanel.querySelector('.mylo-page-footnote');
  if(footnote)footnote.textContent='A Mylo só deve afirmar que criou, publicou ou exportou um artefato quando a ação tiver sido realmente executada e confirmada.';
 }
 // Cards de Criar iniciam o fluxo no chat central, preservando o contexto do pedido.
 createPanel?.querySelectorAll('[data-mylo-prompt]').forEach(card=>{
  card.addEventListener('click',()=>{
   const prompt=card.dataset.myloPrompt;
   const input=document.getElementById('mylo-chat-input');
   const chatPanel=root.querySelector('[data-panel="chat"]');
   if(!prompt||!input||!chatPanel)return;
   root.querySelectorAll('[data-panel]').forEach(p=>{p.classList.toggle('active',p===chatPanel);p.setAttribute('aria-hidden',String(p!==chatPanel));});
   root.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view==='chat'));
   root.dataset.currentView='chat';
   input.value=prompt;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();
  });
 });
 // Atualiza acessibilidade e estado visual da navegação sem duplicar listeners existentes.
 nav.querySelectorAll('button[data-view]').forEach(button=>{
  button.setAttribute('aria-label',button.querySelector('span:last-child')?.textContent?.trim()||'Abrir página');
 });
})();


/* ===== 09: mylo-chatgpt-textarea-autogrow ===== */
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


/* ===== 10: mylo-chatgpt-menu-trigger ===== */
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


/* ===== 11: mylo-chatgpt-menu-search ===== */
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


/* ===== 12: mylo-chat-polish-v2-js ===== */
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


/* ===== 13: mylo-personalization-controller ===== */
(()=> {
 const home=document.getElementById('home');if(!home)return;
 const key='mylo-personalization-v1';
 const defaults={theme:'dark',accent:'purple',textSize:'normal',reducedMotion:false,compact:false};
 let prefs={...defaults};
 try{prefs={...defaults,...JSON.parse(localStorage.getItem(key)||'{}')}}catch(e){}
 const systemDark=()=>window.matchMedia?.('(prefers-color-scheme: dark)').matches??true;
 const apply=()=>{
  const effectiveTheme=prefs.theme==='system'?(systemDark()?'dark':'light'):prefs.theme;
  home.dataset.myloTheme=effectiveTheme;
  home.dataset.myloAccent=prefs.accent;
  home.dataset.myloTextSize=prefs.textSize;
  home.dataset.myloReducedMotion=String(!!prefs.reducedMotion);
  home.dataset.myloCompact=String(!!prefs.compact);
  const reduce=document.getElementById('mylo-pref-reduced-motion');if(reduce)reduce.checked=!!prefs.reducedMotion;
  const compact=document.getElementById('mylo-pref-compact');if(compact)compact.checked=!!prefs.compact;
  const themeValue=document.getElementById('mylo-settings-theme-value');if(themeValue)themeValue.innerHTML='<span class="mylo-settings-status-dot"></span> '+(effectiveTheme==='light'?'Claro':'Escuro');
  document.dispatchEvent(new CustomEvent('mylo:preferences-changed',{detail:{theme:effectiveTheme,themePreference:prefs.theme,accent:prefs.accent,textSize:prefs.textSize}}));
  document.querySelectorAll('[data-mylo-theme-choice]').forEach(b=>b.classList.toggle('selected',b.dataset.myloThemeChoice===prefs.theme));
  document.querySelectorAll('[data-mylo-accent-choice]').forEach(b=>b.classList.toggle('selected',b.dataset.myloAccentChoice===prefs.accent));
  document.querySelectorAll('[data-mylo-text-choice]').forEach(b=>b.classList.toggle('selected',b.dataset.myloTextChoice===prefs.textSize));
 };
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(prefs))}catch(e){}apply()};
 document.addEventListener('click',event=>{
  const theme=event.target.closest('[data-mylo-theme-choice]');if(theme){prefs.theme=theme.dataset.myloThemeChoice;save();return}
  const accent=event.target.closest('[data-mylo-accent-choice]');if(accent){prefs.accent=accent.dataset.myloAccentChoice;save();return}
  const size=event.target.closest('[data-mylo-text-choice]');if(size){prefs.textSize=size.dataset.myloTextChoice;save();return}
  if(event.target.id==='mylo-pref-reduced-motion'){prefs.reducedMotion=!!event.target.checked;save();return}
  if(event.target.id==='mylo-pref-compact'){prefs.compact=!!event.target.checked;save()}
  if(event.target.closest('#mylo-reset-personalization')){prefs={...defaults};save()}
 });
 window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if(prefs.theme==='system')apply()});
 apply();
})();


/* ===== 14: mylo-navigation-delegation-recovery ===== */
(()=> {
 const root=document.getElementById('home');if(!root||root.dataset.navigationRecovery==='1')return;
 root.dataset.navigationRecovery='1';
 const panelFor=value=>{
  const aliases={home:'chat',inicio:'inicio',projects:'projetos',settings:'configuracoes',personalization:'personalizar'};
  const key=aliases[value]||value;
  return [...root.querySelectorAll('[data-panel]')].find(node=>node.dataset.panel===key);
 };
 const closeMenu=()=>{
  document.getElementById('mylo-menu-panel')?.classList.remove('open');
  document.getElementById('mylo-menu-backdrop')?.classList.remove('open');
  const trigger=document.getElementById('mylo-chat-menu');trigger?.setAttribute('aria-expanded','false');
 };
 const navigate=value=>{
  const target=panelFor(value);if(!target){console.warn('Mylo: painel inexistente para',value);return false;}
  root.querySelectorAll('[data-panel]').forEach(panel=>{
   const active=panel===target;panel.classList.toggle('active',active);panel.setAttribute('aria-hidden',String(!active));
  });
  root.querySelectorAll('[data-view],[data-menu-view]').forEach(button=>{
   const selected=(button.dataset.view||button.dataset.menuView)===target.dataset.panel;
   button.classList.toggle('active',selected);
   if(button.matches('[aria-current]')){if(selected)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');}
  });
  root.dataset.currentView=target.dataset.panel;
  const scroller=target.querySelector('.mylo-page-scroll');if(scroller)scroller.scrollTop=0;
  if(target.dataset.panel!=='chat'){const chatScroll=root.querySelector('.mylo-chat-scroll');if(chatScroll)chatScroll.scrollTop=0;}
  if(target.dataset.panel==='perfil'&&typeof window.syncProfileForm==='function')window.syncProfileForm();
  if(target.dataset.panel==='configuracoes')document.dispatchEvent(new CustomEvent('mylo:settings-opened'));
  return true;
 };
 root.addEventListener('click',event=>{
  const menuButton=event.target.closest('#mylo-chat-menu');
  if(menuButton){event.preventDefault();event.stopImmediatePropagation();const panel=document.getElementById('mylo-menu-panel'),open=!panel?.classList.contains('open');panel?.classList.toggle('open',open);document.getElementById('mylo-menu-backdrop')?.classList.toggle('open',open);menuButton.setAttribute('aria-expanded',String(open));return;}
  const closeButton=event.target.closest('#mylo-close-menu');
  if(closeButton){event.preventDefault();event.stopImmediatePropagation();closeMenu();return;}
  const nav=event.target.closest('button[data-menu-view],button[data-view]');
  if(!nav||!root.contains(nav))return;
  const value=nav.dataset.menuView||nav.dataset.view;
  if(!value)return;
  if(nav.id==='mylo-menu-explore-toggle')return;
  event.preventDefault();event.stopImmediatePropagation();
  if(navigate(value))closeMenu();
 },true);
 document.getElementById('mylo-menu-backdrop')?.addEventListener('click',closeMenu,true);
 document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu();});
 document.getElementById('mylo-menu-explore-toggle')?.addEventListener('click',event=>{
  const button=event.currentTarget,list=document.getElementById('mylo-menu-explore-list');
  const expanded=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!expanded));if(list)list.hidden=expanded;
 },true);
})();


/* ===== 15: mylo-explore-toggle-capture-fix ===== */
(()=>{const root=document.getElementById('home');if(!root||root.dataset.exploreCaptureFix==='1')return;root.dataset.exploreCaptureFix='1';root.addEventListener('click',event=>{const button=event.target.closest('#mylo-menu-explore-toggle');if(!button)return;event.preventDefault();event.stopImmediatePropagation();const list=document.getElementById('mylo-menu-explore-list');const expanded=button.getAttribute('aria-expanded')==='true';button.setAttribute('aria-expanded',String(!expanded));if(list)list.hidden=expanded;},true);})();


/* ===== 16: mylo-audit-fixes-v1 ===== */
(()=>{
 const $=(id)=>document.getElementById(id);
 const home=$('home');if(!home)return;
 // Padroniza os retornos das páginas.
 document.querySelectorAll('#home [data-back-to-home] span:last-child').forEach(n=>n.textContent='Voltar');
 // Renomeia Programar para Desenvolver sem alterar o identificador interno da rota.
 document.querySelectorAll('#home [data-panel="programar"] h1').forEach(n=>n.textContent='Desenvolver');
 document.querySelectorAll('#home [data-menu-view="programar"],#home [data-view="programar"]').forEach(n=>{if(n.textContent.trim())n.childNodes.forEach(c=>{if(c.nodeType===3&&c.textContent.trim())c.textContent=c.textContent.replace('Programar','Desenvolver')});});
 // Projetos: deixa explícito que ainda é planejamento em conversa, não um workspace persistente.
 const projects=home.querySelector('[data-panel="projetos"]');
 if(projects){
  const note=projects.querySelector('.mylo-page-footnote');
  if(note)note.textContent='Nesta versão, a Mylo ajuda a planejar seu projeto em uma conversa. Ainda não existe uma lista persistente de projetos, arquivos ou acompanhamento. Ao continuar, você inicia uma conversa — nada é criado ou salvo como projeto automaticamente.';
  const action=projects.querySelector('.mylo-feature-action');
  if(action)action.textContent='Planejar projeto em conversa';
 }
 // Remove e-mail da visão geral e do menu; continua disponível em Gerenciar perfil.
 const hideAccountEmail=()=>{
  const userName=$('mylo-user-name')?.textContent?.trim()||'Conta conectada';
  const settingsEmail=$('mylo-settings-email');
  if(settingsEmail&&settingsEmail.textContent!==userName)settingsEmail.textContent=userName;
  const menuEmail=$('mylo-menu-user-email');
  if(menuEmail&&menuEmail.textContent!=='Gerenciar conta')menuEmail.textContent='Gerenciar conta';
 };
 hideAccountEmail();
 // Observe somente a fonte do nome. Observar os destinos causava um ciclo de MutationObserver.
 const identityObserver=new MutationObserver(hideAccountEmail);
 const identitySource=$('mylo-user-name');
 if(identitySource)identityObserver.observe(identitySource,{childList:true,characterData:true,subtree:true});
 // Texto inequívoco para armazenamento local.
 const privacy=home.querySelector('[data-panel="configuracoes"] .mylo-settings-grid .mylo-settings-card:nth-child(2) .mylo-settings-value-row strong');
 if(privacy)privacy.textContent='Só neste celular';
 const privacyDesc=home.querySelector('[data-panel="configuracoes"] .mylo-settings-grid .mylo-settings-card:nth-child(2) .mylo-settings-description');
 if(privacyDesc)privacyDesc.textContent='Seu histórico fica salvo apenas neste navegador e neste celular. A sincronização entre dispositivos não está disponível.';
 // Aparência: controles reais integrados ao controlador de personalização já existente.
 const appearance=home.querySelector('[data-panel="configuracoes"] .mylo-settings-grid .mylo-settings-card');
 if(appearance&&!$('mylo-settings-theme-controls')){
  const controls=document.createElement('div');controls.id='mylo-settings-theme-controls';controls.className='mylo-settings-theme-controls';
  controls.innerHTML='<button type="button" data-mylo-theme-choice="dark">Escuro</button><button type="button" data-mylo-theme-choice="light">Claro</button>';
  appearance.append(controls);
  const sync=()=>{const theme=home.dataset.myloTheme||'dark';controls.querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b.dataset.myloThemeChoice===theme));};
  document.addEventListener('mylo:preferences-changed',sync);setTimeout(sync,0);
 }
 // Banner de configurações usa a mesma arte já adotada na personalização para manter unidade visual.
 const settingsBanner=home.querySelector('[data-panel="configuracoes"] .mylo-page-banner');
 if(settingsBanner)settingsBanner.src='assets/1797984083203.jpg';
 // Modal de confirmação em duas etapas para apagar histórico.
 const clearButton=$('mylo-clear-threads');
 let allowClear=false;
 if(clearButton){
  document.addEventListener('click',event=>{
   if(event.target!==clearButton&&!clearButton.contains(event.target))return;
   if(allowClear){allowClear=false;return;}
   event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();
   const overlay=document.createElement('div');overlay.className='mylo-delete-confirm-overlay';
   overlay.innerHTML='<section class="mylo-delete-confirm" role="dialog" aria-modal="true" aria-labelledby="mylo-delete-title"><h2 id="mylo-delete-title">Apagar todo o histórico?</h2><p>Essa ação remove as conversas salvas neste navegador e não pode ser desfeita.</p><label for="mylo-delete-confirm-input">Digite <strong>APAGAR</strong> para confirmar</label><input id="mylo-delete-confirm-input" autocomplete="off" spellcheck="false" placeholder="APAGAR"><div class="mylo-delete-confirm-actions"><button type="button" class="cancel">Cancelar</button><button type="button" class="confirm" disabled>Apagar histórico</button></div></section>';
   document.body.append(overlay);
   const input=overlay.querySelector('input'),confirmBtn=overlay.querySelector('.confirm');
   input.addEventListener('input',()=>{confirmBtn.disabled=input.value.trim()!=='APAGAR'});
   const close=()=>overlay.remove();
   overlay.querySelector('.cancel').addEventListener('click',close);
   overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
   confirmBtn.addEventListener('click',()=>{if(input.value.trim()!=='APAGAR')return;close();allowClear=true;clearButton.click()});
   input.focus();
  },true);
 }
 // Exportação JSON: recupera apenas o histórico do usuário autenticado, sem incluir o e-mail.
 const exportButton=$('mylo-export-threads');
 if(exportButton){
  document.addEventListener('click',async event=>{
   if(event.target!==exportButton&&!exportButton.contains(event.target))return;
   event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();
   try{
    let userId='guest';
    for(let i=0;i<localStorage.length;i++){
     const key=localStorage.key(i);if(!key||!key.endsWith('-auth-token'))continue;
     try{const auth=JSON.parse(localStorage.getItem(key)||'{}');if(auth.user?.id){userId=auth.user.id;break}}catch(e){}
    }
    const raw=localStorage.getItem('mylo-chat-history-v1-'+userId)||'[]';
    const conversations=JSON.parse(raw);
    const payload={exportedAt:new Date().toISOString(),format:'Mylo conversation export v1',conversations:Array.isArray(conversations)?conversations:[]};
    const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mylo-conversas.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    const toast=document.createElement('div');toast.className='mylo-export-notice';toast.textContent='Arquivo JSON baixado neste dispositivo. Não é protegido por senha e contém suas conversas; mantenha-o privado.';document.body.append(toast);setTimeout(()=>toast.remove(),7000);
   }catch(e){alert('Não foi possível exportar as conversas.')}
  },true);
 }
 // Garantir saída visível e texto uniforme.
 const logout=$('mylo-settings-logout');if(logout){logout.textContent='Sair da conta';logout.style.display='flex'}
 // Atalhos da tela vazia: deixam explícito que enviam a mensagem imediatamente.
 document.querySelectorAll('.mylo-chat-suggestions button').forEach(button=>{button.title='Envia esta sugestão diretamente para a Mylo';button.setAttribute('aria-label',button.textContent.trim()+' — enviar mensagem');});
})();
