const { clearAccountCookie, json, normalizeLang, redirect } = require("./_shared");

module.exports = async function handler(req, res) {
  clearAccountCookie(res);
  const lang = normalizeLang(req.query && req.query.lang);
  if (req.method === "POST") {
    return json(res, 200, { ok: true });
  }
  return redirect(res, `/login.html?lang=${lang}&logout=1`);
};
