const {
  json,
  getPurchaseStats,
  sendTelegramAlert,
  sendSupportTelegramAlert,
} = require("./_shared");

function envBool(name, fallback) {
  const raw = String(process.env[name] == null ? "" : process.env[name]).trim().toLowerCase();
  if (!raw) return fallback;
  return raw === "1" || raw === "true" || raw === "yes";
}

function dayWindowUtc(dayMode) {
  const now = new Date();
  const startToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const useYesterday = String(dayMode || "").toLowerCase() === "yesterday";
  const start = useYesterday ? new Date(startToday.getTime() - 24 * 60 * 60 * 1000) : startToday;
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return {
    fromIso: start.toISOString(),
    toIso: end.toISOString(),
    label: useYesterday ? "yesterday_utc" : "today_utc",
  };
}

function dayWindowByOffsetMinutes(offsetMinutes, dayMode) {
  const offsetMs = Number(offsetMinutes || 0) * 60 * 1000;
  const now = new Date();
  const shiftedNow = new Date(now.getTime() + offsetMs);
  const shiftedStartToday = new Date(
    Date.UTC(shiftedNow.getUTCFullYear(), shiftedNow.getUTCMonth(), shiftedNow.getUTCDate()),
  );
  const useYesterday = String(dayMode || "").toLowerCase().includes("yesterday");
  const shiftedStart = useYesterday
    ? new Date(shiftedStartToday.getTime() - 24 * 60 * 60 * 1000)
    : shiftedStartToday;
  const shiftedEnd = new Date(shiftedStart.getTime() + 24 * 60 * 60 * 1000);
  const start = new Date(shiftedStart.getTime() - offsetMs);
  const end = new Date(shiftedEnd.getTime() - offsetMs);
  return {
    fromIso: start.toISOString(),
    toIso: end.toISOString(),
  };
}

function resolveWindow(dayMode) {
  const mode = String(dayMode || "").toLowerCase();
  if (mode === "today_msk" || mode === "yesterday_msk") {
    const range = dayWindowByOffsetMinutes(180, mode);
    return {
      fromIso: range.fromIso,
      toIso: range.toIso,
      label: mode,
    };
  }
  return dayWindowUtc(mode);
}

function isAuthorizedCronRequest(req) {
  const cronSecret = String(process.env.CRON_SECRET || "").trim();
  const authHeader = String(req.headers.authorization || "").trim();
  const userAgent = String(req.headers["user-agent"] || "");

  return String(req.headers["x-vercel-cron"] || "") === "1"
    || (Boolean(cronSecret) && authHeader === `Bearer ${cronSecret}`)
    || /vercel-cron\/1\.0/i.test(userAgent);
}

function supportImapConfig() {
  const host = String(process.env.SUPPORT_IMAP_HOST || "imap.mail.ru").trim();
  const port = Number(process.env.SUPPORT_IMAP_PORT || 993);
  const secure = envBool("SUPPORT_IMAP_SECURE", true);
  const user = String(process.env.SUPPORT_IMAP_USER || process.env.SUPPORT_EMAIL || "").trim();
  const pass = String(process.env.SUPPORT_IMAP_PASS || "").trim();
  const mailbox = String(process.env.SUPPORT_IMAP_MAILBOX || "INBOX").trim();
  const maxMessages = Math.min(Math.max(Number(process.env.SUPPORT_IMAP_MAX_MESSAGES || 20), 1), 100);
  if (!host || !user || !pass) {
    throw new Error("Support IMAP env is incomplete");
  }
  return { host, port, secure, user, pass, mailbox, maxMessages };
}

function formatAddress(addr) {
  if (!addr) return "-";
  const name = String(addr.name || "").trim();
  const address = String(addr.address || "").trim();
  if (name && address) return `${name} <${address}>`;
  return name || address || "-";
}

async function runSupportInboxPoll() {
  const { ImapFlow } = require("imapflow");
  const cfg = supportImapConfig();
  const client = new ImapFlow({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: { user: cfg.user, pass: cfg.pass },
    logger: false,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    authTimeout: 10000,
  });

  try {
    await client.connect();
    const lock = await client.getMailboxLock(cfg.mailbox);
    try {
      const unseen = await client.search({ seen: false });
      const ids = unseen.slice(-cfg.maxMessages);
      const sent = [];
      for await (const message of client.fetch(ids, { uid: true, envelope: true, internalDate: true })) {
        const from = Array.isArray(message.envelope && message.envelope.from) ? message.envelope.from[0] : null;
        const to = Array.isArray(message.envelope && message.envelope.to) ? message.envelope.to[0] : null;
        const subject = String((message.envelope && message.envelope.subject) || "(без темы)");
        const mailDate = message.internalDate ? new Date(message.internalDate).toISOString() : "-";

        const alerted = await sendSupportTelegramAlert({
          title: "Новое письмо в поддержку",
          lines: [
            `subject=${subject}`,
            `from=${formatAddress(from)}`,
            `to=${formatAddress(to)}`,
            `date=${mailDate}`,
            `uid=${message.uid}`,
          ],
        });

        if (alerted) {
          await client.messageFlagsAdd(message.uid, ["\\Seen"], { uid: true });
          sent.push(message.uid);
        }
      }

      return { ok: true, mailbox: cfg.mailbox, unseenChecked: ids.length, alerted: sent.length, alertedUids: sent };
    } finally {
      lock.release();
    }
  } finally {
    try {
      if (client.usable) await client.logout();
    } catch {
      /* ignore */
    }
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return json(res, 405, { error: "Method not allowed" });
  }

  const query = req.query || {};
  const task = String(query.task || "").toLowerCase();
  const cronRequest = isAuthorizedCronRequest(req);
  const supportTask = task === "support_inbox"
    || (!task && cronRequest && new Date().getUTCHours() === 9);
  const providedKey = String(req.headers["x-report-key"] || req.headers["x-support-poll-key"] || query.key || "");
  const reportKey = String(process.env.PAYMENTS_REPORT_KEY || "");
  const supportKey = String(process.env.SUPPORT_INBOX_POLL_KEY || "");
  const authorized = cronRequest
    || (supportTask ? (Boolean(supportKey) && providedKey === supportKey) : (Boolean(reportKey) && providedKey === reportKey));
  if (!authorized) {
    return json(res, 401, { error: "Unauthorized" });
  }

  if (supportTask) {
    try {
      const result = await runSupportInboxPoll();
      return json(res, 200, result);
    } catch (error) {
      const errMessage = error && error.message ? error.message : "Unknown runtime error";
      await sendSupportTelegramAlert({
        title: "Support inbox poll failed",
        lines: [errMessage],
      });
      const debug = String(query.debug || "") === "1";
      return json(res, 500, { error: "Could not poll support inbox", details: debug ? errMessage : undefined });
    }
  }

  const window = resolveWindow(query.day || (cronRequest ? "today_msk" : "today"));
  let stats;
  try {
    stats = await getPurchaseStats(window.fromIso, window.toIso);
  } catch (error) {
    await sendTelegramAlert({
      title: "Daily report failed",
      tags: ["report", "daily", "error"],
      lines: [`error=${error && error.message ? error.message : "unknown"}`],
    });
    return json(res, 500, { error: "Could not build report" });
  }

  const statusLine = Object.entries(stats.byStatus)
    .map(([key, value]) => `${key}:${value}`)
    .join(", ");
  const providerLine = Object.entries(stats.byProvider)
    .map(([key, value]) => `${key}:${value}`)
    .join(", ");

  await sendTelegramAlert({
    title: "Daily payments report",
    tags: ["report", "daily"],
    lines: [
      `Продано: ${stats.uniquePaid || 0} | Ошибок: ${stats.uniqueFailed || 0} | Возвратов: ${stats.uniqueRefunded || 0}`,
      `window=${window.label}`,
      `range=${window.fromIso} .. ${window.toIso}`,
      `sold_unique=${stats.uniquePaid || 0}`,
      `failed_unique=${stats.uniqueFailed || 0}`,
      `refunded_unique=${stats.uniqueRefunded || 0}`,
      `rows_total=${stats.total}`,
      `by_status=${statusLine || "-"}`,
      `by_provider=${providerLine || "-"}`,
    ],
  });

  return json(res, 200, {
    ok: true,
    window: window.label,
    fromIso: window.fromIso,
    toIso: window.toIso,
    stats,
  });
};
