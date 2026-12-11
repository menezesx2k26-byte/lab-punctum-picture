import Image from "next/image";
import { ResponsivePhoto } from "./ResponsivePhoto";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { PublicAlbum } from "../../shared/public-content";
import type { EditorialConfig } from "../../shared/config";
import { albumArtworkSource, sheetViewportMedia } from "../lib/album-artwork";
import { CinematicAlbumHero } from "./visual/CinematicAlbumHero";

export function LiveAlbum({ album, editorial, brandName, presentation = "default" }: {
  album: PublicAlbum; editorial: EditorialConfig["album"]; brandName: string;
  presentation?: "default" | "collage-cinema";
}) {
  const cover = album.images.find((image) => image.id === album.coverImageId);
  const source = albumArtworkSource(album);
  const coverDimensions = cover?.storedDimensions ?? cover;
  return <>
    {presentation === "collage-cinema" ? <CinematicAlbumHero album={album} /> : <header className="album-hero">
      <div className="album-kicker"><p className="eyebrow">{album.categories.map((entry) => entry.name).join(" · ")}</p><span>{String(album.images.length).padStart(2, "0")} fotografias</span></div>
      <h1>{album.title}</h1>
      <div className="album-hero-bottom"><p>{album.subtitle}</p><a href="#sequencia" aria-label="Ver sequência de fotografias"><ArrowDown aria-hidden="true" size={22} /></a></div>
      {source ? <figure className="album-cover"><Image src={source} alt={cover?.altText || `Capa do ensaio ${album.title}`} width={coverDimensions?.width || 1600} height={coverDimensions?.height || 1200} priority unoptimized sizes="100vw" /></figure> : null}
    </header>}
    <section className="section album-story" id="sequencia">
      <div className="section-inner">
        <div className="section-heading"><h2>{editorial.storyTitle}</h2><div><p>{album.description}</p>{album.location ? <p>{album.location}</p> : null}</div></div>
        <div className="album-gallery">
          {album.images.map((image, index) => {
            const { width, height } = presentation === "collage-cinema" ? image : image.storedDimensions ?? image;
            return <figure className={`gallery-frame${width && height && width > height ? " landscape" : ""}`} key={image.id}>
            {presentation === "collage-cinema" ? <ResponsivePhoto src={image.url} alt={image.altText ?? ""} width={width ?? 1600} height={height ?? 1200} sheetMedia={image.id === album.coverImageId ? undefined : sheetViewportMedia(image.width, image.height, 1)} sizes="(max-width: 700px) 100vw, 70vw" /> : <Image src={image.url} alt={image.altText ?? ""} width={width ?? 1600} height={height ?? 1200} unoptimized sizes="(max-width: 700px) 100vw, 70vw" />}
            <figcaption><span>{String(index + 1).padStart(2, "0")}</span><span>{album.title}</span></figcaption>
          </figure>;
          })}
        </div>
        <div className="album-archive-link"><p>{editorial.archiveNote.replace("Punctum Picture", brandName)}</p><Link href="/arquivo">{editorial.archiveCta}<ArrowUpRight size={17} /></Link></div>
      </div>
    </section>
  </>;
}
