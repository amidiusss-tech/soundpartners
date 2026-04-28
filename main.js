(function () {
  const base = window.TS_SITE_CONFIG;
  const L = (window.TS_LANG && window.TS_LANG.get && window.TS_LANG.get()) || "ru";
  if (!base || !base.locales) return;

  const loc = base.locales[L] || base.locales.ru;
  const cfg = Object.assign({}, base, loc, {
    download: Object.assign({}, base.download || {}, (loc && loc.download) || {}),
  });
  delete cfg.locales;

  if (L === "en") {
    document.documentElement.lang = "en";
  } else {
    document.documentElement.lang = "ru";
  }

  if (loc.pageTitle) {
    document.title = loc.pageTitle;
  } else if (cfg.productName) {
    document.title = cfg.productName + " — VST3";
  }

  const ui = (loc && loc.ui) || {};
  if (ui.metaSaturatorPage) {
    const m = document.querySelector('meta[name="description"]');
    if (m) m.setAttribute("content", ui.metaSaturatorPage);
  }
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && text != null) el.textContent = text;
  };
  const setIf = (id, v) => {
    if (v != null) setText(id, v);
  };

  if (ui.skipToContent) setIf("i18n-skip", ui.skipToContent);
  if (ui.navPageAria) {
    const n = document.getElementById("nav-inpage");
    if (n) n.setAttribute("aria-label", ui.navPageAria);
  }
  if (ui.langSwitchAria) {
    const n = document.getElementById("lang-switch");
    if (n) n.setAttribute("aria-label", ui.langSwitchAria);
  }

  if (ui.navHome) setIf("i18n-nav-home", ui.navHome);
  if (ui.navSoftware) setIf("i18n-nav-soft", ui.navSoftware);
  if (ui.navStall) setIf("i18n-nav-stall", ui.navStall);
  if (ui.navDownloads) setIf("i18n-nav-dl", ui.navDownloads);
  if (ui.pluginShotAlt) {
    const el = document.getElementById("i18n-plugin-shot");
    if (el) el.setAttribute("alt", ui.pluginShotAlt);
  }
  if (cfg.headingHeroSrc) {
    const hero = document.getElementById("i18n-heading-hero");
    if (hero) hero.src = cfg.headingHeroSrc;
  }
  if (cfg.heroTaglineSrc) {
    const tagImg = document.getElementById("i18n-hero-tagline-img");
    if (tagImg) tagImg.src = cfg.heroTaglineSrc;
  }
  if (cfg.heroTaglineText != null) setText("hero-tagline-text", cfg.heroTaglineText);
  if (cfg.heroTagline2Src) {
    const img2 = document.getElementById("i18n-hero-tagline-2-img");
    if (img2) img2.src = cfg.heroTagline2Src;
  }
  if (cfg.heroTagline2Text != null) setText("hero-tagline-2-text", cfg.heroTagline2Text);
  if (cfg.heroPunchline1 != null) setText("hero-punchline-line-1", cfg.heroPunchline1);
  if (cfg.heroPunchline2 != null) setText("hero-punchline-line-2", cfg.heroPunchline2);
  if (cfg.heroPunchline3 != null) setText("hero-punchline-line-3", cfg.heroPunchline3);
  if (ui.headingHeroAlt) {
    const el = document.getElementById("i18n-heading-hero");
    if (el) el.setAttribute("alt", ui.headingHeroAlt);
  }
  if (ui.configHint) setText("config-hint", ui.configHint);
  if (ui.dlFooterLink) setIf("i18n-dl-footer-link", ui.dlFooterLink);
  if (ui.dlFooterRest) setIf("i18n-dl-footer-rest", " " + ui.dlFooterRest + " ");

  const $$ = (sel) => document.querySelectorAll(sel);

  if (window.TS_LANG && window.TS_LANG.hrefWithLang) {
    document.querySelectorAll("a.ts-lang-href").forEach((a) => {
      const h = a.getAttribute("href");
      if (h) a.setAttribute("href", window.TS_LANG.hrefWithLang(h));
    });
  }

  document.querySelectorAll(".lang-switch__link").forEach((a) => {
    if (a.getAttribute("data-lang") === L) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });

  if (cfg.productName) {
    $$("[data-product-name]").forEach((el) => {
      el.textContent = cfg.productName;
    });
  }

  setText("description", cfg.description);
  setText("h-features", cfg.featuresTitle);
  setText("h-payment", cfg.paymentTitle);
  setText("payment-p1", cfg.paymentP1);
  setText("payment-p2", cfg.paymentP2);
  if (cfg.payWhatYouWant?.title != null) setText("stall-mini-title", cfg.payWhatYouWant.title);
  const stallLead = document.getElementById("stall-mini-lead");
  if (stallLead && cfg.payWhatYouWant) {
    if (cfg.payWhatYouWant.lead && String(cfg.payWhatYouWant.lead).trim()) {
      stallLead.textContent = cfg.payWhatYouWant.lead;
      stallLead.hidden = false;
    } else {
      stallLead.textContent = "";
      stallLead.hidden = true;
    }
  }
  setText("downloads-title", cfg.downloadsTitle);
  setText("downloads-lead", cfg.downloadsLead);
  setText("downloads-slug", cfg.downloadsSlug);
  setText("downloads-build", cfg.downloadsBuild);
  setText("win-label", cfg.windowsLabel);
  setText("win-meta", cfg.windowsMeta);
  setText("mac-label", cfg.macosLabel);
  setText("mac-meta", cfg.macosMeta);
  setText("lin-label", cfg.linuxLabel);
  setText("lin-meta", cfg.linuxMeta);
  setText("support-label", cfg.supportLabel);

  $$("[data-coming-soon]").forEach((el) => {
    if (cfg.comingSoon) el.textContent = cfg.comingSoon;
  });

  const list = document.getElementById("feature-list");
  if (list && Array.isArray(cfg.features)) {
    list.innerHTML = "";
    cfg.features.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      list.appendChild(li);
    });
  }

  const primary = document.getElementById("payment-primary");
  if (primary) {
    primary.href = (window.TS_LANG && window.TS_LANG.hrefWithLang) ? window.TS_LANG.hrefWithLang("order.html") : "order.html";
    if (cfg.paymentCta) primary.textContent = cfg.paymentCta;
  }

  const winCta = cfg.downloadCta || (cfg.download && cfg.download.label) || "—";

  const winDl = document.getElementById("win-download");
  if (winDl) {
    winDl.href = (window.TS_LANG && window.TS_LANG.hrefWithLang) ? window.TS_LANG.hrefWithLang("order.html") : "order.html";
    winDl.textContent = winCta;
  }

  const dlB = document.getElementById("footer-download");
  if (dlB) {
    dlB.href = (window.TS_LANG && window.TS_LANG.hrefWithLang) ? window.TS_LANG.hrefWithLang("order.html") : "order.html";
  }

  const footA = document.getElementById("support-footer-link");
  if (footA && cfg.supportFooterHref) {
    footA.href = cfg.supportFooterHref;
    footA.textContent = cfg.supportFooterHref.replace(/^https?:\/\//, "");
  }
})();
