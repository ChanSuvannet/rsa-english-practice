import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Icon, ICONS } from "@/components/Icon";

describe("Icon", () => {
  it("draws a decorative inline SVG for every icon name", () => {
    for (const name of Object.keys(ICONS) as (keyof typeof ICONS)[]) {
      const { container, unmount } = render(<Icon name={name} />);
      const svg = container.querySelector("svg")!;
      expect(svg.getAttribute("aria-hidden")).toBe("true");
      expect(svg.querySelectorAll("path, circle, rect").length).toBeGreaterThan(0);
      unmount();
    }
    expect(Object.keys(ICONS)).toEqual(expect.arrayContaining(["words", "grammar", "reading", "exam", "flame", "rank", "target", "calendar", "trophy", "compass", "review", "folder", "star"]));
  });
});
