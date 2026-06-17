import { GRID_H, GRID_W, type GameState, predictedX } from "../lib/stacker";

const CELL = 44;

interface Props {
  state: GameState;
  cellSize?: number;
}

export function Field({ state, cellSize = CELL }: Props) {
  const width = GRID_W * cellSize;
  const height = GRID_H * cellSize;

  const barTop = (GRID_H - 1 - state.rows.length) * cellSize;
  const barLeft = state.bar.x * cellSize;
  const barWidth = state.bar.width * cellSize;

  const targetX = predictedX(state);
  const targetLeft = Math.round(targetX) * cellSize;
  const showTarget = state.phase === "playing" && state.lookaheadMs > 0;

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 16,
        boxShadow: "var(--shadow)",
        overflow: "hidden",
      }}
    >
      {/* grid lines */}
      {Array.from({ length: GRID_H }).map((_, row) =>
        Array.from({ length: GRID_W }).map((_, col) => (
          <div
            key={`g-${row}-${col}`}
            style={{
              position: "absolute",
              left: col * cellSize,
              top: row * cellSize,
              width: cellSize,
              height: cellSize,
              borderRight: "1px solid var(--border)",
              borderBottom: "1px solid var(--border)",
              opacity: 0.4,
            }}
          />
        ))
      )}

      {/* locked rows */}
      {state.rows.map((row, rowIndex) => {
        if (row.width === 0) return null;
        const top = (GRID_H - 1 - rowIndex) * cellSize;
        return Array.from({ length: row.width }).map((_, i) => (
          <div
            key={`r-${rowIndex}-${i}`}
            style={{
              position: "absolute",
              left: (row.x + i) * cellSize + 2,
              top: top + 2,
              width: cellSize - 4,
              height: cellSize - 4,
              background: "var(--accent-2)",
              border: "1.5px solid var(--accent)",
              borderRadius: 6,
            }}
          />
        ));
      })}

      {/* target indicator */}
      {showTarget && (
        <div
          className="target-pulse"
          style={{
            position: "absolute",
            left: targetLeft + 2,
            top: barTop + 2,
            width: barWidth - 4,
            height: cellSize - 4,
            background: "var(--accent)",
            border: "1.5px solid var(--accent)",
            borderRadius: 6,
            opacity: 0.35,
          }}
        />
      )}

      {/* active bar */}
      {state.phase === "playing" && (
        <div
          style={{
            position: "absolute",
            left: barLeft + 2,
            top: barTop + 2,
            width: barWidth - 4,
            height: cellSize - 4,
            background: "var(--accent)",
            borderRadius: 6,
            transition: "none",
          }}
        />
      )}

      {/* falling blocks */}
      {state.fallingBlocks.map((b) => (
        <div
          key={b.id}
          className="block-fall"
          style={{
            position: "absolute",
            left: b.col * cellSize + 2,
            top: (GRID_H - 1 - b.row) * cellSize + 2,
            width: cellSize - 4,
            height: cellSize - 4,
            background: "var(--accent)",
            borderRadius: 6,
          }}
        />
      ))}
    </div>
  );
}
