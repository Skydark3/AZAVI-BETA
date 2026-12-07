// Opt-in REAL API verification. Pass two ordinary access tokens as JSON on stdin.
// Never use service_role/secret keys; never print or persist input credentials.
import { readFileSync } from "node:fs";
import env from "@next/env";
import { createClient } from "@supabase/supabase-js";
import assert from "node:assert/strict";
env.loadEnvConfig(process.cwd(), true, { info() {}, error() {} });
try {
  const { accessTokenA, accessTokenB } = JSON.parse(readFileSync(0, "utf8"));
  assert.equal(typeof accessTokenA, "string");
  assert.equal(typeof accessTokenB, "string");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  assert.ok(url && key?.startsWith("sb_publishable_"));
  const make = (token) =>
    createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: { headers: token ? { Authorization: `Bearer ${token}` } : {} },
    });
  const a = make(accessTokenA),
    b = make(accessTokenB),
    anon = make();
  const ua = await a.auth.getUser(accessTokenA),
    ub = await b.auth.getUser(accessTokenB);
  assert.equal(ua.error, null);
  assert.equal(ub.error, null);
  assert.ok(
    ua.data.user?.email_confirmed_at && ub.data.user?.email_confirmed_at,
  );
  assert.notEqual(ua.data.user.id, ub.data.user.id);
  for (const [client, own, other] of [
    [a, ua.data.user.id, ub.data.user.id],
    [b, ub.data.user.id, ua.data.user.id],
  ]) {
    const profile = await client
      .from("profiles")
      .select("id,name")
      .eq("id", own)
      .single();
    assert.equal(profile.error, null);
    assert.equal(profile.data.id, own);
    const hidden = await client.from("profiles").select("id").eq("id", other);
    assert.equal(hidden.error, null);
    assert.deepEqual(hidden.data, []);
    // Save the current name: tests write permission without changing the name.
    const saved = await client
      .from("profiles")
      .update({ name: profile.data.name })
      .eq("id", own)
      .select("id")
      .single();
    assert.equal(saved.error, null);
    assert.equal(saved.data.id, own);
    const foreign = await client
      .from("profiles")
      .update({ name: "must not change" })
      .eq("id", other)
      .select("id");
    assert.equal(foreign.error, null);
    assert.deepEqual(foreign.data, []);
    const reserved = await client
      .from("profiles")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", own);
    assert.ok(reserved.error);
    const forged = await client
      .from("profiles")
      .insert({ id: crypto.randomUUID(), name: "must not exist" });
    assert.ok(forged.error);
  }
  const publicRead = await anon.from("profiles").select("id");
  assert.ok(publicRead.error);
  console.log(
    "REAL API: two verified users, own read/update, cross-user denial, reserved fields and anonymous denial passed.",
  );
} catch {
  console.error(
    "REAL API verification failed or is not configured. Check two ordinary sessions, applied migration and connectivity. No credentials printed.",
  );
  process.exitCode = 1;
}
