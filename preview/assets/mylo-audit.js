/* Mylo JavaScript module: mylo-audit.js. IIFE order follows index.html. */
/* Controller: mylo-audit-fixes-v1 */
(()=>{
 const $=(id)=>document.getElementById(id);
 const home=$('home');if(!home)return;
 // Padroniza os retornos das páginas.
 document.querySelectorAll('#home [data-back-to-home] span:last-child').forEach(n=>n.textContent='Voltar'); // Projetos: deixa explícito que ainda é planejamento em conversa, não um workspace persistente.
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


/* Controller: mylo-final-menu-and-message-normalization */
(()=>{
 const home=document.getElementById('home');if(!home||home.dataset.finalUiCorrections==='1')return;
 home.dataset.finalUiCorrections='1';
 const normalizeNewChat=()=>{
  const button=document.getElementById('mylo-menu-new-chat');if(!button)return;
  const label=button.querySelector('span');
  if(label&&label.textContent!=='Nova conversa')label.textContent='Nova conversa';
  [...button.childNodes].forEach(node=>{
   if(node.nodeType===Node.TEXT_NODE&&node.textContent.trim())node.remove();
  });
 };
 normalizeNewChat();
 const menu=document.getElementById('mylo-menu-panel');
 if(menu)new MutationObserver(normalizeNewChat).observe(menu,{childList:true,subtree:true,characterData:true});
 const messages=document.getElementById('mylo-chat-messages');
 if(messages){
  const normalizeCodeButtons=()=>{
   messages.querySelectorAll('.mylo-chat-message:not(.user) .markdown-body pre').forEach(pre=>{
    const button=pre.querySelector('.mylo-code-copy');if(button)button.setAttribute('aria-label',button.classList.contains('copied')?'Código copiado':'Copiar código');
   });
  };
  new MutationObserver(normalizeCodeButtons).observe(messages,{childList:true,subtree:true});
  normalizeCodeButtons();
 }
})();
