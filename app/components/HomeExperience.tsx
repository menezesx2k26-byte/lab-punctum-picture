import "../immersive.css";
import "../collage-home.css";
import { MotionControl, StudioMotionProvider } from "./visual/motion-preference";
import type { SiteConfig } from "../../shared/config";
import type {
  PublicAlbumSummary,
  PublicSiteSettings,
} from "../../shared/public-content";
import type { CarouselImage } from "../lib/portfolio";
import { HomeRenderer } from "../sections/home/HomeRenderer";
import { SiteFooter, SiteHeader } from "./SiteChrome";
import { SiteThemeRoot } from "./SiteThemeRoot";

export function HomeExperience({
  site,
  config,
  featuredAlbums,
  carouselImages,
  mediaAudience,
}: {
  site: PublicSiteSettings;
  config: SiteConfig;
  featuredAlbums: PublicAlbumSummary[];
  carouselImages: CarouselImage[];
  mediaAudience?: "public" | "admin";
}) {
  const cinematic = config.identity.sourcePresetId === "colagem-autoral";
  const content = <>
      <SiteHeader site={site} editorial={config.editorial} floating={cinematic} />
      <main id="conteudo">
        <HomeRenderer
          config={config}
          site={site}
          featuredAlbums={featuredAlbums}
          carouselImages={carouselImages}
          mediaAudience={mediaAudience}
        />
      </main>
      <SiteFooter site={site} editorial={config.editorial} />
  </>;
  return (
    <SiteThemeRoot config={config} className="immersive-home" ambientCursor={false} showMotionControl={false} presentation="collage-cinema">
      {cinematic ? content : <StudioMotionProvider intensity={config.theme.motion.intensity}>
        {content}
        <div className="motion-preference-bar"><MotionControl /></div>
      </StudioMotionProvider>}
    </SiteThemeRoot>
  );
}
