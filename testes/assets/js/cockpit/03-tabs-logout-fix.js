/* ADMIN_BBB_TAB_FIX_APPLIED */
(function() {
  const adminBtn = document.getElementById('btnDomainAdminBBB');
  if (adminBtn && !adminBtn.dataset.adminBound) {
    adminBtn.dataset.adminBound = '1';
    adminBtn.addEventListener('click', function(ev) {
      ev.preventDefault();
      document.querySelectorAll('.cockpit-main-tab').forEach(function(btn) {
        const isAdmin = btn.id === 'btnDomainAdminBBB';
        btn.classList.toggle('active', isAdmin);
        btn.setAttribute('aria-selected', isAdmin ? 'true' : 'false');
      });
      if (typeof window.setMainDomain === 'function') {
        window.setMainDomain('administracao-bbb');
      } else if (typeof window.activateTab === 'function') {
        window.activateTab('tab-administracao-bbb');
      }
      const pane = document.getElementById('tab-administracao-bbb');
      if (pane) {
        pane.classList.add('active');
        pane.style.display = 'flex';
      }
    });
  }
})();
