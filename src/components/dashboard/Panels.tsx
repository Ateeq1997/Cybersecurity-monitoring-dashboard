"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";

import { CyberCard, SeverityPill, StatMeter } from "@/components/dashboard/CyberCard";
import { HeatmapGrid } from "@/components/dashboard/HeatmapGrid";
import { LineChart } from "@/components/dashboard/LineChart";
import type {
  AccessUser,
  AiDetection,
  AlertItem,
  AttackPulse,
  HeatmapCell,
  IncidentReport,
  IpActivity,
  LogEntry,
  NetworkPoint,
  ServerNode,
  ThreatItem,
} from "@/types/dashboard";

const severityRank: Record<ThreatItem["severity"], number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

const incidentRank: Record<IncidentReport["severity"], number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export function ThreatMonitoringPanel({ threats, focusSignal = 0 }: { threats: ThreatItem[]; focusSignal?: number }) {
  const [sortMode, setSortMode] = useState<"score" | "severity">("score");
  const [selectedThreat, setSelectedThreat] = useState<ThreatItem | null>(null);
  const lastFocusSignalRef = useRef(0);

  const sortedThreats = useMemo(() => {
    return [...threats].sort((a, b) => {
      if (sortMode === "severity") {
        return severityRank[b.severity] - severityRank[a.severity] || b.score - a.score;
      }
      return b.score - a.score;
    });
  }, [sortMode, threats]);

  useEffect(() => {
    if (focusSignal !== lastFocusSignalRef.current && sortedThreats.length > 0) {
      setSelectedThreat(sortedThreats[0]);
      lastFocusSignalRef.current = focusSignal;
    }
  }, [focusSignal, sortedThreats]);

  return (
    <CyberCard
      title="Threat Monitoring"
      subtitle="Top active vectors"
      className="xl:col-span-3"
      rightSlot={
        <select
          value={sortMode}
          onChange={(event) => setSortMode(event.target.value as "score" | "severity")}
          className="rounded-md border border-cyan-300/30 bg-slate-950/70 px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-cyan-100"
        >
          <option value="score">Sort: Score</option>
          <option value="severity">Sort: Severity</option>
        </select>
      }
    >
      <div className="space-y-3">
        {sortedThreats.map((threat) => (
          <button
            key={threat.id}
            type="button"
            onClick={() => setSelectedThreat(threat)}
            className="w-full rounded-xl border border-white/8 bg-slate-900/65 p-3 text-left transition hover:border-cyan-300/35"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-title text-xs tracking-[0.12em] text-slate-100">{threat.vector}</p>
              <SeverityPill value={threat.severity} />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
              <span>{threat.source}</span>
              <span>{threat.target}</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-700/60">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${threat.score}%` }}
                transition={{ duration: 0.6 }}
                className="h-full bg-cyan-300"
              />
            </div>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {selectedThreat ? (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedThreat(null)}
              className="fixed inset-0 z-40 bg-black/50"
              aria-label="Close threat drawer"
            />
            <motion.aside
              initial={{ x: 420 }}
              animate={{ x: 0 }}
              exit={{ x: 420 }}
              transition={{ type: "spring", stiffness: 240, damping: 28 }}
              className="fixed right-0 top-0 z-50 h-full w-full max-w-md border-l border-cyan-300/20 bg-slate-950/92 p-4 backdrop-blur-xl"
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-title text-sm uppercase tracking-[0.14em] text-cyan-200">Threat Drill-Down</h3>
                <button
                  type="button"
                  onClick={() => setSelectedThreat(null)}
                  className="rounded-md border border-white/20 px-2 py-1 text-xs text-slate-300"
                >
                  Close
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <div className="rounded-lg border border-white/10 bg-slate-900/70 p-3">
                  <p className="font-title text-cyan-100">{selectedThreat.vector}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                    <span>{selectedThreat.source}</span>
                    <span>{selectedThreat.target}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <SeverityPill value={selectedThreat.severity} />
                    <span className="font-mono text-cyan-200">Risk {selectedThreat.score}</span>
                  </div>
                </div>

                <div className="rounded-lg border border-white/10 bg-slate-900/70 p-3">
                  <p className="mb-2 text-xs uppercase tracking-[0.1em] text-slate-400">IOC Timeline</p>
                  <div className="space-y-2 text-xs text-slate-300">
                    <p>09:41:21 | anomalous auth burst from {selectedThreat.source}</p>
                    <p>09:43:09 | adaptive firewall matched vector signature</p>
                    <p>09:45:37 | endpoint behavior linked to {selectedThreat.target}</p>
                    <p>09:47:12 | confidence escalated to {selectedThreat.score}%</p>
                  </div>
                </div>

                <div className="rounded-lg border border-white/10 bg-slate-900/70 p-3">
                  <p className="mb-2 text-xs uppercase tracking-[0.1em] text-slate-400">Response Playbook</p>
                  <ul className="space-y-1 text-xs text-slate-300">
                    <li>1. Isolate source segment and enforce packet capture.</li>
                    <li>2. Trigger forced MFA and rotate privileged tokens.</li>
                    <li>3. Launch host forensic scan on target surface.</li>
                  </ul>
                </div>
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </CyberCard>
  );
}

export function LiveAttackSimulationPanel({ pulses }: { pulses: AttackPulse[] }) {
  const blockedRate = useMemo(() => {
    const totalTraffic = pulses.reduce((sum, item) => sum + item.traffic, 0);
    const totalBlocked = pulses.reduce((sum, item) => sum + item.blocked, 0);
    if (totalTraffic === 0) {
      return 0;
    }
    return Math.round((totalBlocked / totalTraffic) * 100);
  }, [pulses]);

  return (
    <CyberCard
      title="Live Attack Simulation"
      subtitle="Synthetic hostile traffic simulation"
      className="xl:col-span-3"
      rightSlot={
        <div className="flex items-center gap-2">
          <span className="rounded-md border border-rose-300/25 px-2 py-1 font-mono text-[10px] text-rose-200">{blockedRate}% blocked</span>
          <div className="live-dot">LIVE</div>
        </div>
      }
    >
      <div className="space-y-3">
        {pulses.map((pulse) => (
          <div key={pulse.id} className="rounded-xl border border-cyan-300/15 bg-slate-900/55 p-3">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
              <span>{pulse.region}</span>
              <span>{pulse.latencyMs}ms</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <p className="mb-1 text-slate-400">Traffic</p>
                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <motion.div animate={{ width: `${pulse.traffic}%` }} className="h-full bg-rose-400" />
                </div>
              </div>
              <div>
                <p className="mb-1 text-slate-400">Blocked</p>
                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <motion.div animate={{ width: `${pulse.blocked}%` }} className="h-full bg-cyan-300" />
                </div>
              </div>
            </div>
            <div className="mt-2 h-px overflow-hidden bg-cyan-300/10">
              <motion.div
                animate={{ x: ["-10%", "110%"] }}
                transition={{ duration: 1.9, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                className="h-full w-10 bg-cyan-300/40"
              />
            </div>
          </div>
        ))}
      </div>
    </CyberCard>
  );
}

export function SecurityAlertsPanel({ alerts, onSeen }: { alerts: AlertItem[]; onSeen: (id: string) => void }) {
  const [viewMode, setViewMode] = useState<"all" | "new" | "seen">("all");

  const filteredAlerts = useMemo(() => {
    if (viewMode === "all") {
      return alerts;
    }
    return alerts.filter((alert) => alert.status === viewMode);
  }, [alerts, viewMode]);

  return (
    <CyberCard
      title="Security Alerts"
      subtitle="Priority feed"
      className="xl:col-span-2"
      rightSlot={
        <div className="flex gap-1">
          {(["all", "new", "seen"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`rounded-md px-2 py-1 text-[10px] uppercase tracking-[0.1em] ${
                viewMode === mode ? "bg-cyan-500/20 text-cyan-200" : "bg-slate-900/70 text-slate-400"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      }
    >
      <div className="space-y-2.5">
        {filteredAlerts.map((alert) => (
          <button
            key={alert.id}
            type="button"
            onClick={() => onSeen(alert.id)}
            className="w-full rounded-xl border border-white/8 bg-slate-900/60 p-3 text-left transition hover:border-cyan-300/35"
          >
            <div className="flex items-center justify-between">
              <SeverityPill value={alert.level} />
              <span className="font-mono text-xs text-slate-400">{alert.time}</span>
            </div>
            <p className="mt-2 text-sm text-slate-100">{alert.title}</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-slate-500">{alert.status}</p>
          </button>
        ))}
      </div>
    </CyberCard>
  );
}

export function IpTrackingPanel({ ips }: { ips: IpActivity[] }) {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"attempts" | "risk">("attempts");

  const filteredIps = useMemo(() => {
    const filtered = ips.filter((entry) => entry.ip.includes(query) || entry.asn.toLowerCase().includes(query.toLowerCase()));
    return filtered.sort((a, b) => (sortBy === "risk" ? b.risk - a.risk : b.attempts - a.attempts));
  }, [ips, query, sortBy]);

  return (
    <CyberCard
      title="IP Tracking"
      subtitle="High-risk origins"
      className="xl:col-span-2"
      rightSlot={
        <select
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value as "attempts" | "risk")}
          className="rounded-md border border-cyan-300/30 bg-slate-950/70 px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-cyan-100"
        >
          <option value="attempts">Sort: Attempts</option>
          <option value="risk">Sort: Risk</option>
        </select>
      }
    >
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search IP or ASN"
        className="mb-2 w-full rounded-md border border-white/10 bg-slate-900/70 px-2 py-1.5 text-xs text-slate-200 placeholder:text-slate-500"
      />
      <div className="space-y-2">
        {filteredIps.map((entry) => (
          <div key={entry.ip} className="rounded-lg border border-white/8 bg-slate-900/55 p-2.5 text-xs text-slate-300">
            <div className="flex justify-between">
              <span className="font-mono text-cyan-200">{entry.ip}</span>
              <span>{entry.country}</span>
            </div>
            <div className="mt-1 flex justify-between text-slate-400">
              <span>{entry.attempts} attempts</span>
              <span>{entry.asn}</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full bg-amber-300" style={{ width: `${entry.risk}%` }} />
            </div>
          </div>
        ))}
      </div>
    </CyberCard>
  );
}

export function NetworkAnalyticsPanel({ series }: { series: NetworkPoint[] }) {
  const current = series[series.length - 1];
  const previous = series[series.length - 2];
  const inboundDelta = current && previous ? current.inbound - previous.inbound : 0;

  return (
    <CyberCard title="Network Analytics" subtitle="Inbound vs outbound" className="xl:col-span-4">
      <div className="grid gap-3 md:grid-cols-3">
        <StatMeter label="Inbound" value={`${current?.inbound ?? 0} Gbps`} tone="cyan" />
        <StatMeter label="Outbound" value={`${current?.outbound ?? 0} Gbps`} tone="lime" />
        <StatMeter label="Blocked" value={`${current?.blocked ?? 0} Gbps`} tone="red" />
      </div>
      <div className="mt-2 rounded-lg border border-white/10 bg-slate-900/55 px-3 py-2 text-xs text-slate-300">
        <span className="text-slate-400">Inbound Delta:</span>{" "}
        <span className={inboundDelta >= 0 ? "text-rose-300" : "text-emerald-300"}>{inboundDelta >= 0 ? "+" : ""}{inboundDelta} Gbps</span>
      </div>
      <div className="mt-4 space-y-2">
        <LineChart values={series.map((item) => item.inbound)} stroke="#22d3ee" max={100} />
        <LineChart values={series.map((item) => item.blocked)} stroke="#fb7185" max={100} />
      </div>
    </CyberCard>
  );
}

export function ServerMonitoringPanel({ servers }: { servers: ServerNode[] }) {
  const [statusFilter, setStatusFilter] = useState<"all" | ServerNode["status"]>("all");

  const filteredServers = useMemo(() => {
    if (statusFilter === "all") {
      return servers;
    }
    return servers.filter((server) => server.status === statusFilter);
  }, [servers, statusFilter]);

  return (
    <CyberCard
      title="Server Monitoring"
      subtitle="Health telemetry"
      className="xl:col-span-4"
      rightSlot={
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as "all" | ServerNode["status"])}
          className="rounded-md border border-cyan-300/30 bg-slate-950/70 px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-cyan-100"
        >
          <option value="all">All Status</option>
          <option value="critical">Critical</option>
          <option value="degraded">Degraded</option>
          <option value="healthy">Healthy</option>
        </select>
      }
    >
      <div className="space-y-2.5">
        {filteredServers.map((server) => (
          <div key={server.id} className="rounded-xl border border-white/8 bg-slate-900/50 p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-title text-xs tracking-[0.1em] text-slate-100">{server.name}</p>
              <span className="text-[10px] uppercase tracking-[0.12em] text-slate-400">{server.status}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs text-slate-300">
              <span>CPU {server.cpu}%</span>
              <span>MEM {server.memory}%</span>
              <span>TEMP {server.temperature}C</span>
            </div>
            <div className="mt-2 text-[11px] text-slate-500">Uptime {server.uptime}</div>
          </div>
        ))}
      </div>
    </CyberCard>
  );
}

export function AIThreatPanel({ ai }: { ai: AiDetection }) {
  return (
    <CyberCard title="AI Threat Detection" subtitle={ai.model} className="xl:col-span-4">
      <div className="rounded-xl border border-cyan-300/20 bg-slate-900/50 p-4">
        <p className="text-sm text-cyan-100">{ai.verdict}</p>
        <p className="mt-2 font-mono text-xl text-cyan-300">{Math.round(ai.confidence * 100)}%</p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
          <motion.div animate={{ width: `${Math.round(ai.confidence * 100)}%` }} className="h-full bg-cyan-300" />
        </div>
        <div className="mt-3 space-y-2 text-xs text-slate-300">
          {ai.patterns.map((pattern) => (
            <p key={pattern} className="rounded-md bg-slate-800/70 px-2 py-1">
              {pattern}
            </p>
          ))}
        </div>
      </div>
    </CyberCard>
  );
}

export function ActivityHeatmapPanel({ heatmap }: { heatmap: HeatmapCell[] }) {
  return (
    <CyberCard title="Activity Heatmap" subtitle="Weekly anomaly density" className="xl:col-span-4">
      <HeatmapGrid cells={heatmap} />
      <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-[0.1em] text-slate-400">
        <span>Low</span>
        <span>Moderate</span>
        <span>Severe</span>
      </div>
    </CyberCard>
  );
}

export function LogsViewerPanel({ logs }: { logs: LogEntry[] }) {
  const [query, setQuery] = useState("");
  const [outcomeFilter, setOutcomeFilter] = useState<"all" | LogEntry["outcome"]>("all");
  const [sortBy, setSortBy] = useState<"time" | "source" | "outcome">("time");
  const [page, setPage] = useState(1);

  const pageSize = 5;

  const filteredLogs = useMemo(() => {
    const filtered = logs.filter((log) => {
      const matchQuery =
        query.length === 0 ||
        log.action.toLowerCase().includes(query.toLowerCase()) ||
        log.source.toLowerCase().includes(query.toLowerCase()) ||
        log.ip.includes(query);
      const matchOutcome = outcomeFilter === "all" ? true : log.outcome === outcomeFilter;
      return matchQuery && matchOutcome;
    });

    return filtered.sort((a, b) => {
      if (sortBy === "source") {
        return a.source.localeCompare(b.source);
      }
      if (sortBy === "outcome") {
        return a.outcome.localeCompare(b.outcome);
      }
      return b.time.localeCompare(a.time);
    });
  }, [logs, outcomeFilter, query, sortBy]);

  const pageCount = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pagedLogs = filteredLogs.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <CyberCard
      title="Logs Viewer"
      subtitle="Streaming event feed"
      className="xl:col-span-5"
      rightSlot={
        <div className="flex gap-1">
          <select
            value={outcomeFilter}
            onChange={(event) => {
              setOutcomeFilter(event.target.value as "all" | LogEntry["outcome"]);
              setPage(1);
            }}
            className="rounded-md border border-cyan-300/30 bg-slate-950/70 px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-cyan-100"
          >
            <option value="all">All Outcomes</option>
            <option value="deny">Deny</option>
            <option value="allow">Allow</option>
            <option value="inspect">Inspect</option>
          </select>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as "time" | "source" | "outcome")}
            className="rounded-md border border-cyan-300/30 bg-slate-950/70 px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-cyan-100"
          >
            <option value="time">Sort: Time</option>
            <option value="source">Sort: Source</option>
            <option value="outcome">Sort: Outcome</option>
          </select>
        </div>
      }
    >
      <input
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setPage(1);
        }}
        placeholder="Search source, action, IP"
        className="mb-2 w-full rounded-md border border-white/10 bg-slate-900/70 px-2 py-1.5 text-xs text-slate-200 placeholder:text-slate-500"
      />
      <div className="overflow-auto rounded-lg border border-white/10">
        <table className="w-full min-w-[560px] border-collapse font-mono text-xs">
          <thead className="bg-slate-900/80 text-slate-400">
            <tr>
              <th className="px-2 py-2 text-left">Time</th>
              <th className="px-2 py-2 text-left">Source</th>
              <th className="px-2 py-2 text-left">Action</th>
              <th className="px-2 py-2 text-left">Outcome</th>
              <th className="px-2 py-2 text-left">IP</th>
            </tr>
          </thead>
          <tbody>
            {pagedLogs.map((log) => (
              <tr key={log.id} className="border-t border-white/5 bg-slate-900/55 text-slate-300">
                <td className="px-2 py-1.5 text-slate-500">{log.time}</td>
                <td className="px-2 py-1.5 text-cyan-200">{log.source}</td>
                <td className="px-2 py-1.5">{log.action}</td>
                <td
                  className={`px-2 py-1.5 ${
                    log.outcome === "deny" ? "text-rose-300" : log.outcome === "allow" ? "text-emerald-300" : "text-amber-300"
                  }`}
                >
                  {log.outcome}
                </td>
                <td className="px-2 py-1.5 text-slate-400">{log.ip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
        <span>
          Page {currentPage} / {pageCount}
        </span>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            className="rounded-md border border-white/20 px-2 py-1"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
            className="rounded-md border border-white/20 px-2 py-1"
          >
            Next
          </button>
        </div>
      </div>
    </CyberCard>
  );
}

export function AccessManagementPanel({ users, onToggle }: { users: AccessUser[]; onToggle: (id: string) => void }) {
  const [roleFilter, setRoleFilter] = useState<"all" | AccessUser["role"]>("all");

  const filteredUsers = useMemo(() => {
    if (roleFilter === "all") {
      return users;
    }
    return users.filter((user) => user.role === roleFilter);
  }, [roleFilter, users]);

  return (
    <CyberCard
      title="User Access Management"
      subtitle="Identity controls"
      className="xl:col-span-3"
      rightSlot={
        <select
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value as "all" | AccessUser["role"])}
          className="rounded-md border border-cyan-300/30 bg-slate-950/70 px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-cyan-100"
        >
          <option value="all">All Roles</option>
          <option value="admin">Admin</option>
          <option value="analyst">Analyst</option>
          <option value="contractor">Contractor</option>
        </select>
      }
    >
      <div className="space-y-2.5">
        {filteredUsers.map((user) => (
          <div key={user.id} className="rounded-lg border border-white/8 bg-slate-900/55 p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-100">{user.name}</p>
                <p className="text-xs text-slate-400">
                  {user.role} | MFA {user.mfa ? "on" : "off"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggle(user.id)}
                className="rounded-md border border-cyan-300/30 px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-cyan-200 hover:bg-cyan-500/10"
              >
                {user.status}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Last login: {user.lastLogin}</p>
          </div>
        ))}
      </div>
    </CyberCard>
  );
}

export function IncidentReportsPanel({
  incidents,
  onResolve,
}: {
  incidents: IncidentReport[];
  onResolve: (id: string) => void;
}) {
  const [stateFilter, setStateFilter] = useState<"all" | IncidentReport["state"]>("all");
  const [sortBy, setSortBy] = useState<"severity" | "opened">("severity");
  const [page, setPage] = useState(1);

  const pageSize = 4;

  const filteredIncidents = useMemo(() => {
    const activeList = incidents.filter((incident) => (stateFilter === "all" ? true : incident.state === stateFilter));
    return activeList.sort((a, b) => {
      if (sortBy === "opened") {
        return b.opened.localeCompare(a.opened);
      }
      return incidentRank[b.severity] - incidentRank[a.severity];
    });
  }, [incidents, sortBy, stateFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredIncidents.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pagedIncidents = filteredIncidents.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <CyberCard
      title="Incident Reports"
      subtitle="Response queue"
      className="xl:col-span-4"
      rightSlot={
        <div className="flex gap-1">
          <select
            value={stateFilter}
            onChange={(event) => {
              setStateFilter(event.target.value as "all" | IncidentReport["state"]);
              setPage(1);
            }}
            className="rounded-md border border-cyan-300/30 bg-slate-950/70 px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-cyan-100"
          >
            <option value="all">All States</option>
            <option value="open">Open</option>
            <option value="mitigating">Mitigating</option>
            <option value="closed">Closed</option>
          </select>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as "severity" | "opened")}
            className="rounded-md border border-cyan-300/30 bg-slate-950/70 px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-cyan-100"
          >
            <option value="severity">Sort: Severity</option>
            <option value="opened">Sort: Time</option>
          </select>
        </div>
      }
    >
      <div className="overflow-auto rounded-lg border border-white/10">
        <table className="w-full min-w-[620px] border-collapse text-xs">
          <thead className="bg-slate-900/80 text-slate-400">
            <tr>
              <th className="px-2 py-2 text-left">Incident</th>
              <th className="px-2 py-2 text-left">Severity</th>
              <th className="px-2 py-2 text-left">Owner</th>
              <th className="px-2 py-2 text-left">Opened</th>
              <th className="px-2 py-2 text-left">State</th>
              <th className="px-2 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pagedIncidents.map((incident) => (
              <tr key={incident.id} className="border-t border-white/5 bg-slate-900/55 text-slate-300">
                <td className="px-2 py-2">
                  <p className="text-slate-100">{incident.incident}</p>
                  <p className="text-[11px] text-slate-500">{incident.impact}</p>
                </td>
                <td className="px-2 py-2">
                  <SeverityPill value={incident.severity} />
                </td>
                <td className="px-2 py-2 text-slate-300">{incident.owner}</td>
                <td className="px-2 py-2 text-slate-400">{incident.opened}</td>
                <td className="px-2 py-2 text-[11px] uppercase tracking-[0.1em] text-slate-400">{incident.state}</td>
                <td className="px-2 py-2">
                  {incident.state !== "closed" ? (
                    <button
                      type="button"
                      onClick={() => onResolve(incident.id)}
                      className="rounded-md border border-emerald-300/30 px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-emerald-300"
                    >
                      Resolve
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-500">Closed</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
        <span>
          Page {currentPage} / {pageCount}
        </span>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            className="rounded-md border border-white/20 px-2 py-1"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
            className="rounded-md border border-white/20 px-2 py-1"
          >
            Next
          </button>
        </div>
      </div>
    </CyberCard>
  );
}

export function RealtimeChartPanel({ series }: { series: NetworkPoint[] }) {
  return (
    <CyberCard title="Real-time Charts" subtitle="Traffic pulse" className="xl:col-span-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-white/8 bg-slate-900/60 p-3">
          <p className="mb-1 text-xs uppercase tracking-[0.1em] text-slate-400">Inbound Stream</p>
          <LineChart values={series.map((item) => item.inbound)} stroke="#2dd4bf" max={100} />
        </div>
        <div className="rounded-xl border border-white/8 bg-slate-900/60 p-3">
          <p className="mb-1 text-xs uppercase tracking-[0.1em] text-slate-400">Blocked Stream</p>
          <LineChart values={series.map((item) => item.blocked)} stroke="#f97316" max={100} />
        </div>
      </div>
      <div className="mt-3 rounded-xl border border-white/8 bg-slate-900/55 p-3">
        <p className="mb-2 text-xs uppercase tracking-[0.1em] text-slate-400">Outbound Stream</p>
        <LineChart values={series.map((item) => item.outbound)} stroke="#a3e635" max={100} />
      </div>
    </CyberCard>
  );
}
