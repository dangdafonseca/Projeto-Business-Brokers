/* MAIN_TABS_AND_LOGOUT_FIX_V2 */
(function() {
  function showAdminDomain() {
    document.querySelectorAll('.cockpit-main-tab').forEach(function(btn) {
      const isAdmin = btn.id === 'btnDomainAdminBBB';
      btn.classList.toggle('active', isAdmin);
      btn.setAttribute('aria-selected', isAdmin ? 'true' : 'false');
    });
    document.querySelectorAll('.tab-pane').forEach(function(pane) {
      const isAdminPane = pane.id === 'tab-administracao-bbb';
      pane.classList.toggle('active', isAdminPane);
      pane.style.display = isAdminPane ? 'flex' : 'none';
    });
    const workspace = document.getElementById('projetoWorkspaceContainer');
    if (workspace) workspace.style.display = 'none';
  }

  function showProjetosDomain(clickedBtn) {
    document.querySelectorAll('.cockpit-main-tab').forEach(function(btn) {
      const isActive = clickedBtn ? (btn === clickedBtn) : (btn.id === 'btnDomainProjetos');
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    const adminPane = document.getElementById('tab-administracao-bbb');
    if (adminPane) {
      adminPane.classList.remove('active');
      adminPane.style.display = 'none';
    }
    const workspace = document.getElementById('projetoWorkspaceContainer');
    if (workspace) workspace.style.display = 'block';

    if (typeof window.setMainDomain === 'function') {
      try { window.setMainDomain('projetos'); } catch (e) {}
    }
    const firstProjetoPane = document.querySelector('#projetoWorkspaceContainer .tab-pane.active') || document.querySelector('#projetoWorkspaceContainer .tab-pane');
    if (firstProjetoPane) {
      firstProjetoPane.classList.add('active');
      firstProjetoPane.style.display = 'block';
    }
  }

  document.querySelectorAll('.cockpit-main-tab').forEach(function(btn) {
    if (btn.dataset.domainFixBound) return;
    btn.dataset.domainFixBound = '1';
    btn.addEventListener('click', function(ev) {
      ev.preventDefault();
      if (btn.id === 'btnDomainAdminBBB') {
        showAdminDomain();
      } else {
        showProjetosDomain(btn);
      }
    });
  });

  const btnSair = document.getElementById('btnLogoutCockpit');
  if (btnSair && !btnSair.dataset.logoutFixV2Bound) {
    btnSair.dataset.logoutFixV2Bound = '1';
    btnSair.addEventListener('click', async function(ev) {
      ev.preventDefault();
      ev.stopPropagation();
      try { if (typeof COCKPIT_STATE_KEY !== 'undefined') localStorage.removeItem(COCKPIT_STATE_KEY); } catch (e) {}
      try { if (typeof ADMIN_SESSION_KEY !== 'undefined') sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch (e) {}
      try { sessionStorage.clear(); } catch (e) {}
      try {
        const sel = document.getElementById('supabaseLeadSelect');
        if (sel) sel.value = '';
      } catch (e) {}
      try {
        if (window.location.hash) {
          history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      } catch (e) {}
      try {
        if (typeof supabaseClient !== 'undefined' && supabaseClient && supabaseClient.auth) {
          await supabaseClient.auth.signOut();
        }
      } catch (e) {}
      try {
        if (typeof enterLogin === 'function') enterLogin();
      } catch (e) {}
      const dash = document.getElementById('cockpitDashboardView');
      if (dash) dash.style.display = 'none';
      const loginBox = document.getElementById('adminLoginForm') || document.querySelector('.login-card, .auth-card, #loginCard, #loginSection');
      if (loginBox) loginBox.style.display = '';
    }, true);
  }
})();
