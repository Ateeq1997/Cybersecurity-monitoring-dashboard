"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

import { ControlBar } from "@/components/dashboard/ControlBar";
import { ShortcutLegend } from "@/components/dashboard/ShortcutLegend";
import {
  AIThreatPanel,
  AccessManagementPanel,
  ActivityHeatmapPanel,
  IncidentReportsPanel,
  IpTrackingPanel,
  LiveAttackSimulationPanel,
  LogsViewerPanel,
  NetworkAnalyticsPanel,
  RealtimeChartPanel,
  SecurityAlertsPanel,
  ServerMonitoringPanel,
  ThreatMonitoringPanel,
} from "@/components/dashboard/Panels";
import { heatmap, ipActivities } from "@/lib/mockData";
import { useDashboardStore } from "@/store/useDashboardStore";
import type { IpActivity, RegionFilter, StreamPayload } from "@/types/dashboard";

const regionCountryMap: Record<Exclude<RegionFilter, "all">, string[]> = {
  "North Atlantic": ["US"],
  "South Asia": ["SG"],
  "West Europe": ["DE", "NL"],
  "East US": ["US"],
};

const filterIpsByRegion = (ips: IpActivity[], region: RegionFilter) => {
  if (region === "all") {
    return ips;
  }
  return ips.filter((item) => regionCountryMap[region].includes(item.country));
};

export default function Home() {
  const {
    threats,
    attackPulses,
    alerts,
    networkSeries,
    servers,
    ai,
    logs,
    users,
    incidents,
    filters,
    viewerRole,
    lastApiSync,
    simulationPaused,
    simulationSpeed,
    replayPosition,
    isRecording,
    checkpoints,
    runCycle,
    syncFromApi,
    setSeverityFilter,
    setRegionFilter,
    setTimeRange,
    setViewerRole,
    setSimulationPaused,
    setSimulationSpeed,
    setReplayPosition,
    setRecording,
    createCheckpoint,
    jumpToCheckpoint,
    markAlertSeen,
    toggleUserStatus,
    resolveIncident,
  } = useDashboardStore();
  const [focusSignal, setFocusSignal] = useState(0);
  const [showLegend, setShowLegend] = useState(true);

  useEffect(() => {
    if (simulationPaused) {
      return;
    }

    const timer = setInterval(() => {
      runCycle();
    }, Math.max(350, 1700 / simulationSpeed));

    return () => clearInterval(timer);
  }, [runCycle, simulationPaused, simulationSpeed]);

  useEffect(() => {
    let mounted = true;

    const pullStream = async () => {
      const params = new URLSearchParams({
        severity: filters.severity,
        region: filters.region,
        timeRange: filters.timeRange,
      });

      const response = await fetch(`/api/dashboard/stream?${params.toString()}`, { cache: "no-store" });
      if (!response.ok) {
        return;
      }
      const payload = (await response.json()) as StreamPayload;
      if (mounted) {
        syncFromApi(payload);
      }
    };

    void pullStream();
    const timer = setInterval(() => {
      void pullStream();
    }, Math.max(1200, 6000 / simulationSpeed));

    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [filters.region, filters.severity, filters.timeRange, simulationSpeed, syncFromApi]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === " ") {
        event.preventDefault();
        setSimulationPaused(!simulationPaused);
        return;
      }

      if (event.key === "1") {
        setSimulationSpeed(0.5);
        return;
      }
      if (event.key === "2") {
        setSimulationSpeed(1);
        return;
      }
      if (event.key === "3") {
        setSimulationSpeed(2);
        return;
      }
      if (event.key === "4") {
        setSimulationSpeed(4);
        return;
      }

      if (event.key.toLowerCase() === "f") {
        setFocusSignal((value) => value + 1);
        return;
      }

      if (event.key.toLowerCase() === "r") {
        setRecording(!isRecording);
        return;
      }

      if (event.key.toLowerCase() === "c") {
        createCheckpoint();
        return;
      }

      if (event.key === "?") {
        setShowLegend((value) => !value);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [createCheckpoint, isRecording, setRecording, setSimulationPaused, setSimulationSpeed, simulationPaused]);

  useEffect(() => {
    if (!isRecording) {
      return;
    }

    const timer = setInterval(() => {
      createCheckpoint();
    }, 12000);

    return () => {
      clearInterval(timer);
    };
  }, [createCheckpoint, isRecording]);

  const replayedSeries = useMemo(() => {
    const count = Math.max(3, Math.round((networkSeries.length * replayPosition) / 100));
    return networkSeries.slice(-count);
  }, [networkSeries, replayPosition]);

  const replayedLogs = useMemo(() => {
    const count = Math.max(3, Math.round((logs.length * replayPosition) / 100));
    return logs.slice(0, count);
  }, [logs, replayPosition]);

  const filteredIps = useMemo(() => filterIpsByRegion(ipActivities, filters.region), [filters.region]);

  const showAccess = viewerRole === "admin";
  const showIncidents = viewerRole !== "contractor";
  const showServerAndAi = viewerRole !== "contractor";

  const keyStats = useMemo(
    () => [
      { label: "Active Threats", value: threats.filter((item) => item.status !== "contained").length.toString() },
      { label: "Alerts / Min", value: (alerts.filter((item) => item.status === "new").length * 3).toString() },
      { label: "Hosts Online", value: servers.length.toString() },
      { label: "AI Confidence", value: `${Math.round(ai.confidence * 100)}%` },
    ],
    [alerts, ai.confidence, servers.length, threats],
  );

  return (
    <div className="dashboard-shell flex-1">
      <main className="relative z-10 mx-auto w-full max-w-[1700px] px-4 py-6 md:px-6 lg:px-8">
        <motion.section
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-5 rounded-2xl border border-cyan-300/20 bg-slate-950/45 p-4 backdrop-blur-md md:p-6"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-300">SOC Control Plane</p>
              <h1 className="mt-2 font-title text-2xl text-slate-50 md:text-4xl">Cybersecurity Monitoring Dashboard</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300 md:text-base">
                Unified command center for threat monitoring, network intelligence, incident response, and AI-powered anomaly
                detection.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              {keyStats.map((metric) => (
                <div key={metric.label} className="rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2">
                  <p className="text-[11px] uppercase tracking-[0.1em] text-slate-400">{metric.label}</p>
                  <p className="font-mono text-lg text-cyan-200">{metric.value}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        <ControlBar
          filters={filters}
          viewerRole={viewerRole}
          lastApiSync={lastApiSync}
          simulationPaused={simulationPaused}
          simulationSpeed={simulationSpeed}
          replayPosition={replayPosition}
          isRecording={isRecording}
          checkpoints={checkpoints}
          onSeverityChange={setSeverityFilter}
          onRegionChange={setRegionFilter}
          onTimeRangeChange={setTimeRange}
          onRoleChange={setViewerRole}
          onPausedChange={setSimulationPaused}
          onSpeedChange={setSimulationSpeed}
          onReplayChange={setReplayPosition}
          onRecordingChange={setRecording}
          onCaptureCheckpoint={() => createCheckpoint()}
          onJumpCheckpoint={jumpToCheckpoint}
        />

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <ThreatMonitoringPanel threats={threats} focusSignal={focusSignal} />
          <LiveAttackSimulationPanel pulses={attackPulses} />
          <SecurityAlertsPanel alerts={alerts} onSeen={markAlertSeen} />
          <IpTrackingPanel ips={filteredIps} />
          <NetworkAnalyticsPanel series={replayedSeries} />
          {showServerAndAi ? <ServerMonitoringPanel servers={servers} /> : null}
          {showServerAndAi ? <AIThreatPanel ai={ai} /> : null}
          <ActivityHeatmapPanel heatmap={heatmap} />
          <LogsViewerPanel logs={replayedLogs} />
          {showAccess ? <AccessManagementPanel users={users} onToggle={toggleUserStatus} /> : null}
          {showIncidents ? <IncidentReportsPanel incidents={incidents} onResolve={resolveIncident} /> : null}
          <RealtimeChartPanel series={replayedSeries} />
        </section>
      </main>

      <ShortcutLegend open={showLegend} onToggle={() => setShowLegend((value) => !value)} />
    </div>
  );
}
