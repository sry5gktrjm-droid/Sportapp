// Konten: E-Mail + Passwort schalten den persönlichen Sync-Code frei
import { createHash, randomBytes, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
const scrypt = promisify(_scrypt);
export const MAX_FAILS = 8, LOCK_MS = 15 * 60 * 1000, TRIAL_MS = 7 * 86400000;
const CODE_RE = /^DZ(-[A-Z2-9]{4}){4}$/;
const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const normEmail = (e) => String(e || "").trim().toLowerCase();
export const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 120;
export const userKey = (email) => "user/" + createHash("sha256").update("dozers-user:" + email).digest("hex").slice(0, 48);
export function newCode() { const r = randomBytes(16); let s = "DZ"; for (let i = 0; i < 16; i++) { if (i % 4 === 0) s += "-"; s += A[r[i] % 32]; } return s; }
async function hashPw(pw, salt) { return (await scrypt(String(pw).normalize("NFKC"), salt, 64, { N: 16384, r: 8, p: 1 })).toString("hex"); }
async function checkPw(pw, rec) { const h = Buffer.from(await hashPw(pw, rec.salt), "hex"); const s = Buffer.from(rec.hash, "hex"); return h.length === s.length && timingSafeEqual(h, s); }
const res = (status, body) => ({ status, body });
// Premium-Status: Testphase, aktives Abo oder Inhaber-Zugang
export function premiumOf(rec, now = Date.now(), owners = (globalThis.process && process.env.OWNER_EMAILS) || "") {
  const own = String(owners).toLowerCase().split(/[,;\s]+/).filter(Boolean);
  if (own.includes(rec.email)) return { active: true, reason: "owner", until: null };
  const sub = rec.sub;
  if (sub) {
    const until = sub.validUntil ? Date.parse(sub.validUntil + "T23:59:59Z") : 0;
    if (["active", "in_notice", "overdue"].includes(sub.status) && (!until || until + 7 * 86400000 > now)) return { active: true, reason: "sub", until: until || null, status: sub.status, plan: sub.plan };
    if (until && until > now) return { active: true, reason: "sub", until, status: sub.status, plan: sub.plan };
  }
  const trialEnd = rec.trialEnd || (rec.created || 0) + TRIAL_MS;
  if (trialEnd > now) return { active: true, reason: "trial", until: trialEnd };
  return { active: false, reason: sub ? "ended" : "trial_over", until: null, trialEnd };
}

export async function handleAuth(req, { store, mailer = null, now = Date.now() }) {
  if (req.method === "GET") return res(200, { ok: true, service: "dozers-auth" });
  if (req.method !== "POST") return res(405, { error: "method" });
  let d; try { d = JSON.parse(await req.text()); } catch { return res(400, { error: "Ungültige Anfrage" }); }
  const email = normEmail(d.email);
  if (!validEmail(email)) return res(400, { error: "Bitte eine gültige E-Mail-Adresse eingeben." });
  const key = userKey(email);
  const rec = await store.get(key, { type: "json" });

  if (d.action === "register") {
    if (typeof d.password !== "string" || d.password.length < 8) return res(400, { error: "Das Passwort muss mindestens 8 Zeichen haben." });
    if (d.password.length > 200) return res(400, { error: "Passwort zu lang." });
    if (rec) return res(409, { error: "Für diese E-Mail gibt es schon ein Konto. Bitte anmelden." });
    const salt = randomBytes(16).toString("hex");
    const code = CODE_RE.test(d.code || "") ? d.code : newCode();
    const nrec = { email, salt, hash: await hashPw(d.password, salt), code, created: now, trialEnd: now + TRIAL_MS, fails: 0, lockUntil: 0 };
    await store.setJSON(key, nrec);
    return res(200, { ok: true, email, code, premium: premiumOf(nrec, now) });
  }

  if (d.action === "forgot") { // 6-stelligen Code per E-Mail senden
    if (!mailer) return res(503, { error: "Der E-Mail-Versand ist noch nicht eingerichtet. Nutze deinen Sync-Code." });
    const generic2 = res(200, { ok: true, message: "Falls es ein Konto mit dieser E-Mail gibt, wurde ein Code gesendet. Schau auch im Spam-Ordner nach." });
    if (!rec) return generic2;
    const r = rec.reset || {};
    if (r.sent && now - r.sent < 60000) return res(429, { error: "Bitte warte eine Minute, bevor du einen neuen Code anforderst." });
    const hour = (r.hourStart && now - r.hourStart < 3600000) ? r.hourStart : now;
    const count = hour === r.hourStart ? (r.count || 0) : 0;
    if (count >= 5) return res(429, { error: "Zu viele Anfragen. Bitte später erneut versuchen." });
    const code = String(100000 + (randomBytes(4).readUInt32BE(0) % 900000));
    rec.reset = { hash: createHash("sha256").update(rec.salt + ":" + code).digest("hex"), exp: now + 15 * 60000, tries: 0, sent: now, hourStart: hour, count: count + 1 };
    await store.setJSON(key, rec);
    try {
      await mailer.send(rec.email, "Dein Code für Dozers Athletic: " + code,
        "Hallo!\n\nDein Code zum Zurücksetzen des Passworts lautet: " + code + "\n\nEr ist 15 Minuten gültig. Wenn du das nicht angefordert hast, kannst du diese E-Mail ignorieren.\n\nDozers Athletic",
        `<div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px;background:#0d0f12;color:#e9edf2;border-radius:14px"><h2 style="margin:0 0 8px;color:#f5b400">DOZERS ATHLETIC</h2><p>Dein Code zum Zurücksetzen des Passworts:</p><p style="font-size:34px;letter-spacing:8px;font-weight:bold;color:#f5b400;margin:16px 0">${code}</p><p style="color:#8b95a3;font-size:13px">Gültig für 15 Minuten. Wenn du das nicht angefordert hast, ignoriere diese E-Mail einfach.</p></div>`);
    } catch (e) { return res(502, { error: "E-Mail konnte nicht gesendet werden. Bitte später erneut versuchen oder den Sync-Code nutzen." }); }
    return generic2;
  }

  // Ab hier: bestehendes Konto nötig
  const generic = res(401, { error: "E-Mail oder Passwort ist falsch." });
  if (!rec) { await hashPw("x", "00"); return generic; } // gleiche Rechenzeit, verrät nicht, ob es das Konto gibt
  if (rec.lockUntil && rec.lockUntil > now) return res(429, { error: "Zu viele Fehlversuche. Bitte in " + Math.ceil((rec.lockUntil - now) / 60000) + " Minuten erneut versuchen." });

  const fail = async () => { rec.fails = (rec.fails || 0) + 1; if (rec.fails >= MAX_FAILS) { rec.lockUntil = now + LOCK_MS; rec.fails = 0; } await store.setJSON(key, rec); return generic; };
  const ok = async () => { rec.fails = 0; rec.lockUntil = 0; rec.lastLogin = now; await store.setJSON(key, rec); };

  if (d.action === "login") {
    if (!(await checkPw(d.password || "", rec))) return fail();
    await ok(); return res(200, { ok: true, email: rec.email, code: rec.code, premium: premiumOf(rec, now) });
  }
  if (d.action === "change") {
    if (!(await checkPw(d.password || "", rec))) return fail();
    if (typeof d.newPassword !== "string" || d.newPassword.length < 8) return res(400, { error: "Das neue Passwort muss mindestens 8 Zeichen haben." });
    rec.salt = randomBytes(16).toString("hex"); rec.hash = await hashPw(d.newPassword, rec.salt); await ok();
    return res(200, { ok: true });
  }
  if (d.action === "reset") { // Passwort vergessen: mit E-Mail-Code oder Sync-Code zurücksetzen
    let okCode = false;
    if (d.mailCode) {
      const m = String(d.mailCode).replace(/\D/g, "");
      if (rec.reset && rec.reset.exp > now && rec.reset.tries < 5) {
        rec.reset.tries++;
        const h = createHash("sha256").update(rec.salt + ":" + m).digest();
        okCode = timingSafeEqual(h, Buffer.from(rec.reset.hash, "hex"));
      }
      if (!okCode) { await store.setJSON(key, rec); return res(401, { error: "Der Code ist falsch oder abgelaufen. Fordere einen neuen an." }); }
    } else {
      const c = String(d.code || "").toUpperCase().trim();
      const a = Buffer.from(c.padEnd(24)), b = Buffer.from(String(rec.code).padEnd(24));
      okCode = a.length === b.length && timingSafeEqual(a, b);
      if (!okCode) return fail();
    }
    delete rec.reset;
    if (typeof d.newPassword !== "string" || d.newPassword.length < 8) return res(400, { error: "Das neue Passwort muss mindestens 8 Zeichen haben." });
    rec.salt = randomBytes(16).toString("hex"); rec.hash = await hashPw(d.newPassword, rec.salt); await ok();
    return res(200, { ok: true, email: rec.email, code: rec.code });
  }
  if (d.action === "delete") {
    if (!(await checkPw(d.password || "", rec))) return fail();
    await store.delete(key); return res(200, { ok: true, code: rec.code });
  }
  return res(400, { error: "action" });
}
