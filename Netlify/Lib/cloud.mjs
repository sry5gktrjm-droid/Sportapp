// Cloud-Speicher: speichert das komplette App-Backup unter einem geheimen Sync-Code
import { createHash } from "node:crypto";
export const MAX_BYTES = 4.5 * 1024 * 1024;
export const validCode = (c) => typeof c === "string" && /^DZ(-[A-Z2-9]{4}){4}$/.test(c);
export const dataKey = (code) => "data/" + createHash("sha256").update("dozers:" + code).digest("hex").slice(0, 48);

export async function handleData(req, { store, now = Date.now() }) {
  if (req.method === "GET") return { status: 200, body: { ok: true, service: "dozers-cloud" } };
  if (req.method !== "POST") return { status: 405, body: { error: "method" } };
  let raw;
  try { raw = await req.text(); } catch { return { status: 400, body: { error: "body" } }; }
  if (raw.length > MAX_BYTES) return { status: 413, body: { error: "zu gross" } };
  let d;
  try { d = JSON.parse(raw); } catch { return { status: 400, body: { error: "json" } }; }
  if (!validCode(d.code)) return { status: 400, body: { error: "code" } };
  const key = dataKey(d.code);
  if (d.action === "load") {
    const rec = await store.get(key, { type: "json" });
    if (!rec) return { status: 404, body: { error: "nicht gefunden" } };
    return { status: 200, body: { data: rec.data, updated: rec.updated } };
  }
  if (d.action === "save") {
    if (!d.data || typeof d.data !== "object") return { status: 400, body: { error: "data" } };
    for (const [k, v] of Object.entries(d.data)) if (!k.startsWith("dozers_") || typeof v !== "string") return { status: 400, body: { error: "data" } };
    const updated = Number.isFinite(d.updated) ? Math.min(d.updated, now + 60000) : now;
    const cur = await store.get(key, { type: "json" });
    // neuere Daten auf dem Server nicht mit älteren überschreiben
    if (cur && cur.updated > updated && !d.force) return { status: 409, body: { error: "konflikt", updated: cur.updated } };
    await store.setJSON(key, { data: d.data, updated, saved: now });
    return { status: 200, body: { ok: true, updated } };
  }
  if (d.action === "delete") { await store.delete(key); return { status: 200, body: { ok: true } }; }
  return { status: 400, body: { error: "action" } };
}
