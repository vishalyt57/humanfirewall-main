import { useEffect, useState } from 'react';
import { BarChart3, PieChart, TrendingUp } from 'lucide-react';
import { fetchStats, fetchHistory } from '../lib/persistence';
import { BarChart, DonutChart, HBarChart, RadarChart } from '../components/Charts';
import { Card, EmptyState, Stat } from '../components/ui';

const RISK_COLORS: Record<string, string> = {
  safe: '#10b981',
  low: '#84cc16',
  moderate: '#f59e0b',
  high: '#f97316',
  critical: '#ef4444',
};

export default function Statistics() {
  const [stats, setStats] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchStats(), fetchHistory(500)]).then(([s, h]) => {
      setStats(s);
      setHistory(h);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass h-48 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!stats || stats.total_analyses === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <EmptyState
          icon={<BarChart3 className="h-7 w-7" />}
          title="No statistics yet"
          subtitle="Analyze conversations to see risk distributions, scam-type breakdowns, and intent heatmaps."
        />
      </div>
    );
  }

  const riskData = (['safe', 'low', 'moderate', 'high', 'critical'] as const).map((k) => ({
    label: k,
    value: stats.risk_distribution[k] ?? 0,
    color: RISK_COLORS[k],
  }));

  const scamData = Object.entries(stats.scam_type_distribution ?? {})
    .map(([label, value]) => ({ label, value: value as number }))
    .sort((a, b) => b.value - a.value);

  const intentData = Object.entries(stats.intent_distribution ?? {})
    .map(([label, value]) => ({ label, value: value as number }))
    .sort((a, b) => b.value - a.value);

  const tacticData = history
    .flatMap((h) => h.psychology_flags)
    .reduce<Record<string, number>>((acc, t) => {
      acc[t] = (acc[t] ?? 0) + 1;
      return acc;
    }, {});
  const tacticAgg = Object.entries(tacticData)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);

  // Heatmap: scam_type x risk_level
  const scamTypes = scamData.map((s) => s.label).slice(0, 10);
  const levels = ['safe', 'low', 'moderate', 'high', 'critical'] as const;
  const heatmap = scamTypes.map((st) =>
    levels.map((lv) => {
      const count = history.filter((h) => h.scam_type === st && h.risk_level === lv).length;
      return count;
    }),
  );
  const maxHeat = Math.max(1, ...heatmap.flat());

  const radarData = intentData.slice(0, 8).map((d) => ({ ...d, color: '#22d3ee' }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-accent-cyan/20 bg-accent-cyan/5 px-3 py-1 text-xs font-600 uppercase tracking-[0.18em] text-accent-cyan">
          <PieChart className="h-3.5 w-3.5" /> Statistics
        </span>
        <h1 className="mt-3 font-display text-3xl font-700 tracking-tight text-white sm:text-4xl">
          Aggregate Threat Intelligence
        </h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Rolling statistics across all analyses. Use this to spot trends in scam types, manipulation tactics, and risk distribution.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Total analyses" value={stats.total_analyses} accent="cyan" icon={<BarChart3 className="h-4 w-4" />} />
        <Stat label="Scams detected" value={stats.scams_detected} accent="red" icon={<TrendingUp className="h-4 w-4" />} />
        <Stat label="Safe messages" value={stats.safe_messages} accent="emerald" />
        <Stat label="Average risk" value={Math.round(stats.average_risk)} accent="amber" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card hover={false}>
          <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
            Risk Level Distribution
          </h3>
          <div className="mt-6 flex justify-center">
            <DonutChart data={riskData} size={220} />
          </div>
        </Card>
        <Card hover={false}>
          <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
            Scam Type Distribution
          </h3>
          <div className="mt-6">
            {scamData.length > 0 ? <HBarChart data={scamData} /> : <p className="text-sm text-slate-500">No data.</p>}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card hover={false}>
          <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
            Intent Frequency
          </h3>
          <div className="mt-6">
            {intentData.length > 0 ? <BarChart data={intentData.slice(0, 8)} height={220} /> : <p className="text-sm text-slate-500">No data.</p>}
          </div>
        </Card>
        <Card hover={false}>
          <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
            Psychology Tactics
          </h3>
          <div className="mt-6">
            {tacticAgg.length > 0 ? <HBarChart data={tacticAgg} /> : <p className="text-sm text-slate-500">No data.</p>}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card hover={false}>
          <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
            Intent Radar
          </h3>
          <div className="mt-4 flex justify-center">
            {radarData.length >= 3 ? <RadarChart data={radarData} size={280} /> : <p className="text-sm text-slate-500">Need at least 3 intents.</p>}
          </div>
        </Card>
        <Card hover={false}>
          <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
            Heatmap — Scam Type × Risk Level
          </h3>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="px-2 py-1 text-left text-slate-500">Scam Type</th>
                  {levels.map((l) => (
                    <th key={l} className="px-2 py-1 text-center text-slate-500 capitalize">
                      {l}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {scamTypes.map((st, i) => (
                  <tr key={st}>
                    <td className="px-2 py-1 text-slate-300">{st}</td>
                    {levels.map((_, j) => {
                      const v = heatmap[i][j];
                      const intensity = v / maxHeat;
                      return (
                        <td key={j} className="px-1 py-1 text-center">
                          <div
                            className="mx-auto grid h-8 w-8 place-items-center rounded-md font-600 tabular-nums"
                            style={{
                              background:
                                v === 0
                                  ? 'rgba(255,255,255,0.03)'
                                  : `rgba(34,211,238,${0.1 + intensity * 0.6})`,
                              color: v === 0 ? '#475569' : intensity > 0.5 ? '#05070f' : '#22d3ee',
                            }}
                          >
                            {v || ''}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
