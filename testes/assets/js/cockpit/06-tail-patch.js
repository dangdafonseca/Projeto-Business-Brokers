/* COCKPIT_SUBTABS_DECK_FIX */
(function() {
  function ensureSubTabsDeckVisible() {
    const sel = document.getElementById("supabaseLeadSelect");
    const subTabs = document.getElementById("projetoSubTabsBar");
    const hasLead = Boolean(sel && sel.value && String(sel.value).trim() !== "");
    if (!subTabs) return;

    if (hasLead) {
      subTabs.style.setProperty("display", "flex", "important");
      const activeBtn = subTabs.querySelector(".tab-btn.active");
      if (!activeBtn) {
        const firstBtn = subTabs.querySelector(".tab-btn[data-tab='esteira']") || subTabs.querySelector(".tab-btn");
        if (firstBtn) firstBtn.classList.add("active");
      }
      const activePane = document.querySelector("#projetoWorkspaceContainer .tab-pane.active");
      if (!activePane) {
        const firstPane = document.getElementById("tab-esteira") || document.querySelector("#projetoWorkspaceContainer .tab-pane");
        if (firstPane) firstPane.classList.add("active");
      }
    } else {
      subTabs.style.setProperty("display", "none", "important");
    }
  }

  const origSync = window.syncWorkspaceVisibilityBySelect;
  if (typeof origSync === "function" && !origSync._subTabsDeckWrapped) {
    window.syncWorkspaceVisibilityBySelect = function() {
      const r = origSync.apply(this, arguments);
      ensureSubTabsDeckVisible();
      return r;
    };
    window.syncWorkspaceVisibilityBySelect._subTabsDeckWrapped = true;
  }

  document.addEventListener("change", function(e) {
    if (e && e.target && e.target.id === "supabaseLeadSelect") {
      setTimeout(ensureSubTabsDeckVisible, 60);
    }
  });

  setInterval(ensureSubTabsDeckVisible, 800);
})();
