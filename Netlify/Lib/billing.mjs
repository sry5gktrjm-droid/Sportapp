// Abos über Payrexx: Checkout (Gateway mit Abo), Webhook, Status, Kündigen
import { createHmac, timingSafeEqual } from "node:crypto";
import { userKey, normEmail, premiumOf } from "./accounts.mjs";
export const PLANS = {
  monthly: { amount: 990, interval: "P1M", label: "Dozers Premium – monatlich" },
  yearly: { amount: 7900, interval: "P1Y", label: "Dozers Premium – jährlich" },
};
const res = (status, body) => ({ status, body });
function cfg(env) {
  return { instance: env.PAYREXX_INSTANCE, secret: env.PAYREXX_API_SECRET, hook: env.PAYREXX_WEBHOOK_KEY, owners: env.OWNER_EMAILS || "" };
}
async function auth(store, d) {
  const email = normEmail(d.email); if (!email) return null;
  const key = userKey(email); const rec = await store.get(key, { type: "json" });
  if (!rec || !d.code || String(d.code).toUpperCase() !== rec.code) return null;
  return { key, rec };
}
function form(obj) { const p = new URLSearchParams(); for (const [k, v] of obj) p.append(k, String(v)); return p; }

export async function handleBilling(req, { store, env = {}, fetchFn = fetch, now = Date.now(), origin = "" }) {
  if (req.method !== "POST") return res(405, { error: "method" });
  let d; try { d = JSON.parse(await req.text()); } catch { return res(400, { error: "Ungültige Anfrage" }); }
  const c = cfg(env);
  const a = await auth(store, d);
  if (!a) return res(401, { error: "Bitte neu anmelden." });
  const { key, rec } = a;
  if (d.action === "status") return res(200, { premium: premiumOf(rec, now, c.owners), sub: rec.sub || null, trialEnd: rec.trialEnd || (rec.created || 0) + 7 * 86400000 });

  if (d.action === "checkout") {
    const plan = PLANS[d.plan]; if (!plan) return res(400, { error: "Unbekanntes Abo" });
    if (!c.instance || !c.secret) return res(503, { error: "Zahlungen sind noch nicht eingerichtet." });
    const base = (origin || "").replace(/\/$/, "");
    const ref = "dz:" + key.slice(5) + ":" + d.plan + ":" + now;
    const body = form([
      ["amount", plan.amount], ["currency", "CHF"], ["purpose", plan.label], ["referenceId", ref],
      ["successRedirectUrl", base + "/?abo=ok"], ["failedRedirectUrl", base + "/?abo=fail"], ["cancelRedirectUrl", base + "/?abo=cancel"],
      ["subscriptionState", 1], ["subscriptionInterval", plan.interval], ["subscriptionPeriod", "P10Y"], ["subscriptionCancellationInterval", "P0D"],
      ["fields[email][value]", rec.email],
    ]);
    const r = await fetchFn("https://api.payrexx.com/v1.0/Gateway/?instance=" + encodeURIComponent(c.instance), {
      method: "POST", headers: { "X-API-KEY": c.secret, "content-type": "application/x-www-form-urlencoded" }, body: body.toString(),
    });
    let j = {}; try { j = await r.json(); } catch {}
    const g = j && j.data && (Array.isArray(j.data) ? j.data[0] : j.data);
    if (!r.ok || !g || !g.link) return res(502, { error: "Zahlungsseite konnte nicht erstellt werden." + (j && j.message ? " (" + String(j.message).slice(0, 120) + ")" : "") });
    rec.pending = { ref, plan: d.plan, gatewayId: g.id, created: now };
    await store.setJSON(key, rec);
    return res(200, { link: g.link });
  }

  if (d.action === "cancel") {
    if (!rec.sub || !rec.sub.id) return res(400, { error: "Kein aktives Abo." });
    if (!c.instance || !c.secret) return res(503, { error: "Zahlungen sind noch nicht eingerichtet." });
    const r = await fetchFn("https://api.payrexx.com/v1.0/Subscription/" + encodeURIComponent(rec.sub.id) + "/?instance=" + encodeURIComponent(c.instance), {
      method: "DELETE", headers: { "X-API-KEY": c.secret },
    });
    if (!r.ok) return res(502, { error: "Kündigung fehlgeschlagen. Bitte später erneut versuchen." });
    // bereits bezahlte Zeit bleibt nutzbar
    rec.sub.status = "cancelled"; rec.sub.cancelledAt = now;
    await store.setJSON(key, rec);
    return res(200, { ok: true, premium: premiumOf(rec, now, c.owners) });
  }
  return res(400, { error: "action" });
}

// Webhook von Payrexx (JSON). Signatur: HMAC-SHA256 (hex) über den rohen Body, Header X-Webhook-Signature
export function verifySignature(raw, sig, key) {
  if (!key || !sig) return false;
  const h = createHmac("sha256", key).update(raw, "utf8").digest("hex");
  const a = Buffer.from(h), b = Buffer.from(String(sig).trim().toLowerCase());
  return a.length === b.length && timingSafeEqual(a, b);
}
function addInterval(dateMs, iv) { const d = new Date(dateMs); if (iv === "P1Y") d.setUTCFullYear(d.getUTCFullYear() + 1); else d.setUTCMonth(d.getUTCMonth() + 1); return d.toISOString().slice(0, 10); }

export async function handleWebhook(req, { store, env = {}, now = Date.now() }) {
  if (req.method !== "POST") return res(405, { error: "method" });
  const raw = await req.text();
  const sig = req.headers.get("x-webhook-signature");
  if (!verifySignature(raw, sig, env.PAYREXX_WEBHOOK_KEY)) return res(401, { error: "signature" });
  let j; try { j = JSON.parse(raw); } catch { return res(400, { error: "json" }); }
  const sub = j.subscription || (j.status && j.paymentInterval ? j : null);
  const trx = j.transaction || null;
  const obj = sub || trx; if (!obj) return res(200, { ignored: true });
  const ref = (obj.invoice && obj.invoice.referenceId) || obj.referenceId || "";
  const m = /^dz:([0-9a-f]{48}):(monthly|yearly):\d+$/.exec(ref);
  if (!m) return res(200, { ignored: "reference" });
  const key = "user/" + m[1]; const rec = await store.get(key, { type: "json" });
  if (!rec) return res(200, { ignored: "user" });
  if (sub) {
    rec.sub = { id: sub.id, uuid: sub.uuid, status: sub.status, plan: m[2], validUntil: sub.valid_until || (rec.sub && rec.sub.validUntil) || null, interval: sub.paymentInterval, updated: now };
  } else if (trx && trx.status === "confirmed") {
    // Fallback, falls nur ein Transaktions-Webhook ankommt
    const iv = PLANS[m[2]].interval;
    rec.sub = Object.assign({ plan: m[2] }, rec.sub || {}, { status: (rec.sub && rec.sub.status) || "paid", validUntil: addInterval(now, iv), updated: now });
    if (trx.subscription && trx.subscription.id) rec.sub.id = trx.subscription.id;
  }
  delete rec.pending;
  await store.setJSON(key, rec);
  return res(200, { ok: true });
}
