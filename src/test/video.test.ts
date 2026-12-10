import { describe, expect, it } from "vitest";
import { embedUrl } from "@/lib/video";
describe("embedUrl", () => {
  it("embeds YouTube watch, short and share links", () => {
    expect(embedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toContain("/embed/dQw4w9WgXcQ");
    expect(embedUrl("https://youtu.be/dQw4w9WgXcQ")).toContain("/embed/dQw4w9WgXcQ");
    expect(embedUrl("https://youtube.com/shorts/dQw4w9WgXcQ")).toContain("/embed/dQw4w9WgXcQ");
  });
  it("embeds Vimeo", () => { expect(embedUrl("https://vimeo.com/123456789")).toBe("https://player.vimeo.com/video/123456789"); });
  it("leaves direct files alone", () => { expect(embedUrl("https://cdn.example.com/a.mp4")).toBeNull(); });
});
