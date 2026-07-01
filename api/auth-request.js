const { isValidEmail, json, normalizeEmail, normalizeLang, readBody, sendLoginEmail } = require("./_shared");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return json(res, 405, { error: "Method not allowed" });
  }

  const body = await readBody(req);
  const email = normalizeEmail(body.email);
  const lang = normalizeLang(body.lang);
  if (!isValidEmail(email)) {
    return json(res, 400, { error: "Valid email is required" });
  }

  try {
    await sendLoginEmail(req, email, lang);
  } catch (error) {
    console.error("Could not send login email", error);
    return json(res, 503, { error: "Email sender is not configured or temporarily unavailable" });
  }

  return json(res, 200, { ok: true });
};
