// Timing and geometric dive adapted from Shutter Roll, Kedhareswer Naidu (MIT).
// See THIRD_PARTY_NOTICES.md. All content and artwork are Punctum's.
export const clampRoll = (value: number) => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
export const smoothRoll = (value: number) => { const t = clampRoll(value); return t * t * (3 - 2 * t); };

export function rollTiming(collections: number) {
  const count = Math.max(1, Math.min(4, collections));
  return { count, diveFrom: .15, diveTo: 2.2, photoTo: 2.6, foldTo: 3.6, ejectFrom: 4.4 + count, ejectTo: 5.4 + count, screens: 6.4 + count };
}

export function rollState(rawScreens: number, collections: number) {
  const s = Number.isFinite(rawScreens) ? Math.max(0, rawScreens) : 0;
  const time = rollTiming(collections);
  return {
    dive: smoothRoll((s - time.diveFrom) / (time.diveTo - time.diveFrom)),
    photo: smoothRoll((s - time.diveTo) / (time.photoTo - time.diveTo)),
    fold: smoothRoll((s - time.photoTo) / (time.foldTo - time.photoTo)),
    stock: s < time.foldTo ? -1 : Math.min(time.count - 1, Math.floor(s - time.foldTo)),
    eject: clampRoll((s - time.ejectFrom) / (time.ejectTo - time.ejectFrom)),
  };
}

export function tableScale(progress: number, full: number) {
  return Math.exp(Math.log(Math.max(1, full)) * (1 - Math.pow(1 - clampRoll(progress), 1.6)));
}
