import { describe, expect, it } from "vitest";
import { canEnrollFree, progressPercent } from "@/lib/course-policy";
describe("Course access and progress", () => {
  it("allows free enrollment only for published zero-price courses", () => {
    expect(canEnrollFree({ price_cents: 0, status: "published" })).toBe(true);
    expect(canEnrollFree({ price_cents: 4900, status: "published" })).toBe(false);
    expect(canEnrollFree({ price_cents: 0, status: "draft" })).toBe(false);
  });
  it("calculates course completion from completed lessons", () => {
    expect(progressPercent(1, 3)).toBe(33);
    expect(progressPercent(3, 3)).toBe(100);
    expect(progressPercent(0, 0)).toBe(0);
  });
});