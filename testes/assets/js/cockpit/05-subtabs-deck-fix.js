/* COCKPIT_TURNSTILE_FALLBACK_FIX */
(function() {
  const COCKPIT_TURNSTILE_SITE_KEY = "0x4AAAAAAGbTkTQepLIQc-GN";
  window.cockpitTurnstileToken = window.cockpitTurnstileToken || "";
  window.cockpitTurnstileWidgetId = window.cockpitTurnstileWidgetId || null;

  function mountCockpitTurnstile(attempt) {
    const tries = typeof attempt === "number" ? attempt : 0;
    const container = document.getElementById("cockpitTurnstileWidget");
    if (!container) return;

    if (!window.turnstile || typeof window.turnstile.render !== "function") {
      if (tries < 25) {
        setTimeout(function() { mountCockpitTurnstile(tries + 1); }, 200);
      }
      return;
    }

    try {
      if (window.cockpitTurnstileWidgetId !== null && typeof window.turnstile.remove === "function") {
        try { window.turnstile.remove(window.cockpitTurnstileWidgetId); } catch (e) {}
        window.cockpitTurnstileWidgetId = null;
      }
      container.innerHTML = "";
      window.cockpitTurnstileWidgetId = window.turnstile.render(container, {
        sitekey: COCKPIT_TURNSTILE_SITE_KEY,
        callback: function(token) {
          window.cockpitTurnstileToken = token || "";
        },
        "expired-callback": function() {
          window.cockpitTurnstileToken = "";
        },
        "error-callback": function() {
          window.cockpitTurnstileToken = "";
        }
      });
    } catch (err) {
      console.warn("[COCKPIT] Falha ao renderizar Turnstile:", err);
    }
  }

  if (typeof window.renderCockpitTurnstile !== "function") {
    window.renderCockpitTurnstile = function() { mountCockpitTurnstile(0); };
  }

  if (typeof window.resetCockpitTurnstile !== "function") {
    window.resetCockpitTurnstile = function() {
      window.cockpitTurnstileToken = "";
      if (window.turnstile && window.cockpitTurnstileWidgetId !== null && typeof window.turnstile.reset === "function") {
        try { window.turnstile.reset(window.cockpitTurnstileWidgetId); } catch (e) {}
      }
    };
  }

  const origEnterLogin = window.enterLogin;
  if (typeof origEnterLogin === "function" && !origEnterLogin._turnstileWrapped) {
    window.enterLogin = function() {
      const res = origEnterLogin.apply(this, arguments);
      setTimeout(function() { mountCockpitTurnstile(0); }, 180);
      return res;
    };
    window.enterLogin._turnstileWrapped = true;
  }

  document.addEventListener("DOMContentLoaded", function() {
    const loginEl = document.getElementById("loginView") || document.getElementById("adminLoginForm");
    if (loginEl && getComputedStyle(loginEl).display !== "none") {
      mountCockpitTurnstile(0);
    }
  });
})();
