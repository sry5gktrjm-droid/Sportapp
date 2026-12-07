import { getStore } from "@netlify/blobs";
import { handleBilling } from "../lib/billing.mjs";

export default async (req) => {
  const store = getStore({ name: "dozers-auth", consistency: "strong" });
  const origin = process.env.URL || new URL(req.url).origin;
  const res = await handleBilling(req, { store, env: process.env, origin });
  return new Response(JSON.stringify(res.body), { status: res.status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
};
export const config = { path: "/api/billing" };
