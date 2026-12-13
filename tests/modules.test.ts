import { describe, it, expect } from "vitest";
import { buildModules } from "@/lib/progress/course";

const sets = (n: number) => Array.from({ length: n }, (_, i) => ({ n: i + 1, complete: true }));
const topics = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `t${i + 1}`, title: `Topic ${i + 1}` }));
const passages = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, title: `Passage ${i + 1}` }));

describe("course modules", () => {
  it("makes one module per grammar topic and spreads 40 word sets evenly (3 first, then 2)", () => {
    const m = buildModules("b1", sets(40), topics(15), passages(15));
    expect(m).toHaveLength(15);
    expect(m.map((x) => x.units.filter((u) => u.kind === "vocab").length)).toEqual([3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2]);
    expect(m[0].units.map((u) => u.href)).toEqual(["/b1/vocabulary/1", "/b1/vocabulary/2", "/b1/vocabulary/3", "/b1/grammar/t1", "/b1/reading/p1"]);
    expect(m[0]).toMatchObject({ n: 1, title: "Topic 1" });
  });

  it("works with the small bank that is live today (1 set, 1 topic, 1 passage)", () => {
    const m = buildModules("b1", sets(1), topics(1), passages(1));
    expect(m).toHaveLength(1);
    expect(m[0].units.map((u) => u.kind)).toEqual(["vocab", "grammar", "reading"]);
  });

  it("leaves out incomplete word sets and puts extra passages or sets in further modules", () => {
    const m = buildModules("b1", [...sets(2), { n: 3, complete: false }], topics(1), passages(2));
    expect(m.flatMap((x) => x.units).filter((u) => u.kind === "vocab").map((u) => u.id)).toEqual(["1", "2"]);
    expect(m.flatMap((x) => x.units).map((u) => u.id)).toContain("p2");
  });

  it("is empty for a level with no content", () => {
    expect(buildModules("c2", [], [], [])).toEqual([]);
  });
});

describe("many reading passages", () => {
  it("keeps one module per grammar topic and spreads 50 passages over them (4 first, then 3)", () => {
    const m = buildModules("b1", sets(40), topics(15), passages(50));
    expect(m).toHaveLength(15);
    expect(m.map((x) => x.units.filter((u) => u.kind === "reading").length)).toEqual([4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3]);
    expect(m.flatMap((x) => x.units).filter((u) => u.kind === "reading")).toHaveLength(50);
    expect(m[0].units.map((u) => u.kind)).toEqual(["vocab", "vocab", "vocab", "grammar", "reading", "reading", "reading", "reading"]);
  });

  it("uses about 4 passages per module when there are few grammar topics", () => {
    const m = buildModules("b1", sets(4), topics(2), passages(20));
    expect(m).toHaveLength(5);
    expect(m.flatMap((x) => x.units)).toHaveLength(26);
  });
});
