import { useEffect, useRef, useState } from 'react';

// Lightweight SVG chart components — no external chart library.
// Each chart animates on mount.

interface BarDatum {
  label: string;
  value: number;
  color?: string;
}

const PALETTE = ['#22d3ee', '#3b82f6', '#6366f1', '#a855f7', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#f97316', '#84cc16'];

function useAnimatedMax(_data: { value: number }[]) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setProgress(1 - Math.pow(1 - t, 3));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return progress;
}

export function BarChart({ data, height = 200 }: { data: BarDatum[]; height?: number }) {
  const progress = useAnimatedMax(data);
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {data.length === 0 && (
        <div className="flex h-full w-full items-center justify-center text-sm text-slate-500">
          No data
        </div>
      )}
      {data.map((d, i) => {
        const h = (d.value / max) * (height - 40) * progress;
        const color = d.color ?? PALETTE[i % PALETTE.length];
        return (
          <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
            <div className="flex w-full flex-1 items-end justify-center">
              <div
                className="w-full max-w-[42px] rounded-t-md transition-all"
                style={{
                  height: `${Math.max(2, h)}px`,
                  background: `linear-gradient(180deg, ${color}, ${color}55)`,
                  boxShadow: `0 0 16px -2px ${color}80`,
                }}
                title={`${d.label}: ${d.value}`}
              />
            </div>
            <span className="text-[10px] font-500 text-slate-400" title={d.label}>
              {d.label.length > 12 ? d.label.slice(0, 11) + '…' : d.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function HBarChart({ data }: { data: BarDatum[] }) {
  const progress = useAnimatedMax(data);
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="space-y-2.5">
      {data.length === 0 && (
        <div className="text-sm text-slate-500">No data yet — analyze a conversation to populate.</div>
      )}
      {data.map((d, i) => {
        const w = (d.value / max) * 100 * progress;
        const color = d.color ?? PALETTE[i % PALETTE.length];
        return (
          <div key={d.label} className="flex items-center gap-3">
            <span className="w-28 shrink-0 truncate text-xs font-500 text-slate-300" title={d.label}>
              {d.label}
            </span>
            <div className="relative h-5 flex-1 overflow-hidden rounded-md bg-white/5">
              <div
                className="h-full rounded-md transition-all"
                style={{
                  width: `${Math.max(2, w)}%`,
                  background: `linear-gradient(90deg, ${color}, ${color}77)`,
                  boxShadow: `0 0 12px -2px ${color}80`,
                }}
              />
            </div>
            <span className="w-10 text-right text-xs font-600 tabular-nums text-slate-200">
              {d.value}
            </span>
          </div>
        );
      })}
    </div>
  );
}

interface PieDatum {
  label: string;
  value: number;
  color?: string;
}

export function DonutChart({ data, size = 200 }: { data: PieDatum[]; size?: number }) {
  const progress = useAnimatedMax(data);
  const total = data.reduce((a, d) => a + d.value, 0);
  const radius = size / 2 - 10;
  const cx = size / 2;
  const cy = size / 2;
  const inner = radius * 0.62;

  let angle = -Math.PI / 2;
  const arcs = data.map((d, i) => {
    const frac = total === 0 ? 0 : d.value / total;
    const sweep = frac * Math.PI * 2 * progress;
    const startAngle = angle;
    const endAngle = angle + sweep;
    angle = endAngle;

    const x1 = cx + Math.cos(startAngle) * radius;
    const y1 = cy + Math.sin(startAngle) * radius;
    const x2 = cx + Math.cos(endAngle) * radius;
    const y2 = cy + Math.sin(endAngle) * radius;
    const xi2 = cx + Math.cos(endAngle) * inner;
    const yi2 = cy + Math.sin(endAngle) * inner;
    const xi1 = cx + Math.cos(startAngle) * inner;
    const yi1 = cy + Math.sin(startAngle) * inner;
    const large = sweep > Math.PI ? 1 : 0;
    const color = d.color ?? PALETTE[i % PALETTE.length];

    return {
      path: `M ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2} L ${xi2} ${yi2} A ${inner} ${inner} 0 ${large} 0 ${xi1} ${yi1} Z`,
      color,
      label: d.label,
      value: d.value,
    };
  });

  if (total === 0) {
    return (
      <div className="flex items-center justify-center text-sm text-slate-500" style={{ height: size }}>
        No data yet
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {arcs.map((a) => (
          <path
            key={a.label}
            d={a.path}
            fill={a.color}
            stroke="#05070f"
            strokeWidth="2"
            style={{ filter: `drop-shadow(0 0 6px ${a.color}55)` }}
          >
            <title>{`${a.label}: ${a.value}`}</title>
          </path>
        ))}
        <text
          x={cx}
          y={cy - 4}
          textAnchor="middle"
          className="fill-white font-700"
          style={{ fontSize: 22 }}
        >
          {total}
        </text>
        <text
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          className="fill-slate-400"
          style={{ fontSize: 10, letterSpacing: 1.5 }}
        >
          TOTAL
        </text>
      </svg>
      <div className="space-y-1.5">
        {data.map((d, i) => (
          <div key={d.label} className="flex items-center gap-2 text-xs">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ background: d.color ?? PALETTE[i % PALETTE.length] }}
            />
            <span className="text-slate-300">{d.label}</span>
            <span className="ml-auto font-600 tabular-nums text-slate-200">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RadarChart({ data, size = 260 }: { data: BarDatum[]; size?: number }) {
  const progress = useAnimatedMax(data);
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 40;
  const max = Math.max(1, ...data.map((d) => d.value));
  const n = data.length;

  const pointFor = (i: number, value: number) => {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    const r = (value / max) * radius * progress;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };

  const rings = [0.25, 0.5, 0.75, 1];
  const axis = (i: number) => {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
  };

  const polyPoints = data.map((d, i) => pointFor(i, d.value).join(',')).join(' ');

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {rings.map((r, i) => (
        <polygon
          key={i}
          points={data
            .map((_, j) => {
              const angle = (j / n) * Math.PI * 2 - Math.PI / 2;
              return [cx + Math.cos(angle) * radius * r, cy + Math.sin(angle) * radius * r].join(',');
            })
            .join(' ')}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />
      ))}
      {data.map((_, i) => {
        const [x, y] = axis(i);
        return (
          <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        );
      })}
      <polygon
        points={polyPoints}
        fill="rgba(34,211,238,0.18)"
        stroke="#22d3ee"
        strokeWidth="2"
        style={{ filter: 'drop-shadow(0 0 8px rgba(34,211,238,0.4))' }}
      />
      {data.map((d, i) => {
        const [x, y] = axis(i);
        const lx = cx + Math.cos((i / n) * Math.PI * 2 - Math.PI / 2) * (radius + 18);
        const ly = cy + Math.sin((i / n) * Math.PI * 2 - Math.PI / 2) * (radius + 18);
        return (
          <g key={d.label}>
            <circle cx={x} cy={y} r="3" fill="#22d3ee" />
            <text x={lx} y={ly + 3} textAnchor="middle" className="fill-slate-400" style={{ fontSize: 10 }}>
              {d.label.length > 12 ? d.label.slice(0, 11) + '…' : d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Sparkline({ values, color = '#22d3ee', height = 40, width = 120 }: { values: number[]; color?: string; height?: number; width?: number }) {
  const ref = useRef<SVGPathElement | null>(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 800;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setProgress(1 - Math.pow(1 - t, 3));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  if (values.length === 0) return null;
  const max = Math.max(1, ...values);
  const min = Math.min(0, ...values);
  const range = max - min || 1;
  const step = width / Math.max(1, values.length - 1);
  const points = values.map((v, i) => [i * step, height - ((v - min) / range) * height]);
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ');
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2={height}>
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L ${width} ${height} L 0 ${height} Z`} fill="url(#spark-fill)" />
      <path
        ref={ref}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - progress}
        style={{ filter: `drop-shadow(0 0 4px ${color}88)` }}
      />
    </svg>
  );
}
