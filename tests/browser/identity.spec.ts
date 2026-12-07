import { test, expect } from "@playwright/test";
test("cuenta protegida rechaza visitantes incluso con perfil demo administrador", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem(
      "azavi_profile",
      JSON.stringify({
        name: "Admin Demo",
        email: "demo@example.test",
        role: "supplier",
        admin: true,
      }),
    ),
  );
  const response = await page.goto("/cuenta");
  await expect(page).toHaveURL(/\/auth\/ingresar\?next=/);
  await expect(
    page.getByRole("heading", { name: "Iniciar sesión" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Mi cuenta real" }),
  ).toHaveCount(0);
  expect(response?.headers()["cache-control"]).toMatch(/private|no-store/);
  await page.goto("/auth/actualizar-clave");
  await expect(page).toHaveURL(/\/auth\/error$/);
});
test("callbacks ausentes o malformados no autorizan ni redirigen a destinos externos", async ({
  request,
  page,
}) => {
  for (const path of [
    "/auth/confirm?next=https://evil.test",
    "/auth/confirm?type=service_role&token_hash=invalid&next=//evil.test",
    "/auth/callback?next=https://evil.test",
    "/auth/confirm?type=email&token_hash=invalid&next=https://evil.test",
  ]) {
    const result = await request.get(path, { maxRedirects: 0 });
    expect(result.status()).toBe(303);
    expect(new URL(result.headers().location).pathname).toBe("/auth/error");
    expect(result.headers()["cache-control"]).toContain("no-store");
  }
  await page.goto("/auth/error");
  await expect(
    page.getByRole("heading", { name: "No pudimos verificar el enlace" }),
  ).toBeVisible();
});
test("formularios accesibles y validación local sin enviar correos", async ({
  page,
}) => {
  await page.goto("/auth/registro");
  await page.getByLabel("Nombre", { exact: true }).fill("Prueba");
  await page.getByLabel("Correo electrónico").fill("not-an-email");
  await page.getByRole("button", { name: "Crear cuenta", exact: true }).click();
  expect(
    await page
      .getByLabel("Correo electrónico")
      .evaluate((el: HTMLInputElement) => el.checkValidity()),
  ).toBe(false);
  await page.getByLabel("Correo electrónico").fill("local@example.test");
  await page.getByLabel("Contraseña", { exact: true }).fill("short");
  await page.getByLabel("Repetir contraseña").fill("short");
  expect(
    await page
      .getByLabel("Contraseña", { exact: true })
      .evaluate((el: HTMLInputElement) => el.checkValidity()),
  ).toBe(false);
  // No valid submissions: invented addresses never reach Supabase/email.
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto("/auth/recuperar");
  await expect(
    page.getByRole("heading", { name: "Recuperar contraseña" }),
  ).toBeVisible();
  await page.goto("/");
  await page.getByRole("link", { name: "Cuenta real", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Iniciar sesión" }),
  ).toBeVisible();
});
