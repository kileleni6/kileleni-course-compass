import { describe, expect, it } from "vitest";
import { discountedCents, earnedBadges, learningPoints } from "@/lib/growth";
describe("Points, badges and coupons", () => {
  it("awards 10 per lesson, 25 per passed quiz and 100 per certificate", () => {
    expect(learningPoints({ lessons: 3, quizzes: 2, certificates: 1 })).toBe(180);
  });
  it("earns badges at their thresholds", () => {
    expect(earnedBadges({ lessons: 0, quizzes: 0, certificates: 0 })).toEqual([]);
    expect(earnedBadges({ lessons: 1, quizzes: 1, certificates: 0 })).toEqual(["first-step", "quiz"]);
    expect(earnedBadges({ lessons: 10, quizzes: 4, certificates: 4 })).toContain("summit");
  });
  it("applies coupon percentages to the price", () => {
    expect(discountedCents(4900, 10)).toBe(4410);
    expect(discountedCents(4900, null)).toBe(4900);
    expect(discountedCents(4900, 100)).toBe(0);
  });
});
