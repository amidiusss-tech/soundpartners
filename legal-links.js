(function () {
  const L = (window.TS_LANG && window.TS_LANG.get && window.TS_LANG.get()) || "ru";
  const labels = {
    ru: {
      contacts: "Контакты",
      payment: "Порядок оплаты",
      refund: "Возврат и отмена",
      offer: "Оферта",
      privacy: "Персональные данные",
      aria: "Юридическая информация",
    },
    en: {
      contacts: "Contacts",
      payment: "Payment",
      refund: "Refunds",
      offer: "Terms",
      privacy: "Privacy",
      aria: "Legal information",
    },
  };
  const t = labels[L] || labels.ru;
  document.querySelectorAll(".footer-legal").forEach((nav) => {
    nav.setAttribute("aria-label", t.aria);
  });
  document.querySelectorAll("[data-legal-link]").forEach((link) => {
    const key = link.getAttribute("data-legal-link");
    if (t[key]) link.textContent = t[key];
    if (window.TS_LANG && window.TS_LANG.hrefWithLang) {
      const href = link.getAttribute("href");
      if (href) link.setAttribute("href", window.TS_LANG.hrefWithLang(href));
    }
  });
})();
