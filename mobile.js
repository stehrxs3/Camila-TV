(() => {
  function init() {
    const bridge = window.mobileBridge;
    if (!bridge.canPurchase()) {
      document.querySelectorAll('[data-purchase]').forEach(el => el.hidden = true);
      document.getElementById('storeVipNotice').hidden = false;
    }
    document.addEventListener('click', async (event) => {
      const link = event.target.closest('a[href^="https://"]');
      if (!link || !link.matches('[target="_blank"]')) return;
      event.preventDefault();
      if (link.hasAttribute('data-purchase') && !bridge.canPurchase()) return;
      try { await bridge.openExternal(link.href); }
      catch (err) { alert("Não foi possível abrir este link."); }
    });
    const closers = {
      adminModal: fecharAdminModal, videoModal: fecharVideo, liveModal: fecharLive,
      authModal: fecharAuthModal, profileModal: fecharProfileModal, vipModal: fecharVipModal,
      chatModal: fecharChatModal, artigoModal: fecharArtigoModal
    };
    const goBack = () => {
      const visible = Array.from(document.querySelectorAll('.modal')).filter(el => getComputedStyle(el).display !== 'none');
      const modal = visible.sort((a,b) => (Number(getComputedStyle(b).zIndex)||0) - (Number(getComputedStyle(a).zIndex)||0) || Array.from(document.querySelectorAll('.modal')).indexOf(b)-Array.from(document.querySelectorAll('.modal')).indexOf(a))[0];
      if (modal && closers[modal.id]) { closers[modal.id](); return true; }
      const flashback = document.getElementById('historiaSection');
      if (flashback && getComputedStyle(flashback).display !== 'none') { voltarParaHome(document.querySelector('.cat-btn')); return true; }
      if (window.scrollY > 50) { window.scrollTo({top:0,behavior:'smooth'}); return true; }
      return false;
    };
    window.camilatvBack = goBack;
    bridge.onBack(() => { if (!goBack()) bridge.close(); });
    document.addEventListener('error', event => {
      const node = event.target;
      if (node.tagName === 'IMG' && node.classList.contains('logo-img') && !node.dataset.fallback) {
        node.dataset.fallback = '1'; node.src = 'brand-icon.png';
      }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
