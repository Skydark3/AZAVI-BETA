import { test, expect } from "@playwright/test";
test("catálogo, cotizador, persistencia, simulación y teclado", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  await expect(page.locator(".product-card")).toHaveCount(8);
  await page.screenshot({
    path: test.info().outputPath("catalog.png"),
    fullPage: true,
  });
  const search = page.getByRole("textbox", {
    name: "Buscar empaques o proveedores",
  });
  await search.fill("pizza");
  await expect(page.locator(".product-card")).toHaveCount(2);
  await search.fill("zzzz");
  await expect(
    page.getByText("No encontramos empaques con esos filtros."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Limpiar filtros" }).click();
  await page
    .getByRole("button", {
      name: "Guardar en favoritos: Caja para pizza kraft",
      exact: true,
    })
    .click();
  await page.getByRole("button", { name: "♡ Favoritos", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Todos", exact: true }).click();
  await page
    .getByRole("button", { name: "Desde 50 unidades", exact: true })
    .click();
  await expect(page.locator(".product-card")).toHaveCount(5);
  await page.getByRole("button", { name: "Todos", exact: true }).click();
  await page.getByLabel("Ordenar productos").selectOption("price-asc");
  await expect(page.locator(".product-card").first()).toContainText(
    "Box para hamburguesa",
  );
  await page.locator(".product-card").nth(0).getByRole("checkbox").check();
  await page.locator(".product-card").nth(1).getByRole("checkbox").check();
  await page.getByRole("button", { name: "Comparar selección" }).click();
  await expect(
    page.getByRole("heading", { name: "Compara tus opciones" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page
    .getByRole("button", { name: "Ver Caja para pizza kraft", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "500 und.", exact: true }).click();
  await expect(dialog.locator(".quote-total strong")).toHaveText("S/ 830.00");
  await dialog.getByLabel("Cantidad · mínimo 50 unidades").fill("49");
  await expect(dialog.locator(".quote-total strong")).toHaveText("—");
  await dialog.getByLabel("Cantidad · mínimo 50 unidades").fill("500");
  await dialog.getByRole("button", { name: "Añadir a mi solicitud" }).click();
  await page.reload();
  await page
    .getByRole("button", { name: "Abrir carrito de cotizaciones" })
    .click();
  await expect(dialog.locator(".cart-row")).toHaveCount(1);
  await expect(dialog.locator(".cart-total")).toContainText("S/ 830.00");
  await dialog.getByRole("button", { name: "Continuar solicitud" }).click();
  await dialog.getByLabel("Nombre", { exact: true }).fill("Comprador Demo");
  await dialog.getByLabel("Correo", { exact: true }).fill("demo@example.test");
  await dialog.getByLabel("Celular", { exact: true }).fill("999999999");
  await dialog.getByLabel("Distrito de entrega").fill("Lima");
  await dialog.getByRole("checkbox").check();
  await dialog
    .getByRole("button", { name: "Guardar solicitud de demostración" })
    .click();
  await dialog
    .getByRole("button", { name: "Explorar panel proveedor" })
    .click();
  await dialog.getByRole("button", { name: "Simular cotización" }).click();
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Mis solicitudes", exact: true })
    .click();
  await dialog.getByRole("button", { name: "Aceptar cotización demo" }).click();
  await expect(
    dialog.getByText("Aceptada en la demo; no implica un pago o compra."),
  ).toBeVisible();
  await page.reload();
  await page
    .getByRole("button", { name: "Mis solicitudes", exact: true })
    .click();
  await expect(dialog.locator(".status")).toHaveText("Aceptada");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Mi cuenta", exact: true }).click();
  await dialog.getByLabel("Tu nombre", { exact: true }).fill("Perfil Demo");
  await dialog
    .getByLabel("Correo", { exact: true })
    .fill("perfil@example.test");
  await dialog.getByLabel("Nombre de tu emprendimiento").fill("Demo");
  await dialog.getByLabel("Celular", { exact: true }).fill("999999999");
  await dialog.getByRole("checkbox").check();
  await dialog
    .getByRole("button", { name: "Crear perfil de emprendedor" })
    .click();
  await expect(
    dialog.getByRole("heading", { name: "Hola, Perfil Demo." }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Mi cuenta", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Tab");
  expect(
    await dialog.evaluate((el) => el.contains(document.activeElement)),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Mi cuenta", exact: true }),
  ).toBeFocused();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});
test("datos antiguos inválidos y almacenamiento deshabilitado", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("azavi_cart", '[null,{"id":999}]');
    localStorage.setItem("azavi_orders", '{"bad":true}');
    localStorage.setItem("azavi_profile", "bad json");
    localStorage.setItem("azavi_favorites", "{}");
  });
  await page.goto("/");
  await expect(page.locator(".product-card")).toHaveCount(8);
  await page
    .getByRole("button", { name: "Abrir carrito de cotizaciones" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Tu solicitud está por empezar." }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("blocked", "SecurityError");
    };
  });
  await page.reload();
  await page
    .getByRole("button", { name: "Ver Caja para pizza kraft", exact: true })
    .click();
  await page.getByRole("button", { name: "Añadir a mi solicitud" }).click();
  await expect(
    page.getByText(
      "El navegador no permite guardar: los cambios pueden durar solo esta sesión.",
    ),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Abrir carrito de cotizaciones" })
    .click();
  await expect(page.locator(".cart-row")).toHaveCount(1);
});

test("preserva datos previos, limita comparación y conserva perfiles y referencias demo", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "azavi_cart",
      JSON.stringify([
        {
          key: "legacy",
          id: 1,
          qty: 100,
          finish: "Kraft",
          unit: 1.8,
          refName: "",
        },
      ]),
    );
    localStorage.setItem("azavi_favorites", "[1,8]");
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Abrir carrito de cotizaciones" })
    .click();
  await expect(page.locator(".cart-row")).toHaveCount(1);
  await page.getByRole("button", { name: "Eliminar", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Tu solicitud está por empezar." }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  for (let i = 0; i < 3; i++)
    await page.locator(".product-card").nth(i).getByRole("checkbox").check();
  await page.locator(".product-card").nth(3).getByRole("checkbox").click();
  await expect(page.locator(".product-card input:checked")).toHaveCount(3);
  await expect(page.getByRole("status")).toContainText(
    "Puedes comparar hasta 3",
  );
  await page
    .getByRole("button", { name: "Ver Caja para pizza kraft", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Acabado").selectOption("Personalizado");
  await expect(dialog.locator(".quote-total strong")).toHaveText("S/ 225.00");
  await dialog.getByLabel("Imagen de referencia (opcional)").setInputFiles({
    name: "referencia.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aPm8AAAAASUVORK5CYII=",
      "base64",
    ),
  });
  await expect(
    dialog.getByAltText("Vista previa de tu referencia"),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Quiero ser proveedor" }).click();
  await dialog
    .getByLabel("Nombre de la empresa", { exact: true })
    .fill("Proveedor Demo");
  await dialog
    .getByLabel("Correo", { exact: true })
    .fill("proveedor@example.test");
  await dialog.getByLabel("RUC de prueba (11 dígitos)").fill("12345678901");
  await dialog.getByLabel("Ubicación", { exact: true }).fill("Lima");
  await dialog
    .getByLabel("Categoría", { exact: false })
    .first()
    .selectOption("Otro");
  await dialog.getByLabel("Especifica tu categoría").fill("Empaques");
  await dialog.getByRole("checkbox").check();
  await dialog
    .getByRole("button", { name: "Crear perfil de proveedor" })
    .click();
  await expect(
    dialog.getByRole("heading", { name: "Panel del proveedor" }),
  ).toBeVisible();
  await dialog.getByRole("button", { name: "Catálogo de referencia" }).click();
  await expect(dialog.locator("tbody tr")).toHaveCount(8);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Conocer proveedor" }).first().click();
  await dialog.getByRole("button", { name: "Explorar sus empaques" }).click();
  await expect(page.locator(".product-card")).toHaveCount(3);
});
