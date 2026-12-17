import { initial, useDemo } from "./app/store";

/** Keys that belong to one browser only. Everything else is shared through the server. */
const LOCAL = new Set([
  "role", "offline", "loginFailures", "lockedUntil", "studentEmail", "studentName", "posterName",
  "studentInternational", "officeAnswer", "studentEmailConfirmed", "studentCodeResendAt",
  "studentVerificationFailures", "draftJob", "adminAuthenticated", "adminFailures", "adminName",
  "passwords", "registered",
]);

/** Set VITE_NO_BACKEND=1 where no /api server exists (for example Figma Make): the app runs in browser-only mode. */
const NO_BACKEND = import.meta.env.VITE_NO_BACKEND === "1";

export const api = async (path: string, body?: unknown) => {
  if (NO_BACKEND) throw new Error("no backend");
  const response = await fetch(path, body === undefined ? { cache: "no-store" } : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  // A host without the function can answer with its HTML page; only JSON counts as an API reply.
  if (!(response.headers.get("content-type") ?? "").includes("application/json")) throw new Error("no api");
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
};

let started = false;
export const syncStatus = { online: false };

export function startSync() {
  if (started || NO_BACKEND || typeof window === "undefined") return;
  started = true;
  const keys = () => Object.keys(initial).filter(key => !LOCAL.has(key) && typeof (initial as Record<string, unknown>)[key] !== "function");
  const shared = () => { const state = useDemo.getState() as unknown as Record<string, unknown>; const out: Record<string, string> = {}; for (const key of keys()) out[key] = JSON.stringify(state[key]); return out; };
  let synced: Record<string, string> = {};
  let version = -1;
  let ready = false;
  let sending = false;
  let timer: number | undefined;
  let applying = false;

  const push = async () => {
    if (!ready || sending) return;
    const now = shared();
    const changed = Object.keys(now).filter(key => now[key] !== synced[key]);
    if (!changed.length) return;
    sending = true;
    try {
      const changes: Record<string, unknown> = {};
      for (const key of changed) changes[key] = JSON.parse(now[key]);
      const result = await api("/api/state", { changes });
      if (result.ok) { for (const key of changed) synced[key] = now[key]; syncStatus.online = true; }
    } catch { syncStatus.online = false; }
    sending = false;
    if (Object.keys(shared()).some(key => shared()[key] !== synced[key])) schedule();
  };
  const schedule = () => { window.clearTimeout(timer); timer = window.setTimeout(push, 200); };

  const pull = async (first = false): Promise<boolean> => {
    try {
      const result = await api(`/api/state?since=${first ? -1 : version}`);
      if (!result.ok) return false;
      syncStatus.online = true;
      if (result.data.unchanged) return true;
      const remote = (result.data.state ?? {}) as Record<string, unknown>;
      const local = shared();
      const patch: Record<string, unknown> = {};
      for (const key of keys()) {
        const inRemote = key in remote;
        const wanted = inRemote ? remote[key] : (initial as Record<string, unknown>)[key];
        const wantedText = JSON.stringify(wanted);
        const pending = !first && local[key] !== synced[key];
        // On the first pull, keep local work for anything the server has never stored; it is pushed next.
        const keepLocal = first && !inRemote;
        if (!pending && !keepLocal && local[key] !== wantedText) patch[key] = wanted;
        if (!pending) synced[key] = wantedText;
      }
      version = result.data.version;
      if (Object.keys(patch).length) { applying = true; useDemo.setState(patch as never); applying = false; }
      return true;
    } catch { syncStatus.online = false; return false; }
  };

  useDemo.subscribe(() => { if (!applying) schedule(); });
  const first = async () => {
    // Never push before the first successful pull, or defaults could overwrite the server state.
    if (await pull(true)) { ready = true; schedule(); return; }
    window.setTimeout(first, 3000);
  };
  first();
  window.setInterval(() => { if (ready && !sending && !document.hidden) pull(); }, 2500);
  document.addEventListener("visibilitychange", () => { if (ready && !document.hidden) pull(); });
}
