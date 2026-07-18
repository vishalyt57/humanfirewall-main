import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  FileText,
  Gauge,
  History as HistoryIcon,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { Link } from '../lib/router';
import { fetchHistory, fetchStats, type SavedAnalysis } from '../lib/persistence';
import { BarChart, DonutChart, HBarChart, Sparkline } from '../components/Charts';
import { Card, EmptyState, Stat, RiskBadge } from '../components/ui';

const RISK_COLORS: Record<string, string> = {
  safe: '#10b981',
  low: '#84cc16',
  moderate: '#f59e0b',
  high: '#f97316',
  critical: '#ef4444',
};

export default function Dashboard() {
  const [history, setHistory] = useState<SavedAnalysis[]>([]);
  const [stats, setStats] = useState<{
    total_analyses: number;
    scams_detected: number;
    safe_messages: number;
    average_risk: number;
    risk_distribution: Record<string, number>;
    scam_type_distribution: Record<string, number>;
    intent_distribution: Record<string, number>;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchHistory(100), fetchStats()]).then(([h, s]) => {
      setHistory(h);
      setStats(s);
      setLoading(false);
    });
  }, []);

  const recent = history.slice(0, 6);
  const riskData = (['safe', 'low', 'moderate', 'high', 'critical'] as const).map((k) => ({
    label: k,
    value: stats?.risk_distribution[k] ?? 0,
    color: RISK_COLORS[k],
  }));

  const scamData = Object.entries(stats?.scam_type_distribution ?? {})
    .map(([label, value]) => ({ label, value: value as number }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  const intentData = Object.entries(stats?.intent_distribution ?? {})
    .map(([label, value]) => ({ label, value: value as number }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  // Build a sparkline of recent scores (oldest -> newest).
  const scoreSeries = [...history].reverse().map((h) => h.score).slice(-20);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-accent-cyan/20 bg-accent-cyan/5 px-3 py-1 text-xs font-600 uppercase tracking-[0.18em] text-accent-cyan">
            <Activity className="h-3.5 w-3.5" /> Dashboard
          </span>
          <h1 className="mt-3 font-display text-3xl font-700 tracking-tight text-white sm:text-4xl">
            Security Operations Center
          </h1>
        </div>
        <Link to="/analyzer" className="btn-primary text-sm">
          <Activity className="h-4 w-4" /> New Analysis
        </Link>
      </div>

      {/* Stat cards */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Total analyses" value={stats?.total_analyses ?? 0} icon={<FileText className="h-4 w-4" />} accent="cyan" />
        <Stat label="Scams detected" value={stats?.scams_detected ?? 0} icon={<AlertTriangle className="h-4 w-4" />} accent="red" />
        <Stat label="Safe messages" value={stats?.safe_messages ?? 0} icon={<ShieldCheck className="h-4 w-4" />} accent="emerald" />
        <Stat label="Average risk" value={stats ? Math.round(stats.average_risk) : 0} icon={<Gauge className="h-4 w-4" />} accent="amber" />
      </div>

      {loading ? (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass h-48 animate-pulse" />
          ))}
        </div>
      ) : stats && stats.total_analyses > 0 ? (
        <>
          {/* Charts */}
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <Card hover={false}>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
                  Risk Distribution
                </h3>
                <TrendingUp className="h-4 w-4 text-accent-cyan" />
              </div>
              <div className="mt-4">
                <DonutChart data={riskData} size={180} />
              </div>
            </Card>

            <Card hover={false}>
              <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
                Scam Types
              </h3>
              <div className="mt-4">
                {scamData.length > 0 ? <HBarChart data={scamData} /> : <p className="text-sm text-slate-500">No data yet.</p>}
              </div>
            </Card>

            <Card hover={false}>
              <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
                Top Intents
              </h3>
              <div className="mt-4">
                {intentData.length > 0 ? <HBarChart data={intentData} /> : <p className="text-sm text-slate-500">No data yet.</p>}
              </div>
            </Card>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <Card hover={false} className="lg:col-span-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
                  Risk Score Trend
                </h3>
                <span className="text-xs text-slate-500">Last {scoreSeries.length} analyses</span>
              </div>
              <div className="mt-6">
                {scoreSeries.length > 1 ? (
                  <Sparkline values={scoreSeries} width={600} height={80} />
                ) : (
                  <p className="text-sm text-slate-500">Analyze more conversations to see a trend.</p>
                )}
              </div>
            </Card>

            <Card hover={false}>
              <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
                Intent Volume
              </h3>
              <div className="mt-4">
                {intentData.length > 0 ? <BarChart data={intentData.slice(0, 6)} height={180} /> : <p className="text-sm text-slate-500">No data yet.</p>}
              </div>
            </Card>
          </div>

          {/* Recent activity */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-600 text-white">Recent Activity</h3>
              <Link to="/history" className="text-sm text-accent-cyan hover:underline">
                View all →
              </Link>
            </div>
            <div className="mt-4 space-y-2">
              {recent.map((a) => (
                <div key={a.id} className="glass flex items-center gap-4 p-4">
                  <div
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-xl font-display text-lg font-700"
                    style={{
                      color: RISK_COLORS[a.risk_level],
                      background: `${RISK_COLORS[a.risk_level]}15`,
                      boxShadow: `0 0 16px -4px ${RISK_COLORS[a.risk_level]}`,
                    }}
                  >
                    {a.score}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-600 text-white">{a.scam_type}</span>
                      <RiskBadge level={a.risk_level} />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500">{a.conversation}</p>
                  </div>
                  <div className="hidden shrink-0 flex-wrap gap-1 sm:flex">
                    {a.detected_intents.slice(0, 3).map((i) => (
                      <span key={i} className="chip border-accent-blue/20 bg-accent-blue/5 text-accent-blue">
                        {i}
                      </span>
                    ))}
                  </div>
                  <span className="hidden shrink-0 text-xs text-slate-500 md:block">
                    {new Date(a.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="mt-10">
          <EmptyState
            icon={<HistoryIcon className="h-7 w-7" />}
            title="No analyses yet"
            subtitle="Run your first analysis to populate the dashboard with risk trends, scam-type breakdowns, and recent activity."
          />
          <div className="mt-6 text-center">
            <Link to="/analyzer" className="btn-primary">
              Start Analyzing
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
