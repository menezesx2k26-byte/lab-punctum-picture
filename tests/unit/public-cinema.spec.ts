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
