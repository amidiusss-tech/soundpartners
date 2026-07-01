(function () {
  const base = window.TS_SITE_CONFIG;
  const L = (window.TS_LANG && window.TS_LANG.get && window.TS_LANG.get()) || "ru";
  if (!base || !base.locales) return;

  const loc = base.locales[L] || base.locales.ru;
  const ui = (loc && loc.ui) || {};
  const trackGoal = (name, params) => {
    if (window.TS_ANALYTICS && window.TS_ANALYTICS.goal) window.TS_ANALYTICS.goal(name, params);
  };

  if (L === "en") document.documentElement.lang = "en";
  else document.documentElement.lang = "ru";

  if (loc.homeTitle) {
    document.title = loc.homeTitle;
    const ogt = document.querySelector('meta[property="og:title"]');
    if (ogt) ogt.setAttribute("content", loc.homeTitle);
  }
  if (loc.homeDescription) {
    const m = document.querySelector('meta[name="description"]');
    if (m) m.setAttribute("content", loc.homeDescription);
    const ogd = document.querySelector('meta[property="og:description"]');
    if (ogd) ogd.setAttribute("content", loc.homeDescription);
  }

  const card = document.querySelector(".home__link");
  if (card && ui.homeCardAria) card.setAttribute("aria-label", ui.homeCardAria);
  if (card) {
    card.addEventListener("click", () => {
      trackGoal("home_open_product", { lang: L });
    });
  }

  const shot = document.getElementById("i18n-home-shot") || document.querySelector(".home__shot");
  if (shot) {
    if (loc.pluginShotSrc) shot.src = loc.pluginShotSrc;
    if (ui.homeShotAlt) shot.setAttribute("alt", ui.homeShotAlt);
  }

  const priceImg = document.getElementById("i18n-home-price") || document.querySelector(".home__price-img");
  if (priceImg && loc.homePriceTagSrc) priceImg.src = loc.homePriceTagSrc;

  const skip = document.getElementById("i18n-skip");
  if (skip && ui.skipToContent) skip.textContent = ui.skipToContent;

  if (ui.langSwitchAria) {
    const sw = document.getElementById("lang-switch");
    if (sw) sw.setAttribute("aria-label", ui.langSwitchAria);
  }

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
})();
