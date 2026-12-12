import { describe, expect, it } from "vitest";
import { rollState, tableScale, rollTiming } from "../../app/components/visual/shutter-roll-timeline";

describe("ZIP scroll sequence", () => {
  it("dives into the table before the full photograph folds into the phone", () => {
    expect(rollState(0, 4)).toMatchObject({ dive: 0, photo: 0, fold: 0, stock: -1, eject: 0 });
    expect(rollState(1.2, 4).dive).toBeGreaterThan(.4);
    expect(rollState(2.2, 4)).toMatchObject({ dive: 1, photo: 0, fold: 0 });
    expect(rollState(2.6, 4)).toMatchObject({ dive: 1, photo: 1, fold: 0 });
    expect(rollState(3.6, 4)).toMatchObject({ fold: 1, stock: 0, eject: 0 });
  });
  it("advances real collections one screen at a time then ejects into the paper scene", () => {
    expect(rollState(4.7, 4).stock).toBe(1);
    expect(rollState(6.8, 4).stock).toBe(3);
    expect(rollState(8.4, 4).eject).toBe(0);
    expect(rollState(9.4, 4).eject).toBe(1);
    expect(rollTiming(4).screens).toBe(10.4);
    expect(rollTiming(1).screens).toBe(7.4);
    expect(rollState(9, 1).stock).toBe(0);
  });
  it("is reversible, finite at invalid input, and makes the small target fill the frame", () => {
    expect(rollState(1.2, 4)).toEqual(rollState(1.2, 4));
    expect(rollState(Number.NaN, 4)).toEqual(rollState(0, 4));
    expect(tableScale(0, 16)).toBe(1);
    expect(tableScale(1, 16)).toBeCloseTo(16);
    expect(tableScale(.5, 16)).toBeGreaterThan(6);
  });
});
