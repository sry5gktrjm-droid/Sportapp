import { getStore } from "@netlify/blobs";
import nodemailer from "nodemailer";
import { handleAuth } from "../lib/accounts.mjs";

// E-Mail-Versand über Gmail: in Netlify die Umgebungsvariablen GMAIL_USER und GMAIL_APP_PASSWORD setzen
let transport = null;
function mailer() {
  const user = process.env.GMAIL_USER, pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;
  if (!transport) transport = nodemailer.createTransport({ service: "gmail", auth: { user, pass: pass.replace(/\s/g, "") } });
  return { send: (to, subject, text, html) => transport.sendMail({ from: `"Dozers Athletic" <${user}>`, to, subject, text, html }) };
}

export default async (req) => {
  const store = getStore({ name: "dozers-auth", consistency: "strong" });
  const res = await handleAuth(req, { store, mailer: mailer() });
  return new Response(JSON.stringify(res.body), {
    status: res.status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
};

export const config = { path: "/api/auth" };
