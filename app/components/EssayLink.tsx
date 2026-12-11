import type { CSSProperties } from "react";
import Image from "next/image";
import { ResponsivePhoto } from "./ResponsivePhoto";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PublicAlbumSummary } from "../../shared/public-content";
import { albumArtworkSource, sheetViewportMedia } from "../lib/album-artwork";

export function EssayLink({ album, index, heading = "h3", cinematic = false }: {
  album: PublicAlbumSummary;
  index: number;
  heading?: "h2" | "h3";
  cinematic?: boolean;
}) {
  const Heading = heading;
  const source = albumArtworkSource(album);
  const { coverWidth, coverHeight } = album;
  const hasDimensions = typeof coverWidth === "number" && typeof coverHeight === "number"
    && Number.isFinite(coverWidth) && Number.isFinite(coverHeight) && coverWidth > 0 && coverHeight > 0;
  const printStyle = cinematic && hasDimensions ? { "--essay-cover-ratio": coverWidth / coverHeight } as CSSProperties : undefined;
  const desktopFraction = index % 4 === 1 || index % 4 === 2 ? .43 : .59;
  const sheetMedia = sheetViewportMedia(coverWidth, coverHeight, 1, desktopFraction);
  return (
    <Link className="essay-link" href={`/ensaios/${album.slug}`} data-cursor="open" style={printStyle}>
      <div className="essay-artwork">
        {source ? cinematic ? <ResponsivePhoto src={source} alt={`Capa do ensaio ${album.title}`} width={hasDimensions ? coverWidth : 1200} height={hasDimensions ? coverHeight : 1600} sheetMedia={sheetMedia} priority={index === 0} sizes="(max-width: 700px) 100vw, 50vw" /> : <Image src={source} alt={`Capa do ensaio ${album.title}`} width={1200} height={1600} unoptimized sizes="(max-width: 700px) 100vw, 50vw" /> : <span className="artwork-empty">{album.title}</span>}
      </div>
      <div className="essay-caption">
        <span className="essay-number">{String(index + 1).padStart(2, "0")}</span>
        <div><p className="essay-category">{album.categories.map((category) => category.name).join(" · ")}</p><Heading>{album.title}</Heading>{album.subtitle ? <p className="essay-subtitle">{album.subtitle}</p> : null}</div>
        <ArrowUpRight aria-hidden="true" size={20} />
      </div>
    </Link>
  );
}
