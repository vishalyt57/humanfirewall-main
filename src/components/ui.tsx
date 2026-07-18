import type { ReactNode } from 'react';
import type { RiskLevel } from '../lib/types';

export function SectionTitle({
  eyebrow,
  title,
  subtitle,
  align = 'center',
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
}) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow && (
        <span className="inline-flex items-center gap-2 rounded-full border border-accent-cyan/20 bg-accent-cyan/5 px-3 py-1 text-xs font-600 uppercase tracking-[0.18em] text-accent-cyan">
          {eyebrow}
        </span>
      )}
      <h2 className="mt-4 font-display text-3xl font-700 tracking-tight text-white sm:text-4xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-base leading-relaxed text-slate-400">{subtitle}</p>
      )}
    </div>
  );
}

export function Card({
  children,
  className = '',
  hover = true,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <div
      className={`glass p-6 transition-all duration-300 ${
        hover ? 'hover:border-accent-cyan/30 hover:shadow-glow' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

const RISK_STYLES: Record<RiskLevel, string> = {
  safe: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  low: 'border-lime-400/30 bg-lime-400/10 text-lime-300',
  moderate: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  high: 'border-orange-400/30 bg-orange-400/10 text-orange-300',
  critical: 'border-red-400/30 bg-red-400/10 text-red-300',
};

export function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span className={`chip border ${RISK_STYLES[level]} uppercase tracking-wider`}>
      {level}
    </span>
  );
}

export function Stat({
  label,
  value,
  icon,
  accent = 'cyan',
  sub,
}: {
  label: string;
  value: string | number;
  icon?: ReactNode;
  accent?: 'cyan' | 'blue' | 'emerald' | 'amber' | 'red' | 'violet';
  sub?: string;
}) {
  const accents: Record<string, string> = {
    cyan: 'text-accent-cyan',
    blue: 'text-accent-blue',
    emerald: 'text-emerald-400',
    amber: 'text-amber-400',
    red: 'text-red-400',
    violet: 'text-violet-400',
  };
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <span className="text-xs font-500 uppercase tracking-wider text-slate-400">{label}</span>
        {icon && <span className={accents[accent]}>{icon}</span>}
      </div>
      <div className={`mt-3 font-display text-3xl font-700 tabular-nums ${accents[accent]}`}>
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-slate-500">{sub}</div>}
    </div>
  );
}

export function Progress({ value, max = 100, color = '#22d3ee' }: { value: number; max?: number; color?: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}, ${color}88)`, boxShadow: `0 0 10px -2px ${color}` }}
      />
    </div>
  );
}

export function EmptyState({ icon, title, subtitle }: { icon: ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="glass flex flex-col items-center justify-center gap-3 p-12 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-slate-500">{icon}</div>
      <h3 className="font-display text-lg font-600 text-slate-300">{title}</h3>
      {subtitle && <p className="max-w-sm text-sm text-slate-500">{subtitle}</p>}
    </div>
  );
}
