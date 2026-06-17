const KEY = "stacker.bests";
const LOOK_KEY = "stacker.lookahead";

export function loadBests(): Record<number, number> {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); }
  catch { return {}; }
}

export function saveBest(lookaheadMs: number, row: number): void {
  const b = loadBests();
  const prev = b[lookaheadMs] ?? 0;
  if (row > prev) {
    b[lookaheadMs] = row;
    localStorage.setItem(KEY, JSON.stringify(b));
  }
}

export function loadLookahead(): number {
  const v = parseInt(localStorage.getItem(LOOK_KEY) || "200", 10);
  if (isNaN(v) || v < 0 || v > 500) return 200;
  return v;
}

export function saveLookahead(ms: number): void {
  localStorage.setItem(LOOK_KEY, String(ms));
}
