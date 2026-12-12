import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteThemeRoot } from "../../app/components/SiteThemeRoot";
import { applySitePreset, PUNCTUM_DEFAULT_SITE_CONFIG } from "../../shared/config";

describe("public cinematic shell", () => {
  it("renders the public content with exactly one motion control in the requested presentation", () => {
    const config = applySitePreset(PUNCTUM_DEFAULT_SITE_CONFIG, "colagem-autoral");
    const html = renderToStaticMarkup(<SiteThemeRoot config={config} presentation="collage-cinema"><main id="conteudo">Histórias reais</main></SiteThemeRoot>);
    expect(html).toContain('data-public-experience="collage-cinema"');
    expect(html).toContain('id="conteudo"');
    expect(html).toContain("Histórias reais");
    expect(html.match(/class="motion-control"/g)).toHaveLength(1);
  });
  it("does not activate public cinema or controls in a non-opted-in shell", () => {
    const config = applySitePreset(PUNCTUM_DEFAULT_SITE_CONFIG, "colagem-autoral");
    const html = renderToStaticMarkup(<SiteThemeRoot config={config}>Privado</SiteThemeRoot>);
    expect(html).not.toContain("data-public-experience");
    expect(html).not.toContain('class="motion-control"');
  });
});
