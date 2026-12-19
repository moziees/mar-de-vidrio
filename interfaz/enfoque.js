
/* ═══ Modo Enfoque trabajo ═══ */
function toggleEnfoque(){
  const on = document.documentElement.classList.toggle('mdv-enfoque');
  localStorage.setItem('mdv_enfoque', on ? '1' : '0');
  const b = document.getElementById('btnEnfoque');
  if(b) b.textContent = on ? '🎯 Enfoque trabajo: ON' : '🎯 Enfoque trabajo: OFF';
  try{ toast(on ? '🎯 Enfoque ON — solo lo esencial' : '🎯 Enfoque OFF — todo visible'); }catch(_){}
}
(function(){
  if(localStorage.getItem('mdv_enfoque') === '1'){
    document.documentElement.classList.add('mdv-enfoque');
  }
  const upd = () => {
    const b = document.getElementById('btnEnfoque');
    if(b) b.textContent = document.documentElement.classList.contains('mdv-enfoque') ? '🎯 Enfoque trabajo: ON' : '🎯 Enfoque trabajo: OFF';
  };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', upd);
  else upd();
})();
