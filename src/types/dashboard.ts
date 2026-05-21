export type Severity = "low" | "medium" | "high" | "critical";
export type ViewerRole = "admin" | "analyst" | "contractor";
export type TimeRange = "5m" | "15m" | "1h";
export type RegionFilter = "all" | "North Atlantic" | "South Asia" | "West Europe" | "East US";

export type ThreatStatus = "contained" | "investigating" | "active";

export interface ThreatItem {
  id: string;
  vector: string;
  source: string;
  target: string;
  severity: Severity;
  status: ThreatStatus;
  score: number;
}

export interface AttackPulse {
  id: string;
  region: string;
  traffic: number;
  blocked: number;
  latencyMs: number;
}

export interface AlertItem {
  id: string;
  level: Severity;
  title: string;
  time: string;
  status: "new" | "seen";
}

export interface IpActivity {
  ip: string;
  country: string;
  attempts: number;
  risk: number;
  asn: string;
}

export interface NetworkPoint {
  label: string;
  inbound: number;
  outbound: number;
  blocked: number;
}

export interface ServerNode {
  id: string;
  name: string;
  cpu: number;
  memory: number;
  temperature: number;
  uptime: string;
  status: "healthy" | "degraded" | "critical";
}

export interface AiDetection {
  model: string;
  confidence: number;
  verdict: string;
  patterns: string[];
}

export interface HeatmapCell {
  day: string;
  hour: number;
  intensity: number;
}

export interface LogEntry {
  id: string;
  time: string;
  source: string;
  action: string;
  outcome: "allow" | "deny" | "inspect";
  ip: string;
}

export interface AccessUser {
  id: string;
  name: string;
  role: ViewerRole;
  mfa: boolean;
  status: "active" | "suspended";
  lastLogin: string;
}

export interface IncidentReport {
  id: string;
  incident: string;
  severity: Severity;
  owner: string;
  opened: string;
  state: "open" | "mitigating" | "closed";
  impact: string;
}

export interface DashboardFilters {
  severity: "all" | Severity;
  region: RegionFilter;
  timeRange: TimeRange;
}

export interface StreamPayload {
  threats: ThreatItem[];
  attackPulses: AttackPulse[];
  alerts: AlertItem[];
  logs: LogEntry[];
  networkSeries: NetworkPoint[];
  timestamp: string;
}
