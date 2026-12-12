import { describe, expect, it } from "vitest";
import { siteThemeRootProps } from "../../app/lib/site-theme";
import { applySitePreset, PUNCTUM_DEFAULT_SITE_CONFIG } from "../../shared/config";

describe("public cinema presentation boundary", () => {
  it("activates the public experience only for the explicit collage presentation", () => {
    const config = applySitePreset(PUNCTUM_DEFAULT_SITE_CONFIG, "colagem-autoral");
    expect(siteThemeRootProps(config, "collage-cinema")).toHaveProperty("data-public-experience", "collage-cinema");
    expect(siteThemeRootProps(config)).not.toHaveProperty("data-public-experience");
    expect(siteThemeRootProps(PUNCTUM_DEFAULT_SITE_CONFIG, "collage-cinema")).not.toHaveProperty("data-public-experience");
  });
  it("leaves the saved palette and resolved colors unchanged when activating cinema", () => {
    const config = applySitePreset(PUNCTUM_DEFAULT_SITE_CONFIG, "colagem-autoral");
    const before = structuredClone(config);
    const ordinary = siteThemeRootProps(config);
    const cinema = siteThemeRootProps(config, "collage-cinema");
    expect(cinema.style).toEqual(ordinary.style);
    expect(cinema["data-theme-palette"]).toBe("nocturne-plum");
    expect(cinema.style).toHaveProperty("--color-background", "#120a17");
    expect(config).toEqual(before);
  });
});

import { cinemaTimeline } from "../../app/components/visual/cinema-timeline";

describe("immersive cinematic timeline", () => {
  it("approaches, expands, holds and exits in distinct reversible phases", () => {
    expect(cinemaTimeline(0, "expressive")).toMatchObject({ approach: 0, expansion: 0, exit: 0 });
    const approach = cinemaTimeline(.28, "expressive");
    expect(approach.approach).toBeGreaterThan(0);
    expect(approach.expansion).toBe(0);
    expect(approach.foreground).toBeGreaterThan(approach.background);
    const hold = cinemaTimeline(.8, "expressive");
    expect(hold.expansion).toBe(1);
    expect(hold.exit).toBe(0);
    expect(cinemaTimeline(1, "expressive").exit).toBe(1);
    expect(cinemaTimeline(.28, "expressive")).toEqual(approach);
  });
  it("clamps invalid progress and respects the motion intensity", () => {
    expect(cinemaTimeline(Number.NaN, "expressive")).toEqual(cinemaTimeline(0, "expressive"));
    expect(cinemaTimeline(8, "expressive")).toEqual(cinemaTimeline(1, "expressive"));
    expect(cinemaTimeline(-1, "expressive")).toEqual(cinemaTimeline(0, "expressive"));
    expect(cinemaTimeline(.5, "subtle").foreground).toBeLessThan(cinemaTimeline(.5, "expressive").foreground);
    expect(cinemaTimeline(1, "none")).toMatchObject({ approach: 0, expansion: 0, exit: 0, foreground: 0, background: 0 });
  });
});

import { gallerySheetSource, sheetViewportMedia } from "../../app/lib/album-artwork";

describe("responsive photographic delivery", () => {
  it("limits the sheet to a viewport where its uncropped width fits the frame", () => {
    expect(sheetViewportMedia(1255, 1673, 1, 0.59)).toBe("(max-width: 480px), (min-width: 701px) and (max-width: 813px)");
    expect(sheetViewportMedia(800, 1200, 1)).toBe("(max-width: 426px)");
    expect(sheetViewportMedia(1600, 900, 1, 0.43)).toBe("(max-width: 640px), (min-width: 701px) and (max-width: 1488px)");
    expect(sheetViewportMedia(null, null, 1)).toBeUndefined();
  });
  it("uses the uncropped sheet only for canonical public gallery URLs", () => {
    expect(gallerySheetSource("/media/photo-a/gallery")).toBe("/media/photo-a/sheet");
    expect(gallerySheetSource("/media/photo-a/card")).toBeNull();
    expect(gallerySheetSource("/admin/media/photo-a/gallery")).toBeNull();
    expect(gallerySheetSource("/photos/p002.jpg")).toBeNull();
    expect(gallerySheetSource("https://example.com/media/photo-a/gallery")).toBeNull();
    expect(gallerySheetSource("/media/photo-a/gallery?token=example")).toBeNull();
  });
});
