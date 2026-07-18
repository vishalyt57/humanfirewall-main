import { useEffect, useState } from 'react';
import type { RiskLevel } from '../lib/types';

interface RiskGaugeProps {
  score: number;
  riskLevel: RiskLevel;
  size?: number;
}

const LEVEL_COLORS: Record<RiskLevel, { from: string; to: string; text: string; ring: string }> = {
  safe: { from: '#10b981', to: '#22c55e', text: 'text-emerald-400', ring: 'ring-emerald-400/40' },
  low: { from: '#84cc16', to: '#a3e635', text: 'text-lime-400', ring: 'ring-lime-400/40' },
  moderate: { from: '#f59e0b', to: '#fbbf24', text: 'text-amber-400', ring: 'ring-amber-400/40' },
  high: { from: '#f97316', to: '#fb923c', text: 'text-orange-400', ring: 'ring-orange-400/40' },
  critical: { from: '#ef4444', to: '#f87171', text: 'text-red-400', ring: 'ring-red-400/40' },
};

export default function RiskGauge({ score, riskLevel, size = 240 }: RiskGaugeProps) {
  const [displayed, setDisplayed] = useState(0);
  const colors = LEVEL_COLORS[riskLevel];

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 1200;
    const from = 0;
    const to = score;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayed(Math.round(from + (to - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const stroke = 14;
  const radius = (size - stroke) / 2 - 8;
  const circ = Math.PI * radius; // semicircle
  const offset = circ - (displayed / 100) * circ;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size / 2 + 24 }}>
        <svg width={size} height={size / 2 + 24} viewBox={`0 0 ${size} ${size / 2 + 24}`}>
          <defs>
            <linearGradient id="gauge-grad" x1="0" y1="0" x2={size} y2="0">
              <stop offset="0%" stopColor={colors.from} />
              <stop offset="100%" stopColor={colors.to} />
            </linearGradient>
          </defs>
          {/* Track */}
          <path
            d={`M ${stroke / 2 + 8} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - stroke / 2 - 8} ${size / 2}`}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          {/* Value arc */}
          <path
            d={`M ${stroke / 2 + 8} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - stroke / 2 - 8} ${size / 2}`}
            fill="none"
            stroke="url(#gauge-grad)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{
              transition: 'stroke-dashoffset 0.1s linear',
              filter: `drop-shadow(0 0 12px ${colors.from}80)`,
            }}
          />
          {/* Ticks */}
          {[0, 20, 40, 60, 80, 100].map((tick) => {
            const angle = Math.PI - (tick / 100) * Math.PI;
            const x = size / 2 + Math.cos(angle) * (radius - stroke / 2 - 14);
            const y = size / 2 - Math.sin(angle) * (radius - stroke / 2 - 14);
            return (
              <text
                key={tick}
                x={x}
                y={y + 4}
                textAnchor="middle"
                className="fill-slate-500 text-[10px] font-500"
              >
                {tick}
              </text>
            );
          })}
        </svg>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <span
            className="font-display text-5xl font-700 tabular-nums"
            style={{ color: colors.from, textShadow: `0 0 24px ${colors.from}66` }}
          >
            {displayed}
          </span>
          <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Risk Score</span>
        </div>
      </div>
      <div
        className={`mt-2 inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-1.5 text-sm font-600 uppercase tracking-wider ring-1 ${colors.ring} ${colors.text}`}
      >
        {riskLevel}
      </div>
    </div>
  );
}
