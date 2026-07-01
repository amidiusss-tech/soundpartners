(function () {
  const base = window.TS_SITE_CONFIG || {};
  const L = (window.TS_LANG && window.TS_LANG.get && window.TS_LANG.get()) || "ru";
  const seller = Object.assign(
    {
      nameRu: "Индивидуальный предприниматель Диденко Дмитрий Сергеевич",
      nameEn: "Individual Entrepreneur Didenko Dmitry Sergeevich",
      inn: "241104828225",
      ogrnip: "325246800151100",
      email: "dima@amidius.ru",
    },
    base.legalSeller || {}
  );
  const email = seller.email || base.supportEmail || "dima@amidius.ru";
  const supportEmail = base.supportEmail || "soundpartners@inbox.ru";
  const pageKey = document.body.getAttribute("data-legal-page") || "contacts";

  const pages = {
    ru: {
      contacts: {
        title: "Контакты",
        lead: "Связь по вопросам покупки, загрузки, поддержки и возврата Testosterone Saturator.",
        sections: [
          {
            title: "Контактные данные",
            items: [
              `Продавец: ${seller.nameRu}.`,
              `ИНН: ${seller.inn}.`,
              `ОГРНИП: ${seller.ogrnip}.`,
              `Email поддержки: ${email}.`,
              "Сайт: https://soundpartners.ru.",
            ],
          },
          {
            title: "Товар",
            items: [
              "Testosterone Saturator 1.0.1 — цифровой аудиоплагин VST3/standalone для обработки звука.",
              "Доступ к установщикам для Windows, macOS и Linux открывается в личном кабинете после оплаты.",
            ],
          },
        ],
      },
      payment: {
        title: "Порядок оплаты",
        lead: "Оплата Testosterone Saturator проходит онлайн. После успешной оплаты покупка привязывается к email.",
        sections: [
          {
            title: "Цена и способы оплаты",
            items: [
              "Цена для РФ: 499 ₽.",
              "Международная цена: $10.",
              "Доступные способы оплаты: Visa, Mastercard, PayPal, UnionPay, МИР, Google Pay и Apple Pay.",
            ],
          },
          {
            title: "Как оформить покупку",
            items: [
              "Укажите email на странице оплаты.",
              "Выберите подходящий способ оплаты.",
              "После успешной оплаты откройте личный кабинет по тому же email.",
              "В кабинете будут доступны установщики и мануал.",
            ],
          },
          {
            title: "Доставка цифрового товара",
            items: [
              "Товар не доставляется физически.",
              "Ссылки на скачивание становятся доступны в личном кабинете после подтверждения оплаты платежным сервисом.",
            ],
          },
        ],
      },
      refund: {
        title: "Возврат и отмена",
        lead: "Мы помогаем решить технические проблемы с установкой и доступом. Если проблему нельзя исправить, оформляем возврат.",
        sections: [
          {
            title: "Когда возможен возврат",
            items: [
              "Если оплата прошла ошибочно или дублировалась.",
              "Если доступ к личному кабинету или скачиванию не был предоставлен и проблему не удалось устранить.",
              "Если цифровой товар не был скачан, возврат можно запросить в течение 14 дней после оплаты.",
              "Если товар был скачан, возврат рассматривается при подтвержденной технической невозможности использования.",
            ],
          },
          {
            title: "Как запросить возврат",
            items: [
              `Напишите на ${email}.`,
              "Укажите email покупки, дату оплаты, сумму и способ оплаты.",
              "Мы отвечаем по email и при необходимости запрашиваем дополнительные данные для поиска платежа.",
            ],
          },
          {
            title: "Сроки",
            items: [
              "Запрос рассматривается в течение 10 рабочих дней.",
              "Возврат выполняется тем же способом, которым была проведена оплата, если платежный сервис поддерживает такой возврат.",
            ],
          },
        ],
      },
      offer: {
        title: "Оферта / пользовательское соглашение",
        lead: "Покупая Testosterone Saturator, пользователь принимает условия этой оферты.",
        sections: [
          {
            title: "Предмет",
            items: [
              `${seller.nameRu} предоставляет покупателю доступ к цифровому товару Testosterone Saturator 1.0.1.`,
              "Товар представляет собой аудиоплагин и сопутствующие установочные файлы/мануалы.",
            ],
          },
          {
            title: "Лицензия",
            items: [
              "Покупатель получает простую неисключительную лицензию для личного или коммерческого использования в музыкальных проектах.",
              "Запрещено перепродавать, публиковать, распространять установщики, ключи доступа и файлы продукта третьим лицам.",
            ],
          },
          {
            title: "Оплата и доступ",
            items: [
              "Оплата проводится через подключенные платежные сервисы.",
              "Доступ к скачиванию открывается в личном кабинете после подтверждения оплаты.",
              "Покупка привязывается к email, указанному при оплате.",
            ],
          },
          {
            title: "Поддержка",
            items: [
              `Вопросы по установке, оплате и скачиванию принимаются на ${supportEmail}.`,
              "Мы можем выпускать обновления продукта и менять состав файлов без ухудшения уже оплаченного доступа.",
            ],
          },
          {
            title: "Возврат",
            items: [
              "Условия возврата и отмены описаны на странице «Возврат и отмена».",
            ],
          },
          {
            title: "Реквизиты исполнителя",
            items: [
              seller.nameRu,
              `ИНН ${seller.inn}`,
              `ОГРНИП ${seller.ogrnip}`,
              `Email для связи: ${email}`,
            ],
          },
        ],
      },
      privacy: {
        title: "Политика обработки персональных данных",
        lead: "Мы собираем только данные, которые нужны для оплаты, доступа к кабинету, поддержки и скачивания продукта.",
        sections: [
          {
            title: "Оператор персональных данных",
            items: [
              seller.nameRu,
              `ИНН ${seller.inn}`,
              `ОГРНИП ${seller.ogrnip}`,
              `Email для связи: ${email}`,
            ],
          },
          {
            title: "Какие данные обрабатываются",
            items: [
              "Email покупателя.",
              "Информация о статусе покупки: сумма, валюта, номер заказа, платежный провайдер.",
              "Технические cookies для входа в кабинет и доступа к скачиванию.",
            ],
          },
          {
            title: "Для чего используются данные",
            items: [
              "Чтобы привязать покупку к личному кабинету.",
              "Чтобы предоставить ссылки на скачивание.",
              "Чтобы отвечать на обращения поддержки и обрабатывать возвраты.",
            ],
          },
          {
            title: "Платежные данные",
            items: [
              "Мы не храним номера карт и не обрабатываем полные платежные реквизиты.",
              "Платежные данные обрабатываются платежными сервисами Cardlink и Lemon Squeezy.",
            ],
          },
          {
            title: "Хранение и удаление",
            items: [
              `Для вопросов по данным напишите на ${supportEmail}.`,
              "По запросу мы можем уточнить, исправить или удалить данные, если их хранение не требуется для подтверждения покупки, учета платежей и исполнения обязательств.",
            ],
          },
        ],
      },
    },
    en: {
      contacts: {
        title: "Contacts",
        lead: "Contact details for purchases, downloads, support, and refunds.",
        sections: [
          {
            title: "Contact details",
            items: [
              `Seller: ${seller.nameEn}.`,
              `Taxpayer ID: ${seller.inn}.`,
              `State registration number: ${seller.ogrnip}.`,
              `Support email: ${email}.`,
              "Website: https://soundpartners.ru.",
            ],
          },
          {
            title: "Product",
            items: [
              "Testosterone Saturator 1.0.1 is a digital VST3/standalone audio plugin.",
              "Installer access for Windows, macOS, and Linux is unlocked in the account after payment.",
            ],
          },
        ],
      },
      payment: {
        title: "Payment",
        lead: "Testosterone Saturator is paid for online. The purchase is tied to the email used at checkout.",
        sections: [
          {
            title: "Price and payment methods",
            items: [
              "Russian price: 499 ₽.",
              "International price: $10.",
              "Available payment methods: Visa, Mastercard, PayPal, UnionPay, MIR, Google Pay, and Apple Pay.",
            ],
          },
          {
            title: "Purchase flow",
            items: [
              "Enter your email on the payment page.",
              "Choose the suitable payment method.",
              "After successful payment, open the account with the same email.",
              "Installers and the manual will be available there.",
            ],
          },
        ],
      },
      refund: {
        title: "Refunds and cancellation",
        lead: "We help with installation and access issues. If an issue cannot be resolved, we process a refund.",
        sections: [
          {
            title: "Refund cases",
            items: [
              "Duplicate or mistaken payments.",
              "Account/download access was not provided and the issue could not be resolved.",
              "If the digital product was not downloaded, a refund can be requested within 14 days after payment.",
              "If the product was downloaded, refunds are reviewed when a confirmed technical issue prevents use.",
            ],
          },
          {
            title: "How to request a refund",
            items: [
              `Email us at ${email}.`,
              "Include the purchase email, payment date, amount, and payment method.",
            ],
          },
        ],
      },
      offer: {
        title: "Terms / public offer",
        lead: "By purchasing Testosterone Saturator, the user accepts these terms.",
        sections: [
          {
            title: "Subject",
            items: [
              `${seller.nameEn} provides access to the digital product Testosterone Saturator 1.0.1.`,
              "The product includes the audio plugin, installers, and manuals.",
            ],
          },
          {
            title: "License",
            items: [
              "The buyer receives a simple non-exclusive license for personal or commercial music projects.",
              "Resale, publication, or redistribution of installers, access links, and product files is prohibited.",
            ],
          },
          {
            title: "Payment and access",
            items: [
              "Payments are processed by the connected payment providers.",
              "Download access is unlocked in the account after payment confirmation.",
              "The purchase is tied to the email used during checkout.",
            ],
          },
          {
            title: "Seller details",
            items: [
              seller.nameEn,
              `Taxpayer ID ${seller.inn}`,
              `State registration number ${seller.ogrnip}`,
              `Contact email: ${email}`,
            ],
          },
        ],
      },
      privacy: {
        title: "Privacy policy",
        lead: "We collect only the data needed for payment, account access, support, and downloads.",
        sections: [
          {
            title: "Personal data operator",
            items: [
              seller.nameEn,
              `Taxpayer ID ${seller.inn}`,
              `State registration number ${seller.ogrnip}`,
              `Contact email: ${email}`,
            ],
          },
          {
            title: "Data we process",
            items: [
              "Buyer email.",
              "Purchase status: amount, currency, order id, and payment provider.",
              "Technical cookies for account login and download access.",
            ],
          },
          {
            title: "Payment data",
            items: [
              "We do not store card numbers or full payment details.",
              "Payment details are processed by Cardlink and Lemon Squeezy.",
            ],
          },
          {
            title: "Contact",
            items: [
              `For privacy questions, email ${email}.`,
            ],
          },
        ],
      },
    },
  };

  const langPages = pages[L] || pages.ru;
  const page = langPages[pageKey] || langPages.contacts;
  document.documentElement.lang = L === "en" ? "en" : "ru";
  document.title = `${page.title} — soundpartners`;

  const title = document.getElementById("legal-title");
  const lead = document.getElementById("legal-lead");
  const content = document.getElementById("legal-content");
  const back = document.getElementById("legal-back");
  const meta = document.querySelector('meta[name="description"]');

  if (title) title.textContent = page.title;
  if (lead) lead.textContent = page.lead;
  if (meta) meta.setAttribute("content", page.lead);
  if (back) back.textContent = L === "en" ? "← Back" : "← Назад";

  const appendTextWithLinks = (node, text) => {
    const value = String(text || "");
    const re = /([^\s@]+@[^\s@]+\.[^\s@.]+|https:\/\/soundpartners\.ru)/g;
    let last = 0;
    for (const match of value.matchAll(re)) {
      if (match.index > last) node.append(document.createTextNode(value.slice(last, match.index)));
      const a = document.createElement("a");
      a.textContent = match[0];
      a.href = match[0].includes("@") ? `mailto:${match[0]}` : match[0];
      node.append(a);
      last = match.index + match[0].length;
    }
    if (last < value.length) node.append(document.createTextNode(value.slice(last)));
  };

  if (content) {
    content.textContent = "";
    page.sections.forEach((section) => {
      const block = document.createElement("section");
      block.className = "legal-section";
      const h = document.createElement("h2");
      h.textContent = section.title;
      block.append(h);
      const list = document.createElement("ul");
      list.className = "legal-list";
      section.items.forEach((item) => {
        const li = document.createElement("li");
        appendTextWithLinks(li, item);
        list.append(li);
      });
      block.append(list);
      content.append(block);
    });
  }
})();
