import test from "node:test";
import assert from "node:assert/strict";
import {
  safeNext,
  initialProfileName,
  validName,
  validEmail,
  validPassword,
  authError,
} from "../modules/identity/validation";
import { supabaseConfig } from "../lib/supabase/config";
test("destinos de retorno limitados a páginas implementadas", () => {
  for (const input of [
    undefined,
    null,
    "https://other.test",
    "//other.test",
    "/\\other.test",
    "%2f%2fother.test",
    "/auth/callback?next=https://other.test",
    "/cuenta\r\nLocation: x",
  ])
    assert.equal(safeNext(input), "/cuenta");
  assert.equal(safeNext("/auth/actualizar-clave"), "/auth/actualizar-clave");
});
test("validación de identidad y metadatos recuperables sin roles editables", () => {
  assert.equal(validEmail("user@example.test"), true);
  for (const email of ["", null, "a@", "x\ny@example.test"])
    assert.equal(validEmail(email), false);
  for (const password of ["", null, "12345678901", "a".repeat(129)])
    assert.equal(validPassword(password), false);
  assert.equal(validPassword("a".repeat(12)), true);
  for (const name of ["", {}, " ", "a".repeat(81), "name\u0000"])
    assert.equal(validName(name), false);
  for (const metadata of [
    null,
    {},
    [],
    { name: {} },
    { name: " " },
    { name: "a".repeat(81) },
  ])
    assert.equal(initialProfileName(metadata), "Mi perfil");
  assert.equal(initialProfileName({ name: " Ana ", role: "admin" }), "Ana");
  assert.match(authError("email_not_confirmed"), /Confirma/);
  assert.match(authError("invalid_credentials"), /no son correctos/);
});
test("configuración ausente, de ejemplo o privilegiada falla sin revelar valores", () => {
  const oldUrl = process.env.NEXT_PUBLIC_SUPABASE_URL,
    oldKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  try {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    assert.throws(() => supabaseConfig(), /configurado/);
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://project.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY =
      "sb_secret_never_allowed";
    assert.throws(() => supabaseConfig(), /configurado/);
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    process.env.NEXT_PUBLIC_SUPABASE_URL = "http://remote.test";
    assert.throws(() => supabaseConfig(), /HTTPS/);
  } finally {
    if (oldUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = oldUrl;
    if (oldKey === undefined)
      delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    else process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = oldKey;
  }
});
