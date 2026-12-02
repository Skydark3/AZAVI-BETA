import { test, expect, type Page } from "@playwright/test";

const item = {
  key: "valid",
  id: 1,
  qty: 100,
  finish: "Kraft",
  unit: 1.8,
  refName: "",
};
const profile = {
  name: "Perfil conservado",
  email: "demo@example.test",
  role: "buyer",
};
const order = {
  id: "AZ-REGRESSION",
  date: "2026-12-01T12:00:00Z",
  items: [item],
  customer: { name: "Demo", district: "Lima" },
  status: "Cotizada",
  total: 180,
};
declare global {
  interface Window {
    demoWrites: string[];
    demoRemovals: string[];
    readDemoRaw: (key: string) => string | null;
  }
}
async function seed(page: Page, values: Record<string, string>) {
  await page.goto("/");
  await page.evaluate((values) => {
    for (const [key, value] of Object.entries(values))
      localStorage.setItem(key, value);
  }, values);
}
async function deleteFromPrivacy(page: Page) {
  await page.getByRole("button", { name: "Privacidad de la demo" }).click();
  await page
    .getByRole("button", { name: "Eliminar mis datos de demostración" })
    .click();
  await page
    .getByRole("button", { name: "Sí, eliminar datos locales" })
    .click();
}
async function expectScreen(page: Page, title: string) {
  const heading = page.locator("#demo-dialog-title");
  await expect(heading).toHaveText(title);
  await expect(heading).toBeFocused();
  await expect(
    page.getByRole("dialog", { name: title, exact: true }),
  ).toBeVisible();
}

test("recuperación mixta y JSON corrupto conservan datos válidos sin escritura inicial", async ({
  page,
}) => {
  const cart = JSON.stringify([
    {
      key: "x",
      id: 1,
      qty: { valueOf: null, toString: null },
      finish: "Kraft",
    },
    item,
    null,
    { ...item, key: "bad", qty: -1 },
  ]);
  await seed(page, {
    azavi_cart: cart,
    azavi_profile: JSON.stringify(profile),
    azavi_favorites: "[1,8]",
    azavi_orders: "{broken",
  });
  await page.addInitScript(() => {
    window.demoWrites = [];
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      window.demoWrites.push(key);
      return set.call(this, key, value);
    };
  });
  await page.reload();
  await page
    .getByRole("button", { name: "Abrir carrito de cotizaciones" })
    .click();
  await expect(page.locator(".cart-row")).toHaveCount(1);
  expect(await page.evaluate(() => window.demoWrites)).toEqual([]);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Mi cuenta", exact: true }).click();
  await expectScreen(page, "Hola, Perfil conservado.");
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", {
      name: "Quitar de favoritos: Caja para pizza kraft",
      exact: true,
    })
    .click();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("azavi_favorites")))
    .toBe("[8]");
  expect(await page.evaluate(() => localStorage.getItem("azavi_orders"))).toBe(
    "{broken",
  );
  expect(await page.evaluate(() => localStorage.getItem("azavi_profile"))).toBe(
    JSON.stringify(profile),
  );
  expect(await page.evaluate(() => window.demoWrites)).toEqual([
    "azavi_favorites",
  ]);
});

test("fallo de lectura de una clave no la sobrescribe ni bloquea las demás", async ({
  page,
}) => {
  const original = JSON.stringify([item]);
  await seed(page, {
    azavi_cart: original,
    azavi_profile: JSON.stringify(profile),
    azavi_favorites: "[1]",
  });
  await page.addInitScript(() => {
    const get = Storage.prototype.getItem,
      set = Storage.prototype.setItem;
    window.readDemoRaw = (key) => get.call(localStorage, key);
    window.demoWrites = [];
    Storage.prototype.getItem = function (key) {
      if (key === "azavi_cart")
        throw new DOMException("blocked", "SecurityError");
      return get.call(this, key);
    };
    Storage.prototype.setItem = function (key, value) {
      window.demoWrites.push(key);
      return set.call(this, key, value);
    };
  });
  await page.reload();
  await expect(
    page.getByText(/No se pudieron recuperar o eliminar/),
  ).toBeVisible();
  await page.getByRole("button", { name: "Mi cuenta", exact: true }).click();
  await expectScreen(page, "Hola, Perfil conservado.");
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", {
      name: "Quitar de favoritos: Caja para pizza kraft",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", { name: "Ver Caja para pizza kraft", exact: true })
    .click();
  await page.getByRole("button", { name: "Añadir a mi solicitud" }).click();
  await expect
    .poll(() => page.evaluate(() => window.demoWrites))
    .toEqual(["azavi_favorites"]);
  expect(await page.evaluate(() => window.readDemoRaw("azavi_cart"))).toBe(
    original,
  );
  await page.reload();
  expect(await page.evaluate(() => window.readDemoRaw("azavi_cart"))).toBe(
    original,
  );
});

test("fallo de todas las lecturas no dispara escrituras de estado vacío", async ({
  page,
}) => {
  await seed(page, { azavi_profile: JSON.stringify(profile) });
  await page.addInitScript(() => {
    const get = Storage.prototype.getItem,
      set = Storage.prototype.setItem;
    window.readDemoRaw = (key) => get.call(localStorage, key);
    window.demoWrites = [];
    Storage.prototype.getItem = () => {
      throw Error("read blocked");
    };
    Storage.prototype.setItem = function (key, value) {
      window.demoWrites.push(key);
      return set.call(this, key, value);
    };
  });
  await page.reload();
  await expect(
    page.getByText(/No se pudieron recuperar o eliminar/),
  ).toBeVisible();
  await page
    .getByRole("button", {
      name: "Guardar en favoritos: Caja para pizza kraft",
      exact: true,
    })
    .click();
  expect(await page.evaluate(() => window.demoWrites)).toEqual([]);
  expect(await page.evaluate(() => window.readDemoRaw("azavi_profile"))).toBe(
    JSON.stringify(profile),
  );
});

test("eliminación usa removeItem aunque setItem falle, persiste tras recargar y respeta otras claves", async ({
  page,
}) => {
  await seed(page, {
    azavi_cart: JSON.stringify([item]),
    azavi_favorites: "[1]",
    azavi_profile: JSON.stringify(profile),
    azavi_orders: JSON.stringify([order]),
    another_app: "keep",
  });
  await page.addInitScript(() => {
    window.demoRemovals = [];
    const remove = Storage.prototype.removeItem;
    Storage.prototype.setItem = () => {
      throw new DOMException("quota", "QuotaExceededError");
    };
    Storage.prototype.removeItem = function (key) {
      window.demoRemovals.push(key);
      return remove.call(this, key);
    };
  });
  await page.reload();
  await deleteFromPrivacy(page);
  await expect(page.locator("#toast")).toHaveText(
    "Datos de demostración eliminados.",
  );
  expect(await page.evaluate(() => window.demoRemovals)).toEqual([
    "azavi_cart",
    "azavi_favorites",
    "azavi_profile",
    "azavi_orders",
  ]);
  expect(
    await page.evaluate(() =>
      Object.fromEntries(
        [
          "azavi_cart",
          "azavi_favorites",
          "azavi_profile",
          "azavi_orders",
          "another_app",
        ].map((key) => [key, localStorage.getItem(key)]),
      ),
    ),
  ).toEqual({
    azavi_cart: null,
    azavi_favorites: null,
    azavi_profile: null,
    azavi_orders: null,
    another_app: "keep",
  });
  await page.reload();
  await page
    .getByRole("button", { name: "Abrir carrito de cotizaciones" })
    .click();
  await expectScreen(page, "Tu solicitud está por empezar.");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Mi cuenta", exact: true }).click();
  await expectScreen(page, "El empaque ideal te está esperando.");
  expect(
    await page.evaluate(() => localStorage.getItem("azavi_orders")),
  ).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem("another_app"))).toBe(
    "keep",
  );
});

test("eliminación parcial intenta todas las claves y mantiene solo los datos que no pudo eliminar", async ({
  page,
}) => {
  await seed(page, {
    azavi_cart: JSON.stringify([item]),
    azavi_favorites: "[1]",
    azavi_profile: JSON.stringify(profile),
    azavi_orders: JSON.stringify([order]),
    another_app: "keep",
  });
  await page.addInitScript(() => {
    window.demoRemovals = [];
    window.demoWrites = [];
    const remove = Storage.prototype.removeItem,
      set = Storage.prototype.setItem;
    Storage.prototype.removeItem = function (key) {
      window.demoRemovals.push(key);
      if (key === "azavi_profile") throw Error("blocked");
      return remove.call(this, key);
    };
    Storage.prototype.setItem = function (key, value) {
      window.demoWrites.push(key);
      return set.call(this, key, value);
    };
  });
  await page.reload();
  await deleteFromPrivacy(page);
  await expect(page.locator("#toast")).toContainText(
    "No se pudo completar la eliminación",
  );
  expect(await page.evaluate(() => window.demoRemovals)).toEqual([
    "azavi_cart",
    "azavi_favorites",
    "azavi_profile",
    "azavi_orders",
  ]);
  expect(await page.evaluate(() => window.demoWrites)).toEqual([]);
  await page.getByRole("button", { name: "Mi cuenta", exact: true }).click();
  await expectScreen(page, "Hola, Perfil conservado.");
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Abrir carrito de cotizaciones" })
    .click();
  await expectScreen(page, "Tu solicitud está por empezar.");
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", {
      name: "Guardar en favoritos: Caja para pizza kraft",
      exact: true,
    })
    .click();
  await expect
    .poll(() => page.evaluate(() => window.demoWrites))
    .toEqual(["azavi_favorites"]);
  expect(
    await page.evaluate(() => localStorage.getItem("azavi_orders")),
  ).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem("another_app"))).toBe(
    "keep",
  );
  await page.reload();
  await page.getByRole("button", { name: "Mi cuenta", exact: true }).click();
  await expectScreen(page, "Hola, Perfil conservado.");
});

test("foco producto → proveedor, comparación → producto, edición, Tab y retorno con activador ausente", async ({
  page,
}) => {
  await page.goto("/");
  const opener = page.getByRole("button", {
    name: "Ver Caja para pizza kraft",
    exact: true,
  });
  await opener.focus();
  await page.keyboard.press("Enter");
  await expectScreen(page, "Caja para pizza kraft");
  const quantity = page.locator("dialog input[type=number]");
  await quantity.fill("500");
  await expect(quantity).toBeFocused();
  await page
    .getByRole("button", { name: "Ver proveedor: Kraft & Co." })
    .click();
  await expectScreen(page, "Kraft & Co.");
  for (const key of ["Tab", "Shift+Tab"])
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press(key);
      expect(
        await page
          .locator("dialog")
          .evaluate((el) => el.contains(document.activeElement)),
      ).toBe(true);
    }
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await page.locator(".product-card").nth(0).getByRole("checkbox").check();
  await page.locator(".product-card").nth(1).getByRole("checkbox").check();
  await page.getByRole("button", { name: "Comparar selección" }).click();
  await expectScreen(page, "Compara tus opciones");
  await page
    .locator("dialog")
    .getByRole("button", { name: "Cotizar", exact: false })
    .first()
    .click();
  await expectScreen(page, "Caja para pizza kraft");
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Comparar selección" }),
  ).toBeFocused();
  await opener.click();
  await expectScreen(page, "Caja para pizza kraft");
  await opener.evaluate((el) => el.remove());
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("textbox", { name: "Buscar empaques o proveedores" }),
  ).toBeFocused();
});

test("otras pantallas cambian foco y nombre, pero actualizar estado conserva el control activo", async ({
  page,
}) => {
  await seed(page, {
    azavi_profile: JSON.stringify(profile),
    azavi_orders: JSON.stringify([order]),
    azavi_cart: JSON.stringify([item]),
  });
  await page.reload();
  await page
    .getByRole("button", { name: "Abrir carrito de cotizaciones" })
    .click();
  await expectScreen(page, "Mi solicitud de cotización");
  await page.getByRole("button", { name: "Continuar solicitud" }).click();
  await expectScreen(page, "Completa tu solicitud");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Mi cuenta", exact: true }).click();
  await expectScreen(page, "Hola, Perfil conservado.");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Mis solicitudes" })
    .click();
  await expectScreen(page, "Mis solicitudes");
  const accept = page.getByRole("button", { name: "Aceptar cotización demo" });
  await accept.click();
  await expect(page.locator(".status")).toHaveText("Aceptada");
  await expect(page.locator("#demo-dialog-title")).not.toBeFocused();
  await page
    .getByRole("button", { name: "Probar el panel del proveedor" })
    .click();
  await expectScreen(page, "Panel del proveedor");
  const tab = page.getByRole("button", { name: "Catálogo de referencia" });
  await tab.click();
  await expect(tab).toBeFocused();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Privacidad de la demo" }).click();
  await expectScreen(page, "Privacidad de esta demostración");
  await page
    .getByRole("button", { name: "Eliminar mis datos de demostración" })
    .click();
  await expectScreen(page, "¿Eliminar los datos de esta demo?");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Quiero ser proveedor" }).click();
  await expectScreen(page, "Tu empresa tiene un lugar aquí.");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Soy emprendedor" })
    .click();
  await expectScreen(page, "El empaque ideal te está esperando.");
});
