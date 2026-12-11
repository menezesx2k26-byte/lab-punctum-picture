import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { EditorialConfig, HomeSectionConfig } from "../../../shared/config";
import type { CarouselImage } from "../../lib/portfolio";
import { satelliteSheetMedia } from "../../lib/album-artwork";
import { homeSectionAttributes } from "../../sections/home/section-attributes";
import { CinematicScene } from "./CinematicScene";
import { CollagePrint, type CinemaHeroImage } from "./CollagePrint";

export function CinematicCollageHero({ copy, section, hero, images }: {
  copy: EditorialConfig["home"]["hero"];
  section: HomeSectionConfig;
  hero: CinemaHeroImage;
  images: readonly CarouselImage[];
}) {
  const seen = new Set([hero.src]);
  const supporting = images.filter(image => {
    if (seen.has(image.src)) return false;
    seen.add(image.src);
    return true;
  }).slice(0, 4);
  return <div {...homeSectionAttributes(section)}>
    <CinematicScene className="cinema-home" label={copy.eyebrow}>
      <div className="cinema-copy">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1 id="hero-title"><span>{copy.title}</span><em>{copy.accent}</em></h1>
        <p className="cinema-description">{copy.body}</p>
      </div>
      <div className="cinema-photographs" role="group" aria-label="Fotografia de abertura">
        {supporting.map((image, index) => <CollagePrint key={image.id} image={{ ...image, width: image.width || 640, height: image.height || 900 }} caption={image.albumTitle} sheetMedia={satelliteSheetMedia(image.width, image.height)} decorative className={`cinema-satellite cinema-satellite-${index + 1}`} sizes="(max-width: 899px) 30vw, 20vw" />)}
        <CollagePrint image={hero} className="cinema-focus" priority sizes="100vw" />
      </div>
      <nav className="cinema-navigation" aria-label="Explorar fotografias">
        <a className="cinema-skip" href={`#after-${section.id}`}>Ver fotografias <ArrowDown size={18} aria-hidden="true" /></a>
        <div className="cinema-links"><Link href="/arquivo">{copy.secondaryCta}</Link><Link className="cinema-cta" href="/portfolio">{copy.primaryCta}<ArrowUpRight size={18} aria-hidden="true" /></Link></div>
      </nav>
    </CinematicScene>
    <div className="cinema-end" id={`after-${section.id}`} />
  </div>;
}
