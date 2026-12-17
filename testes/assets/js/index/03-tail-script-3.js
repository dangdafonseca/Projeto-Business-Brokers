(function () {
  if (window.BBBBridge) return;

  function resolveBridgeBase() {
    const raw = window.BBB_BRIDGE_URL || "";
    const clean = String(raw).trim().replace(/\/+$/, "");
    if (!clean) return "";
    if (window.location.protocol === "https:" && (/^http:\/\//i.test(clean) || /127\.0\.0\.1|localhost/i.test(clean))) {
      return "";
    }
    return clean;
  }

  async function callBridge(path, payload) {
    const base = resolveBridgeBase();
    if (!base) {
      return {
        ok: false,
        offline: true,
        modo: "publico_sem_bridge",
        erro: "Ponte/túnel indisponível no navegador público."
      };
    }
    try {
      const resp = await fetch(`${base}${path}`, {
        method: payload ? "POST" : "GET",
        headers: payload ? { "Content-Type": "application/json" } : undefined,
        body: payload ? JSON.stringify(payload) : undefined
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        return { ok: false, status: resp.status, data, erro: data.erro || `HTTP ${resp.status}` };
      }
      return { ok: true, status: resp.status, data };
    } catch (err) {
      return {
        ok: false,
        offline: true,
        erro: err && err.message ? err.message : "Falha de rede na ponte"
      };
    }
  }

  window.BBBBridge = {
    checkHealth: async () => await callBridge("/api/health"),
    joaquimGerarTemplate: async (payload) => await callBridge("/api/joaquim/template", payload),
    joaquimAuditarContrato: async (payload) => await callBridge("/api/joaquim/auditar", payload),
    joaquimGerarDocumentos: async (payload) => await callBridge("/api/joaquim/gerar-documentos", payload)
  };
})();
