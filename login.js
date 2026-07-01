(function () {
  const L = (window.TS_LANG && window.TS_LANG.get && window.TS_LANG.get()) || "ru";
  const base = window.TS_SITE_CONFIG || {};
  const loc = (base.locales && (base.locales[L] || base.locales.ru)) || {};
  const ui = (loc && loc.ui) || {};
  const trackGoal = (name, params) => {
    if (window.TS_ANALYTICS && window.TS_ANALYTICS.goal) window.TS_ANALYTICS.goal(name, params);
  };

  if (window.TS_PAGE_I18N && window.TS_PAGE_I18N.applyMetaDescription) {
    window.TS_PAGE_I18N.applyMetaDescription("loginMetaDescription");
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
      title: "Вход в кабинет",
      lead: "Введите почту, на которую покупали плагины. Мы отправим ссылку для входа.",
      navAria: "Навигация",
      email: "Почта",
      submit: "Отправить ссылку",
      sending: "Отправляю письмо...",
      sent: "Письмо отправлено. Проверь входящие и спам.",
      account: "Кабинет",
      note: "Письмо отправляется с soundpartners@yandex.com. Ссылка работает 20 минут.",
      expired: "Ссылка устарела. Отправь новую.",
      required: "Чтобы скачать купленный плагин, войди по email.",
      loggedOut: "Ты вышел из кабинета.",
      error: "Не получилось отправить письмо. Проверь почту или попробуй позже.",
    },
    en: {
      title: "Account login",
      lead: "Enter the email you used to buy plugins. We will send a login link.",
      navAria: "Navigation",
      email: "Email",
      submit: "Send login link",
      sending: "Sending email...",
      sent: "Email sent. Check your inbox and spam folder.",
      account: "Account",
      note: "Email is sent from soundpartners@yandex.com. The link works for 20 minutes.",
      expired: "The link has expired. Send a new one.",
      required: "Sign in with your email to download purchased plugins.",
      loggedOut: "You have been logged out.",
      error: "Could not send the email. Check the address or try again later.",
    },
  };
  const t = labels[L] || labels.ru;

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && text != null) el.textContent = text;
  };
  const showStatus = (message, tone) => {
    const status = document.getElementById("login-status");
    if (!status) return;
    status.textContent = message || "";
    status.dataset.tone = tone || "";
    status.hidden = !message;
  };

  setText("login-title", t.title);
  setText("login-lead", t.lead);
  setText("login-email-label", t.email);
  setText("login-submit", t.submit);
  setText("login-note", t.note);
  if (ui.navAbout) setText("login-nav-about", ui.navAbout);
  setText("login-nav-account", ui.navAccount || t.account);
  const nav = document.getElementById("login-nav");
  if (nav && t.navAria) nav.setAttribute("aria-label", t.navAria);
  document.title = t.title + " — soundpartners";

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("login") === "expired") showStatus(t.expired, "error");
    if (params.get("download") === "required") showStatus(t.required, "error");
    if (params.get("logout") === "1") showStatus(t.loggedOut, "success");
  } catch {
    /* ignore */
  }

  const form = document.getElementById("login-form");
  const email = document.getElementById("login-email");
  const submit = document.getElementById("login-submit");
  if (!form || !email || !submit) return;

  const savedEmail = localStorage.getItem("ts-order-email");
  if (savedEmail) email.value = savedEmail;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!email.checkValidity()) {
      email.reportValidity();
      return;
    }

    const value = String(email.value || "").trim();
    localStorage.setItem("ts-order-email", value);
    submit.disabled = true;
    submit.textContent = t.sending;
    showStatus(t.sending, "muted");
    trackGoal("login_request", { lang: L });

    try {
      const response = await fetch("/api/auth-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, lang: L }),
      });
      if (!response.ok) throw new Error("request failed");
      showStatus(t.sent, "success");
      trackGoal("login_sent", { lang: L });
    } catch {
      showStatus(t.error, "error");
      trackGoal("login_error", { lang: L });
    } finally {
      submit.disabled = false;
      submit.textContent = t.submit;
    }
  });
})();
