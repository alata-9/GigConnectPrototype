import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export type KV = {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown): Promise<void>;
};

const PASSWORD = "password1234";
const SEED = [
  { email: "muhammad.hafiy@example.edu.my", name: "Muhammad Hafiy", role: "student" },
  { email: "alif.faisal@example.edu.my", name: "Alif Faisal", role: "student" },
  { email: "mazin.ahmed@example.my", name: "Mazin Ahmed", role: "poster" },
  { email: "wang.zican@example.my", name: "Wang Zican", role: "poster" },
  { email: "admin@gigconnect.example.my", name: "Admin", role: "admin" },
];

type Account = { email: string; name: string; role: string; salt?: string; hash?: string };
type World = { version: number; state: Record<string, unknown> };

const hashPw = (pw: string, salt: string) => scryptSync(pw, salt, 32).toString("hex");
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

async function accounts(kv: KV): Promise<Record<string, Account>> {
  const stored = ((await kv.get("accounts")) as Record<string, Account> | null) ?? {};
  const all: Record<string, Account> = {};
  for (const seed of SEED) {
    const salt = "seed-" + seed.email;
    all[seed.email] = { ...seed, salt, hash: hashPw(PASSWORD, salt) };
  }
  return { ...all, ...stored };
}

const emailOk = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export function makeHandler(kv: KV) {
  return async (req: Request): Promise<Response> => {
    const url = new URL(req.url);
    const route = url.pathname.replace(/^\/(\.netlify\/functions\/)?api\/?/, "");
    try {
      if (route === "health") return json({ ok: true });

      if (route === "state" && req.method === "GET") {
        const world = ((await kv.get("world")) as World | null) ?? { version: 0, state: {} };
        const since = Number(url.searchParams.get("since") ?? -1);
        return json(since === world.version ? { version: world.version, unchanged: true } : world);
      }

      if (route === "state" && req.method === "POST") {
        const body = (await req.json().catch(() => null)) as { changes?: Record<string, unknown> } | null;
        if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "invalid" }, 400);
        const changes = body.changes && typeof body.changes === "object" && !Array.isArray(body.changes) ? body.changes : {};
        const world = ((await kv.get("world")) as World | null) ?? { version: 0, state: {} };
        if (!Object.keys(changes).length) return json({ version: world.version });
        const next: World = { version: world.version + 1, state: { ...world.state, ...changes } };
        await kv.set("world", next);
        return json({ version: next.version });
      }

      if (req.method !== "POST") return json({ error: "Not found" }, 404);
      const body = (await req.json().catch(() => null)) as Record<string, string> | null;
      if (!body || typeof body !== "object") return json({ error: "invalid" }, 400);
      const email = String(body.email ?? "").trim().toLowerCase();

      if (route === "login") {
        const account = (await accounts(kv))[email];
        const password = String(body.password ?? "");
        if (!account || !account.salt || !account.hash) return json({ error: "mismatch" }, 401);
        const a = Buffer.from(hashPw(password, account.salt), "hex");
        const b = Buffer.from(account.hash, "hex");
        if (a.length !== b.length || !timingSafeEqual(a, b)) return json({ error: "mismatch" }, 401);
        return json({ email: account.email, name: account.name, role: account.role });
      }

      if (route === "signup") {
        const password = String(body.password ?? "");
        const name = String(body.name ?? "").trim() || "New user";
        const role = body.role === "poster" ? "poster" : "student";
        if (!emailOk(email) || password.length < 8) return json({ error: "invalid" }, 400);
        const all = await accounts(kv);
        if (all[email]) return json({ error: "exists" }, 409);
        const stored = ((await kv.get("accounts")) as Record<string, Account> | null) ?? {};
        const salt = randomBytes(12).toString("hex");
        stored[email] = { email, name, role, salt, hash: hashPw(password, salt) };
        await kv.set("accounts", stored);
        return json({ email, name, role });
      }

      if (route === "reset-password") {
        const password = String(body.password ?? "");
        if (!emailOk(email) || password.length < 8) return json({ error: "invalid" }, 400);
        if (String(body.code ?? "") !== "123456") return json({ error: "code" }, 403);
        if (SEED.some(item => item.email === email)) return json({ error: "demo-account" }, 403);
        const all = await accounts(kv);
        const account = all[email];
        if (!account) return json({ error: "unknown" }, 404);
        const stored = ((await kv.get("accounts")) as Record<string, Account> | null) ?? {};
        const salt = randomBytes(12).toString("hex");
        stored[email] = { email, name: account.name, role: account.role, salt, hash: hashPw(password, salt) };
        await kv.set("accounts", stored);
        return json({ ok: true });
      }

      return json({ error: "Not found" }, 404);
    } catch (error) {
      console.error(error);
      return json({ error: "server" }, 500);
    }
  };
}
