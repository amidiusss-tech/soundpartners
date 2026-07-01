const {
  decodeCustom,
  normalizeLang,
  readBody,
  redirect,
  sendTelegramAlert,
  detectClientIp,
  purchaseFromCardlinkBody,
  recordPurchase,
  verifyCardlinkSignature,
} = require("./_shared");

module.exports = async function handler(req, res) {
  const body = req.method === "POST" ? await readBody(req) : {};
  const custom = decodeCustom(body.custom || body.Custom);
  const lang = normalizeLang(custom.lang || (req.query && req.query.lang));
  if (req.method === "POST" && verifyCardlinkSignature(body)) {
    try {
      await recordPurchase(purchaseFromCardlinkBody(body, custom), "failed");
    } catch (error) {
      await sendTelegramAlert({
        title: "Cardlink fail callback: db write failed",
        tags: ["cardlink", "fail", "db_error"],
        lines: [
          `inv_id=${body.InvId || body.inv_id || body.order_id || "-"}`,
          `error=${error && error.message ? error.message : "record failed"}`,
        ],
      });
    }
  }
  await sendTelegramAlert({
    title: "Payment failed",
    tags: ["cardlink", "fail"],
    lines: [
      `inv_id=${body.InvId || body.inv_id || body.order_id || "-"}`,
      `email=${custom.email || body.Email || body.email || body.payer_email || "-"}`,
      `out_sum=${body.OutSum || body.out_sum || body.amount || "-"}`,
      `ip=${detectClientIp(req) || "-"}`,
    ],
  });
  return redirect(res, `/order.html?lang=${lang}&payment=failed`);
};
