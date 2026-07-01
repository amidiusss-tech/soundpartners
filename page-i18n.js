/**
 * Общий слой для вторичных страниц: lang, skip-link, aria переключателя языка, meta description.
 * Вызывай applyMetaDescription("ключ") из ui в site-config.
 */
(function () {
  const base = window.TS_SITE_CONFIG || {};
  const L = (window.TS_LANG && window.TS_LANG.get && window.TS_LANG.get()) || "ru";
  const loc = (base.locales && (base.locales[L] || base.locales.ru)) || {};
  const ui = (loc && loc.ui) || {};

  document.documentElement.lang = L === "en" ? "en" : "ru";

  if (ui.skipToContent) {
    const el = document.getElementById("i18n-skip");
    if (el) el.textContent = ui.skipToContent;
  }
  if (ui.langSwitchAria) {
    document.querySelectorAll("#lang-switch").forEach((n) => {
      n.setAttribute("aria-label", ui.langSwitchAria);
    });
  }

  window.TS_PAGE_I18N = {
    applyMetaDescription(key) {
      const text = ui[key];
      if (!text) return;
      const m = document.querySelector('meta[name="description"]');
      if (m) m.setAttribute("content", text);
    },
  };
})();
