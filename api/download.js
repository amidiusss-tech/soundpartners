const {
  fs,
  getAccount,
  getAccess,
  getReleasePath,
  hasPaidPurchase,
  normalizeLang,
  normalizePlatform,
  normalizeProduct,
  redirect,
} = require("./_shared");

module.exports = async function handler(req, res) {
  const query = req.query || {};
  const product = normalizeProduct(query.product);
  const access = getAccess(req);
  const account = getAccount(req);
  let allowed = Boolean(access && access.paid === true);

  if (!allowed && account) {
    try {
      allowed = await hasPaidPurchase(account.email, product);
    } catch (error) {
      console.error("Could not check purchase", error);
      res.statusCode = 503;
      return res.end("Account downloads are temporarily unavailable");
    }
  }

  if (!allowed) {
    return redirect(res, "/login.html?download=required");
  }

  const platform = normalizePlatform(query.platform);
  const lang = normalizeLang(query.lang || (account && account.lang) || (access && access.lang));
  const release = getReleasePath(platform, lang);

  if (!fs.existsSync(release.absolutePath)) {
    res.statusCode = 404;
    return res.end("Installer not found");
  }

  res.setHeader("Cache-Control", "private, no-store");
  return redirect(res, `/releases/${encodeURIComponent(release.fileName)}`, 302);
};
