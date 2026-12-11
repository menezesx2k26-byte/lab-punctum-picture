"use client";

import type { ReactNode } from "react";
import { useSceneProgress } from "./useSceneProgress";

/** Native scrolling progressively enhances the complete server-rendered scene. */
export function CinematicScene({ children, className = "", label }: {
  children: ReactNode;
  className?: string;
  label: string;
}) {
  const scene = useSceneProgress(true);
  return <section ref={scene} className={`cinema-scene ${className}`} aria-label={label}>
    <div className="cinema-stage">{children}</div>
    <noscript><style>{'.site-shell[data-public-experience="collage-cinema"] .cinema-scene{height:auto!important}.site-shell[data-public-experience="collage-cinema"] .cinema-stage{position:relative!important;height:auto!important}'}</style></noscript>
  </section>;
}
