import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import { recreations } from "./recreations";

/** requirements.md §4.2 の表を読み取り、候補データと1マスずつ一致するか確かめる */
it("候補データが requirements.md §4.2 の表と一致する", () => {
  const md = readFileSync(resolve(process.cwd(), "requirements.md"), "utf8");
  const section = md.slice(md.indexOf("### 4.2"), md.indexOf("### 4.3"));
  const rows = section
    .split("\n")
    .filter((line) => line.startsWith("| ") && !line.startsWith("| レク") && !line.startsWith("|---"))
    .map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));

  const fromMarkdown = rows.map(([name, prep, max, capacity, wheelchair, full]) => {
    const tool = wheelchair.match(/^道具の変更（(.+)。準備＋(\d+)分）$/);
    return {
      name,
      prepMinutes: parseInt(prep, 10),
      maxSimultaneous: parseInt(max, 10),
      staffCapacity: Number(capacity),
      wheelchair: tool ? { kind: "tool", tip: tool[1], extraMinutes: Number(tool[2]) } : { kind: "asis" },
      fullAssistOk: full === "参加可",
    };
  });

  const fromData = recreations.map(({ name, prepMinutes, maxSimultaneous, staffCapacity, wheelchair, fullAssistOk }) => ({
    name,
    prepMinutes,
    maxSimultaneous,
    staffCapacity,
    wheelchair,
    fullAssistOk,
  }));

  expect(fromMarkdown).toHaveLength(6);
  expect(fromData).toEqual(fromMarkdown);
});

it("すべてのレクに理由と順番制の工夫の文言がある", () => {
  for (const r of recreations) {
    expect(r.reason.trim(), r.name).not.toBe("");
    expect(r.turnTip.trim(), r.name).not.toBe("");
  }
});
