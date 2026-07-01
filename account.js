(function () {
  const L = (window.TS_LANG && window.TS_LANG.get && window.TS_LANG.get()) || "ru";
  const base = window.TS_SITE_CONFIG || {};
  const loc = (base.locales && (base.locales[L] || base.locales.ru)) || {};
  const ui = (loc && loc.ui) || {};
  const trackGoal = (name, params) => {
    if (window.TS_ANALYTICS && window.TS_ANALYTICS.goal) window.TS_ANALYTICS.goal(name, params);
  };

  if (window.TS_PAGE_I18N && window.TS_PAGE_I18N.applyMetaDescription) {
    window.TS_PAGE_I18N.applyMetaDescription("accountMetaDescription");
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

  const labels = {
    ru: {
      title: "Кабинет",
      lead: "Здесь лежат купленные плагины.",
      navAria: "Навигация",
      store: "Плагины",
      logout: "Выйти",
      loading: "Загружаю покупки...",
      paid: "Оплата прошла. Плагин добавлен в кабинет.",
      login: "Вход выполнен.",
      empty: "На этой почте пока нет покупок. Если покупка была, напиши в поддержку и укажи email заказа.",
      notSigned: "Нужно войти по email.",
      unavailable: "Кабинет временно недоступен. Попробуй позже.",
      version: "Версия",
      installLanguage: "Выберите язык установщика: доступны RU и EN.",
      manualLine: "Мануал:",
      manualRu: "Русский (PDF)",
      manualEn: "English (PDF)",
      formatLabel: "Формат установщика",
      downloadAria: "Скачать {platform}, язык {language}, формат {format}",
      languages: {
        ru: "русский",
        en: "английский",
      },
      platforms: {
        windows: "Windows",
        macos: "macOS",
        linux: "Linux",
      },
    },
    en: {
      title: "Account",
      lead: "Purchased plugins live here.",
      navAria: "Navigation",
      store: "Plugins",
      logout: "Log out",
      loading: "Loading purchases...",
      paid: "Payment completed. The plugin has been added to your account.",
      login: "Signed in.",
      empty: "This email has no purchases yet. If you did buy, contact support and include the order email.",
      notSigned: "Sign in with email first.",
      unavailable: "Account is temporarily unavailable. Try again later.",
      version: "Version",
      installLanguage: "Choose installer language: RU and EN are available.",
      manualLine: "Manual:",
      manualRu: "Russian (PDF)",
      manualEn: "English (PDF)",
      formatLabel: "Installer format",
      downloadAria: "Download {platform}, {language} language, {format} format",
      languages: {
        ru: "Russian",
        en: "English",
      },
      platforms: {
        windows: "Windows",
        macos: "macOS",
        linux: "Linux",
      },
    },
  };
  const t = labels[L] || labels.ru;
  const platformOrder = ["windows", "macos", "linux"];
  const platformInfo = {
    windows: {
      icon: "assets/windows-logo.webp",
      format: ".exe",
    },
    macos: {
      icon: "assets/macos-apple.webp",
      format: ".pkg",
    },
    linux: {
      icon: "assets/linux-tux.webp",
      format: ".deb",
    },
  };
  const installerLanguages = [
    { code: "ru", label: "RU" },
    { code: "en", label: "EN" },
  ];
  const manualPdf = (base && base.manualPdf) || {};
  const manualProductSlug = (base && base.downloadsSlug) || "";

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && text != null) el.textContent = text;
  };
  const showStatus = (message, tone) => {
    const el = document.getElementById("account-status");
    if (!el) return;
    el.textContent = message || "";
    el.dataset.tone = tone || "";
    el.hidden = !message;
  };

  setText("account-title", t.title);
  setText("account-lead", t.lead);
  setText("account-nav-store", t.store);
  if (ui.navAbout) setText("account-nav-about", ui.navAbout);
  if (ui.navAccount) setText("account-nav-account", ui.navAccount);
  const nav = document.getElementById("account-nav");
  if (nav && t.navAria) nav.setAttribute("aria-label", t.navAria);
  setText("account-logout", t.logout);
  setText("account-loading", t.loading);
  document.title = t.title + " — soundpartners";

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("paid") === "1") showStatus(t.paid, "success");
    else if (params.get("login") === "1") showStatus(t.login, "success");
  } catch {
    /* ignore */
  }

  const logout = document.getElementById("account-logout");
  if (logout) logout.href = `/api/auth-logout?lang=${encodeURIComponent(L)}`;

  const productsEl = document.getElementById("account-products");
  const template = document.getElementById("account-product-template");
  if (!productsEl || !template) return;

  const renderEmpty = (message) => {
    productsEl.innerHTML = "";
    const p = document.createElement("p");
    p.className = "order-status";
    p.textContent = message;
    productsEl.appendChild(p);
  };

  const buildDownloadLabel = (platform, language, format) => {
    return t.downloadAria
      .replace("{platform}", platform)
      .replace("{language}", language)
      .replace("{format}", format);
  };

  const createDownloadRow = (product, platform) => {
    const info = platformInfo[platform] || { icon: "", format: "" };
    const platformName = (t.platforms && t.platforms[platform]) || platform;
    const row = document.createElement("div");
    row.className = "account-download";

    const system = document.createElement("div");
    system.className = "account-download__system";

    if (info.icon) {
      const icon = document.createElement("img");
      icon.className = "account-download__icon";
      icon.src = info.icon;
      icon.alt = "";
      icon.width = 24;
      icon.height = 24;
      icon.loading = "lazy";
      system.appendChild(icon);
    }

    const name = document.createElement("span");
    name.className = "account-download__name";
    name.textContent = platformName;
    system.appendChild(name);

    if (info.format) {
      const format = document.createElement("span");
      format.className = "account-download__format";
      format.textContent = `${t.formatLabel}: ${info.format}`;
      system.appendChild(format);
    }

    const langs = document.createElement("div");
    langs.className = "account-download__langs";
    installerLanguages.forEach((language) => {
      const link = document.createElement("a");
      link.className = "account-download__button";
      link.href = `/api/download?product=${encodeURIComponent(product.slug)}&platform=${encodeURIComponent(platform)}&lang=${encodeURIComponent(language.code)}`;
      link.textContent = language.label;
      link.setAttribute("aria-label", buildDownloadLabel(platformName, t.languages[language.code] || language.label, info.format));
      link.addEventListener("click", () => {
        trackGoal("account_download_click", { product: product.slug || "", platform, language: language.code, lang: L });
      });
      langs.appendChild(link);
    });

    row.appendChild(system);
    row.appendChild(langs);
    return row;
  };

  const renderProduct = (product) => {
    const node = template.content.firstElementChild.cloneNode(true);
    const name = node.querySelector("[data-name]");
    const version = node.querySelector("[data-version]");
    const installNote = node.querySelector("[data-install-note]");
    const downloads = node.querySelector("[data-downloads]");
    if (name) name.textContent = product.name;
    if (version) version.textContent = product.version ? `${t.version} ${product.version}` : "";
    if (installNote) installNote.textContent = t.installLanguage;
    if (downloads) {
      const availablePlatforms = Array.isArray(product.platforms)
        ? platformOrder.filter((platform) => product.platforms.includes(platform))
        : platformOrder;
      availablePlatforms.forEach((platform) => downloads.appendChild(createDownloadRow(product, platform)));
    }

    const manualWrap = node.querySelector("[data-manual]");
    if (
      manualWrap &&
      manualProductSlug &&
      product.slug === manualProductSlug &&
      manualPdf.ru &&
      manualPdf.en
    ) {
      const label = manualWrap.querySelector("[data-manual-label]");
      const linkRu = manualWrap.querySelector("[data-manual-ru]");
      const linkEn = manualWrap.querySelector("[data-manual-en]");
      if (label) label.textContent = `${t.manualLine} `;
      if (linkRu) {
        linkRu.href = manualPdf.ru;
        linkRu.textContent = t.manualRu;
        linkRu.setAttribute("aria-label", t.manualRu);
        linkRu.addEventListener("click", () => trackGoal("manual_click", { product: product.slug || "", manual: "ru", lang: L }));
      }
      if (linkEn) {
        linkEn.href = manualPdf.en;
        linkEn.textContent = t.manualEn;
        linkEn.setAttribute("aria-label", t.manualEn);
        linkEn.addEventListener("click", () => trackGoal("manual_click", { product: product.slug || "", manual: "en", lang: L }));
      }
      manualWrap.hidden = false;
    }

    productsEl.appendChild(node);
  };

  fetch("/api/account")
    .then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        window.location.assign((window.TS_LANG && window.TS_LANG.hrefWithLang) ? window.TS_LANG.hrefWithLang("login.html") : "login.html");
        return null;
      }
      if (!response.ok) throw new Error(data.error || "account failed");
      return data;
    })
    .then((data) => {
      if (!data) return;
      productsEl.innerHTML = "";
      if (!Array.isArray(data.products) || data.products.length === 0) {
        renderEmpty(t.empty);
        return;
      }
      data.products.forEach(renderProduct);
    })
    .catch(() => {
      renderEmpty(t.unavailable);
    });
})();
