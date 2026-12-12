"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef, type CSSProperties } from "react";
import type { CarouselImage } from "../lib/portfolio";
import { ResponsivePhoto } from "./ResponsivePhoto";
import { useReducedMotion } from "./visual/motion-preference";
import { sheetViewportMedia } from "../lib/album-artwork";

export function PhotoCarousel({ images, hint = "Arraste para atravessar o acervo", cinematic = false }: { images: CarouselImage[]; hint?: string; cinematic?: boolean }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  function move(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    const reduceMotion = cinematic ? reduced : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: Math.max(track.clientWidth * .72, 280) * direction, behavior: reduceMotion ? "instant" : "smooth" });
  }
  if (!images.length) return null;
  return <div className="photo-carousel">
    <div className="photo-carousel-track" ref={trackRef} tabIndex={0} role="region" aria-label="Seleção de fotografias">
      {images.map((image, index) => {
        const width = image.width && image.width > 0 ? image.width : 1200;
        const height = image.height && image.height > 0 ? image.height : 1600;
        const style = cinematic ? { "--reel-image-ratio": width / height } as CSSProperties : undefined;
        return <Link className={`photo-carousel-slide${index % 4 === 3 ? " wide" : ""}`} href={image.albumSlug ? `/ensaios/${image.albumSlug}` : "/#sobre"} key={image.id} style={style}>
          <div className="reel-image">{cinematic ? <ResponsivePhoto src={image.src} alt={image.alt} width={width} height={height} sheetMedia={sheetViewportMedia(image.width, image.height, 1)} sizes="(max-width: 720px) 78vw, 34vw" /> : <Image src={image.src} alt={image.alt} fill unoptimized sizes="(max-width: 720px) 78vw, 34vw" />}</div>
          <span><small>{image.category}</small>{image.albumTitle}</span>
        </Link>;
      })}
    </div>
    <div className="carousel-controls" aria-label="Controles do carrossel">
      <button type="button" onClick={() => move(-1)} aria-label="Fotografias anteriores"><ArrowLeft size={18} /></button>
      <span>{hint}</span>
      <button type="button" onClick={() => move(1)} aria-label="Próximas fotografias"><ArrowRight size={18} /></button>
    </div>
  </div>;
}
