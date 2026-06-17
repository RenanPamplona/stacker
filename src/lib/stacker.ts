export const GRID_W = 7;
export const GRID_H = 15;
export const START_BAR = 3;

export const BASE_SPEED = 3.2;
export const SPEED_GROWTH = 0.12;
export const MAX_SPEED = 12;
export const FALL_LIFETIME_MS = 600;

export interface LockedRow {
  x: number;
  width: number;
}

export type Phase = "idle" | "playing" | "won" | "lost";

export interface FallingBlock {
  id: string;
  row: number;
  col: number;
  spawnedAt: number;
}

export interface GameState {
  phase: Phase;
  rows: LockedRow[];
  bar: {
    width: number;
    x: number;
    dir: 1 | -1;
  };
  speed: number;
  lastTick: number;
  startedAt: number;
  finishedAt: number | null;
  lookaheadMs: number;
  lastLostAt: { row: number; barWidth: number } | null;
  fallingBlocks: FallingBlock[];
}

export function speedForRow(row: number): number {
  return Math.min(MAX_SPEED, BASE_SPEED * (1 + row * SPEED_GROWTH));
}

export function newGame(lookaheadMs: number): GameState {
  return {
    phase: "idle",
    rows: [],
    bar: { width: START_BAR, x: 0, dir: 1 },
    speed: speedForRow(0),
    lastTick: performance.now(),
    startedAt: 0,
    finishedAt: null,
    lookaheadMs,
    lastLostAt: null,
    fallingBlocks: [],
  };
}

export function startGame(state: GameState): GameState {
  const now = performance.now();
  return { ...state, phase: "playing", startedAt: Date.now(), lastTick: now, finishedAt: null };
}

export function tick(state: GameState, now: number): GameState {
  if (state.phase !== "playing") return state;
  const dt = Math.min(0.05, (now - state.lastTick) / 1000);
  let { x, dir, width } = state.bar;
  const speed = state.speed;
  x += dir * speed * dt;

  const maxX = GRID_W - width;
  if (x < 0) {
    x = -x;
    dir = 1;
  } else if (x > maxX) {
    x = 2 * maxX - x;
    dir = -1;
  }

  const fallingBlocks = state.fallingBlocks.filter(
    (b) => now - b.spawnedAt < FALL_LIFETIME_MS
  );

  return { ...state, bar: { x, dir, width }, lastTick: now, fallingBlocks };
}

export function lockBar(state: GameState): GameState {
  if (state.phase !== "playing") return state;
  const barX = Math.round(state.bar.x);
  const barW = state.bar.width;
  const prev = state.rows[state.rows.length - 1];

  let newX: number, newW: number;
  if (!prev) {
    newX = barX;
    newW = barW;
  } else {
    const left = Math.max(barX, prev.x);
    const right = Math.min(barX + barW, prev.x + prev.width);
    newW = Math.max(0, right - left);
    newX = newW > 0 ? left : barX;
  }

  const fallingNew: FallingBlock[] = [];
  const lockedRowIndex = state.rows.length;
  for (let c = barX; c < barX + barW; c++) {
    const isKept = newW > 0 && c >= newX && c < newX + newW;
    if (!isKept) {
      fallingNew.push({
        id: `${lockedRowIndex}-${c}-${performance.now()}`,
        row: lockedRowIndex,
        col: c,
        spawnedAt: performance.now(),
      });
    }
  }

  const rows = [...state.rows, { x: newX, width: newW }];

  if (newW === 0) {
    return {
      ...state,
      rows,
      phase: "lost",
      finishedAt: Date.now(),
      lastLostAt: { row: lockedRowIndex, barWidth: barW },
      fallingBlocks: [...state.fallingBlocks, ...fallingNew],
    };
  }

  if (rows.length >= GRID_H) {
    return {
      ...state,
      rows,
      phase: "won",
      finishedAt: Date.now(),
      fallingBlocks: [...state.fallingBlocks, ...fallingNew],
    };
  }

  const nextSpeed = speedForRow(rows.length);
  return {
    ...state,
    rows,
    bar: { x: newX, width: newW, dir: state.bar.dir },
    speed: nextSpeed,
    fallingBlocks: [...state.fallingBlocks, ...fallingNew],
  };
}

export function practiceFromLastRow(state: GameState, lookaheadMs: number): GameState | null {
  if (!state.lastLostAt) return null;
  const { row, barWidth } = state.lastLostAt;
  const rows = state.rows.slice(0, row);
  const prevRow = rows[rows.length - 1];
  const startX = prevRow ? prevRow.x : 0;
  return {
    phase: "playing",
    rows,
    bar: { width: barWidth, x: startX, dir: 1 },
    speed: speedForRow(rows.length),
    lastTick: performance.now(),
    startedAt: Date.now(),
    finishedAt: null,
    lookaheadMs,
    lastLostAt: null,
    fallingBlocks: [],
  };
}

export function predictedX(state: GameState): number {
  const T = state.lookaheadMs / 1000;
  if (T <= 0) return state.bar.x;
  let x = state.bar.x;
  let dir = state.bar.dir;
  let remaining = T * state.speed;
  const maxX = GRID_W - state.bar.width;
  while (remaining > 0) {
    const target = dir === 1 ? maxX : 0;
    const dist = Math.abs(target - x);
    if (remaining <= dist) {
      x += dir * remaining;
      remaining = 0;
    } else {
      x = target;
      remaining -= dist;
      dir = (dir === 1 ? -1 : 1) as 1 | -1;
    }
  }
  return x;
}
