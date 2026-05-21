import {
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

export const threatItems: ThreatItem[] = [
  {
    id: "th-101",
    vector: "Credential Stuffing",
    source: "198.51.100.17",
    target: "auth-gateway-2",
    severity: "critical",
    status: "active",
    score: 96,
  },
  {
    id: "th-102",
    vector: "Lateral Movement",
    source: "10.43.8.16",
    target: "srv-db-04",
    severity: "high",
    status: "investigating",
    score: 88,
  },
  {
    id: "th-103",
    vector: "Malware Beacon",
    source: "172.17.22.9",
    target: "edge-node-1",
    severity: "medium",
    status: "contained",
    score: 67,
  },
  {
    id: "th-104",
    vector: "Zero-Day Probe",
    source: "203.0.113.91",
    target: "api-core-7",
    severity: "high",
    status: "active",
    score: 91,
  },
];

export const attackPulses: AttackPulse[] = [
  { id: "ap-1", region: "North Atlantic", traffic: 77, blocked: 61, latencyMs: 43 },
  { id: "ap-2", region: "South Asia", traffic: 91, blocked: 48, latencyMs: 58 },
  { id: "ap-3", region: "West Europe", traffic: 69, blocked: 37, latencyMs: 35 },
  { id: "ap-4", region: "East US", traffic: 85, blocked: 72, latencyMs: 29 },
];

export const alerts: AlertItem[] = [
  { id: "al-1", level: "critical", title: "Privilege escalation attempt", time: "09:48:11", status: "new" },
  { id: "al-2", level: "high", title: "Massive port scan detected", time: "09:47:02", status: "new" },
  { id: "al-3", level: "medium", title: "Suspicious DNS tunneling", time: "09:44:29", status: "seen" },
  { id: "al-4", level: "low", title: "Unexpected service restart", time: "09:41:17", status: "seen" },
];

export const ipActivities: IpActivity[] = [
  { ip: "185.220.101.33", country: "DE", attempts: 1423, risk: 94, asn: "AS9009" },
  { ip: "45.153.160.88", country: "NL", attempts: 1091, risk: 89, asn: "AS16276" },
  { ip: "103.214.20.11", country: "SG", attempts: 760, risk: 76, asn: "AS136907" },
  { ip: "23.95.190.12", country: "US", attempts: 481, risk: 58, asn: "AS20473" },
  { ip: "197.210.43.91", country: "NG", attempts: 337, risk: 44, asn: "AS29465" },
];

export const networkSeries: NetworkPoint[] = [
  { label: "09:40", inbound: 38, outbound: 31, blocked: 12 },
  { label: "09:41", inbound: 44, outbound: 29, blocked: 10 },
  { label: "09:42", inbound: 41, outbound: 36, blocked: 14 },
  { label: "09:43", inbound: 53, outbound: 42, blocked: 18 },
  { label: "09:44", inbound: 58, outbound: 45, blocked: 20 },
  { label: "09:45", inbound: 64, outbound: 51, blocked: 22 },
  { label: "09:46", inbound: 61, outbound: 46, blocked: 17 },
  { label: "09:47", inbound: 67, outbound: 56, blocked: 24 },
  { label: "09:48", inbound: 70, outbound: 59, blocked: 28 },
];

export const serverNodes: ServerNode[] = [
  { id: "sv-1", name: "auth-gateway-2", cpu: 78, memory: 63, temperature: 63, uptime: "18d 04h", status: "degraded" },
  { id: "sv-2", name: "db-core-4", cpu: 42, memory: 58, temperature: 49, uptime: "37d 16h", status: "healthy" },
  { id: "sv-3", name: "api-edge-7", cpu: 91, memory: 84, temperature: 79, uptime: "6d 11h", status: "critical" },
  { id: "sv-4", name: "forensics-node-1", cpu: 55, memory: 47, temperature: 52, uptime: "63d 08h", status: "healthy" },
];

export const aiDetection: AiDetection = {
  model: "Sentinel-LX",
  confidence: 0.94,
  verdict: "Coordinated multi-vector attack in progress",
  patterns: ["Anomalous session chaining", "Domain generation pattern", "Credential replay burst"],
};

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const heatmap: HeatmapCell[] = days.flatMap((day) =>
  Array.from({ length: 24 }, (_, hour) => ({
    day,
    hour,
    intensity: Math.floor(20 + Math.random() * 80),
  })),
);

export const logs: LogEntry[] = [
  { id: "lg-1", time: "09:48:13", source: "IDS", action: "packet_inspect", outcome: "inspect", ip: "185.220.101.33" },
  { id: "lg-2", time: "09:48:02", source: "WAF", action: "sql_injection_block", outcome: "deny", ip: "45.153.160.88" },
  { id: "lg-3", time: "09:47:39", source: "IAM", action: "mfa_challenge", outcome: "allow", ip: "23.95.190.12" },
  { id: "lg-4", time: "09:47:01", source: "EDR", action: "malware_quarantine", outcome: "deny", ip: "172.17.22.9" },
  { id: "lg-5", time: "09:46:48", source: "SIEM", action: "lateral_movement_flag", outcome: "inspect", ip: "10.43.8.16" },
  { id: "lg-6", time: "09:46:19", source: "Firewall", action: "port_scan_drop", outcome: "deny", ip: "203.0.113.91" },
];

export const accessUsers: AccessUser[] = [
  { id: "us-1", name: "Ava Carter", role: "admin", mfa: true, status: "active", lastLogin: "09:42" },
  { id: "us-2", name: "Liam Russo", role: "analyst", mfa: true, status: "active", lastLogin: "09:46" },
  { id: "us-3", name: "Mina Park", role: "contractor", mfa: false, status: "suspended", lastLogin: "Yesterday" },
  { id: "us-4", name: "Omar Hale", role: "analyst", mfa: true, status: "active", lastLogin: "09:31" },
];

export const incidentReports: IncidentReport[] = [
  {
    id: "ir-301",
    incident: "Credential abuse against auth gateway",
    severity: "critical",
    owner: "SOC Team A",
    opened: "09:17",
    state: "mitigating",
    impact: "High auth latency",
  },
  {
    id: "ir-302",
    incident: "Internal host reconnaissance",
    severity: "high",
    owner: "IR Unit",
    opened: "08:58",
    state: "open",
    impact: "Potential lateral spread",
  },
  {
    id: "ir-303",
    incident: "Malware callback on edge subnet",
    severity: "medium",
    owner: "Endpoint Team",
    opened: "08:21",
    state: "closed",
    impact: "Host isolated",
  },
];
