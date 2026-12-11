import type { PublicAlbumSummary } from "../../shared/public-content";

/** The gallery preset preserves the photographer's frame; card crops to 4:5. */
export function albumArtworkSource(album: Pick<PublicAlbumSummary, "coverImageId" | "coverUrl">): string | null {
  return album.coverImageId ? `/media/${album.coverImageId}/gallery` : album.coverUrl;
}

/** Sheet is the existing non-cropping variant of the same public photograph. */
export function gallerySheetSource(source: string): string | null {
  return /^\/media\/[A-Za-z0-9_-]+\/gallery$/.test(source)
    ? source.replace(/\/gallery$/, "/sheet")
    : null;
}

/** The sheet variant scales down both axes to 640px without cropping. */
export function sheetViewportMedia(width: number | null | undefined, height: number | null | undefined, mobileFraction: number, desktopFraction?: number): string | undefined {
  if (!width || !height || !Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) return undefined;
  const sheetWidth = Math.floor(width * Math.min(1, 640 / Math.max(width, height)));
  const mobile = `(max-width: ${Math.min(700, Math.floor(sheetWidth / mobileFraction))}px)`;
  const desktopLimit = desktopFraction ? Math.floor(sheetWidth / desktopFraction) : 0;
  return desktopLimit >= 701 ? `${mobile}, (min-width: 701px) and (max-width: ${desktopLimit}px)` : mobile;
}

/** The mobile satellite crops cover at most 35% of 700px by 55% of 490px. */
export function satelliteSheetMedia(width: number | null | undefined, height: number | null | undefined): string | undefined {
  if (!width || !height || !Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) return undefined;
  const scale = Math.min(1, 640 / Math.max(width, height));
  return Math.floor(width * scale) >= 245 && Math.floor(height * scale) >= 270
    ? "(max-width: 700px)" : undefined;
}