// Gemeinsame Logik für die Push-Funktionen (testbar ohne Netlify)
import { createHash } from "node:crypto";

export const MAX_EVENTS = 2000;
export const LATE_LIMIT_MS = 20 * 60 * 1000; // ältere, verpasste Erinnerungen nicht mehr senden

export const subKey = (endpoint) => "sub/" + createHash("sha256").update(endpoint).digest("hex").slice(0, 40);

// VAPID-Schlüssel einmalig erzeugen und im Blob-Store ablegen (keine Umgebungsvariablen nötig)
export async function getVapid(store, webpush) {
  let v = await store.get("config/vapid", { type: "json" });
  if (!v || !v.publicKey) {
    v = webpush.generateVAPIDKeys();
    await store.setJSON("config/vapid", v);
  }
  return v;
}

export function configure(webpush, vapid, siteUrl) {
  webpush.setVapidDetails(siteUrl && siteUrl.startsWith("https") ? siteUrl : "mailto:dozers@example.com", vapid.publicKey, vapid.privateKey);
}

export function validSub(s) {
  return s && typeof s.endpoint === "string" && /^https:\/\//.test(s.endpoint) && s.keys && s.keys.p256dh && s.keys.auth;
}

export function cleanEvents(events, now) {
  if (!Array.isArray(events)) return [];
  return events
    .filter((e) => e && Number.isFinite(e.t) && e.t > now - 60000 && typeof e.title === "string")
    .map((e) => ({ t: Math.round(e.t), title: String(e.title).slice(0, 80), body: String(e.body || "").slice(0, 200), tag: String(e.tag || "dozers").slice(0, 40), url: String(e.url || "./").slice(0, 100) }))
    .sort((a, b) => a.t - b.t)
    .slice(0, MAX_EVENTS);
}

// HTTP-Endpunkt /api/push
export async function handlePush(req, { store, webpush, siteUrl, now = Date.now() }) {
  const vapid = await getVapid(store, webpush);
  if (req.method === "GET") return { status: 200, body: { publicKey: vapid.publicKey } };
  if (req.method !== "POST") return { status: 405, body: { error: "method" } };
  let data;
  try { data = await req.json(); } catch { return { status: 400, body: { error: "json" } }; }
  const sub = data && data.subscription;
  if (!validSub(sub)) return { status: 400, body: { error: "subscription" } };
  const key = subKey(sub.endpoint);
  configure(webpush, vapid, siteUrl);

  if (data.action === "unsubscribe") {
    await store.delete(key);
    return { status: 200, body: { ok: true } };
  }
  if (data.action === "test") {
    try {
      await webpush.sendNotification(sub, JSON.stringify({ title: "🔔 Dozers Athletic", body: "Push funktioniert! Deine Erinnerungen sind aktiv.", tag: "test", url: "./" }), { TTL: 600, urgency: "high" });
      return { status: 200, body: { ok: true } };
    } catch (e) {
      return { status: 502, body: { error: "push", code: e.statusCode || 0, message: String(e.body || e.message || e).slice(0, 200) } };
    }
  }
  if (data.action === "sync") {
    const events = cleanEvents(data.events, now);
    await store.setJSON(key, { sub, events, tz: String(data.tz || ""), updated: now, lastRun: now });
    return { status: 200, body: { ok: true, scheduled: events.length, until: events.length ? events[events.length - 1].t : null } };
  }
  return { status: 400, body: { error: "action" } };
}

// Geplanter Versand (läuft alle 5 Minuten)
export async function runScheduled({ store, webpush, siteUrl, now = Date.now() }) {
  const vapid = await getVapid(store, webpush);
  configure(webpush, vapid, siteUrl);
  const { blobs } = await store.list({ prefix: "sub/" });
  let sent = 0, removed = 0, failed = 0;
  for (const b of blobs) {
    const rec = await store.get(b.key, { type: "json" });
    if (!rec || !rec.sub) continue;
    const due = (rec.events || []).filter((e) => e.t <= now);
    if (!due.length) continue;
    // pro Erinnerungsart nur die neueste senden, verpasste (> 20 min) überspringen
    const latest = new Map();
    for (const e of due) if (now - e.t <= LATE_LIMIT_MS) latest.set(e.tag, e);
    let gone = false;
    for (const e of latest.values()) {
      try {
        await webpush.sendNotification(rec.sub, JSON.stringify(e), { TTL: 1800, urgency: "high", topic: e.tag.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32) || undefined });
        sent++;
      } catch (err) {
        if (err && (err.statusCode === 404 || err.statusCode === 410)) { gone = true; break; }
        failed++;
      }
    }
    if (gone) { await store.delete(b.key); removed++; continue; }
    rec.events = rec.events.filter((e) => e.t > now);
    rec.lastRun = now;
    await store.setJSON(b.key, rec);
  }
  return { subscribers: blobs.length, sent, removed, failed };
}
