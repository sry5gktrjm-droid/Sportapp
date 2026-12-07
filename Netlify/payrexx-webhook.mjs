import { getStore } from "@netlify/blobs";
import { handleWebhook } from "../lib/billing.mjs";

// In Payrexx als Webhook-URL eintragen: https://DEINE-ADRESSE.netlify.app/api/payrexx-webhook (Typ: JSON)
export default async (req) => {
  const store = getStore({ name: "dozers-auth", consistency: "strong" });
  const res = await handleWebhook(req, { store, env: process.env });
  return new Response(JSON.stringify(res.body), { status: res.status, headers: { "content-type": "application/json" } });
};
export const config = { path: "/api/payrexx-webhook" };
