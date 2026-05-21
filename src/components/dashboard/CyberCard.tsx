import { motion } from "framer-motion";
import { ReactNode } from "react";

interface CyberCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  rightSlot?: ReactNode;
}

export function CyberCard({ title, subtitle, children, className = "", rightSlot }: CyberCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className={`glass-panel rounded-2xl border border-cyan-300/15 p-4 md:p-5 ${className}`}
    >
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-title text-sm uppercase tracking-[0.18em] text-cyan-200">{title}</h2>
          {subtitle ? <p className="mt-1 text-xs text-slate-400">{subtitle}</p> : null}
        </div>
        {rightSlot}
      </header>
      {children}
    </motion.section>
  );
}

export function StatMeter({ label, value, tone = "cyan" }: { label: string; value: string; tone?: "cyan" | "red" | "lime" }) {
  const toneClass = tone === "red" ? "text-rose-300" : tone === "lime" ? "text-lime-300" : "text-cyan-200";
  return (
    <div className="rounded-xl border border-white/8 bg-slate-900/65 p-3">
      <p className="text-[10px] uppercase tracking-[0.14em] text-slate-400">{label}</p>
      <p className={`mt-1 font-mono text-lg ${toneClass}`}>{value}</p>
    </div>
  );
}

export function SeverityPill({ value }: { value: string }) {
  const map: Record<string, string> = {
    low: "bg-emerald-400/15 text-emerald-300 border-emerald-300/25",
    medium: "bg-amber-400/15 text-amber-300 border-amber-300/25",
    high: "bg-orange-400/15 text-orange-300 border-orange-300/25",
    critical: "bg-rose-500/15 text-rose-300 border-rose-300/25",
  };

  return (
    <span className={`rounded-full border px-2 py-1 text-[10px] uppercase tracking-[0.12em] ${map[value] || map.medium}`}>
      {value}
    </span>
  );
}
