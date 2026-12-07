import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

test("migración en PostgreSQL local: RLS y privilegios con dos identidades normales", async () => {
  const db = new PGlite();
  const a = "00000000-0000-4000-8000-000000000001",
    b = "00000000-0000-4000-8000-000000000002",
    c = "00000000-0000-4000-8000-000000000003";
  try {
    // Minimal local auth harness, not the real Supabase Auth service.
    await db.exec(`create role anon; create role authenticated; create schema auth;
      create table auth.users(id uuid primary key,raw_user_meta_data jsonb);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated;`);
    await db.exec(
      await readFile(
        new URL(
          "../supabase/migrations/202612050001_private_profiles.sql",
          import.meta.url,
        ),
        "utf8",
      ),
    );
    await db.query("insert into auth.users values ($1,$2),($3,$4),($5,$6)", [
      a,
      '{"name":{}}',
      b,
      '{"name":null}',
      c,
      "{}",
    ]);
    const asUser = async (id: string) => {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
        id,
      ]);
      await db.exec("set role authenticated");
    };
    await asUser(a);
    await db.query("insert into public.profiles(id,name) values ($1,$2)", [
      a,
      "Ana",
    ]);
    await asUser(b);
    await db.query("insert into public.profiles(id,name) values ($1,$2)", [
      b,
      "Bea",
    ]);
    await asUser(a);
    assert.deepEqual(
      (await db.query<{ id: string }>("select id from public.profiles")).rows,
      [{ id: a }],
    );
    assert.equal(
      (await db.query("select * from public.profiles where id=$1", [b])).rows
        .length,
      0,
    );
    await db.query("update public.profiles set name=$1 where id=$2", [
      "Ana editada",
      a,
    ]);
    await db.query("update public.profiles set name=$1 where id=$2", [
      "Ataque",
      b,
    ]);
    await assert.rejects(
      db.query("insert into public.profiles(id,name) values ($1,$2)", [
        c,
        "Impostor",
      ]),
    );
    await assert.rejects(
      db.query("update public.profiles set id=$1 where id=$2", [c, a]),
    );
    await assert.rejects(
      db.query("update public.profiles set created_at=now() where id=$1", [a]),
    );
    await assert.rejects(
      db.query("update public.profiles set updated_at=now() where id=$1", [a]),
    );
    await assert.rejects(
      db.query("delete from public.profiles where id=$1", [a]),
    );
    await assert.rejects(
      db.query(
        "insert into public.profiles(id,name,created_at) values ($1,$2,now())",
        [a, "Name"],
      ),
    );
    await assert.rejects(
      db.query("update public.profiles set name=$1 where id=$2", [" ", a]),
    );
    await asUser(b);
    assert.equal(
      (await db.query<{ name: string }>("select name from public.profiles"))
        .rows[0].name,
      "Bea",
    );
    await db.query("update public.profiles set name=$1 where id=$2", [
      "Bea editada",
      b,
    ]);
    await asUser(a);
    assert.equal(
      (await db.query<{ name: string }>("select name from public.profiles"))
        .rows[0].name,
      "Ana editada",
    );
    // Missing profile is retryable and duplicate creation does not overwrite accepted edits.
    await db.query(
      "insert into public.profiles(id,name) values ($1,$2) on conflict(id) do nothing",
      [a, "No overwrite"],
    );
    assert.equal(
      (await db.query<{ name: string }>("select name from public.profiles"))
        .rows[0].name,
      "Ana editada",
    );
    await db.exec("reset role; set role anon");
    await assert.rejects(db.query("select * from public.profiles"));
    await assert.rejects(
      db.query("insert into public.profiles(id,name) values ($1,$2)", [
        c,
        "Visitor",
      ]),
    );
  } finally {
    await db.close();
  }
});
