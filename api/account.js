const {
  PRODUCT_CATALOG,
  PRODUCT_SLUG,
  getAccess,
  getAccount,
  getPaidPurchases,
  json,
} = require("./_shared");

module.exports = async function handler(req, res) {
  const account = getAccount(req);
  if (!account) {
    return json(res, 401, { error: "Not signed in" });
  }

  let purchases = [];
  try {
    purchases = await getPaidPurchases(account.email);
  } catch (error) {
    if (!String(error && error.message).includes("Supabase is not configured")) {
      console.error("Could not load account purchases", error);
      return json(res, 503, { error: "Account is temporarily unavailable" });
    }
  }

  const owned = purchases.map((purchase) => {
    const product = PRODUCT_CATALOG[purchase.product_slug] || {
      slug: purchase.product_slug,
      name: purchase.product_name,
      version: purchase.version,
      platforms: [],
    };
    return {
      slug: product.slug,
      name: product.name,
      version: purchase.version || product.version,
      purchasedAt: purchase.purchased_at,
      platforms: product.platforms,
    };
  });

  const access = getAccess(req);
  if (access && access.paid === true && !owned.some((product) => product.slug === PRODUCT_SLUG)) {
    const product = PRODUCT_CATALOG[PRODUCT_SLUG];
    owned.unshift({
      slug: product.slug,
      name: product.name,
      version: product.version,
      purchasedAt: null,
      platforms: product.platforms,
    });
  }

  return json(res, 200, {
    email: account.email,
    products: owned,
  });
};
