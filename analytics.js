(function () {
  const config = (window.TS_SITE_CONFIG && window.TS_SITE_CONFIG.analytics) || {};
  const rawId = config.yandexMetricaId == null ? "" : String(config.yandexMetricaId).trim();
  const counterId = /^\d+$/.test(rawId) ? rawId : "";

  const callMetric = (method, arg1, arg2) => {
    if (!counterId || typeof window.ym !== "function") return;
    window.ym(counterId, method, arg1, arg2);
  };

  window.TS_ANALYTICS = {
    counterId,
    goal(name, params) {
      if (!name) return;
      callMetric("reachGoal", name, params || {});
    },
    hit(url, options) {
      callMetric("hit", url || window.location.href, options || {});
    },
  };

  if (!counterId || window.__TS_YANDEX_METRICA_LOADED__) return;
  window.__TS_YANDEX_METRICA_LOADED__ = true;
  window.dataLayer = window.dataLayer || [];

  (function (m, e, t, r, i, k, a) {
    m[i] =
      m[i] ||
      function () {
        (m[i].a = m[i].a || []).push(arguments);
      };
    m[i].l = 1 * new Date();
    for (let j = 0; j < e.scripts.length; j += 1) {
      if (e.scripts[j].src === r) return;
    }
    k = e.createElement(t);
    a = e.getElementsByTagName(t)[0];
    k.async = 1;
    k.src = r;
    a.parentNode.insertBefore(k, a);
  })(window, document, "script", `https://mc.yandex.ru/metrika/tag.js?id=${encodeURIComponent(counterId)}`, "ym");

  window.ym(counterId, "init", {
    ssr: true,
    clickmap: true,
    ecommerce: "dataLayer",
    referrer: document.referrer,
    url: window.location.href,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: false,
  });
})();
