// Rakk background rest alerts.
// The app asks for an alert at the moment a rest ends; a pg_cron job calls
// action "send" when one is due, and this sends it as a Web Push to the phone.
import { createClient } from "npm:@supabase/supabase-js@2";
import { generateVapid, sendPush } from "./webpush.js";

const ORIGINS = ["https://francisaleman.github.io"];
const SUBJECT = "https://francisaleman.github.io/rakk/";
const PUSH_HOSTS = ["web.push.apple.com", "fcm.googleapis.com", "updates.push.services.mozilla.com"];

const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
  JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default;
const db = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey, { auth: { persistSession: false } });

function cors(req: Request) {
  const o = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Vary": "Origin",
  };
}
const json = (req: Request, data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...cors(req), "Content-Type": "application/json" } });

async function config() {
  let { data } = await db.from("push_config").select("*").eq("id", 1).single();
  if (data && !data.vapid_public) {
    const v = await generateVapid();
    await db.from("push_config").update({ vapid_public: v.publicKey, vapid_private_jwk: v.privateJwk })
      .eq("id", 1).is("vapid_public", null);
    ({ data } = await db.from("push_config").select("*").eq("id", 1).single());
  }
  return data;
}

function okEndpoint(e: unknown) {
  try {
    const u = new URL(String(e));
    return u.protocol === "https:" && (PUSH_HOSTS.includes(u.hostname) ||
      u.hostname.endsWith(".push.apple.com") || u.hostname.endsWith(".notify.windows.com"));
  } catch { return false; }
}
const clip = (s: unknown, n: number) => String(s ?? "").slice(0, n);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "POST only" }, 405);
  let b: any = {};
  try { b = await req.json(); } catch { return json(req, { error: "bad json" }, 400); }

  if (b.action === "key") {
    const c = await config();
    return json(req, { key: c?.vapid_public });
  }

  if (b.action === "set") {
    const s = b.sub;
    if (!s || !okEndpoint(s.endpoint) || !s.keys?.p256dh || !s.keys?.auth) return json(req, { error: "bad subscription" }, 400);
    const at = Date.parse(b.at);
    if (!(at > Date.now() - 5000 && at < Date.now() + 30 * 60 * 1000)) return json(req, { error: "bad time" }, 400);
    const { count } = await db.from("rest_alerts").select("endpoint", { count: "exact", head: true });
    if ((count ?? 0) > 200) return json(req, { error: "busy" }, 429);
    const { error } = await db.from("rest_alerts").upsert({
      endpoint: s.endpoint,
      sub: { endpoint: s.endpoint, keys: { p256dh: clip(s.keys.p256dh, 200), auth: clip(s.keys.auth, 100) } },
      fire_at: new Date(at).toISOString(),
      title: clip(b.title || "Rest complete", 80), body: clip(b.body || "Back to it.", 160),
    });
    return error ? json(req, { error: error.message }, 500) : json(req, { ok: true });
  }

  if (b.action === "cancel") {
    if (!okEndpoint(b.endpoint)) return json(req, { error: "bad endpoint" }, 400);
    await db.from("rest_alerts").delete().eq("endpoint", b.endpoint);
    return json(req, { ok: true });
  }

  if (b.action === "send") {
    const c = await config();
    if (!c?.cron_secret || req.headers.get("x-cron-secret") !== c.cron_secret) return json(req, { error: "no" }, 401);
    const { data: due } = await db.from("rest_alerts").delete()
      .lte("fire_at", new Date(Date.now() + 1500).toISOString()).select();
    const vapid = { publicKey: c.vapid_public, privateJwk: c.vapid_private_jwk };
    const results = await Promise.all((due ?? []).map(async (r: any) => {
      try {
        const res = await sendPush(r.sub, JSON.stringify({ title: r.title, body: r.body }), vapid, SUBJECT);
        return { host: new URL(r.endpoint).hostname, ...res };
      } catch (e) { return { host: new URL(r.endpoint).hostname, status: 0, text: String(e).slice(0, 200) }; }
    }));
    if (results.length) console.log(JSON.stringify(results));
    return json(req, { sent: results.length, results });
  }

  return json(req, { error: "unknown action" }, 400);
});
