const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const PAID_COOKIE_NAME = "ts_paid";
const ACCOUNT_COOKIE_NAME = "ts_account";
const ACCESS_TTL_SECONDS = 7 * 24 * 60 * 60;
const ACCOUNT_TTL_SECONDS = 30 * 24 * 60 * 60;
const MAGIC_LINK_TTL_SECONDS = 20 * 60;
const PRODUCT_SLUG = "testosterone-saturator";

const PRODUCT_FILES = {
  windows: {
    ru: "ts-1.0.1-windows-ru-8f7c2b6a9d.exe",
    en: "ts-1.0.1-windows-en-5e1d9a4c73.exe",
  },
  macos: {
    ru: "ts-1.0.1-macos-ru-b6e4a18f2c.pkg",
    en: "ts-1.0.1-macos-en-91d7c3f8ab.pkg",
  },
  linux: {
    ru: "ts-1.0.1-linux-ru-f3a7d91e65.deb",
    en: "ts-1.0.1-linux-en-0a4e6d8c21.deb",
  },
};

const PRODUCT_CATALOG = {
  [PRODUCT_SLUG]: {
    slug: PRODUCT_SLUG,
    name: "Testosterone Saturator",
    version: "1.0.1",
    platforms: Object.keys(PRODUCT_FILES),
  },
};

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

function redirect(res, location, status) {
  res.statusCode = status || 303;
  res.setHeader("Location", location);
  res.end();
}

function getOrigin(req) {
  if (process.env.SITE_ORIGIN) return process.env.SITE_ORIGIN.replace(/\/+$/, "");
  const proto = req.headers["x-forwarded-proto"] || "https";
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  return `${proto}://${host}`;
}

function normalizeLang(lang) {
  return String(lang || "ru").toLowerCase().slice(0, 2) === "en" ? "en" : "ru";
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

function normalizePlatform(platform) {
  const value = String(platform || "windows").toLowerCase();
  return PRODUCT_FILES[value] ? value : "windows";
}

function normalizeProduct(product) {
  const value = String(product || PRODUCT_SLUG).toLowerCase();
  return PRODUCT_CATALOG[value] ? value : PRODUCT_SLUG;
}

function getCheckoutUrls(req, lang) {
  const origin = getOrigin(req);
  const encodedLang = encodeURIComponent(normalizeLang(lang));
  return {
    successUrl: `${origin}/api/cardlink-success`,
    failUrl: `${origin}/api/cardlink-fail?lang=${encodedLang}`,
    resultUrl: `${origin}/api/cardlink-result`,
    returnUrl: `${origin}/order.html?lang=${encodedLang}`,
  };
}

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;

  const raw = await readRawBody(req);
  if (!raw) return {};

  const contentType = String(req.headers["content-type"] || "");
  if (contentType.includes("application/json")) {
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }

  const params = new URLSearchParams(raw);
  const body = {};
  params.forEach((value, key) => {
    body[key] = value;
  });
  return body;
}

function encodeCustom(data) {
  return Buffer.from(JSON.stringify(data), "utf8").toString("base64url");
}

function decodeCustom(custom) {
  if (!custom) return {};
  try {
    return JSON.parse(Buffer.from(String(custom), "base64url").toString("utf8"));
  } catch {
    try {
      return JSON.parse(String(custom));
    } catch {
      return {};
    }
  }
}

function md5(value) {
  return crypto.createHash("md5").update(value).digest("hex").toUpperCase();
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function verifyCardlinkSignature(body) {
  const token = process.env.CARDLINK_API_TOKEN || "";
  const outSum = body.OutSum || body.out_sum || body.amount;
  const invId = body.InvId || body.inv_id || body.bill_id || body.order_id;
  const signature = body.SignatureValue || body.signature || body.sign;
  if (!token || !outSum || !invId || !signature) return false;
  return safeEqual(String(signature).toUpperCase(), md5(`${outSum}:${invId}:${token}`));
}

function verifyLemonSqueezySignature(rawBody, signature) {
  const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET || "";
  if (!secret || !signature) return false;
  const digest = crypto.createHmac("sha256", secret).update(String(rawBody || ""), "utf8").digest("hex");
  return safeEqual(digest, String(signature));
}

function trimAlert(value, maxLength) {
  const text = String(value == null ? "" : value).trim();
  if (!text) return "";
  if (!Number.isFinite(maxLength) || maxLength <= 0) return text;
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}...` : text;
}

function detectClientIp(req) {
  if (!req || !req.headers) return "";
  const xff = String(req.headers["x-forwarded-for"] || "");
  if (xff) return xff.split(",")[0].trim();
  return String(req.headers["x-real-ip"] || req.socket?.remoteAddress || "").trim();
}

async function sendTelegramAlert(payload) {
  const token = String(process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const chatId = String(process.env.TELEGRAM_CHAT_ID || "").trim();
  if (!token || !chatId) return false;

  const title = trimAlert(payload && payload.title, 220);
  const lines = Array.isArray(payload && payload.lines)
    ? payload.lines.map((line) => trimAlert(line, 300)).filter(Boolean)
    : [];
  const tags = Array.isArray(payload && payload.tags)
    ? payload.tags.map((tag) => trimAlert(tag, 64)).filter(Boolean)
    : [];
  const timestamp = new Date().toISOString();
  const bodyLines = [];
  bodyLines.push(title || "Payment alert");
  if (tags.length) bodyLines.push(`Tags: ${tags.join(", ")}`);
  bodyLines.push(...lines);
  bodyLines.push(`Time: ${timestamp}`);
  const text = trimAlert(bodyLines.join("\n"), 3900);

  const requestBody = {
    chat_id: chatId,
    text,
    disable_web_page_preview: true,
  };
  const threadId = String(process.env.TELEGRAM_ALERT_THREAD_ID || "").trim();
  if (threadId) requestBody.message_thread_id = Number(threadId);

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function sendSupportTelegramAlert(payload) {
  const token = String(process.env.SUPPORT_TELEGRAM_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const chatId = String(process.env.SUPPORT_TELEGRAM_CHAT_ID || "").trim();
  if (!token || !chatId) return false;

  const title = trimAlert(payload && payload.title, 220);
  const lines = Array.isArray(payload && payload.lines)
    ? payload.lines.map((line) => trimAlert(line, 300)).filter(Boolean)
    : [];
  const tags = Array.isArray(payload && payload.tags)
    ? payload.tags.map((tag) => trimAlert(tag, 64)).filter(Boolean)
    : [];
  const timestamp = new Date().toISOString();
  const bodyLines = [];
  bodyLines.push(title || "Support alert");
  if (tags.length) bodyLines.push(`Tags: ${tags.join(", ")}`);
  bodyLines.push(...lines);
  bodyLines.push(`Time: ${timestamp}`);
  const text = trimAlert(bodyLines.join("\n"), 3900);

  try {
    const requestBody = {
      chat_id: chatId,
      text,
      disable_web_page_preview: true,
    };
    const threadId = String(process.env.SUPPORT_TELEGRAM_THREAD_ID || "").trim();
    if (threadId) requestBody.message_thread_id = Number(threadId);

    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });
    return response.ok;
  } catch {
    return false;
  }
}

function accessSecret() {
  return process.env.DOWNLOAD_SECRET || process.env.CARDLINK_API_TOKEN || "dev-download-secret";
}

function signAccess(payload) {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", accessSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function verifyAccess(token) {
  const parts = String(token || "").split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto.createHmac("sha256", accessSecret()).update(body).digest("base64url");
  if (!safeEqual(sig, expected)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!payload || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function appendSetCookie(res, value) {
  const current = res.getHeader("Set-Cookie");
  if (!current) {
    res.setHeader("Set-Cookie", value);
  } else if (Array.isArray(current)) {
    res.setHeader("Set-Cookie", current.concat(value));
  } else {
    res.setHeader("Set-Cookie", [current, value]);
  }
}

function setPaidCookie(res, payload) {
  const token = signAccess({
    paid: true,
    orderId: payload.orderId || "",
    email: normalizeEmail(payload.email),
    lang: normalizeLang(payload.lang),
    exp: Date.now() + ACCESS_TTL_SECONDS * 1000,
  });
  const secure = process.env.VERCEL ? "; Secure" : "";
  appendSetCookie(res, `${PAID_COOKIE_NAME}=${token}; Path=/; Max-Age=${ACCESS_TTL_SECONDS}; HttpOnly; SameSite=Lax${secure}`);
}

function setAccountCookie(res, payload) {
  const token = signAccess({
    account: true,
    email: normalizeEmail(payload.email),
    lang: normalizeLang(payload.lang),
    exp: Date.now() + ACCOUNT_TTL_SECONDS * 1000,
  });
  const secure = process.env.VERCEL ? "; Secure" : "";
  appendSetCookie(res, `${ACCOUNT_COOKIE_NAME}=${token}; Path=/; Max-Age=${ACCOUNT_TTL_SECONDS}; HttpOnly; SameSite=Lax${secure}`);
}

function clearAccountCookie(res) {
  const secure = process.env.VERCEL ? "; Secure" : "";
  appendSetCookie(res, `${ACCOUNT_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure}`);
}

function getCookie(req, name) {
  const cookie = String(req.headers.cookie || "");
  const parts = cookie.split(";").map((part) => part.trim());
  for (const part of parts) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    if (part.slice(0, index) === name) return decodeURIComponent(part.slice(index + 1));
  }
  return "";
}

function getAccess(req) {
  return verifyAccess(getCookie(req, PAID_COOKIE_NAME));
}

function getAccount(req) {
  const payload = verifyAccess(getCookie(req, ACCOUNT_COOKIE_NAME));
  if (!payload || payload.account !== true || !isValidEmail(payload.email)) return null;
  return {
    email: normalizeEmail(payload.email),
    lang: normalizeLang(payload.lang),
  };
}

function createMagicToken(email, lang) {
  return signAccess({
    login: true,
    email: normalizeEmail(email),
    lang: normalizeLang(lang),
    exp: Date.now() + MAGIC_LINK_TTL_SECONDS * 1000,
  });
}

function verifyMagicToken(token) {
  const payload = verifyAccess(token);
  if (!payload || payload.login !== true || !isValidEmail(payload.email)) return null;
  return {
    email: normalizeEmail(payload.email),
    lang: normalizeLang(payload.lang),
  };
}

function getReleasePath(platform, lang) {
  const safePlatform = normalizePlatform(platform);
  const safeLang = normalizeLang(lang);
  const fileName = PRODUCT_FILES[safePlatform][safeLang] || PRODUCT_FILES[safePlatform].ru;
  return {
    fileName,
    absolutePath: path.join(process.cwd(), "releases", fileName),
  };
}

function supabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase is not configured");
  return {
    url: url.replace(/\/+$/, ""),
    key,
  };
}

async function supabaseRequest(endpoint, options) {
  const cfg = supabaseConfig();
  const headers = Object.assign(
    {
      apikey: cfg.key,
      Authorization: `Bearer ${cfg.key}`,
      "Content-Type": "application/json",
      "User-Agent": "soundpartners-server",
    },
    (options && options.headers) || {},
  );

  const response = await fetch(`${cfg.url}/rest/v1/${endpoint}`, {
    method: (options && options.method) || "GET",
    headers,
    body: options && options.body ? JSON.stringify(options.body) : undefined,
  });
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!response.ok) {
    const message = data && data.message ? data.message : `Supabase request failed: ${response.status}`;
    throw new Error(message);
  }
  return data;
}

async function getPaidPurchases(email) {
  const params = new URLSearchParams();
  params.set("email", `eq.${normalizeEmail(email)}`);
  params.set("status", "eq.paid");
  params.set("select", "product_slug,product_name,version,purchased_at,provider_order_id");
  params.set("order", "purchased_at.desc");
  const rows = await supabaseRequest(`purchases?${params.toString()}`);
  return Array.isArray(rows) ? rows : [];
}

async function hasPaidPurchase(email, productSlug) {
  const params = new URLSearchParams();
  params.set("email", `eq.${normalizeEmail(email)}`);
  params.set("product_slug", `eq.${normalizeProduct(productSlug)}`);
  params.set("status", "eq.paid");
  params.set("select", "id");
  params.set("limit", "1");
  const rows = await supabaseRequest(`purchases?${params.toString()}`);
  return Array.isArray(rows) && rows.length > 0;
}

async function getPurchaseStats(fromIso, toIso) {
  const from = String(fromIso || "").trim();
  const to = String(toIso || "").trim();
  if (!from || !to) throw new Error("fromIso and toIso are required");

  const params = new URLSearchParams();
  params.set("select", "provider,status,purchased_at,bill_id,provider_order_id");
  params.set("and", `(purchased_at.gte.${from},purchased_at.lt.${to})`);
  params.set("order", "purchased_at.asc");
  const rows = await supabaseRequest(`purchases?${params.toString()}`);
  const list = Array.isArray(rows) ? rows : [];

  const summary = {
    total: list.length,
    uniqueTotal: 0,
    uniquePaid: 0,
    uniqueFailed: 0,
    uniqueRefunded: 0,
    byStatus: {},
    byProvider: {},
    byProviderStatus: {},
  };
  const uniqueByEvent = new Set();
  const uniqueByStatus = {
    paid: new Set(),
    failed: new Set(),
    refunded: new Set(),
  };

  const makeEventKey = (item) => {
    const provider = String(item.provider || "unknown");
    const status = String(item.status || "unknown");
    const bill = String(item.bill_id || "").trim();
    const order = String(item.provider_order_id || "").trim();
    const stableId = bill || order;
    if (stableId) return `${provider}:${status}:${stableId}`;
    const fallbackTs = String(item.purchased_at || "").trim();
    return `${provider}:${status}:fallback:${fallbackTs || "unknown"}`;
  };

  const makeStatusKey = (item) => {
    const provider = String(item.provider || "unknown");
    const bill = String(item.bill_id || "").trim();
    const order = String(item.provider_order_id || "").trim();
    const stableId = bill || order;
    if (stableId) return `${provider}:${stableId}`;
    const fallbackTs = String(item.purchased_at || "").trim();
    return `${provider}:fallback:${fallbackTs || "unknown"}`;
  };

  list.forEach((item) => {
    const status = String(item.status || "unknown");
    const provider = String(item.provider || "unknown");
    const providerStatusKey = `${provider}:${status}`;
    const eventKey = makeEventKey(item);
    const statusKey = makeStatusKey(item);

    summary.byStatus[status] = (summary.byStatus[status] || 0) + 1;
    summary.byProvider[provider] = (summary.byProvider[provider] || 0) + 1;
    summary.byProviderStatus[providerStatusKey] = (summary.byProviderStatus[providerStatusKey] || 0) + 1;

    uniqueByEvent.add(eventKey);
    if (status === "paid") uniqueByStatus.paid.add(statusKey);
    if (status === "failed") uniqueByStatus.failed.add(statusKey);
    if (status === "refunded") uniqueByStatus.refunded.add(statusKey);
  });

  summary.uniqueTotal = uniqueByEvent.size;
  summary.uniquePaid = uniqueByStatus.paid.size;
  summary.uniqueFailed = uniqueByStatus.failed.size;
  summary.uniqueRefunded = uniqueByStatus.refunded.size;

  return summary;
}

async function recordPurchase(payload, status) {
  const email = normalizeEmail(payload.email);
  if (!isValidEmail(email)) throw new Error("Purchase email is missing");

  const purchaseStatus = String(status || "paid");
  const product = PRODUCT_CATALOG[PRODUCT_SLUG];
  const row = {
    email,
    product_slug: PRODUCT_SLUG,
    product_name: product.name,
    version: product.version,
    provider: String(payload.provider || "cardlink"),
    provider_order_id: String(payload.orderId || payload.billId || ""),
    bill_id: String(payload.billId || ""),
    status: purchaseStatus,
    amount: String(payload.amount || (payload.provider === "lemonsqueezy" ? "700" : process.env.CARDLINK_AMOUNT || "499")),
    currency: String(payload.currency || (payload.provider === "lemonsqueezy" ? "USD" : process.env.CARDLINK_CURRENCY || "RUB")),
    raw_payload: payload.raw || {},
  };

  await supabaseRequest("purchases?on_conflict=provider,provider_order_id", {
    method: "POST",
    headers: {
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: row,
  });
  return row;
}

function purchaseFromCardlinkBody(body, custom) {
  return {
    provider: "cardlink",
    email: normalizeEmail(custom.email || body.Email || body.email || body.payer_email),
    orderId: body.InvId || body.inv_id || body.order_id || body.provider_order_id,
    billId: body.bill_id || body.BillId || body.InvId || body.inv_id,
    amount: body.OutSum || body.out_sum || body.amount,
    currency: body.Currency || body.currency || process.env.CARDLINK_CURRENCY || "RUB",
    lang: normalizeLang(custom.lang),
    raw: body,
  };
}

function purchaseFromLemonSqueezyWebhook(event) {
  const data = event && event.data ? event.data : {};
  const attributes = data.attributes || {};
  const custom = (event.meta && event.meta.custom_data) || {};
  return {
    provider: "lemonsqueezy",
    email: normalizeEmail(custom.email || attributes.user_email || attributes.customer_email || attributes.email),
    orderId: attributes.identifier || data.id || attributes.order_number,
    billId: data.id || attributes.identifier || attributes.order_number,
    amount: attributes.total || attributes.total_usd || "",
    currency: attributes.currency || "USD",
    lang: normalizeLang(custom.lang),
    raw: event,
  };
}

async function sendLoginEmail(req, email, lang) {
  const smtpHost = process.env.SMTP_HOST || "smtp.yandex.com";
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpUser = process.env.SMTP_USER || "soundpartners@yandex.com";
  const smtpPass = process.env.SMTP_PASS;
  const from = process.env.MAIL_FROM || "soundpartners <soundpartners@yandex.com>";
  if (!smtpPass) throw new Error("SMTP_PASS is not configured");

  const safeLang = normalizeLang(lang);
  const origin = getOrigin(req);
  const token = createMagicToken(email, safeLang);
  const url = `${origin}/api/auth-verify?token=${encodeURIComponent(token)}`;
  const subject = safeLang === "en" ? "Your soundpartners login link" : "Ссылка входа в soundpartners";
  const text =
    safeLang === "en"
      ? `Open this link to enter your account and download your plugins:\n${url}\n\nThe link works for 20 minutes.`
      : `Открой эту ссылку, чтобы войти в кабинет и скачать свои плагины:\n${url}\n\nСсылка работает 20 минут.`;
  const html =
    safeLang === "en"
      ? `<p>Open this link to enter your account and download your plugins:</p><p><a href="${url}">${url}</a></p><p>The link works for 20 minutes.</p>`
      : `<p>Открой эту ссылку, чтобы войти в кабинет и скачать свои плагины:</p><p><a href="${url}">${url}</a></p><p>Ссылка работает 20 минут.</p>`;

  await sendSmtpMail({
    host: smtpHost,
    port: smtpPort,
    user: smtpUser,
    pass: smtpPass,
    from,
    to: normalizeEmail(email),
    subject,
    text,
    html,
  });
}

function encodeHeader(value) {
  return `=?UTF-8?B?${Buffer.from(String(value), "utf8").toString("base64")}?=`;
}

function dotStuff(value) {
  return String(value).replace(/\r?\n/g, "\r\n").replace(/^\./gm, "..");
}

function multipartBoundary() {
  return `soundpartners-${crypto.randomBytes(12).toString("hex")}`;
}

function buildMessage({ from, to, subject, text, html }) {
  const boundary = multipartBoundary();
  const date = new Date().toUTCString();
  return [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${encodeHeader(subject)}`,
    `Date: ${date}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: 8bit",
    "",
    dotStuff(text),
    "",
    `--${boundary}`,
    "Content-Type: text/html; charset=utf-8",
    "Content-Transfer-Encoding: 8bit",
    "",
    dotStuff(html),
    "",
    `--${boundary}--`,
    "",
  ].join("\r\n");
}

function smtpRead(socket) {
  return new Promise((resolve, reject) => {
    let buffer = "";
    const onData = (chunk) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split(/\r?\n/).filter(Boolean);
      const last = lines[lines.length - 1] || "";
      if (/^\d{3}\s/.test(last)) {
        cleanup();
        resolve(buffer);
      }
    };
    const onError = (error) => {
      cleanup();
      reject(error);
    };
    const cleanup = () => {
      socket.off("data", onData);
      socket.off("error", onError);
    };
    socket.on("data", onData);
    socket.on("error", onError);
  });
}

async function smtpCommand(socket, command, expected) {
  socket.write(`${command}\r\n`);
  const response = await smtpRead(socket);
  const code = Number(response.slice(0, 3));
  if (!expected.includes(code)) {
    throw new Error(`SMTP command failed: ${code}`);
  }
  return response;
}

async function sendSmtpMail({ host, port, user, pass, from, to, subject, text, html }) {
  const tls = require("tls");
  const socket = tls.connect({
    host,
    port,
    servername: host,
    rejectUnauthorized: true,
  });
  socket.setTimeout(15000);

  await new Promise((resolve, reject) => {
    socket.once("secureConnect", resolve);
    socket.once("error", reject);
    socket.once("timeout", () => reject(new Error("SMTP connection timeout")));
  });

  try {
    let response = await smtpRead(socket);
    if (!response.startsWith("220")) throw new Error("SMTP greeting failed");

    await smtpCommand(socket, "EHLO soundpartners", [250]);
    await smtpCommand(socket, "AUTH LOGIN", [334]);
    await smtpCommand(socket, Buffer.from(user, "utf8").toString("base64"), [334]);
    await smtpCommand(socket, Buffer.from(pass, "utf8").toString("base64"), [235]);
    await smtpCommand(socket, `MAIL FROM:<${user}>`, [250]);
    await smtpCommand(socket, `RCPT TO:<${to}>`, [250, 251]);
    await smtpCommand(socket, "DATA", [354]);
    socket.write(`${buildMessage({ from, to, subject, text, html })}\r\n.\r\n`);
    response = await smtpRead(socket);
    if (!response.startsWith("250")) throw new Error("SMTP DATA failed");
    await smtpCommand(socket, "QUIT", [221, 250]);
  } finally {
    socket.end();
  }
}

module.exports = {
  PRODUCT_FILES,
  PRODUCT_CATALOG,
  PRODUCT_SLUG,
  json,
  redirect,
  getOrigin,
  normalizeLang,
  normalizeEmail,
  isValidEmail,
  normalizePlatform,
  normalizeProduct,
  getCheckoutUrls,
  readRawBody,
  readBody,
  encodeCustom,
  decodeCustom,
  verifyCardlinkSignature,
  verifyLemonSqueezySignature,
  sendTelegramAlert,
  sendSupportTelegramAlert,
  detectClientIp,
  setPaidCookie,
  setAccountCookie,
  clearAccountCookie,
  getAccess,
  getAccount,
  createMagicToken,
  verifyMagicToken,
  getReleasePath,
  getPaidPurchases,
  hasPaidPurchase,
  getPurchaseStats,
  recordPurchase,
  purchaseFromCardlinkBody,
  purchaseFromLemonSqueezyWebhook,
  sendLoginEmail,
  fs,
};
