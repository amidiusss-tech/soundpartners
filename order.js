(function () {
  const base = window.TS_SITE_CONFIG || {};
  const L = (window.TS_LANG && window.TS_LANG.get && window.TS_LANG.get()) || "ru";
  const loc = (base.locales && (base.locales[L] || base.locales.ru)) || {};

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

  const labels = {
    ru: {
      title: "ПОЛУЧИТЬ TESTOSTERONE SATURATOR",
      lead: "Оплати удобным способом, затем подтверди оплату и скачай архив.",
      pay: "Перейти к оплате",
      back: "Назад",
      confirm: "Я оплатил(а), открыть скачивание",
      download: "Скачать архив",
    },
    en: {
      title: "GET TESTOSTERONE SATURATOR",
      lead: "Pay with your preferred method, then confirm payment and download the archive.",
      pay: "Open payment",
      back: "Back",
      confirm: "I have paid, unlock download",
      download: "Download archive",
    },
  };
  const t = labels[L] || labels.ru;

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && text != null) el.textContent = text;
  };

  setText("order-title", t.title);
  setText("order-lead", t.lead);
  setText("order-confirm-label", t.confirm);
  setText("order-download", t.download);

  const payLink = document.getElementById("order-pay-link");
  if (payLink) payLink.textContent = t.pay;

  const backLink = document.querySelector('a.btn-ghost.ts-lang-href[href^="saturator"]');
  if (backLink) backLink.textContent = t.back;

  const downloadFile = (base.download && base.download.file) || "releases/testosterone-saturator.zip";
  const supportUrl = base.supportUrl || "https://t.me/amidioo";
  if (payLink) payLink.href = supportUrl;

  const confirm = document.getElementById("order-confirm");
  const download = document.getElementById("order-download");
  if (!confirm || !download) return;

  download.href = downloadFile;
  download.setAttribute("download", "");

  const STORAGE = "ts-order-paid";
  const lockState = (isUnlocked) => {
    if (isUnlocked) {
      download.removeAttribute("aria-disabled");
      download.style.pointerEvents = "auto";
      download.style.opacity = "1";
    } else {
      download.setAttribute("aria-disabled", "true");
      download.style.pointerEvents = "none";
      download.style.opacity = "0.5";
    }
  };

  const saved = localStorage.getItem(STORAGE) === "1";
  confirm.checked = saved;
  lockState(saved);

  confirm.addEventListener("change", () => {
    const paid = confirm.checked;
    localStorage.setItem(STORAGE, paid ? "1" : "0");
    lockState(paid);
  });
})();
