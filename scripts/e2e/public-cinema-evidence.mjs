import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

/** Uses only the caller's isolated local fixture server. No production writes. */
export async function verifyPublicCinema(page, { origin, outputDir, albumSlug }) {
  assert.match(origin, /^http:\/\/(127\.0\.0\.1|localhost):\d+$/);
  await mkdir(outputDir, { recursive: true });
  const evidence = { routes: [], scenes: [], contact: [], motion: [], metrics: [], scope: "local synthetic fixture only" };
  const pageErrors = [];
  const onPageError = error => pageErrors.push(error.message);
  page.on("pageerror", onPageError);
  await page.addInitScript(() => {
    window.__cinemaMetrics = { cls: 0, lcp: 0 };
    new PerformanceObserver(list => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cinemaMetrics.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver(list => { for (const e of list.getEntries()) window.__cinemaMetrics.lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
  });
  const routes = ["/", "/portfolio", `/ensaios/${albumSlug}`, "/contato", "/arquivo", "/servicos", "/servicos/retratos", "/fotografia", "/fotografia/joinville"];
  for (const path of routes) {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(origin + path, { waitUntil: "networkidle" });
    assert.equal(await page.locator('[data-public-experience="collage-cinema"]').count(), 1, `public presentation: ${path}`);
    assert.equal(await page.locator("h1").count(), 1, `one heading: ${path}`);
    assert.equal(await page.locator(".motion-control").count(), 1, `one motion preference: ${path}`);
    const colors = await page.locator(".site-shell").evaluate(el => {
      const s = getComputedStyle(el);
      return ["--collage-purple", "--collage-yellow", "--collage-paper", "--collage-ink"].map(name => s.getPropertyValue(name).trim());
    });
    assert.deepEqual(colors, ["#422079", "#ffe43b", "#f7f4ef", "#18131e"]);
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), `overflow: ${path} @ ${width}`);
    }
    evidence.routes.push(path);
    console.log(`PASS public cinema route ${path} at five responsive widths`);
    evidence.metrics.push({ path, ...await page.evaluate(() => window.__cinemaMetrics) });
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(origin + "/", { waitUntil: "networkidle" });
  const primaryAction = page.locator(".cinema-cta");
  assert.ok(await primaryAction.evaluate(el => { const rect = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)); }), "home CTA is not covered by an overlay");
  await primaryAction.click();
  await page.waitForURL(origin + "/portfolio");
  for (const path of ["/", `/ensaios/${albumSlug}`]) {
    await page.goto(origin + path, { waitUntil: "networkidle" });
    const scene = page.locator(".cinema-scene").first();
    await scene.waitFor({ state: "visible" });
    assert.ok(await scene.locator(".cinema-navigation").evaluate(el => el.getBoundingClientRect().bottom <= innerHeight), `opening actions visible without scrolling: ${path}`);
    const metrics = await page.evaluate(() => window.__cinemaMetrics);
    assert.ok(metrics.cls <= .1, `initial scene CLS ${metrics.cls}: ${path}`);
    for (const [label, fraction] of [["start", 0], ["middle", .5], ["end", 1]]) {
      await scene.evaluate((el, fraction) => {
        const top = el.getBoundingClientRect().top + scrollY;
        scrollTo({ top: top + Math.max(0, el.offsetHeight - innerHeight) * fraction, behavior: "instant" });
      }, fraction);
      await page.waitForTimeout(100);
      const progress = await scene.evaluate(el => Number(el.style.getPropertyValue("--scene-progress")));
      assert.ok(Math.abs(progress - fraction) < .12, `scene position ${path}: ${label} = ${progress}`);
      await page.screenshot({ path: join(outputDir, `${path === "/" ? "home" : "essay"}-${label}.png`) });
      evidence.scenes.push({ path, label, progress });
    }
    await page.getByRole("button", { name: "Reduzir movimento", exact: true }).click();
    assert.equal(await scene.getAttribute("data-motion"), "reduced");
    assert.equal(await scene.locator(".cinema-stage").evaluate(el => getComputedStyle(el).position), "relative");
    await page.getByRole("button", { name: "Ativar movimento", exact: true }).click();
  }
  await page.goto(origin + `/ensaios/${albumSlug}`, { waitUntil: "networkidle" });
  const coverSrc = await page.locator(".cinema-focus img").getAttribute("src");
  const coverUrl = new URL(coverSrc, origin).href;
  await page.route(coverUrl, route => route.abort());
  await page.reload({ waitUntil: "networkidle" });
  await page.locator(".cinema-focus.cinema-print-unavailable").waitFor();
  assert.ok(await page.locator("h1").isVisible(), "image failure retains the album heading");
  await page.unroute(coverUrl);
  await page.goto(origin + "/contato", { waitUntil: "networkidle" });
  await page.getByLabel("Nome", { exact: true }).fill("Pessoa de teste");
  await page.getByLabel("Conte um pouco da sua ideia", { exact: true }).fill("Mensagem fictícia para verificar o formulário local.");
  await page.getByLabel("Nome", { exact: true }).focus();
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  assert.equal(await page.getByLabel("Nome", { exact: true }).inputValue(), "Pessoa de teste");
  assert.equal(await page.evaluate(() => document.activeElement?.id), "name");
  await page.route("**/api/public/inquiries", route => route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: { message: "Falha temporária de teste" } }) }));
  await page.getByRole("button", { name: "Enviar pedido", exact: true }).click();
  await page.getByRole("status").filter({ hasText: "Falha temporária de teste" }).waitFor();
  assert.equal(await page.getByLabel("Nome", { exact: true }).inputValue(), "Pessoa de teste");
  await page.unroute("**/api/public/inquiries");
  await page.route("**/api/public/inquiries", route => route.fulfill({ status: 201, contentType: "application/json", body: "{}" }));
  await page.getByRole("button", { name: "Enviar pedido", exact: true }).click();
  await page.getByRole("status").filter({ hasText: "Mensagem recebida" }).waitFor();
  assert.equal(await page.getByLabel("Nome", { exact: true }).inputValue(), "");
  await page.unroute("**/api/public/inquiries");
  evidence.contact.push("focus and inputs survive scroll", "error retains inputs", "successful submission resets form");
  await page.goto(origin + "/portfolio", { waitUntil: "networkidle" });
  const destinations = await page.locator(".essay-link").evaluateAll(links => links.map(a => a.getAttribute("href")));
  assert.equal(new Set(destinations).size, destinations.length);
  const filters = page.locator(".portfolio-filter button");
  if (await filters.count() > 1) {
    await filters.nth(1).click();
    const filtered = await page.locator(".essay-link").evaluateAll(links => links.map(a => a.getAttribute("href")));
    assert.ok(filtered.every(href => destinations.includes(href)));
    await filters.first().click();
    assert.deepEqual(await page.locator(".essay-link").evaluateAll(links => links.map(a => a.getAttribute("href"))), destinations);
  }
  await page.goto(origin + "/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Reduzir movimento", exact: true }).click();
  await page.goto(origin + "/portfolio", { waitUntil: "networkidle" });
  assert.equal(await page.getByRole("button", { name: "Ativar movimento", exact: true }).getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator('[data-public-motion="reduced"]').count(), 1);
  evidence.motion.push("preference survives route change");
  await page.getByRole("button", { name: "Ativar movimento", exact: true }).click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(origin + "/", { waitUntil: "networkidle" });
  assert.ok(await page.getByRole("button", { name: "Movimento reduzido pelo dispositivo", exact: true }).isDisabled());
  const noScript = await page.context().browser().newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  try {
    const reader = await noScript.newPage();
    for (const path of ["/", `/ensaios/${albumSlug}`]) {
      const response = await reader.goto(origin + path, { waitUntil: "domcontentloaded" });
      assert.equal(response.status(), 200);
      assert.ok(await reader.locator("h1").isVisible(), `initial HTML heading without JavaScript: ${path}`);
      assert.ok(await reader.locator(".cinema-navigation a").first().isVisible());
    }
  } finally { await noScript.close(); }
  assert.deepEqual(pageErrors, [], "no unhandled errors in public presentation");
  page.off("pageerror", onPageError);
  await writeFile(join(outputDir, "public-cinema.json"), JSON.stringify(evidence, null, 2));
}
