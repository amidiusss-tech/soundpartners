const {
  json,
  getCheckoutUrls,
  isValidEmail,
  normalizeLang,
  normalizeEmail,
  readBody,
  encodeCustom,
  sendTelegramAlert,
  detectClientIp,
} = require("./_shared");

function cleanText(value, limit = 500) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, limit);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return json(res, 405, { error: "Method not allowed" });
  }

  const body = await readBody(req);
  if (body.event === "boosty_click") {
    const email = normalizeEmail(body.email);
    const lang = normalizeLang(body.lang);
    await sendTelegramAlert({
      title: "Boosty checkout click",
      tags: ["boosty", "checkout", "click"],
      lines: [
        `lang=${lang}`,
        `email=${isValidEmail(email) ? email : "-"}`,
        `page=${cleanText(body.page) || "-"}`,
        `target=${cleanText(body.targetUrl) || "-"}`,
        `referrer=${cleanText(body.referrer) || "-"}`,
        `ip=${detectClientIp(req) || "-"}`,
      ],
    });
    return json(res, 200, { ok: true });
  }

  const apiToken = process.env.CARDLINK_API_TOKEN;
  const shopId = process.env.CARDLINK_SHOP_ID;
  if (!apiToken || !shopId) {
    await sendTelegramAlert({
      title: "Cardlink create failed: env is missing",
      tags: ["cardlink", "create", "env"],
      lines: [
        `hasToken=${Boolean(apiToken)} hasShopId=${Boolean(shopId)}`,
        `ip=${detectClientIp(req) || "-"}`,
      ],
    });
    return json(res, 503, {
      error: "Cardlink is not configured yet. Add CARDLINK_API_TOKEN and CARDLINK_SHOP_ID on Vercel.",
    });
  }

  const email = normalizeEmail(body.email);
  const lang = normalizeLang(body.lang);
  if (!isValidEmail(email)) {
    return json(res, 400, { error: "Valid email is required" });
  }

  const amount = process.env.CARDLINK_AMOUNT || "499";
  const currency = process.env.CARDLINK_CURRENCY || "RUB";
  const orderId = `ts-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const urls = getCheckoutUrls(req, lang);
  const custom = encodeCustom({
    email,
    lang,
    product: "testosterone-saturator",
  });

  const params = new URLSearchParams();
  params.set("amount", amount);
  params.set("order_id", orderId);
  params.set("description", "Testosterone Saturator 1.0.1");
  params.set("type", "normal");
  params.set("shop_id", shopId);
  params.set("currency_in", currency);
  params.set("custom", custom);
  params.set("payer_pays_commission", process.env.CARDLINK_PAYER_PAYS_COMMISSION || "1");
  params.set("payer_email", email);
  params.set("name", "Testosterone Saturator");
  params.set("ttl", process.env.CARDLINK_TTL || "3600");
  params.set("return_url", urls.returnUrl);
  params.set("success_url", urls.successUrl);
  params.set("fail_url", urls.failUrl);
  params.set("locale", lang);
  params.set("request_fields[email]", "1");
  params.set("items[0][name]", "Testosterone Saturator 1.0.1");
  params.set("items[0][price]", amount);
  params.set("items[0][quantity]", "1");
  params.set("items[0][category]", "digital");

  let response;
  let data;
  try {
    response = await fetch("https://cardlink.link/api/v1/bill/create", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params,
    });
    data = await response.json();
  } catch (error) {
    await sendTelegramAlert({
      title: "Cardlink create failed: request error",
      tags: ["cardlink", "create", "network"],
      lines: [
        `shop_id=${shopId}`,
        `email=${email}`,
        `ip=${detectClientIp(req) || "-"}`,
        `error=${error && error.message ? error.message : "request failed"}`,
      ],
    });
    return json(res, 502, { error: "Cardlink request failed" });
  }

  const ok = response.ok && (data.success === true || data.success === "true");
  const paymentUrl = data.link_page_url || data.link_url;
  if (!ok || !paymentUrl) {
    await sendTelegramAlert({
      title: "Cardlink create failed: invalid provider response",
      tags: ["cardlink", "create", "provider_error"],
      lines: [
        `shop_id=${shopId}`,
        `email=${email}`,
        `order_id=${orderId}`,
        `provider_message=${(data && (data.message || data.error)) || "-"}`,
      ],
    });
    return json(res, 502, {
      error: data.message || data.error || "Cardlink did not create a payment link",
      details: data,
    });
  }

  return json(res, 200, {
    paymentUrl,
    billId: data.bill_id,
    orderId,
  });
};
