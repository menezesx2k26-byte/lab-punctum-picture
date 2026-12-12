type CinemaIntensity = "none" | "subtle" | "expressive";

function phase(progress: number, start: number, end: number) {
  const x = Math.max(0, Math.min(1, (progress - start) / (end - start)));
  return x * x * (3 - 2 * x);
}

/** A reversible scroll score: approach, opening of the frame, hold, and cut. */
export function cinemaTimeline(rawProgress: number, intensity: CinemaIntensity) {
  const progress = Number.isFinite(rawProgress) ? Math.max(0, Math.min(1, rawProgress)) : 0;
  const strength = intensity === "expressive" ? 1 : intensity === "subtle" ? .5 : 0;
  const enabled = Number(strength > 0);
  return {
    approach: phase(progress, .04, .34) * enabled,
    expansion: phase(progress, .34, .68) * enabled,
    exit: phase(progress, .82, 1) * enabled,
    foreground: phase(progress, .02, .49) * strength,
    middle: phase(progress, .10, .58) * strength,
    background: phase(progress, .18, .66) * strength,
    copy: phase(progress, .23, .55) * enabled,
  };
}
