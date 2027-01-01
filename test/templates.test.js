import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const indexTs = readFileSync(
  resolve("templates/simulation/ts/index.ts"),
  "utf-8"
);

describe("シミュレーションのひな形（ts/index.ts）", () => {
  it.each([
    "@bicpema/lib/components/arrow.js",
    "@bicpema/lib/components/dashed-line.js",
    "@bicpema/lib/components/component-group.js"
  ])("共通コンポーネント（%s）をimportしている", (path) => {
    expect(indexTs).toContain(`from "${path}"`);
  });

  it("矢印と点線の使用例を含む", () => {
    expect(indexTs).toContain("new Arrow(");
    expect(indexTs).toContain("drawDashedLine(");
    expect(indexTs).toContain("drawArrowWithLabel(");
    expect(indexTs).toContain("new ComponentGroup(");
  });

  it("p5.js v2で廃止されたpreloadを使っていない", () => {
    expect(indexTs).not.toContain("preload");
    expect(indexTs).toContain("await p.loadImage(");
  });
});
