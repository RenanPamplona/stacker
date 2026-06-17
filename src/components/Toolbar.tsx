interface Props {
  score: number;
  best: number;
  lookaheadMs: number;
  onLookaheadChange: (ms: number) => void;
  dark: boolean;
  onToggleDark: () => void;
  onNewGame: () => void;
}

function btnClass(variant: "default" | "accent" = "default") {
  if (variant === "accent") {
    return "px-3 py-1.5 rounded-lg text-sm font-medium bg-[color:var(--accent)] text-[color:var(--accent-contrast)] hover:bg-[color:var(--accent-hover)] transition-colors disabled:opacity-40";
  }
  return "px-3 py-1.5 rounded-lg text-sm font-medium border border-[color:var(--border)] bg-[color:var(--surface)] hover:bg-[color:var(--surface-2)] transition-colors disabled:opacity-40";
}

export function Toolbar({ score, best, lookaheadMs, onLookaheadChange, dark, onToggleDark, onNewGame }: Props) {
  const lookaheadLabel = lookaheadMs === 0 ? "Modo raw" : `Lookahead: ${lookaheadMs}ms`;

  return (
    <header className="px-4 sm:px-6 pt-5 pb-3 max-w-[760px] mx-auto w-full">
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">Stacker</h1>
        <div className="flex items-center gap-1.5 text-sm text-[color:var(--text-muted)] tabular-nums">
          <span>Linha {score}</span>
          <span className="opacity-50">·</span>
          <span>Melhor {best}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <button onClick={onNewGame} className={btnClass()}>Novo jogo</button>
        <div className="flex items-center gap-2">
          <label className="text-sm text-[color:var(--text-muted)]">{lookaheadLabel}</label>
          <input
            type="range"
            min={0}
            max={500}
            step={10}
            value={lookaheadMs}
            onChange={(e) => onLookaheadChange(Number(e.target.value))}
            style={{ accentColor: "var(--accent)", width: 120 }}
          />
        </div>
        <button onClick={onToggleDark} className={btnClass()} aria-label="Tema" title="Tema">
          {dark ? "☼" : "☾"}
        </button>
      </div>
    </header>
  );
}
