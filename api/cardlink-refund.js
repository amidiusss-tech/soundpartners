const {
  decodeCustom,
  json,
  purchaseFromCardlinkBody,
  readBody,
  recordPurchase,
  verifyCardlinkSignature,
} = require("./_shared");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return json(res, 405, { error: "Method not allowed" });
  }

  const body = await readBody(req);
  if (!verifyCardlinkSignature(body)) {
    return json(res, 400, { error: "Invalid signature" });
  }

  const custom = decodeCustom(body.custom || body.Custom);
  try {
    await recordPurchase(purchaseFromCardlinkBody(body, custom), "refunded");
  } catch (error) {
    console.error("Could not record Cardlink refund", error);
    return json(res, 500, { error: "Could not record refund" });
  }

  return json(res, 200, { ok: true });
};
