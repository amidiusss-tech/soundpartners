const {
  json,
  purchaseFromLemonSqueezyWebhook,
  readRawBody,
  recordPurchase,
  verifyLemonSqueezySignature,
  sendTelegramAlert,
  detectClientIp,
} = require("./_shared");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return json(res, 405, { error: "Method not allowed" });
  }

  const rawBody = await readRawBody(req);
  const signature = req.headers["x-signature"];
  if (!verifyLemonSqueezySignature(rawBody, signature)) {
    await sendTelegramAlert({
      title: "Lemon webhook rejected: invalid signature",
      tags: ["lemonsqueezy", "webhook", "signature"],
      lines: [
        `event=${String(req.headers["x-event-name"] || "-")}`,
        `ip=${detectClientIp(req) || "-"}`,
      ],
    });
    return json(res, 400, { error: "Invalid signature" });
  }

  let event;
  try {
    event = JSON.parse(rawBody || "{}");
  } catch {
    return json(res, 400, { error: "Invalid JSON" });
  }

  const eventName = String(req.headers["x-event-name"] || (event.meta && event.meta.event_name) || "");
  if (eventName !== "order_created" && eventName !== "order_refunded") {
    return json(res, 200, { ok: true, ignored: eventName || "unknown" });
  }

  const status = eventName === "order_refunded" ? "refunded" : "paid";
  const purchase = purchaseFromLemonSqueezyWebhook(event);
  try {
    await recordPurchase(purchase, status);
  } catch (error) {
    console.error("Could not record Lemon Squeezy purchase", error);
    await sendTelegramAlert({
      title: "Lemon webhook failed: purchase not recorded",
      tags: ["lemonsqueezy", "webhook", "db_error"],
      lines: [
        `event=${eventName || "-"}`,
        `order_id=${(event.data && event.data.id) || "-"}`,
        `error=${error && error.message ? error.message : "record failed"}`,
      ],
    });
    return json(res, 500, { error: "Could not record purchase" });
  }

  await sendTelegramAlert({
    title: status === "refunded" ? "Payment refunded" : "Payment success",
    tags: ["lemonsqueezy", status],
    lines: [
      `order_id=${purchase.orderId || "-"}`,
      `bill_id=${purchase.billId || "-"}`,
      `email=${purchase.email || "-"}`,
      `amount=${purchase.amount || "-"} ${purchase.currency || ""}`.trim(),
    ],
  });

  return json(res, 200, { ok: true });
};
