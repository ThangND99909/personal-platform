import { describe, expect, it } from "vitest";

import { fitWindow } from "./window-fit";

const phone = { width: 390, height: 844 };
const laptop = { width: 1440, height: 900 };

describe("fitWindow", () => {
  it("grows to a readable width on a phone and stays on the screen", () => {
    const left = fitWindow({ left: 20, top: 200, width: 167, height: 250 }, phone);
    expect(left.grow * 167).toBeCloseTo(320);
    expect(20 + left.shift).toBe(20);

    const right = fitWindow({ left: 203, top: 200, width: 167, height: 250 }, phone);
    expect(203 + right.shift + 320).toBe(370);
  });

  it("grows evenly to both sides when there is room", () => {
    const { shift } = fitWindow({ left: 445, top: 200, width: 265, height: 398 }, laptop);
    expect(shift).toBeCloseTo(-27.5);
  });

  it("never shrinks a window that is already wide", () => {
    const { grow, shift } = fitWindow({ left: 20, top: 100, width: 355, height: 532 }, { width: 767, height: 1000 });
    expect(grow).toBe(1);
    expect(shift).toBe(0);
  });

  it("fits a screen narrower than the usual width", () => {
    const { grow, shift } = fitWindow({ left: 20, top: 100, width: 132, height: 198 }, { width: 320, height: 640 });
    expect(grow * 132).toBeCloseTo(280);
    expect(shift).toBe(0);
  });

  it("scrolls only when part of the window would be off the screen", () => {
    const place = { left: 20, width: 167, height: 250 };
    expect(fitWindow({ ...place, top: 150 }, phone).scroll).toBe(0);
    expect(fitWindow({ ...place, top: -100 }, phone).scroll).toBe(-144);
    expect(fitWindow({ ...place, top: 600 }, phone).scroll).toBeCloseTo(367, 0);
  });

  it("keeps clear of the floating buttons only when it is near them", () => {
    const place = { top: 400, width: 265, height: 398 };
    const far = fitWindow({ ...place, left: 160 }, laptop).scroll;
    const near = fitWindow({ ...place, left: 1100 }, laptop).scroll;
    expect(near).toBeGreaterThan(0);
    expect(far).toBe(0);
  });

  it("shows the top first on a screen too short for the window", () => {
    const { scroll } = fitWindow({ left: 20, top: 300, width: 167, height: 250 }, { width: 700, height: 390 });
    expect(scroll).toBe(256);
  });
});
