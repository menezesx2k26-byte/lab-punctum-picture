"use client";

import Image from "next/image";
import { useState } from "react";
import { gallerySheetSource } from "../lib/album-artwork";

type PhotoProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  sheetMedia?: string;
  priority?: boolean;
  fallbackClassName?: string;
  decorative?: boolean;
};

/** Select the lighter uncropped variant only when the rendered frame permits it. */
export function ResponsivePhoto({ src, alt, width, height, sizes, sheetMedia, priority = false, fallbackClassName = "artwork-empty", decorative = false }: PhotoProps) {
  const [retrySource, setRetrySource] = useState<string | null>(null);
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const sheet = sheetMedia && retrySource !== src ? gallerySheetSource(src) : null;

  if (failedSource === src) {
    const label = decorative ? "" : alt || "Fotografia indisponível";
    return <span className={fallbackClassName} role={decorative ? undefined : "img"} aria-label={label || undefined}
      style={{ aspectRatio: `${width} / ${height}` }}>{label}</span>;
  }
  return <picture style={{ display: "contents" }}>
    {sheet ? <source media={sheetMedia} srcSet={`${sheet} 1x, ${src} 2x`} /> : null}
    <Image key={sheet ?? src} src={src} alt={alt} width={width} height={height} unoptimized sizes={sizes}
      priority={priority && !sheet} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined}
      decoding="async" onError={(event) => {
        if (sheet && new URL(event.currentTarget.currentSrc, window.location.origin).pathname === sheet) {
          setRetrySource(src);
        } else {
          setFailedSource(src);
        }
      }} />
  </picture>;
}
