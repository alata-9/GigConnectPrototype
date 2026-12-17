import { getStore } from "@netlify/blobs";
import { makeHandler, type KV } from "./handler";

const kv: KV = {
  async get(key) {
    return getStore({ name: "gigconnect", consistency: "strong" }).get(key, { type: "json" });
  },
  async set(key, value) {
    await getStore({ name: "gigconnect", consistency: "strong" }).setJSON(key, value);
  },
};

const handle = makeHandler(kv);
export default async (req: Request) => handle(req);
export const config = { path: "/api/*" };
