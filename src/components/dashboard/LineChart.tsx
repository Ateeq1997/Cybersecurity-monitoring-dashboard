interface LineChartProps {
  values: number[];
  stroke: string;
  max?: number;
  min?: number;
}

export function LineChart({ values, stroke, max = 100, min = 0 }: LineChartProps) {
  const width = 360;
  const height = 90;

  const point = (value: number, index: number) => {
    const x = (index / Math.max(values.length - 1, 1)) * width;
    const y = height - ((value - min) / (max - min || 1)) * height;
    return `${x},${y}`;
  };

  const path = values.map(point).join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-24 w-full overflow-visible">
      <defs>
        <linearGradient id={`glow-${stroke.replace("#", "")}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.42" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline points={`${path} ${width},${height} 0,${height}`} fill={`url(#glow-${stroke.replace("#", "")})`} />
      <polyline points={path} fill="none" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
