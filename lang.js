/**
 * RU/EN: URL ?lang= → localStorage → языки браузера (navigator.languages).
 * Учитывается регион в теге: en-GB, ru-KZ → en / ru. Остальные → ru.
 */
(function () {
  const STORAGE = "ts-lang";
  const SUPPORTED = ["ru", "en"];

  /** Языки без отдельной локали на сайте: показываем ближайший (часто уместно для СНГ). */
  const NEAR = {
    uk: "ru",
    be: "ru",
    kk: "ru",
    ky: "ru",
    uz: "ru",
    hy: "ru",
    az: "ru",
  };

  function fromUrl() {
    try {
      const p = new URLSearchParams(window.location.search).get("lang");
      if (!p) return null;
      const c = p.toLowerCase().slice(0, 2);
      return SUPPORTED.includes(c) ? c : null;
    } catch {
      return null;
    }
  }

  function get() {
    const q = fromUrl();
    if (q) {
      try {
        localStorage.setItem(STORAGE, q);
      } catch {
        /* ignore */
      }
      return q;
    }
    try {
      const s = localStorage.getItem(STORAGE);
      if (s && SUPPORTED.includes(s)) return s;
    } catch {
      /* ignore */
    }
    return fromNavigator();
  }

  function primaryLangTag(raw) {
    if (raw == null || raw === "") return "";
    const tag = String(raw).toLowerCase().replace(/_/g, "-");
    const i = tag.indexOf("-");
    return (i === -1 ? tag : tag.slice(0, i)).slice(0, 2);
  }

  function fromNavigator() {
    if (typeof navigator === "undefined") return "ru";
    const list = [];
    if (Array.isArray(navigator.languages) && navigator.languages.length) {
      for (const x of navigator.languages) list.push(x);
    } else if (navigator.language) {
      list.push(navigator.language);
    }
    for (const raw of list) {
      const p = primaryLangTag(raw);
      if (!p) continue;
      if (SUPPORTED.includes(p)) return p;
      const mapped = NEAR[p];
      if (mapped && SUPPORTED.includes(mapped)) return mapped;
    }
    return "ru";
  }

  function hrefWithLang(relative) {
    if (relative == null || relative === "") return relative;
    if (/^https?:\/\//i.test(relative) || relative.startsWith("mailto:")) return relative;
    if (relative === "#" || /^#[^?]*$/.test(relative)) return relative;
    const lang = get();
    let u;
    try {
      u = new URL(relative, window.location.href);
    } catch {
      return relative;
    }
    u.searchParams.set("lang", lang);
    return u.pathname + u.search + u.hash;
  }

  window.TS_LANG = {
    get,
    STORAGE,
    SUPPORTED,
    hrefWithLang,
  };
})();
