import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteThemeRoot } from "../../app/components/SiteThemeRoot";
import { HomeHeroSection } from "../../app/sections/home/HomeHeroSection";
import { LiveAlbum } from "../../app/components/LiveAlbum";
import { PortfolioGrid } from "../../app/components/PortfolioGrid";
import { PhotoCarousel } from "../../app/components/PhotoCarousel";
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
    const image = { id: "real-1", src: "/media/real-1/gallery", alt: "Fotografia auxiliar", number: 1, albumSlug: "luz-real", albumTitle: "Luz real", category: "Documental", width: 1255, height: 1673 };
    const html = render(createElement(HomeHeroSection, { copy, section, visualIdentity: "colagem-autoral", images: [image, image] }));
    expect(html.match(/data-roll-photo=/g)).toHaveLength(1);
    expect(html).not.toContain('class="roll-drop cinema-satellite');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('alt=""');
    expect(html).not.toContain("https://");
    expect(html).toContain("/media/real-1/sheet 1x, /media/real-1/gallery 2x");
    expect(html).toContain('width="1255" height="1673"');
  });
  it("keeps gallery resolution for satellite crops with extreme or unknown proportions", () => {
    const base = { id: "portrait", src: "/media/portrait/gallery", alt: "Auxiliar", number: 1, albumSlug: "luz-real", albumTitle: "Luz real", category: "Documental" };
    const images = [
      { ...base, width: 400, height: 2400 },
      { ...base, id: "panorama", src: "/media/panorama/gallery", width: 2400, height: 400 },
      { ...base, id: "unknown", src: "/media/unknown/gallery" },
      { ...base, id: "normal", src: "/media/normal/gallery", width: 800, height: 1200 },
    ];
    const html = render(createElement(HomeHeroSection, { copy, section, visualIdentity: "colagem-autoral", images }));
    for (const id of ["portrait", "panorama", "unknown"]) {
      expect(html).toContain('/media/' + id + '/gallery');
      expect(html).not.toContain('/media/' + id + '/sheet');
    }
    expect(html).toContain('/media/normal/sheet');
    const data = album();
    const unknown = { ...data.images[0], width: null, height: null };
    const detail = render(createElement(LiveAlbum, { album: { ...data, images: [unknown, data.images[1]] }, editorial: config.editorial.album, brandName: "Punctum Picture", presentation: "collage-cinema" }));
    expect(detail.slice(0, detail.indexOf('id="sequencia"'))).not.toContain('/media/photo-a/sheet');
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
  it("loads lightweight auxiliary prints while keeping the expanding cover at gallery resolution", () => {
    const html = render(createElement(LiveAlbum, { album: album(), editorial: config.editorial.album, brandName: "Punctum Picture", presentation: "collage-cinema" }));
    const opening = html.slice(0, html.indexOf('id="sequencia"'));
    expect(opening).toContain('/media/photo-a/sheet 1x, /media/photo-a/gallery 2x');
    expect(opening).toContain('width="800" height="1200"');
    expect(opening).not.toContain('/media/photo-b/sheet');
    expect(opening).toContain('src="/media/photo-b/gallery"');
  });
  it("keeps an editorial album opening when there is no cover or photograph", () => {
    const html = render(createElement(LiveAlbum, { album: album({ coverImageId: null, coverUrl: null, images: [] }), editorial: config.editorial.album, brandName: "Punctum Picture", presentation: "collage-cinema" }));
    expect(html).toContain("cinema-album");
    expect(html).toContain("Luz &amp; presença");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("undefined");
  });
  it("reserves the original cover proportions before the image loads", () => {
    const portrait = album({ coverWidth: 800, coverHeight: 1200 });
    const landscape = album({ id: "wide", slug: "wide", coverWidth: 1600, coverHeight: 900 });
    const unknown = album({ id: "legacy", slug: "legacy", coverWidth: 0, coverHeight: null });
    const html = render(<PortfolioGrid albums={[portrait, landscape, unknown]} cinematic />);
    expect(html).toContain('--essay-cover-ratio:0.6666666666666666');
    expect(html).toContain('--essay-cover-ratio:1.7777777777777777');
    expect(html).toContain('width="800" height="1200"');
    expect(html).toContain('width="1600" height="900"');
    expect(html.match(/--essay-cover-ratio:/g)).toHaveLength(2);
  });
  it("retains separate album destinations and the empty portfolio state", () => {
    const html = render(createElement(PortfolioGrid, { albums: [album(), album({ id: "second", slug: "outra-historia", title: "Outra história" })] }));
    expect(html).toContain('href="/ensaios/luz-real"');
    expect(html).toContain('href="/ensaios/outra-historia"');
    const empty = render(createElement(PortfolioGrid, { albums: [] }));
    expect(empty).toContain("Novas histórias estão a caminho");
    expect(empty).not.toContain('href="/ensaios/');
  });
  it("renders the spatial reel with responsive original photographs and accessible navigation", () => {
    const html = render(createElement(PhotoCarousel, { cinematic: true, images: [{ id: "reel-1", number: 1,
      src: "/media/reel-1/gallery", alt: "Retrato", albumSlug: "luz-real", albumTitle: "Luz real",
      category: "Retrato", width: 800, height: 1200 }] }));
    expect(html).toContain('/media/reel-1/sheet 1x, /media/reel-1/gallery 2x');
    expect(html).toContain('width="800" height="1200"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('href="/ensaios/luz-real"');
    expect(html).toContain('aria-label="Próximas fotografias"');
    expect(html).toContain('aria-label="Seleção de fotografias"');
  });
  it("uses recovered legacy photo dimensions only in the cinematic album presentation", () => {
    const entry = album({ images: [
      { id: "photo-b", altText: "Panorama", width: 1440, height: 960, storedDimensions: { width: null, height: null }, position: 0, url: "/media/photo-b/gallery", thumbUrl: "/media/photo-b/thumb" },
      { id: "known-wide", altText: "Panorama cadastrado", width: 1440, height: 960, position: 1, url: "/media/known-wide/gallery", thumbUrl: "/media/known-wide/thumb" },
    ] });
    const legacy = render(<LiveAlbum album={entry} editorial={config.editorial.album} brandName="Punctum Picture" />);
    const cinematic = render(<LiveAlbum album={entry} editorial={config.editorial.album} brandName="Punctum Picture" presentation="collage-cinema" />);
    expect(legacy.match(/class="gallery-frame landscape"/g)).toHaveLength(1);
    expect(legacy).toMatch(/<figure class="gallery-frame"><img[^>]*width="1600"[^>]*height="1200"/);
    expect(cinematic.match(/class="gallery-frame landscape"/g)).toHaveLength(2);
    expect(cinematic).toContain('width="1440" height="960"');
  });
  it("preserves legacy portfolio and album markup outside the cinematic preset", () => {
    const entry = album({ coverWidth: 800, coverHeight: 1200 });
    const portfolio = render(<PortfolioGrid albums={[entry]} />);
    expect(portfolio).not.toContain("<picture");
    expect(portfolio).not.toContain("--essay-cover-ratio");
    const detail = render(<LiveAlbum album={entry} editorial={config.editorial.album} brandName="Punctum Picture" />);
    expect(detail).not.toContain("<picture");
    expect(detail).toContain('class="album-hero"');
    const reel = render(<PhotoCarousel images={[{ id: "reel-1", number: 1, src: "/media/reel-1/gallery", alt: "Retrato", albumSlug: "luz-real", albumTitle: "Luz real", category: "Retrato" }]} />);
    expect(reel).not.toContain("<picture");
    expect(reel).not.toContain("--reel-image-ratio");
  });
});
