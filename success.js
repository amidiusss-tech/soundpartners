(function () {
  const base = window.TS_SITE_CONFIG || {};
  const checkout = base.checkout || {};
  const L = (window.TS_LANG && window.TS_LANG.get && window.TS_LANG.get()) || "ru";
  const trackGoal = (name, params) => {
    if (window.TS_ANALYTICS && window.TS_ANALYTICS.goal) window.TS_ANALYTICS.goal(name, params);
  };
  const params = new URLSearchParams(window.location.search);

  if (window.TS_PAGE_I18N && window.TS_PAGE_I18N.applyMetaDescription) {
    window.TS_PAGE_I18N.applyMetaDescription("successMetaDescription");
  }

  if (window.TS_LANG && window.TS_LANG.hrefWithLang) {
    document.querySelectorAll("a.ts-lang-href").forEach((a) => {
      const href = a.getAttribute("href");
      if (href) a.setAttribute("href", window.TS_LANG.hrefWithLang(href));
    });
  }

  document.querySelectorAll(".lang-switch__link").forEach((a) => {
    if (a.getAttribute("data-lang") === L) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });

  if (base.productName) {
    document.querySelectorAll("[data-product-name]").forEach((el) => {
      el.textContent = base.productName;
    });
  }

  const t = {
    ru: {
      title: "Оплата успешно прошла",
      lead: "Спасибо! Покупка добавлена в кабинет, там можно скачать плагин снова в любое время.",
      statusPaid: "Платеж подтвержден. Если кнопка скачивания попросит оплату заново, напиши в поддержку и пришли почту заказа.",
      statusOpen: "Если ты открыл эту страницу напрямую, скачивание сработает только после успешного возврата из Cardlink.",
      windows: "Скачать Windows",
      macos: "Скачать macOS",
      linux: "Скачать Linux",
      account: "Открыть кабинет",
      back: "Вернуться к плагину",
      about: "О нас",
    },
    en: {
      title: "Payment completed",
      lead: "Thank you! The purchase has been added to your account, where you can download the plugin again anytime.",
      statusPaid: "Payment confirmed. If a download button asks you to pay again, contact support and send the order email.",
      statusOpen: "If you opened this page directly, download works only after a successful Cardlink return.",
      windows: "Download Windows",
      macos: "Download macOS",
      linux: "Download Linux",
      account: "Open account",
      back: "Back to plugin",
      about: "About us",
    },
  }[L] || {};

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && text != null) el.textContent = text;
  };

  const addLang = (url) => {
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}lang=${encodeURIComponent(L)}`;
  };

  setText("success-title", t.title);
  setText("success-lead", t.lead);
  setText("success-download-windows", t.windows);
  setText("success-download-macos", t.macos);
  setText("success-download-linux", t.linux);
  setText("success-account", t.account);
  setText("success-back-plugin", t.back);
  setText("success-about", t.about);
  document.title = t.title + " — soundpartners";

  const downloadBase = checkout.downloadUrl || "/api/download";
  [
    ["success-download-windows", "windows"],
    ["success-download-macos", "macos"],
    ["success-download-linux", "linux"],
  ].forEach(([id, platform]) => {
    const el = document.getElementById(id);
    if (el) {
      el.href = addLang(`${downloadBase}?platform=${encodeURIComponent(platform)}`);
      el.addEventListener("click", () => trackGoal("download_click", { platform, lang: L }));
    }
  });

  const status = document.getElementById("success-status");
  if (status) {
    status.textContent = params.get("paid") === "1" ? t.statusPaid : t.statusOpen;
    status.hidden = false;
  }

  if (params.get("paid") === "1") {
    trackGoal("payment_success", { provider: params.get("provider") || "cardlink", lang: L });
  }
})();
