import { describe, expect, it } from "vitest";
import { averageRating, readingMinutes } from "@/lib/content";
describe("Content helpers", () => {
  it("estimates reading time at 200 words a minute, minimum one", () => {
    expect(readingMinutes("word ".repeat(400))).toBe(2);
    expect(readingMinutes("short")).toBe(1);
  });
  it("averages ratings to one decimal", () => {
    expect(averageRating([5, 4, 4])).toBe(4.3);
    expect(averageRating([])).toBe(0);
  });
});
