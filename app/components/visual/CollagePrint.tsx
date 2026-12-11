"use client";

import Image from "next/image";
import { useState } from "react";

export type CinemaHeroImage = { src: string; alt: string; width: number; height: number };

export function CollagePrint({ image, caption, decorative = false, className = "", priority = false, sizes = "(max-width: 899px) 75vw, 45vw" }: {
  image: CinemaHeroImage;
  caption?: string;
  decorative?: boolean;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const failed = failedSource === image.src;
  return <figure className={`cinema-print ${className}${failed ? " cinema-print-unavailable" : ""}`} aria-hidden={decorative || undefined}>
    {failed ? <span className="cinema-image-fallback">{decorative ? "" : image.alt}</span> : <Image
      src={image.src} alt={decorative ? "" : image.alt} width={image.width} height={image.height}
      priority={priority} loading={priority ? undefined : "lazy"} unoptimized sizes={sizes}
      onError={() => setFailedSource(image.src)}
    />}
    {caption ? <figcaption>{caption}</figcaption> : null}
  </figure>;
}
