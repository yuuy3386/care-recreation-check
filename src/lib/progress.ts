export function progressLabel(remaining: number): string {
  return remaining <= 0 ? "準備完了" : `残り${remaining}件`;
}
