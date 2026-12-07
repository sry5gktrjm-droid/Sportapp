import { getStore } from "@netlify/blobs";
import * as webpush from "web-push";
import { runScheduled } from "../lib/core.mjs";

// Läuft automatisch alle 5 Minuten und verschickt fällige Erinnerungen
export default async () => {
  const store = getStore({ name: "dozers-push", consistency: "strong" });
  const r = await runScheduled({ store, webpush, siteUrl: process.env.URL });
  console.log("Erinnerungen:", JSON.stringify(r));
};

export const config = { schedule: "*/5 * * * *" };
