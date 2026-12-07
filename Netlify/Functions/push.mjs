import { getStore } from "@netlify/blobs";
import * as webpush from "web-push";
import { handlePush } from "../lib/core.mjs";

export default async (req) => {
  const store = getStore({ name: "dozers-push", consistency: "strong" });
  const res = await handlePush(req, { store, webpush, siteUrl: process.env.URL });
  return new Response(JSON.stringify(res.body), {
    status: res.status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
};

export const config = { path: "/api/push" };
