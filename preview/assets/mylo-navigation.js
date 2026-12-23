/* Mylo JavaScript module: mylo-navigation.js. IIFE order follows index.html. */
/* Controller: mylo-personalization-controller */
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

/* Controller: mylo-navigation-delegation-recovery */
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
  document.dispatchEvent(new CustomEvent('mylo:page-opened',{detail:{view:target.dataset.panel}}));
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
  if(navigate(value)){
   if(nav.closest('#mylo-explore-list')){const toggle=document.getElementById('mylo-explore-toggle'),list=document.getElementById('mylo-explore-list');toggle?.setAttribute('aria-expanded','false');if(list)list.hidden=true;}
   closeMenu();
  }
 },true);
 document.getElementById('mylo-menu-backdrop')?.addEventListener('click',closeMenu,true);
 document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu();});
 document.getElementById('mylo-menu-explore-toggle')?.addEventListener('click',event=>{
  const button=event.currentTarget,list=document.getElementById('mylo-menu-explore-list');
  const expanded=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!expanded));if(list)list.hidden=expanded;
 },true);
})();

/* Controller: mylo-explore-toggle-capture-fix */
(()=>{const root=document.getElementById('home');if(!root||root.dataset.exploreCaptureFix==='1')return;root.dataset.exploreCaptureFix='1';root.addEventListener('click',event=>{const button=event.target.closest('#mylo-menu-explore-toggle');if(!button)return;event.preventDefault();event.stopImmediatePropagation();const list=document.getElementById('mylo-menu-explore-list');const expanded=button.getAttribute('aria-expanded')==='true';button.setAttribute('aria-expanded',String(!expanded));if(list)list.hidden=expanded;},true);})();
