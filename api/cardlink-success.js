const {
  decodeCustom,
  purchaseFromCardlinkBody,
  redirect,
  readBody,
  recordPurchase,
  setAccountCookie,
  setPaidCookie,
  normalizeLang,
  verifyCardlinkSignature,
  sendTelegramAlert,
  detectClientIp,
} = require("./_shared");

module.exports = async function handler(req, res) {
  const body = await readBody(req);
  const custom = decodeCustom(body.custom || body.Custom);
  const lang = normalizeLang(custom.lang || (req.query && req.query.lang));

  if (!verifyCardlinkSignature(body)) {
    await sendTelegramAlert({
      title: "Cardlink success callback rejected",
      tags: ["cardlink", "success", "signature"],
      lines: [
        `inv_id=${body.InvId || body.inv_id || body.order_id || "-"}`,
        `out_sum=${body.OutSum || body.out_sum || body.amount || "-"}`,
        `ip=${detectClientIp(req) || "-"}`,
      ],
    });
    return redirect(res, `/order.html?lang=${lang}&payment=failed&reason=signature`);
  }

  const purchase = purchaseFromCardlinkBody(body, custom);
  purchase.lang = lang;

  try {
    await recordPurchase(purchase);
  } catch (error) {
    console.error("Could not record Cardlink purchase", error);
    await sendTelegramAlert({
      title: "Cardlink success callback: db write failed",
      tags: ["cardlink", "success", "db_error"],
      lines: [
        `order_id=${purchase.orderId || "-"}`,
        `email=${purchase.email || "-"}`,
        `error=${error && error.message ? error.message : "record failed"}`,
      ],
    });
  }

  setPaidCookie(res, purchase);
  setAccountCookie(res, purchase);
  await sendTelegramAlert({
    title: "Payment success",
    tags: ["cardlink", "success"],
    lines: [
      `order_id=${purchase.orderId || "-"}`,
      `bill_id=${purchase.billId || "-"}`,
      `email=${purchase.email || "-"}`,
      `amount=${purchase.amount || "-"} ${purchase.currency || ""}`.trim(),
    ],
  });

  return redirect(res, `/account.html?lang=${lang}&paid=1`);
};
