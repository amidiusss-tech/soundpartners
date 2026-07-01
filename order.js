(function () {
  const base = window.TS_SITE_CONFIG || {};
  const checkout = base.checkout || {};
  const L = (window.TS_LANG && window.TS_LANG.get && window.TS_LANG.get()) || "ru";
  const trackGoal = (name, params) => {
    if (window.TS_ANALYTICS && window.TS_ANALYTICS.goal) window.TS_ANALYTICS.goal(name, params);
  };

  if (window.TS_PAGE_I18N && window.TS_PAGE_I18N.applyMetaDescription) {
    window.TS_PAGE_I18N.applyMetaDescription("orderMetaDescription");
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

  const checkoutPrice = checkout.price || {};
  const priceByLang = {
    ru: Object.assign({ label: "Цена:", old: "14 999 ₽", current: "499 ₽" }, checkoutPrice.ru || {}),
    en: Object.assign({ label: "Price:", old: "$175", current: "$10" }, checkoutPrice.en || {}),
  };
  const labels = {
    ru: {
      title: "ОПЛАТИТЬ TESTOSTERONE SATURATOR",
      lead: "Выбери способ оплаты: российская карта через Cardlink или международная покупка через Boosty.",
      price: priceByLang.ru,
      email: "Почта",
      pay: "Оплатить МИР",
      payMeta: "RUB",
      payPrice: "499 ₽",
      payMethods: "МИР / карты РФ",
      worldwidePay: "Worldwide",
      worldwideMeta: "BOOSTY",
      worldwidePrice: "$10",
      worldwideMethods: "International purchase via Boosty",
      back: "Назад",
      note: "Cardlink привязывает покупку к почте и открывает кабинет. Boosty открывает скачивание в купленном посте.",
      failed: "Платеж не завершен. Можно попробовать еще раз или написать в поддержку.",
      creating: "Создаю платеж Cardlink...",
      missing: "Оплата пока не настроена: нужно добавить Cardlink API-ключи на Vercel или вставить прямую платежную ссылку в site-config.js.",
      error: "Не получилось открыть оплату. Попробуй еще раз или напиши в поддержку.",
    },
    en: {
      title: "PAY FOR TESTOSTERONE SATURATOR",
      lead: "Choose a payment method: Russian cards via Cardlink or international purchase via Boosty.",
      price: priceByLang.en,
      email: "Email",
      pay: "Russia / MIR",
      payMeta: "RUB",
      payPrice: "499 ₽",
      payMethods: "Mir / Russian cards",
      worldwidePay: "Worldwide",
      worldwideMeta: "BOOSTY",
      worldwidePrice: "$10",
      worldwideMethods: "International purchase via Boosty",
      back: "Back",
      note: "Cardlink purchases are tied to your email and open the account. Boosty unlocks the download in the purchased post.",
      failed: "Payment was not completed. You can try again or contact support.",
      creating: "Creating Cardlink payment...",
      missing: "Checkout is not configured yet: add Cardlink API keys on Vercel or paste a direct payment link in site-config.js.",
      error: "Could not open checkout. Try again or contact support.",
    },
  };
  const t = labels[L] || labels.ru;

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && text != null) el.textContent = text;
  };
  const renderPrice = (id, price) => {
    const el = document.getElementById(id);
    if (!el || !price) return;
    el.textContent = "";
    const label = document.createElement("span");
    label.className = "order-price__label";
    label.textContent = price.label;
    const oldPrice = document.createElement("del");
    oldPrice.className = "order-price__old";
    oldPrice.textContent = price.old;
    const currentPrice = document.createElement("strong");
    currentPrice.className = "order-price__current";
    currentPrice.textContent = price.current;
    el.append(label, oldPrice, currentPrice);
  };
  const renderPayChoice = (el, eyebrow, title, price, methods) => {
    if (!el) return;
    el.textContent = "";
    const eyebrowEl = document.createElement("span");
    eyebrowEl.className = "order-pay-choice__eyebrow";
    eyebrowEl.textContent = eyebrow || "";
    const titleEl = document.createElement("span");
    titleEl.className = "order-pay-choice__title";
    titleEl.textContent = title || "";
    const priceEl = document.createElement("span");
    priceEl.className = "order-pay-choice__price";
    priceEl.textContent = price || "";
    const methodsEl = document.createElement("span");
    methodsEl.className = "order-pay-choice__methods";
    methodsEl.textContent = methods || "";
    el.append(eyebrowEl, titleEl, priceEl, methodsEl);
  };

  setText("order-title", t.title);
  setText("order-lead", t.lead);
  renderPrice("order-price", t.price);
  setText("order-email-label", t.email);
  setText("order-note", t.note);
  document.title = t.title + " — soundpartners";

  const backLink = document.getElementById("order-back");
  if (backLink) backLink.textContent = t.back;

  const form = document.getElementById("order-form");
  const email = document.getElementById("order-email");
  const status = document.getElementById("order-status");
  const submit = document.getElementById("order-pay-submit");
  const worldwideLink = document.getElementById("order-worldwide-link");
  if (!form || !email) return;

  const prioritizePaymentMethods = () => {
    const internationalFirst = L === "en";
    if (submit) {
      submit.classList.toggle("order-pay-choice--primary", !internationalFirst);
      submit.classList.toggle("order-pay-choice--secondary", internationalFirst);
      submit.style.order = internationalFirst ? "2" : "1";
    }
    if (worldwideLink) {
      worldwideLink.classList.toggle("order-pay-choice--primary", internationalFirst);
      worldwideLink.classList.toggle("order-pay-choice--secondary", !internationalFirst);
      worldwideLink.style.order = internationalFirst ? "1" : "2";
    }
  };

  const savedEmail = localStorage.getItem("ts-order-email");
  if (savedEmail) email.value = savedEmail;

  const showStatus = (message, tone) => {
    if (!status) return;
    status.textContent = message || "";
    status.hidden = !message;
    status.dataset.tone = tone || "";
  };

  const setBusy = (busy) => {
    if (!submit) return;
    submit.disabled = busy;
    if (busy) {
      renderPayChoice(submit, t.payMeta, t.creating, "", t.payMethods);
    } else {
      renderPayChoice(submit, t.payMeta, t.pay, t.payPrice, t.payMethods);
    }
  };

  const buildWorldwideUrl = () => {
    const raw = checkout.boostyUrl || checkout.lemonSqueezyUrl || "";
    if (!raw) return "";
    let url;
    try {
      url = new URL(raw);
    } catch {
      return raw;
    }
    url.searchParams.set("utm_source", "soundpartners");
    url.searchParams.set("utm_medium", "checkout");
    url.searchParams.set("utm_campaign", "testosterone_saturator");
    url.searchParams.set("utm_content", L);
    return url.toString();
  };

  const notifyBoostyClick = (emailValue, targetUrl) => {
    try {
      const storageKey = "ts-boosty-click-alert";
      const now = Date.now();
      const lastSent = Number(sessionStorage.getItem(storageKey) || 0);
      if (lastSent && now - lastSent < 15 * 60 * 1000) return;
      sessionStorage.setItem(storageKey, String(now));

      const payload = JSON.stringify({
        email: emailValue || "",
        event: "boosty_click",
        lang: L,
        targetUrl,
        page: window.location.href,
        referrer: document.referrer,
      });
      const endpoint = "/api/cardlink-create";
      if (navigator.sendBeacon) {
        navigator.sendBeacon(endpoint, new Blob([payload], { type: "application/json" }));
        return;
      }
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    } catch {
      /* analytics only */
    }
  };

  const updateWorldwideLink = () => {
    if (!worldwideLink || !checkout.boostyUrl) return;
    const boostyEnabled = checkout.boostyEnabled !== false;
    worldwideLink.hidden = false;
    renderPayChoice(worldwideLink, t.worldwideMeta, t.worldwidePay, t.worldwidePrice, t.worldwideMethods);
    if (boostyEnabled) {
      worldwideLink.href = buildWorldwideUrl();
      worldwideLink.classList.remove("is-muted");
      worldwideLink.removeAttribute("aria-disabled");
      worldwideLink.removeAttribute("tabindex");
    } else {
      worldwideLink.href = "#";
      worldwideLink.classList.add("is-muted");
      worldwideLink.setAttribute("aria-disabled", "true");
      worldwideLink.setAttribute("tabindex", "-1");
    }
  };

  prioritizePaymentMethods();
  renderPayChoice(submit, t.payMeta, t.pay, t.payPrice, t.payMethods);
  updateWorldwideLink();
  email.addEventListener("input", updateWorldwideLink);
  if (worldwideLink) {
    worldwideLink.addEventListener("click", () => {
      if (checkout.boostyEnabled === false) return;
      const value = String(email.value || "").trim();
      if (value) localStorage.setItem("ts-order-email", value);
      const targetUrl = buildWorldwideUrl();
      worldwideLink.href = targetUrl;
      trackGoal("boosty_click", { provider: "boosty", lang: L });
      trackGoal("checkout_submit", { provider: "boosty", lang: L });
      notifyBoostyClick(value, targetUrl);
    });
  }

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("payment") === "failed") showStatus(t.failed, "error");
  } catch {
    /* ignore */
  }

  const createPayment = async (value) => {
    if (checkout.apiCreatePayment) {
      const response = await fetch(checkout.apiCreatePayment, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, lang: L }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.paymentUrl) return data.paymentUrl;
      if (checkout.directPaymentLink) return checkout.directPaymentLink;
      throw new Error(data.error || t.error);
    }

    if (checkout.directPaymentLink) return checkout.directPaymentLink;
    throw new Error(t.missing);
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!email.checkValidity()) {
      email.reportValidity();
      return;
    }

    const value = String(email.value || "").trim();
    localStorage.setItem("ts-order-email", value);
    showStatus(t.creating, "muted");
    setBusy(true);
    trackGoal("checkout_submit", { provider: "cardlink", lang: L });

    try {
      const paymentUrl = await createPayment(value);
      trackGoal("checkout_created", { provider: "cardlink", lang: L });
      window.location.assign(paymentUrl);
    } catch (error) {
      trackGoal("checkout_error", { provider: "cardlink", lang: L });
      showStatus(error && error.message ? error.message : t.error, "error");
      setBusy(false);
    }
  });
})();
