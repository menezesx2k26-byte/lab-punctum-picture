import "../public.css";
import "../public-cinema.css";
import type { ReactNode } from "react";
import { PUNCTUM_DEFAULT_SITE_CONFIG } from "../../shared/config";
import { siteThemeRootProps } from "../lib/site-theme";
import { BarytaGrain } from "./visual/BarytaGrain";
import { GalleryCursor } from "./visual/GalleryCursor";
import { MotionControl, PublicMotionContent, StudioMotionProvider } from "./visual/motion-preference";

export function SiteThemeRoot({
  children,
  className,
  ambientCursor = true,
  showMotionControl = true,
  config = PUNCTUM_DEFAULT_SITE_CONFIG,
  presentation = "default",
}: {
  children: ReactNode;
  className?: string;
  ambientCursor?: boolean;
  showMotionControl?: boolean;
  config?: unknown;
  presentation?: "default" | "collage-cinema";
}) {
  const themeProps = siteThemeRootProps(config, presentation);
  const cinematic = themeProps["data-public-experience"] === "collage-cinema";
  const content = <>
    <BarytaGrain />
    {ambientCursor && !cinematic && <GalleryCursor />}
    {children}
  </>;
  return (
    <div
      className={["site-shell", className].filter(Boolean).join(" ")}
      {...themeProps}
    >
      {cinematic ? <StudioMotionProvider intensity={themeProps["data-theme-motion"]}>
        <PublicMotionContent>{content}</PublicMotionContent>
        {showMotionControl && <div className="motion-preference-bar"><MotionControl /></div>}
      </StudioMotionProvider> : content}
    </div>
  );
}
