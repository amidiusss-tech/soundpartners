const {
  decodeCustom,
  json,
  purchaseFromCardlinkBody,
  readBody,
  recordPurchase,
  verifyCardlinkSignature,
  sendTelegramAlert,
  detectClientIp,
} = require("./_shared");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return json(res, 405, { error: "Method not allowed" });
  }

  const body = await readBody(req);
  if (!verifyCardlinkSignature(body)) {
    await sendTelegramAlert({
      title: "Cardlink result rejected: invalid signature",
      tags: ["cardlink", "result", "signature"],
      lines: [
        `inv_id=${body.InvId || body.inv_id || body.order_id || "-"}`,
        `out_sum=${body.OutSum || body.out_sum || body.amount || "-"}`,
        `ip=${detectClientIp(req) || "-"}`,
      ],
    });
    return json(res, 400, { error: "Invalid signature" });
  }

  const custom = decodeCustom(body.custom || body.Custom);
  try {
    await recordPurchase(purchaseFromCardlinkBody(body, custom));
  } catch (error) {
    console.error("Could not record Cardlink result", error);
    await sendTelegramAlert({
      title: "Cardlink result failed: purchase not recorded",
      tags: ["cardlink", "result", "db_error"],
      lines: [
        `inv_id=${body.InvId || body.inv_id || body.order_id || "-"}`,
        `email=${custom.email || body.Email || body.email || body.payer_email || "-"}`,
        `error=${error && error.message ? error.message : "record failed"}`,
      ],
    });
    return json(res, 500, { error: "Could not record purchase" });
  }

  return json(res, 200, { ok: true });
};
