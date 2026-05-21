import { NextRequest, NextResponse } from "next/server";

import { alerts, attackPulses, logs, networkSeries, threatItems } from "@/lib/mockData";
import type { RegionFilter, Severity, StreamPayload, TimeRange } from "@/types/dashboard";

const randomBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const toSeverity = (value: string | null): "all" | Severity => {
  if (value === "low" || value === "medium" || value === "high" || value === "critical") {
    return value;
  }
  return "all";
};

const toRegion = (value: string | null): RegionFilter => {
  if (value === "North Atlantic" || value === "South Asia" || value === "West Europe" || value === "East US") {
    return value;
  }
  return "all";
};

const toWindow = (value: string | null): TimeRange => {
  if (value === "5m" || value === "15m" || value === "1h") {
    return value;
  }
  return "15m";
};

const windowSize = (range: TimeRange) => {
  if (range === "5m") {
    return 5;
  }
  if (range === "1h") {
    return 16;
  }
  return 10;
};

export async function GET(request: NextRequest) {
  const severity = toSeverity(request.nextUrl.searchParams.get("severity"));
  const region = toRegion(request.nextUrl.searchParams.get("region"));
  const timeRange = toWindow(request.nextUrl.searchParams.get("timeRange"));

  const filteredThreats = threatItems
    .filter((item) => (severity === "all" ? true : item.severity === severity))
    .map((item) => ({ ...item, score: Math.max(50, Math.min(99, item.score + randomBetween(-4, 4))) }));

  const filteredPulses = attackPulses
    .filter((pulse) => (region === "all" ? true : pulse.region === region))
    .map((pulse) => ({
      ...pulse,
      traffic: Math.max(18, Math.min(98, pulse.traffic + randomBetween(-6, 7))),
      blocked: Math.max(10, Math.min(96, pulse.blocked + randomBetween(-6, 6))),
      latencyMs: Math.max(12, Math.min(130, pulse.latencyMs + randomBetween(-4, 4))),
    }));

  const logCount = windowSize(timeRange);
  const payload: StreamPayload = {
    threats: filteredThreats,
    attackPulses: filteredPulses,
    alerts: alerts.filter((alert) => (severity === "all" ? true : alert.level === severity)),
    logs: logs.slice(0, logCount),
    networkSeries: networkSeries.slice(-Math.max(logCount, 8)),
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json(payload);
}
