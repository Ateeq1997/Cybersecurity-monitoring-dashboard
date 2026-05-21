import { create } from "zustand";

import {
  accessUsers,
  aiDetection,
  alerts,
  attackPulses,
  incidentReports,
  logs,
  networkSeries,
  serverNodes,
  threatItems,
} from "@/lib/mockData";
import type {
  AlertItem,
  DashboardFilters,
  IncidentReport,
  LogEntry,
  NetworkPoint,
  StreamPayload,
  ViewerRole,
} from "@/types/dashboard";

interface ReplayCheckpoint {
  id: string;
  label: string;
  createdAt: string;
  replayPosition: number;
}

interface DashboardState {
  threats: typeof threatItems;
  attackPulses: typeof attackPulses;
  alerts: AlertItem[];
  networkSeries: NetworkPoint[];
  servers: typeof serverNodes;
  ai: typeof aiDetection;
  logs: LogEntry[];
  users: typeof accessUsers;
  incidents: IncidentReport[];
  filters: DashboardFilters;
  viewerRole: ViewerRole;
  lastApiSync: string | null;
  simulationPaused: boolean;
  simulationSpeed: 0.5 | 1 | 2 | 4;
  replayPosition: number;
  isRecording: boolean;
  checkpoints: ReplayCheckpoint[];
  runCycle: () => void;
  syncFromApi: (payload: StreamPayload) => void;
  setSeverityFilter: (severity: DashboardFilters["severity"]) => void;
  setRegionFilter: (region: DashboardFilters["region"]) => void;
  setTimeRange: (range: DashboardFilters["timeRange"]) => void;
  setViewerRole: (role: ViewerRole) => void;
  setSimulationPaused: (paused: boolean) => void;
  setSimulationSpeed: (speed: 0.5 | 1 | 2 | 4) => void;
  setReplayPosition: (position: number) => void;
  setRecording: (recording: boolean) => void;
  createCheckpoint: (label?: string) => void;
  jumpToCheckpoint: (id: string) => void;
  markAlertSeen: (id: string) => void;
  toggleUserStatus: (id: string) => void;
  resolveIncident: (id: string) => void;
}

const randomBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export const useDashboardStore = create<DashboardState>((set) => ({
  threats: threatItems,
  attackPulses,
  alerts,
  networkSeries,
  servers: serverNodes,
  ai: aiDetection,
  logs,
  users: accessUsers,
  incidents: incidentReports,
  filters: {
    severity: "all",
    region: "all",
    timeRange: "15m",
  },
  viewerRole: "admin",
  lastApiSync: null,
  simulationPaused: false,
  simulationSpeed: 1,
  replayPosition: 100,
  isRecording: false,
  checkpoints: [
    {
      id: "cp-initial",
      label: "Initial Baseline",
      createdAt: new Date().toISOString(),
      replayPosition: 100,
    },
  ],
  runCycle: () =>
    set((state) => {
      const now = new Date();
      const timeLabel = now.toLocaleTimeString("en-US", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
      });

      const nextPoint: NetworkPoint = {
        label: timeLabel,
        inbound: randomBetween(34, 85),
        outbound: randomBetween(27, 74),
        blocked: randomBetween(8, 34),
      };

      const nextLog: LogEntry = {
        id: `lg-${now.getTime()}`,
        time: now.toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        source: ["SIEM", "Firewall", "WAF", "EDR", "IAM"][randomBetween(0, 4)],
        action: ["burst_detect", "credential_check", "geo_rule_match", "packet_drop", "mfa_step_up"][
          randomBetween(0, 4)
        ],
        outcome: ["allow", "deny", "inspect"][randomBetween(0, 2)] as LogEntry["outcome"],
        ip: `${randomBetween(11, 223)}.${randomBetween(0, 255)}.${randomBetween(0, 255)}.${randomBetween(
          1,
          255,
        )}`,
      };

      const nextAlerts = state.alerts.map((alert, index) => {
        if (index === 0 && Math.random() > 0.6) {
          return { ...alert, status: "new" as const };
        }
        return alert;
      });

      return {
        networkSeries: [...state.networkSeries.slice(-11), nextPoint],
        logs: [nextLog, ...state.logs.slice(0, 10)],
        attackPulses: state.attackPulses.map((pulse) => ({
          ...pulse,
          traffic: Math.max(20, Math.min(100, pulse.traffic + randomBetween(-8, 8))),
          blocked: Math.max(8, Math.min(92, pulse.blocked + randomBetween(-6, 7))),
          latencyMs: Math.max(10, Math.min(130, pulse.latencyMs + randomBetween(-5, 5))),
        })),
        servers: state.servers.map((server) => ({
          ...server,
          cpu: Math.max(15, Math.min(98, server.cpu + randomBetween(-6, 6))),
          memory: Math.max(20, Math.min(96, server.memory + randomBetween(-5, 5))),
          temperature: Math.max(32, Math.min(90, server.temperature + randomBetween(-3, 3))),
        })),
        ai: {
          ...state.ai,
          confidence: Math.max(0.65, Math.min(0.99, Number((state.ai.confidence + (Math.random() - 0.5) * 0.05).toFixed(2)))),
        },
        alerts: nextAlerts,
      };
    }),
  syncFromApi: (payload) =>
    set(() => ({
      threats: payload.threats,
      attackPulses: payload.attackPulses,
      alerts: payload.alerts,
      logs: payload.logs,
      networkSeries: payload.networkSeries,
      lastApiSync: payload.timestamp,
    })),
  setSeverityFilter: (severity) =>
    set((state) => ({
      filters: {
        ...state.filters,
        severity,
      },
    })),
  setRegionFilter: (region) =>
    set((state) => ({
      filters: {
        ...state.filters,
        region,
      },
    })),
  setTimeRange: (timeRange) =>
    set((state) => ({
      filters: {
        ...state.filters,
        timeRange,
      },
    })),
  setViewerRole: (viewerRole) =>
    set(() => ({
      viewerRole,
    })),
  setSimulationPaused: (simulationPaused) =>
    set(() => ({
      simulationPaused,
    })),
  setSimulationSpeed: (simulationSpeed) =>
    set(() => ({
      simulationSpeed,
    })),
  setReplayPosition: (replayPosition) =>
    set(() => ({
      replayPosition: Math.max(10, Math.min(100, Math.round(replayPosition))),
    })),
  setRecording: (isRecording) =>
    set(() => ({
      isRecording,
    })),
  createCheckpoint: (label) =>
    set((state) => {
      const now = new Date();
      const nextId = `cp-${now.getTime()}`;
      const count = state.checkpoints.length + 1;

      const nextCheckpoint: ReplayCheckpoint = {
        id: nextId,
        label: label && label.trim().length > 0 ? label.trim() : `Checkpoint ${count}`,
        createdAt: now.toISOString(),
        replayPosition: state.replayPosition,
      };

      return {
        checkpoints: [nextCheckpoint, ...state.checkpoints].slice(0, 12),
      };
    }),
  jumpToCheckpoint: (id) =>
    set((state) => {
      const checkpoint = state.checkpoints.find((item) => item.id === id);
      if (!checkpoint) {
        return {};
      }

      return {
        replayPosition: checkpoint.replayPosition,
      };
    }),
  markAlertSeen: (id) =>
    set((state) => ({
      alerts: state.alerts.map((alert) => (alert.id === id ? { ...alert, status: "seen" } : alert)),
    })),
  toggleUserStatus: (id) =>
    set((state) => ({
      users: state.users.map((user) =>
        user.id === id
          ? {
              ...user,
              status: user.status === "active" ? "suspended" : "active",
            }
          : user,
      ),
    })),
  resolveIncident: (id) =>
    set((state) => ({
      incidents: state.incidents.map((incident) =>
        incident.id === id
          ? {
              ...incident,
              state: "closed",
            }
          : incident,
      ),
    })),
}));
