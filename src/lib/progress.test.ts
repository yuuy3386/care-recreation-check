import { describe, expect, it } from "vitest";
import { progressLabel } from "./progress";

describe("progressLabel", () => {
  it("残りがあれば件数を表示する", () => {
    expect(progressLabel(3)).toBe("残り3件");
    expect(progressLabel(1)).toBe("残り1件");
  });

  it("残り0件なら準備完了を表示する", () => {
    expect(progressLabel(0)).toBe("準備完了");
  });
});
