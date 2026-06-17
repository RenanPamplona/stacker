import { useEffect, useState } from "react";
import { Field } from "./components/Field";
import { Toolbar } from "./components/Toolbar";
import {
  lockBar,
  newGame,
  practiceFromLastRow,
  startGame,
  tick,
  GRID_H,
  type GameState,
} from "./lib/stacker";
import { loadBests, loadLookahead, saveBest, saveLookahead } from "./lib/storage";

function btnClass(variant: "default" | "accent" = "default") {
  if (variant === "accent") {
    return "px-3 py-1.5 rounded-lg text-sm font-medium bg-[color:var(--accent)] text-[color:var(--accent-contrast)] hover:bg-[color:var(--accent-hover)] transition-colors disabled:opacity-40";
  }
  return "px-3 py-1.5 rounded-lg text-sm font-medium border border-[color:var(--border)] bg-[color:var(--surface)] hover:bg-[color:var(--surface-2)] transition-colors disabled:opacity-40";
}

export default function App() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const [bests, setBests] = useState<Record<number, number>>(() => loadBests());
  const [state, setState] = useState<GameState>(() => newGame(loadLookahead()));

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    saveLookahead(state.lookaheadMs);
  }, [state.lookaheadMs]);

  useEffect(() => {
    if (state.phase === "won" || state.phase === "lost") {
      saveBest(state.lookaheadMs, state.rows.length);
      setBests(loadBests());
    }
  }, [state.phase]);

  useEffect(() => {
    if (state.phase !== "playing") return;
    let raf = 0;
    const loop = (now: number) => {
      setState((s) => tick(s, now));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [state.phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (state.phase === "playing") setState((s) => lockBar(s));
      } else if (e.code === "Enter") {
        e.preventDefault();
        if (state.phase === "idle") setState((s) => startGame(s));
        else if (state.phase === "won" || state.phase === "lost")
          setState(newGame(state.lookaheadMs));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.phase, state.lookaheadMs]);

  const handleLookaheadChange = (ms: number) => {
    setState((s) => ({ ...s, lookaheadMs: ms }));
  };

  const handleNewGame = () => {
    setState(newGame(state.lookaheadMs));
  };

  const handlePractice = () => {
    const practiced = practiceFromLastRow(state, state.lookaheadMs);
    if (practiced) setState(practiced);
  };

  const best = bests[state.lookaheadMs] ?? 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Toolbar
        score={state.rows.length}
        best={best}
        lookaheadMs={state.lookaheadMs}
        onLookaheadChange={handleLookaheadChange}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
        onNewGame={handleNewGame}
      />

      <main className="flex-1 flex items-center justify-center py-4">
        <Field state={state} />
      </main>

      {state.phase === "idle" && (
        <div className="fixed inset-x-0 bottom-0 p-4 flex justify-center">
          <div
            className="max-w-md w-full bg-[color:var(--surface)] border border-[color:var(--border)] rounded-2xl px-4 py-3"
            style={{ boxShadow: "var(--shadow-lift)" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-display font-semibold mb-0.5">Pronto para jogar.</div>
                <div className="text-sm text-[color:var(--text-muted)]">
                  Pressione Enter para comecar. Space para travar. Reduza o lookahead para subir de nivel.
                </div>
              </div>
              <button onClick={() => setState((s) => startGame(s))} className={btnClass("accent")}>
                Comecar
              </button>
            </div>
          </div>
        </div>
      )}

      {state.phase === "won" && (
        <div className="fixed inset-x-0 bottom-0 p-4 flex justify-center">
          <div
            className="max-w-md w-full bg-[color:var(--surface)] border border-[color:var(--border)] rounded-2xl px-4 py-3"
            style={{ boxShadow: "var(--shadow-lift)" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-display font-semibold mb-0.5">Voce ganhou.</div>
                <div className="text-sm text-[color:var(--text-muted)]">
                  {GRID_H} linhas. Lookahead {state.lookaheadMs}ms.
                </div>
              </div>
              <button onClick={handleNewGame} className={btnClass("accent")}>
                Jogar de novo
              </button>
            </div>
          </div>
        </div>
      )}

      {state.phase === "lost" && (
        <div className="fixed inset-x-0 bottom-0 p-4 flex justify-center">
          <div
            className="max-w-md w-full bg-[color:var(--surface)] border border-[color:var(--border)] rounded-2xl px-4 py-3"
            style={{ boxShadow: "var(--shadow-lift)" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-display font-semibold mb-0.5">Perdeu.</div>
                <div className="text-sm text-[color:var(--text-muted)]">
                  Linha {state.rows.length}. Melhor: {best}.
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={handleNewGame} className={btnClass("accent")}>
                  Novo jogo
                </button>
                {state.lastLostAt && (
                  <button onClick={handlePractice} className={btnClass()}>
                    Praticar esta linha
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
