interface ShortcutLegendProps {
  open: boolean;
  onToggle: () => void;
}

const rows = [
  { keybind: "Space", action: "Pause / Resume simulation" },
  { keybind: "1", action: "Speed 0.5x" },
  { keybind: "2", action: "Speed 1x" },
  { keybind: "3", action: "Speed 2x" },
  { keybind: "4", action: "Speed 4x" },
  { keybind: "F", action: "Focus top threat drawer" },
  { keybind: "R", action: "Toggle recording" },
  { keybind: "C", action: "Capture checkpoint" },
  { keybind: "?", action: "Toggle shortcut legend" },
];

export function ShortcutLegend({ open, onToggle }: ShortcutLegendProps) {
  return (
    <aside className="fixed bottom-4 right-4 z-50 w-72">
      <button
        type="button"
        onClick={onToggle}
        className="mb-2 w-full rounded-lg border border-cyan-300/25 bg-slate-950/80 px-3 py-2 text-left text-xs uppercase tracking-[0.1em] text-cyan-100"
      >
        {open ? "Hide Shortcuts" : "Show Shortcuts"}
      </button>

      {open ? (
        <div className="rounded-xl border border-cyan-300/20 bg-slate-950/88 p-3 backdrop-blur-md">
          <p className="mb-2 text-[10px] uppercase tracking-[0.12em] text-slate-400">Operator Hotkeys</p>
          <div className="space-y-1.5 text-xs text-slate-200">
            {rows.map((row) => (
              <div key={row.keybind} className="flex items-center justify-between rounded-md bg-slate-900/70 px-2 py-1.5">
                <span className="font-mono text-cyan-200">{row.keybind}</span>
                <span className="text-slate-300">{row.action}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </aside>
  );
}
