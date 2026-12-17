(() => {
  const TAB_DISPLAY_MODE = {
    'tab-administracao-bbb': 'flex',
    'tab-mesa': 'flex'
  };

  function resolveTabId(input) {
    if (!input) return null;
    if (input.startsWith('tab-')) return input;
    const map = {
      'administracao-bbb': 'tab-administracao-bbb',
      'mesa': 'tab-mesa',
      'aprovacoes': 'tab-aprovacoes',
      'visao-geral': 'tab-visao-geral'
    };
    return map[input] || ('tab-' + input);
  }

  function getWorkspaceContainer() {
    return document.getElementById('projetoWorkspaceContainer');
  }

  function hasSelectedLead() {
    const sel = document.getElementById('supabaseLeadSelect');
    return Boolean(sel && sel.value && String(sel.value).trim() !== '');
  }

  function syncWorkspaceContainer() {
    const workspace = getWorkspaceContainer();
    if (!workspace) return;
    workspace.style.display = hasSelectedLead() ? 'block' : 'none';
  }

  window.activateTab = function activateTab(targetTab) {
    const tabId = resolveTabId(targetTab);
    if (!tabId) return;

    const targetPane = document.getElementById(tabId);
    if (!targetPane) return;

    const workspace = getWorkspaceContainer();
    if (workspace && workspace.contains(targetPane)) {
      workspace.style.display = 'block';
    }

    document.querySelectorAll('.tab-pane').forEach((pane) => {
      const isTarget = pane.id === tabId;
      pane.classList.toggle('active', isTarget);
      pane.style.display = isTarget ? (TAB_DISPLAY_MODE[tabId] || 'flex') : 'none';
    });

    document.querySelectorAll('[data-tab-target], [data-tab]').forEach((trigger) => {
      const triggerId = resolveTabId(
        trigger.getAttribute('data-tab-target') || trigger.getAttribute('data-tab')
      );
      trigger.classList.toggle('active', triggerId === tabId);
    });
  };

  window.setMainDomain = function setMainDomain(domain) {
    if (domain === 'administracao-bbb' || domain === 'bbb') {
      window.activateTab('tab-administracao-bbb');
      return;
    }
    if (domain === 'mesa') {
      window.activateTab('tab-mesa');
      return;
    }
    syncWorkspaceContainer();
  };

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-tab-target], [data-tab], [data-domain]');
    if (!trigger) return;

    const domain = trigger.getAttribute('data-domain');
    if (domain) {
      window.setMainDomain(domain);
      return;
    }

    const tabAttr = trigger.getAttribute('data-tab-target') || trigger.getAttribute('data-tab');
    if (tabAttr) {
      window.activateTab(tabAttr);
    }
  });

  const leadSelect = document.getElementById('supabaseLeadSelect');
  if (leadSelect) {
    leadSelect.addEventListener('change', () => {
      syncWorkspaceContainer();
      const activePane = document.querySelector('.tab-pane.active');
      if (activePane) {
        window.activateTab(activePane.id);
      }
    });
  }

  window.renderAdministracaoBBBError = function renderAdministracaoBBBError(message) {
    const target =
      document.getElementById('bbbLancamentosFeedback') ||
      document.querySelector('#tab-administracao-bbb .table-responsive') ||
      document.getElementById('tab-administracao-bbb');
    if (!target) return;

    let alertBox = document.getElementById('bbbLancamentosAlert');
    if (!alertBox) {
      alertBox = document.createElement('div');
      alertBox.id = 'bbbLancamentosAlert';
      alertBox.style.cssText =
        'margin:12px 0;padding:10px 14px;border-radius:8px;border:1px solid #f59e0b;background:rgba(245,158,11,0.12);color:#fbbf24;font-size:13px;';
      target.prepend(alertBox);
    }
    alertBox.textContent = 'Aviso de dados: ' + (message || 'Não foi possível carregar os lançamentos no momento.');
  };
})();
