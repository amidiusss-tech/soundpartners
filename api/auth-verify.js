const { redirect, setAccountCookie, verifyMagicToken } = require("./_shared");

module.exports = async function handler(req, res) {
  const token = req.query && req.query.token;
  const account = verifyMagicToken(token);
  if (!account) {
    return redirect(res, "/login.html?login=expired");
  }

  setAccountCookie(res, account);
  return redirect(res, `/account.html?lang=${account.lang}&login=1`);
};
