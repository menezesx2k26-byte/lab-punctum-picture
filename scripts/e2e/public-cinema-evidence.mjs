import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { verifyShutterRoll } from "./shutter-roll-evidence.mjs";

/** Exercise the real picture candidate selection and the two-stage error fallback. */
export async function verifyPortfolioMedia(browser, origin, outputDir) {
  const report = [];
  const selector = ".portfolio-grid .essay-link";
  for (const { width, deviceScaleFactor } of [{ width: 390, deviceScaleFactor: 1 }, { width: 390, deviceScaleFactor: 2 }, { width: 1024, deviceScaleFactor: 1 }]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor });
    try {
      const page = await context.newPage();
      await page.goto(origin + "/portfolio", { waitUntil: "domcontentloaded" });
      const index = await page.locator(selector).evaluateAll(links =>
        links.findIndex(link => {
          const source = link.querySelector(".essay-artwork picture source[srcset]");
          return source && (innerWidth > 700 || matchMedia(source.media).matches);
        }));
      assert.ok(index >= 0, "published portfolio fixture has a responsive media candidate");
      const card = page.locator(selector).nth(index);
      const photo = card.locator(".essay-artwork img");
      const src = await photo.getAttribute("src");
      const gallery = new URL(src, origin).href;
      const sheet = gallery.replace(/\/gallery$/, "/sheet");
      const waitImage = async suffix => {
        await card.scrollIntoViewIfNeeded();
        await page.waitForFunction(({ selector, index, suffix }) => {
          const img = document.querySelectorAll(selector)[index]?.querySelector(".essay-artwork img");
          return img?.complete && img.naturalWidth > 0 && new URL(img.currentSrc).pathname.endsWith(suffix);
        }, { selector, index, suffix });
      };
      const sheetMatches = await card.locator("picture source").evaluate(source => matchMedia(source.media).matches);
      await waitImage(sheetMatches && deviceScaleFactor === 1 ? "/sheet" : "/gallery");
      const candidate = await photo.evaluate(async img => {
        const bitmap = await createImageBitmap(await (await fetch(img.currentSrc)).blob());
        const result = { currentSrc: new URL(img.currentSrc).pathname, width: Number(img.getAttribute("width")),
          height: Number(img.getAttribute("height")), loading: img.loading, priority: img.fetchPriority,
          decodedWidth: bitmap.width, decodedHeight: bitmap.height, renderedWidth: img.clientWidth, renderedHeight: img.clientHeight };
        bitmap.close();
        return result;
      });
      assert.ok(candidate.width > 0 && candidate.height > 0);
      if (candidate.currentSrc.endsWith("/sheet")) {
        assert.ok(candidate.decodedWidth + 1 >= Math.min(candidate.width, candidate.renderedWidth * deviceScaleFactor));
        assert.ok(candidate.decodedHeight + 1 >= Math.min(candidate.height, candidate.renderedHeight * deviceScaleFactor));
      }
      const frames = await page.locator(selector).evaluateAll(links => links.map(link => {
        const artwork = link.querySelector(".essay-artwork");
        return { ratio: Number(getComputedStyle(link).getPropertyValue("--essay-cover-ratio")),
          rendered: artwork.offsetWidth / artwork.offsetHeight };
      }));
      for (const frame of frames) if (frame.ratio > 0) assert.ok(Math.abs(frame.ratio - frame.rendered) < .02);
      report.push({ width, deviceScaleFactor, sheetMatches, candidate, frames });
      if (width === 390 && deviceScaleFactor === 1) {
        const artwork = card.locator(".essay-artwork");
        const before = await artwork.boundingBox();
        await page.route(sheet, route => route.abort());
        await page.reload({ waitUntil: "domcontentloaded" });
        await waitImage("/gallery");
        assert.equal(await card.locator("picture source").count(), 0, "failed sheet falls back to full-size gallery");
        await page.route(gallery, route => route.abort());
        await page.reload({ waitUntil: "domcontentloaded" });
        await card.scrollIntoViewIfNeeded();
        await card.locator(".essay-artwork .artwork-empty[role=img]").waitFor();
        assert.ok(await card.locator(".essay-artwork .artwork-empty").getAttribute("aria-label"));
        const after = await artwork.boundingBox();
        assert.ok(before && after && Math.abs(before.height - after.height) <= 1, "fallback preserves the photographic frame height");
        await page.screenshot({ path: join(outputDir, "portfolio-media-unavailable.png") });
        report.push({ fallback: "sheet to gallery to accessible placeholder" });
      }
    } finally { await context.close(); }
  }
  await writeFile(join(outputDir, "portfolio-media.json"), JSON.stringify(report, null, 2));
  return report;
}

/** Uses only the caller's isolated local fixture server. No production writes. */
export async function verifyPublicCinema(page, { origin, outputDir, albumSlug, scope = "local synthetic fixture only" }) {
  assert.match(origin, /^http:\/\/(127\.0\.0\.1|localhost):\d+$/);
  await mkdir(outputDir, { recursive: true });
  const evidence = { routes: [], scenes: [], contact: [], motion: [], metrics: [], scope };
  const pageErrors = [];
  const onPageError = error => pageErrors.push(error.message);
  page.on("pageerror", onPageError);
  await page.addInitScript(() => {
    window.__cinemaMetrics = { cls: 0, lcp: 0 };
    new PerformanceObserver(list => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cinemaMetrics.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver(list => { for (const e of list.getEntries()) window.__cinemaMetrics.lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
  });
  const routes = ["/", "/portfolio", `/ensaios/${albumSlug}`, "/contato", "/arquivo", "/servicos",
    ...["retratos", "eventos", "musica-e-shows", "fotografia-esportiva", "familias", "fotografia-documental"].map(slug => "/servicos/" + slug),
    "/fotografia", ...["joinville", "curitiba", "sao-bento-do-sul", "rio-negrinho", "campo-alegre"].map(slug => "/fotografia/" + slug)];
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
  const primaryAction = page.locator(".roll-card .roll-button");
  assert.ok(await primaryAction.evaluate(el => { const rect = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)); }), "home CTA is not covered by an overlay");
  await primaryAction.click();
  await page.waitForURL(origin + "/portfolio");
  evidence.shutterRoll = await verifyShutterRoll(page, { origin, outputDir: join(outputDir,"zip-roll") });
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const path of [`/ensaios/${albumSlug}`]) {
    await page.goto(origin + path, { waitUntil: "networkidle" });
    const scene = page.locator(".cinema-scene").first();
    await scene.waitFor({ state: "visible" });
    assert.ok(await scene.locator(".cinema-navigation").evaluate(el => el.getBoundingClientRect().bottom <= innerHeight), `opening actions visible without scrolling: ${path}`);
    const metrics = await page.evaluate(() => window.__cinemaMetrics);
    assert.ok(metrics.cls <= .1, `initial scene CLS ${metrics.cls}: ${path}`);
    const samples = [];
    for (const [label, fraction] of [["start", 0], ["approach", .28], ["middle", .5], ["hold", .8], ["end", 1], ["rewind", .28]]) {
      await scene.evaluate((el, fraction) => {
        const top = el.getBoundingClientRect().top + scrollY;
        scrollTo({ top: top + Math.max(0, el.offsetHeight - innerHeight) * fraction, behavior: "instant" });
      }, fraction);
      await page.waitForFunction(expected => {
        const scene = document.querySelector(".cinema-scene");
        return scene && Math.abs(Number(scene.style.getPropertyValue("--scene-progress")) - expected) < .12;
      }, fraction);
      const state = await scene.evaluate(el => {
        const focus = el.querySelector(".cinema-focus");
        return {
          progress: Number(el.style.getPropertyValue("--scene-progress")),
          expansion: Number(el.style.getPropertyValue("--cinema-expansion")),
          width: focus.getBoundingClientRect().width,
          clip: getComputedStyle(focus).clipPath,
        };
      });
      const { progress } = state;
      assert.ok(Math.abs(progress - fraction) < .12, `scene position ${path}: ${label} = ${progress}`);
      await page.screenshot({ path: join(outputDir, `${path === "/" ? "home" : "essay"}-${label}.png`) });
      evidence.scenes.push({ path, label, ...state });
      samples.push(state);
    }
    assert.ok(samples[3].width > samples[0].width * 2, `photograph opens to full screen: ${path}`);
    assert.notEqual(samples[3].clip, samples[4].clip, `paper cut: ${path}`);
    assert.ok(Math.abs(samples[1].expansion - samples[5].expansion) < .03, `reversible scroll: ${path}`);
    await page.getByRole("button", { name: "Reduzir movimento", exact: true }).click();
    assert.equal(await scene.getAttribute("data-motion"), "reduced");
    assert.equal(await scene.locator(".cinema-stage").evaluate(el => getComputedStyle(el).position), "relative");
    await page.getByRole("button", { name: "Ativar movimento", exact: true }).click();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin + "/", { waitUntil: "networkidle" });
  const mobileScene = page.locator(".punctum-roll").first();
  await mobileScene.waitFor();
  const satellite = mobileScene.locator(".roll-drop").first();
  if (await satellite.count()) {
    const first = await mobileScene.locator('[data-roll="far"]').evaluate(el => el.style.transform);
    await mobileScene.locator('.roll-track').evaluate(el => scrollTo({ top: scrollY + el.getBoundingClientRect().top + innerHeight * .6, behavior: "instant" }));
    await page.waitForTimeout(250);
    assert.notEqual(await mobileScene.locator('[data-roll="far"]').evaluate(el => el.style.transform), first, "mobile follows the reference camera path");
    assert.equal(await mobileScene.locator(".roll-stage").evaluate(el => getComputedStyle(el).position), "sticky");
    await page.screenshot({ path: join(outputDir, "home-mobile-parallax.png") });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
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
  const reel = page.locator(".portfolio-reel .photo-carousel-track");
  if (await reel.count()) {
    await reel.scrollIntoViewIfNeeded();
    const slides = reel.locator(".photo-carousel-slide");
    if (await slides.count() > 1 && await reel.evaluate(el => el.scrollWidth > el.clientWidth + 1)) {
      const next = page.getByRole("button", { name: "Próximas fotografias" });
      await next.click();
      await page.waitForFunction(() => document.querySelector(".portfolio-reel .photo-carousel-track").scrollLeft > 0);
      await page.getByRole("button", { name: "Reduzir movimento", exact: true }).click();
      assert.equal(await reel.locator(".reel-image").first().evaluate(el => getComputedStyle(el).animationName), "none");
      await page.getByRole("button", { name: "Fotografias anteriores" }).click();
      await page.waitForFunction(() => document.querySelector(".portfolio-reel .photo-carousel-track").scrollLeft < 2);
      await reel.focus();
      assert.equal(await reel.evaluate(el => document.activeElement === el), true);
      await page.keyboard.press("ArrowRight");
      await page.waitForFunction(() => document.querySelector(".portfolio-reel .photo-carousel-track").scrollLeft > 0);
      await page.screenshot({ path: join(outputDir, "portfolio-reel-keyboard.png") });
      await page.getByRole("button", { name: "Ativar movimento", exact: true }).click();
      evidence.motion.push("reel controls, keyboard scrolling and reduced motion");
    }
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
      assert.ok(await reader.locator(path === "/" ? ".roll-card a" : ".cinema-navigation a").first().isVisible());
    }
  } finally { await noScript.close(); }
  assert.deepEqual(pageErrors, [], "no unhandled errors in public presentation");
  page.off("pageerror", onPageError);
  evidence.panoramaFallback = [];
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(origin + `/ensaios/${albumSlug}`, { waitUntil: "networkidle" });
    const frame = page.locator(".gallery-frame.landscape").first();
    const image = frame.locator("img");
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(photo => photo.decode());
    const before = await image.boundingBox();
    const source = new URL(await image.getAttribute("src"), origin);
    const routePattern = "**" + source.pathname.replace(/\/gallery$/, "") + "/**";
    await page.route(routePattern, route => route.abort());
    try {
      await page.reload({ waitUntil: "domcontentloaded" });
      await frame.scrollIntoViewIfNeeded();
      const fallback = frame.locator(".artwork-empty[role=img]");
      await fallback.waitFor();
      const after = await fallback.boundingBox();
      assert.ok(before && after && Math.abs(before.height - after.height) <= 1 && Math.abs(before.width - after.width) <= 1, "panorama fallback keeps the photographic geometry");
      assert.equal(await fallback.getAttribute("aria-label"), "Panorama sintético");
      assert.equal(await fallback.evaluate(el => getComputedStyle(el).padding), "0px");
      evidence.panoramaFallback.push({ width, before, after });
    } finally { await page.unroute(routePattern); }
  }
  evidence.media = await verifyPortfolioMedia(page.context().browser(), origin, outputDir);
  await writeFile(join(outputDir, "public-cinema.json"), JSON.stringify(evidence, null, 2));
}
