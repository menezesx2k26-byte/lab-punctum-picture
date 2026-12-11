import { ArrowDown } from "lucide-react";
import type { PublicAlbum } from "../../../shared/public-content";
import { albumArtworkSource, satelliteSheetMedia } from "../../lib/album-artwork";
import { CinematicScene } from "./CinematicScene";
import { CollagePrint } from "./CollagePrint";

export function CinematicAlbumHero({ album }: { album: PublicAlbum }) {
  const source = albumArtworkSource(album);
  const cover = album.images.find(image => image.id === album.coverImageId);
  const supporting = source ? album.images.filter(image => image.id !== album.coverImageId && image.url !== source).slice(0, 2) : [];
  return <CinematicScene className={`cinema-album${source ? "" : " cinema-no-cover"}`} label={album.title}>
    <div className="cinema-copy">
      <p className="eyebrow">{album.categories.map(category => category.name).join(" · ")}</p>
      <h1>{album.title}</h1>
      {album.subtitle ? <p className="cinema-description">{album.subtitle}</p> : null}
      <span className="cinema-note">{album.images.length} fotografias{album.location ? ` · ${album.location}` : ""}</span>
    </div>
    {source ? <div className="cinema-photographs" role="group" aria-label="Capa do ensaio">
      {supporting.map((image, index) => <CollagePrint key={image.id} image={{ src: image.url, alt: image.altText || "", width: image.width || 1200, height: image.height || 1600 }} sheetMedia={satelliteSheetMedia(image.width, image.height)} decorative className={`cinema-satellite cinema-satellite-${index + 1}`} sizes="(max-width: 899px) 30vw, 20vw" />)}
      <CollagePrint image={{ src: source, alt: cover?.altText || `Capa do ensaio ${album.title}`, width: cover?.width || 1600, height: cover?.height || 1200 }} className="cinema-focus" priority sizes="100vw" />
    </div> : null}
    <nav className="cinema-navigation" aria-label="Explorar ensaio"><a className="cinema-skip" href="#sequencia">Ver sequência de fotografias <ArrowDown size={18} aria-hidden="true" /></a></nav>
  </CinematicScene>;
}
