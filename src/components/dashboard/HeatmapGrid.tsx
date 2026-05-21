import type { HeatmapCell } from "@/types/dashboard";

interface HeatmapGridProps {
  cells: HeatmapCell[];
}

export function HeatmapGrid({ cells }: HeatmapGridProps) {
  return (
    <div className="grid grid-cols-[repeat(24,minmax(0,1fr))] gap-[3px]">
      {cells.slice(0, 168).map((cell, index) => (
        <div
          key={`${cell.day}-${cell.hour}-${index}`}
          title={`${cell.day} ${cell.hour}:00 intensity ${cell.intensity}`}
          className="h-3 rounded-[2px]"
          style={{
            backgroundColor: `rgba(34, 211, 238, ${cell.intensity / 100})`,
            boxShadow: cell.intensity > 70 ? "0 0 8px rgba(34,211,238,0.45)" : "none",
          }}
        />
      ))}
    </div>
  );
}
