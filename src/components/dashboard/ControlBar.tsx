import type { DashboardFilters, ViewerRole } from "@/types/dashboard";

interface ControlBarProps {
  filters: DashboardFilters;
  viewerRole: ViewerRole;
  lastApiSync: string | null;
  simulationPaused: boolean;
  simulationSpeed: 0.5 | 1 | 2 | 4;
  replayPosition: number;
  isRecording: boolean;
  checkpoints: Array<{
    id: string;
    label: string;
    createdAt: string;
  }>;
  onSeverityChange: (severity: DashboardFilters["severity"]) => void;
  onRegionChange: (region: DashboardFilters["region"]) => void;
  onTimeRangeChange: (range: DashboardFilters["timeRange"]) => void;
  onRoleChange: (role: ViewerRole) => void;
  onPausedChange: (paused: boolean) => void;
  onSpeedChange: (speed: 0.5 | 1 | 2 | 4) => void;
  onReplayChange: (position: number) => void;
  onRecordingChange: (recording: boolean) => void;
  onCaptureCheckpoint: () => void;
  onJumpCheckpoint: (id: string) => void;
}

const selectStyle =
  "rounded-lg border border-cyan-300/25 bg-slate-950/70 px-2 py-2 text-xs text-cyan-100 outline-none transition focus:border-cyan-200";

export function ControlBar({
  filters,
  viewerRole,
  lastApiSync,
  simulationPaused,
  simulationSpeed,
  replayPosition,
  isRecording,
  checkpoints,
  onSeverityChange,
  onRegionChange,
  onTimeRangeChange,
  onRoleChange,
  onPausedChange,
  onSpeedChange,
  onReplayChange,
  onRecordingChange,
  onCaptureCheckpoint,
  onJumpCheckpoint,
}: ControlBarProps) {
  return (
    <div className="mb-4 grid gap-2 rounded-2xl border border-cyan-300/15 bg-slate-950/40 p-3 md:grid-cols-10 md:items-end">
      <label className="flex flex-col gap-1">
        <span className="text-[10px] uppercase tracking-[0.12em] text-slate-400">Threat Severity</span>
        <select
          value={filters.severity}
          onChange={(event) => onSeverityChange(event.target.value as DashboardFilters["severity"])}
          className={selectStyle}
        >
          <option value="all">All</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-[10px] uppercase tracking-[0.12em] text-slate-400">Attack Region</span>
        <select
          value={filters.region}
          onChange={(event) => onRegionChange(event.target.value as DashboardFilters["region"])}
          className={selectStyle}
        >
          <option value="all">All Regions</option>
          <option value="North Atlantic">North Atlantic</option>
          <option value="South Asia">South Asia</option>
          <option value="West Europe">West Europe</option>
          <option value="East US">East US</option>
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-[10px] uppercase tracking-[0.12em] text-slate-400">Time Window</span>
        <select
          value={filters.timeRange}
          onChange={(event) => onTimeRangeChange(event.target.value as DashboardFilters["timeRange"])}
          className={selectStyle}
        >
          <option value="5m">5m</option>
          <option value="15m">15m</option>
          <option value="1h">1h</option>
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-[10px] uppercase tracking-[0.12em] text-slate-400">Viewer Role</span>
        <select
          value={viewerRole}
          onChange={(event) => onRoleChange(event.target.value as ViewerRole)}
          className={selectStyle}
        >
          <option value="admin">Admin</option>
          <option value="analyst">Analyst</option>
          <option value="contractor">Contractor</option>
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-[10px] uppercase tracking-[0.12em] text-slate-400">Scenario Speed</span>
        <select
          value={simulationSpeed}
          onChange={(event) => onSpeedChange(Number(event.target.value) as 0.5 | 1 | 2 | 4)}
          className={selectStyle}
        >
          <option value={0.5}>0.5x</option>
          <option value={1}>1x</option>
          <option value={2}>2x</option>
          <option value={4}>4x</option>
        </select>
      </label>

      <button
        type="button"
        onClick={() => onPausedChange(!simulationPaused)}
        className="rounded-lg border border-cyan-300/25 bg-slate-950/70 px-3 py-2 text-xs uppercase tracking-[0.1em] text-cyan-100"
      >
        {simulationPaused ? "Resume Simulation" : "Pause Simulation"}
      </button>

      <label className="flex flex-col gap-1">
        <span className="text-[10px] uppercase tracking-[0.12em] text-slate-400">Replay Timeline</span>
        <input
          type="range"
          min={10}
          max={100}
          value={replayPosition}
          onChange={(event) => onReplayChange(Number(event.target.value))}
          className="h-8 accent-cyan-300"
        />
        <span className="font-mono text-[10px] text-cyan-200">{replayPosition}% history</span>
      </label>

      <button
        type="button"
        onClick={() => onRecordingChange(!isRecording)}
        className={`rounded-lg border px-3 py-2 text-xs uppercase tracking-[0.1em] ${
          isRecording
            ? "border-rose-300/35 bg-rose-500/10 text-rose-200"
            : "border-cyan-300/25 bg-slate-950/70 text-cyan-100"
        }`}
      >
        {isRecording ? "Stop Recording" : "Start Recording"}
      </button>

      <button
        type="button"
        onClick={onCaptureCheckpoint}
        className="rounded-lg border border-cyan-300/25 bg-slate-950/70 px-3 py-2 text-xs uppercase tracking-[0.1em] text-cyan-100"
      >
        Capture Checkpoint
      </button>

      <label className="flex flex-col gap-1">
        <span className="text-[10px] uppercase tracking-[0.12em] text-slate-400">Jump Checkpoint</span>
        <select
          defaultValue=""
          onChange={(event) => {
            if (event.target.value) {
              onJumpCheckpoint(event.target.value);
            }
          }}
          className={selectStyle}
        >
          <option value="">Select...</option>
          {checkpoints.map((checkpoint) => (
            <option key={checkpoint.id} value={checkpoint.id}>
              {checkpoint.label} ({new Date(checkpoint.createdAt).toLocaleTimeString()})
            </option>
          ))}
        </select>
      </label>

      <div className="rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2">
        <p className="text-[10px] uppercase tracking-[0.12em] text-slate-400">API Sync</p>
        <p className="font-mono text-xs text-cyan-200">{lastApiSync ? new Date(lastApiSync).toLocaleTimeString() : "Pending"}</p>
      </div>
    </div>
  );
}
