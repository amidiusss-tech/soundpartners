(function () {
  const base = window.TS_SITE_CONFIG || {};
  const L = (window.TS_LANG && window.TS_LANG.get && window.TS_LANG.get()) || "ru";
  const loc = (base.locales && (base.locales[L] || base.locales.ru)) || {};
  const ui = (loc && loc.ui) || {};

  if (window.TS_PAGE_I18N && window.TS_PAGE_I18N.applyMetaDescription) {
    window.TS_PAGE_I18N.applyMetaDescription("aboutMetaDescription");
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

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && text != null) el.textContent = text;
  };
  if (ui.navAbout) setText("about-header-about", ui.navAbout);
  if (ui.navAccount) setText("about-header-account", ui.navAccount);
  const aboutNav = document.getElementById("about-header-nav");
  if (aboutNav && ui.aboutHeaderNavAria) aboutNav.setAttribute("aria-label", ui.aboutHeaderNavAria);

  const back = document.getElementById("about-back");
  if (back) {
    back.textContent = (L === "en") ? "\u2190 Back" : "\u2190 Назад";
  }

  if (ui.aboutTitle) document.title = ui.aboutTitle + " — soundpartners";
  if (ui.aboutLead) {
    const el = document.getElementById("about-lead");
    if (el) el.textContent = ui.aboutLead;
  }

  const tipJar = document.getElementById("about-tipjar");
  if (tipJar && base.tipJarUrl && ui.aboutTipJarLead) {
    tipJar.textContent = "";
    const tipLead = document.createElement("span");
    tipLead.className = "about-tipjar__lead";
    tipLead.textContent = ui.aboutTipJarLead;
    const tipA = document.createElement("a");
    tipA.className = "about-tipjar__button";
    tipA.href = base.tipJarUrl;
    tipA.rel = "noopener noreferrer";
    tipA.target = "_blank";
    tipA.textContent = ui.aboutTipJarCta || ((L === "en") ? "Support" : "Поддержать");
    tipJar.append(tipLead);
    tipJar.append(tipA);
    tipJar.hidden = false;
  }

  const support = document.getElementById("about-support");
  if (support) {
    const email = base.supportEmail || "soundpartners@inbox.ru";
    const label = ui.aboutSupport || ((L === "en") ? `Support: ${email}` : `Поддержка: ${email}`);
    support.textContent = "";
    const prefix = label.replace(email, "").trimEnd();
    if (prefix) support.append(document.createTextNode(prefix + " "));
    const link = document.createElement("a");
    link.href = "mailto:" + email;
    link.textContent = email;
    support.append(link);
  }
})();
