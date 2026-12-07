import { getStore } from "@netlify/blobs";
import { handleData } from "../lib/cloud.mjs";

export default async (req) => {
  const store = getStore({ name: "dozers-data", consistency: "strong" });
  const res = await handleData(req, { store });
  return new Response(JSON.stringify(res.body), {
    status: res.status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
};

export const config = { path: "/api/data" };
