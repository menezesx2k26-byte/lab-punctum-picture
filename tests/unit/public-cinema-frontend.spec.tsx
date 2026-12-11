import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteThemeRoot } from "../../app/components/SiteThemeRoot";
import { HomeHeroSection } from "../../app/sections/home/HomeHeroSection";
import { LiveAlbum } from "../../app/components/LiveAlbum";
import { PortfolioGrid } from "../../app/components/PortfolioGrid";
import { applySitePreset, PUNCTUM_DEFAULT_SITE_CONFIG } from "../../shared/config";
import type { PublicAlbum } from "../../shared/public-content";

const config = applySitePreset(PUNCTUM_DEFAULT_SITE_CONFIG, "colagem-autoral");
const section = config.pages.home.sections.find(s => s.type === "hero")!;
const copy = { ...config.editorial.home.hero, title: "Fotografias que atravessam o tempo", accent: "Presença viva." };
const render = renderToStaticMarkup;
function album(overrides: Partial<PublicAlbum> = {}): PublicAlbum {
  return { id: "album-1", slug: "luz-real", title: "Luz & presença", subtitle: null,
    description: null, location: null, shootDate: null, featured: true, publishedAt: null,
    seoTitle: null, seoDescription: null, coverImageId: "photo-b", coverUrl: null,
    ogImageUrl: null, categories: [], images: [
      { id: "photo-a", altText: "Primeira fotografia", width: 800, height: 1200, position: 0, url: "/media/photo-a/gallery", thumbUrl: "/media/photo-a/thumb" },
      { id: "photo-b", altText: "Segunda fotografia", width: 1200, height: 800, position: 1, url: "/media/photo-b/gallery", thumbUrl: "/media/photo-b/thumb" },
    ], ...overrides };
}

describe("public cinematic collage", () => {
  it("opts in only the selected public collage presentation", () => {
    const html = render(<SiteThemeRoot config={config} presentation="collage-cinema"><main>Conteúdo público</main></SiteThemeRoot>);
    expect(html).toContain('data-public-experience="collage-cinema"');
    expect(html).toContain("Conteúdo público");
    expect(html.match(/class="motion-control"/g)).toHaveLength(1);
    expect(html).toContain("--color-background:#120a17");
    expect(html).toContain('data-theme-palette="nocturne-plum"');
  });
  it("keeps other presets and ordinary shells outside the new presentation", () => {
    for (const props of [{ config }, { config: PUNCTUM_DEFAULT_SITE_CONFIG, presentation: "collage-cinema" as const }]) {
      const html = render(<SiteThemeRoot {...props}>Permanente</SiteThemeRoot>);
      expect(html).not.toContain("data-public-experience");
      expect(html).not.toContain('class="motion-control"');
    }
  });
  it("renders the managed home text and real links before JavaScript", () => {
    const html = render(createElement(HomeHeroSection, { copy, section, visualIdentity: "colagem-autoral" }));
    expect(html).toContain("cinema-home");
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain(copy.title);
    expect(html).toContain(copy.accent);
    expect(html).toContain('href="/portfolio"');
    expect(html).toContain('href="/arquivo"');
    expect(html).toContain('href="#after-home-hero"');
    expect(html).toContain('id="after-home-hero"');
    expect(html).toContain('data-home-section-id="home-hero"');
    expect(html).toContain("/photos/p002.jpg");
    expect(html).not.toContain("cinema-satellite");
  });
  it("honors a Studio hero selection rather than the default candle", () => {
    if (section.type !== "hero") throw new Error("hero fixture");
    const html = render(createElement(HomeHeroSection, { copy, section: { ...section, heroMedia: { kind: "site-media", id: "chosen-photo" } }, visualIdentity: "colagem-autoral", mediaAudience: "admin" }));
    expect(html).toContain("cinema-home");
    expect(html).toContain("/admin/media/chosen-photo/display");
    expect(html).not.toContain("/photos/p002.jpg");
  });
  it("does not replace the protected cinematic opening of other presets", () => {
    const html = render(createElement(HomeHeroSection, { copy, section, visualIdentity: "punctum-default" }));
    expect(html).toContain("lens-story");
    expect(html).not.toContain("cinema-home");
  });
  it("uses unique managed auxiliary photos without duplicate accessible images", () => {
    const image = { id: "real-1", src: "/media/real-1/gallery", alt: "Fotografia auxiliar", number: 1, albumSlug: "luz-real", albumTitle: "Luz real", category: "Documental" };
    const html = render(createElement(HomeHeroSection, { copy, section, visualIdentity: "colagem-autoral", images: [image, image] }));
    expect(html.match(/class="[^"]*cinema-satellite/g)).toHaveLength(1);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('alt=""');
    expect(html).not.toContain("https://");
  });
  it("uses the album cover and preserves the complete sequence and text", () => {
    const html = render(createElement(LiveAlbum, { album: album(), editorial: config.editorial.album, brandName: "Punctum Picture", presentation: "collage-cinema" }));
    expect(html).toContain("cinema-album");
    expect(html).toContain("Luz &amp; presença");
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain('href="#sequencia"');
    expect(html).toContain('id="sequencia"');
    const sequence = html.slice(html.indexOf('id="sequencia"'));
    expect(sequence.indexOf('alt="Primeira fotografia"')).toBeLessThan(sequence.indexOf('alt="Segunda fotografia"'));
  });
  it("keeps an editorial album opening when there is no cover or photograph", () => {
    const html = render(createElement(LiveAlbum, { album: album({ coverImageId: null, coverUrl: null, images: [] }), editorial: config.editorial.album, brandName: "Punctum Picture", presentation: "collage-cinema" }));
    expect(html).toContain("cinema-album");
    expect(html).toContain("Luz &amp; presença");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("undefined");
  });
  it("retains separate album destinations and the empty portfolio state", () => {
    const html = render(createElement(PortfolioGrid, { albums: [album(), album({ id: "second", slug: "outra-historia", title: "Outra história" })] }));
    expect(html).toContain('href="/ensaios/luz-real"');
    expect(html).toContain('href="/ensaios/outra-historia"');
    const empty = render(createElement(PortfolioGrid, { albums: [] }));
    expect(empty).toContain("Novas histórias estão a caminho");
    expect(empty).not.toContain('href="/ensaios/');
  });
});
