import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type BrowserContextOptions, type Page } from "@playwright/test";
import { TEST_ADMIN } from "../../playwright.config";

const VIEWPORTS = {
  movil: { width: 390, height: 844 },
  tableta: { width: 820, height: 1180 },
  escritorio: { width: 1440, height: 900 },
} as const;

const OFFICIAL = {
  instagram: "https://www.instagram.com/atwosaint/",
  youtube: "https://www.youtube.com/@atwosaint2",
  tiktok: "https://www.tiktok.com/@atwosaint",
  traktrain: "https://traktrain.com/atwosaint",
  email: "https://mail.google.com/mail/?view=cm&to=atwosaint2%40gmail.com",
};

/** Por defecto, desactiva el movimiento para que las comprobaciones de diseño sean estables. */
async function open(browser: Browser, viewport: { width: number; height: number } = VIEWPORTS.escritorio, options: BrowserContextOptions = {}) {
  const context = await browser.newContext({ viewport, reducedMotion: "reduce", ...options });
  const page = await context.newPage();
  return { context, page };
}

async function violations(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  return result.violations.map((v) => `${v.impact}: ${v.id} (${v.nodes.length}) — ${v.nodes[0]?.html.slice(0, 140)}`);
}

async function noOverflow(page: Page) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(0);
}

const PAGES = [
  "/",
  "/music",
  "/music/demo-02",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/cookies",
  "/admin/login",
  "/no-existe",
];

test.describe("accesibilidad (axe, WCAG 2.2 AA)", () => {
  for (const [vpName, viewport] of Object.entries(VIEWPORTS)) {
    for (const path of PAGES) {
      test(`${path} · ${vpName}`, async ({ browser }) => {
        const { context, page } = await open(browser, viewport);
        await page.goto(path, { waitUntil: "networkidle" });
        expect(await violations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});

test.describe("Catálogo de instrumentales", () => {
  test("Music abre directamente en la raíz y la barra solo muestra Music y About", async ({ browser }) => {
    const { context, page } = await open(browser);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Instrumentals");
    await expect(page.locator(".cd-orbit__track .cd-scene--link")).toHaveCount(6);

    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav.getByRole("link")).toHaveText(["Music", "About"]);
    await expect(nav.getByRole("link", { name: "Music" })).toHaveAttribute("aria-current", "page");
    await nav.getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(nav.getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page");
    await nav.getByRole("link", { name: "Music" }).click();
    await expect(page).toHaveURL(/\/$/);
    await context.close();
  });

  test("los enlaces a cada instrumental también funcionan sin JavaScript", async ({ browser }) => {
    const { context, page } = await open(browser, VIEWPORTS.escritorio, { javaScriptEnabled: false });
    await page.goto("/");
    await page.getByRole("link", { name: /Low Orbit/ }).click();
    await expect(page).toHaveURL(/\/music\/demo-02$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Low Orbit (demo)");
    await expect(page.getByRole("link", { name: "License on Traktrain" })).toBeVisible();
    await context.close();
  });

  test("el puntero inclina el disco y revela el trazo", async ({ browser }) => {
    const { context, page } = await open(browser, VIEWPORTS.escritorio, { reducedMotion: "no-preference" });
    await page.goto("/");
    await expect(page.locator(".cd-orbit")).toHaveAttribute("data-ready", "true");
    const disc = page.locator(".cd-orbit__track .cd-scene--link").first();
    await expect(disc).toBeInViewport({ ratio: 0.8 });
    const entrance = disc.locator("..");
    await expect(entrance).toHaveCSS("animation-name", "cd-orbit-arrive");
    await expect.poll(() => entrance.evaluate((el) => el.getAnimations().every((animation) => animation.playState === "finished"))).toBe(true);
    const box = (await disc.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.4);
    await expect.poll(() => disc.evaluate((el) => el.style.getPropertyValue("--tilt-y"))).not.toBe("");
    await expect(disc.locator(".cd-sketch")).toHaveCSS("--sketch-sweep", "360deg");
    await page.mouse.move(0, 0);
    await expect.poll(() => disc.evaluate((el) => el.style.getPropertyValue("--tilt-y"))).toBe("");
    await context.close();
  });

  test("el scroll vertical desplaza los CDs a la izquierda y actualiza la ficha en foco", async ({ browser }) => {
    const { context, page } = await open(browser);
    await page.goto("/");
    const orbit = page.locator(".cd-orbit");
    await expect(orbit).toHaveAttribute("data-ready", "true");
    const scene = orbit.locator(".cd-orbit__stage");
    const top = (await scene.boundingBox())!.y;
    const first = orbit.locator(".cd-orbit__item").first();
    const initialLeft = (await first.boundingBox())!.x;
    const second = orbit.locator(".cd-orbit__item").nth(1);
    const distance = (await second.boundingBox())!.x - initialLeft;
    await page.mouse.move(40, 360);
    await page.mouse.wheel(0, distance);
    await expect(orbit.getByRole("heading", { level: 2 })).toHaveText("Low Orbit (demo)");
    await expect.poll(async () => (await first.boundingBox())!.x).toBeLessThan(initialLeft - distance * 0.85);
    expect((await scene.boundingBox())!.y).toBeCloseTo(top, 0);
    await orbit.getByRole("button", { name: "Next disc" }).click();
    await expect(orbit.getByRole("heading", { level: 2 })).toHaveText("Concrete Dreams (demo)");
    await context.close();
  });

  test("arrastrar gira el disco sin abrirlo y un clic posterior abre la ficha", async ({ browser }) => {
    const { context, page } = await open(browser);
    await page.goto("/");
    const disc = page.getByRole("link", { name: "Midnight Static (demo)", exact: true });
    await expect(disc).toBeInViewport({ ratio: 0.8 });
    const { x, y, width, height } = (await disc.boundingBox())!;
    await page.mouse.move(x + width * 0.29, y + height * 0.4);
    await page.mouse.down();
    await page.mouse.move(x + width * 0.76, y + height * 0.57, { steps: 8 });
    await expect(disc).toHaveAttribute("data-grabbing", "true");
    const rotation = await disc.evaluate((el) => Number.parseFloat(el.style.getPropertyValue("--drag-y")));
    expect(rotation).toBeGreaterThan(115);
    await page.mouse.up();
    await expect(disc).not.toHaveAttribute("data-grabbing", "true");
    await expect(page).toHaveURL(/\/$/);
    await disc.click();
    await expect(page).toHaveURL(/\/music\/demo-01$/);
    await context.close();
  });

  test("se puede abrir una ficha desde el catálogo con el teclado", async ({ browser }) => {
    const { context, page } = await open(browser);
    await page.goto("/music");
    const track = page.getByRole("link", { name: /Low Orbit/ });
    await track.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/music\/demo-02$/);
    await expect(page.locator("audio")).toHaveCount(1);
    expect(await page.locator("audio").evaluate((audio: HTMLAudioElement) => audio.paused && !audio.currentSrc)).toBe(true);
    await page.getByRole("link", { name: "All instrumentals" }).click();
    await expect(page).toHaveURL(/\/$/);
    await context.close();
  });

  for (const [vpName, viewport] of Object.entries(VIEWPORTS)) {
    test(`el catálogo y la ficha caben en pantalla · ${vpName}`, async ({ browser }) => {
      const { context, page } = await open(browser, viewport);
      await page.goto("/");
      await expect(page.locator(".cd-orbit__track .cd-scene--link")).toHaveCount(6);
      const discs = page.locator(".cd-orbit__track .cd-scene--link");
      await expect(discs.first()).toBeInViewport({ ratio: 0.8 });
      await expect(discs.nth(1)).toBeInViewport();
      expect((await discs.first().boundingBox())!.width).toBeGreaterThan(viewport.width * 0.35);
      await noOverflow(page);
      await page.goto("/music/demo-03");
      await noOverflow(page);
      await context.close();
    });
  }
});

test.describe("Ficha de instrumental", () => {
  test("incluye metadatos, descripción, arte y etiquetas para compartir", async ({ page, request }) => {
    await page.goto("/music/demo-02");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Low Orbit (demo)");
    await expect(page.locator(".cd-detail__meta")).toContainText("86 BPM");
    await expect(page.locator(".cd-detail__meta")).toContainText("A minor");
    await expect(page.locator(".cd-detail__description")).toContainText("Contenido de demostración");
    await expect(page.locator(".cd-detail__texture img")).toBeVisible();
    const html = await (await request.get("/music/demo-02")).text();
    expect(html).toMatch(/property="og:title"/);
    expect(html).toMatch(/rel="canonical"/);
  });

  test("reproduce, pausa, adelanta y cambia de pista con un solo elemento de audio", async ({ page }) => {
    await page.goto("/music/demo-01");
    const audio = page.locator("audio");
    await page.getByRole("button", { name: "Play Midnight Static (demo)" }).click();
    await expect(page.getByRole("button", { name: "Pause Midnight Static (demo)" })).toBeVisible();
    const position = page.getByRole("slider", { name: "Playback position" });
    await expect(position).toBeEnabled();
    await page.getByRole("button", { name: "Pause Midnight Static (demo)" }).click();
    expect(await audio.evaluate((el: HTMLAudioElement) => el.paused)).toBe(true);
    await position.fill("1");
    expect(await audio.evaluate((el: HTMLAudioElement) => el.currentTime)).toBeCloseTo(1, 1);

    await page.getByRole("link", { name: "All instrumentals" }).click();
    await page.getByRole("link", { name: /Low Orbit/ }).click();
    await page.getByRole("button", { name: "Play Low Orbit (demo)" }).click();
    await expect(audio).toHaveAttribute("data-id", "demo-02");
    await expect(audio).toHaveCount(1);
  });

  test("el minirreproductor permite pausar y volver a la instrumental", async ({ page }) => {
    await page.goto("/music/demo-01");
    await page.getByRole("button", { name: "Play Midnight Static (demo)" }).click();
    await expect(page.getByRole("button", { name: "Pause Midnight Static (demo)" })).toBeVisible();
    await page.getByRole("link", { name: "About", exact: true }).click();
    const mini = page.getByRole("region", { name: "Now playing" });
    await expect(mini).toContainText("Midnight Static (demo)");
    await mini.getByRole("button", { name: /^Pause/ }).click();
    expect(await page.locator("audio").evaluate((el: HTMLAudioElement) => el.paused)).toBe(true);
    await mini.getByRole("link").click();
    await expect(page).toHaveURL(/\/music\/demo-01$/);
    await expect(mini).toHaveCount(0);
  });

  test("la compra abre Traktrain de forma segura y usa el perfil cuando falta enlace propio", async ({ page }) => {
    await page.goto("/music/demo-01");
    const buy = page.getByRole("link", { name: "License on Traktrain" });
    await expect(buy).toHaveAttribute("href", OFFICIAL.traktrain);
    await expect(buy).toHaveAttribute("target", "_blank");
    await expect(buy).toHaveAttribute("rel", "noopener noreferrer");
  });

  test("desde un enlace directo en móvil, escuchar y comprar están a la vista", async ({ browser }) => {
    const { context, page } = await open(browser, VIEWPORTS.movil, { isMobile: true, hasTouch: true });
    await page.goto("/music/demo-02");
    const play = page.getByRole("button", { name: "Play Low Orbit (demo)" });
    for (const target of [play, page.getByRole("link", { name: "License on Traktrain" })]) {
      await expect(target).toBeInViewport({ ratio: 1 });
      expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    await play.tap();
    await expect(page.getByRole("button", { name: "Pause Low Orbit (demo)" })).toBeVisible();
    await context.close();
  });
});

test.describe("About y contacto", () => {
  test("About está en inglés y no añade datos inventados", async ({ browser }) => {
    const { context, page } = await open(browser);
    await page.goto("/about");
    await expect(page.locator("main")).toContainText("independent creative project based in Spain");
    await expect(page.locator("main")).toContainText("Independent by nature. Creative without boundaries.");
    await context.close();
  });

  test("Contacto: todos los canales con los enlaces oficiales y apertura segura", async ({ browser }) => {
    const { context, page } = await open(browser);
    await page.goto("/contact");
    for (const href of Object.values(OFFICIAL)) {
      const link = page.locator(".nv-contact").locator(`a[href="${href}"]`);
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute("target", "_blank");
      expect(await link.getAttribute("rel")).toMatch(/noopener/);
    }
    await context.close();
  });
});

test.describe("pie de página y documentos legales", () => {
  for (const path of ["/", "/music", "/about", "/contact", "/privacy"]) {
    test(`redes, contacto y enlaces legales · ${path}`, async ({ browser }) => {
      const { context, page } = await open(browser);
      await page.goto(path);
      const footer = page.locator("footer.nv-footer");
      await expect(footer.getByRole("img", { name: "aTwoSaint" })).toBeVisible();
      for (const href of Object.values(OFFICIAL)) {
        const link = footer.locator(`a[href="${href}"]`);
        await expect(link).toHaveCount(1);
        await expect(link).toHaveAttribute("target", "_blank");
        expect(await link.getAttribute("rel")).toMatch(/noopener/);
      }
      await expect(footer.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/contact");
      for (const [name, href] of [["Privacy Policy", "/privacy"], ["Terms of Use", "/terms"], ["Cookie Policy", "/cookies"]]) {
        await expect(footer.getByRole("link", { name })).toHaveAttribute("href", href);
      }
      await expect(footer).toContainText(`© ${new Date().getFullYear()}`);
      await context.close();
    });
  }

  test("los iconos del pie son botones táctiles de al menos 44 px", async ({ browser }) => {
    const { context, page } = await open(browser, VIEWPORTS.movil);
    await page.goto("/about");
    for (const a of await page.locator("footer.nv-footer__social a, .nv-footer__social a").all()) {
      const b = (await a.boundingBox())!;
      expect(b.width).toBeGreaterThanOrEqual(44);
      expect(b.height).toBeGreaterThanOrEqual(44);
    }
    await context.close();
  });

  test("los documentos legales dicen lo que la web hace de verdad", async ({ browser }) => {
    const { context, page } = await open(browser);
    await page.goto("/cookies");
    await expect(page.locator("main")).toContainText("no analytics, advertising or tracking cookies");
    await expect(page.locator("main")).toContainText("__Host-atw_session");
    // Sin cookies no esenciales no hay banner de consentimiento.
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.goto("/privacy");
    await expect(page.locator("main")).toContainText("Traktrain");
    await expect(page.locator("main")).toContainText("atwosaint2@gmail.com");
    await page.goto("/terms");
    await expect(page.locator("main")).toContainText("preview for listening only");
    // Visitar la web no crea ninguna cookie.
    await page.goto("/music");
    expect(await context.cookies()).toEqual([]);
    await context.close();
  });
});

test.describe("rutas y cabeceras", () => {
  test("un beat inexistente devuelve 404", async ({ request }) => {
    expect((await request.get("/music/no-existe")).status()).toBe(404);
  });

  test("cabeceras de seguridad presentes", async ({ request }) => {
    const h = (await request.get("/")).headers();
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["strict-transport-security"]).toContain("max-age=");
    expect(h["cross-origin-opener-policy"]).toBe("same-origin");
    const csp = h["content-security-policy"];
    for (const d of [
      "default-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
      "connect-src 'self' https://vercel.com https://*.public.blob.vercel-storage.com",
    ]) {
      expect(csp).toContain(d);
    }
    expect(csp).not.toMatch(/script-src[^;]*https?:/); // ningún script de otros sitios
    expect(h["x-powered-by"]).toBeUndefined();
  });

  test("robots.txt oculta /admin", async ({ request }) => {
    const body = await (await request.get("/robots.txt")).text();
    expect(body).toContain("Disallow: /admin");
  });

  test("Home, Archives y Referencias redirigen al catálogo", async ({ request }) => {
    for (const path of ["/home", "/archives", "/archives/estudio-de-forma-001", "/referencias", "/referencias/estudio-de-forma-001"]) {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(response.headers().location).toBe("/");
    }
  });

  test("el HTML público no contiene nombres de secretos ni rutas de administración visibles", async ({ request }) => {
    for (const path of ["/", "/music", "/about", "/contact"]) {
      const html = await (await request.get(path)).text();
      for (const word of ["DATABASE_URL", "BLOB_READ_WRITE_TOKEN", "AUTH_SECRET", "ADMIN_PASSWORD"]) {
        expect(html, `${path} contiene ${word}`).not.toContain(word);
      }
    }
  });

  test("las rutas de la API de administración solo aceptan lo previsto", async ({ request }) => {
    expect((await request.get("/api/admin/music/upload")).status()).toBe(405);
    const bad = await request.post("/api/admin/music/upload", { data: "no-json", headers: { "content-type": "application/json" } });
    expect(bad.status()).toBe(400);
  });
});

test.describe("administración", () => {
  test("sin sesión, /admin/music redirige al acceso con un 307", async ({ request }) => {
    const res = await request.get("/admin/music", { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    expect(res.headers().location).toContain("/admin/login");
  });

  test("sin sesión, la subida de audio se rechaza con 401", async ({ request }) => {
    const res = await request.post("/api/admin/music/upload", {
      data: {
        type: "blob.generate-client-token",
        payload: { pathname: "musica/audio/x.mp3", clientPayload: null, multipart: false },
      },
    });
    expect(res.status()).toBe(401);
  });

  test("sin sesión, /admin redirige al acceso con un 307", async ({ request }) => {
    const res = await request.get("/admin", { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    expect(res.headers().location).toContain("/admin/login");
  });

  test("una cookie de sesión falsificada no da acceso", async ({ request }) => {
    for (const name of ["__Host-atw_session", "atw_session"]) {
      const res = await request.get("/admin", {
        maxRedirects: 0,
        headers: { cookie: `${name}=eyJhbGciOiJub25lIn0.eyJzdWIiOiJhZG1pbiJ9.` },
      });
      expect(res.status()).toBe(307);
    }
  });

  test("el acceso no se indexa", async ({ page }) => {
    await page.goto("/admin/login");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("contraseña incorrecta: mensaje genérico, correo conservado, contraseña vaciada", async ({ page }) => {
    await page.goto("/admin/login", { waitUntil: "networkidle" });
    await page.fill("input[name=email]", TEST_ADMIN.email);
    await page.fill("input[name=password]", "contraseña-incorrecta-123");
    await page.click("button[type=submit]");
    await expect(page.locator("form [role=alert]")).toHaveText("Correo o contraseña incorrectos.");
    await expect(page.locator("input[name=email]")).toHaveValue(TEST_ADMIN.email);
    await expect(page.locator("input[name=password]")).toHaveValue("");
  });

  test("correo incorrecto: el mismo mensaje que con contraseña incorrecta", async ({ page }) => {
    await page.goto("/admin/login", { waitUntil: "networkidle" });
    await page.fill("input[name=email]", "otra@example.test");
    await page.fill("input[name=password]", TEST_ADMIN.password);
    await page.click("button[type=submit]");
    await expect(page.locator("form [role=alert]")).toHaveText("Correo o contraseña incorrectos.");
  });

  test("credenciales correctas: sesión con cookies seguras y paso a /admin", async ({ page, context }) => {
    await page.goto("/admin/login", { waitUntil: "networkidle" });
    await page.fill("input[name=email]", TEST_ADMIN.email);
    await page.fill("input[name=password]", TEST_ADMIN.password);
    await page.click("button[type=submit]");
    await expect(page).toHaveURL(/\/admin$/);

    const cookies = await context.cookies();
    const session = cookies.find((c) => c.name.endsWith("atw_session"));
    expect(session, "cookie de sesión").toBeTruthy();
    expect(session!.httpOnly).toBe(true);
    expect(session!.secure).toBe(true);
    expect(session!.sameSite).toBe("Strict");
    const hint = cookies.find((c) => c.name === "atw_admin");
    expect(hint?.httpOnly).toBe(false); // solo una pista visual, sin valor de seguridad
  });
});
