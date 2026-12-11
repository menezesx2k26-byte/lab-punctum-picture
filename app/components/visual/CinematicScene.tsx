"use client";

import type { ReactNode } from "react";
import { useSceneProgress } from "./useSceneProgress";

/** Native scrolling progressively enhances the complete server-rendered scene. */
export function CinematicScene({ children, className = "", label }: {
  children: ReactNode;
  className?: string;
  label: string;
}) {
  const scene = useSceneProgress();
  return <section ref={scene} className={`cinema-scene ${className}`} aria-label={label}>
    <div className="cinema-stage">{children}</div>
  </section>;
}
