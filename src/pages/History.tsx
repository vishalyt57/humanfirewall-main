import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  History as HistoryIcon,
  Search,
  Trash2,
} from 'lucide-react';
import { Link } from '../lib/router';
import { deleteAnalysis, fetchHistory, type SavedAnalysis } from '../lib/persistence';
import { Card, EmptyState, RiskBadge } from '../components/ui';
import type { RiskLevel } from '../lib/types';

const RISK_LEVELS: (RiskLevel | 'all')[] = ['all', 'safe', 'low', 'moderate', 'high', 'critical'];
const PAGE_SIZE = 8;

export default function History() {
  const [items, setItems] = useState<SavedAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<RiskLevel | 'all'>('all');
  const [page, setPage] = useState(1);

  const reload = () => {
    setLoading(true);
    fetchHistory(500).then((h) => {
      setItems(h);
      setLoading(false);
    });
  };

  useEffect(() => {
    reload();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((a) => {
      if (level !== 'all' && a.risk_level !== level) return false;
      if (!q) return true;
      return (
        a.conversation.toLowerCase().includes(q) ||
        a.scam_type.toLowerCase().includes(q) ||
        a.detected_intents.join(' ').toLowerCase().includes(q) ||
        a.psychology_flags.join(' ').toLowerCase().includes(q)
      );
    });
  }, [items, query, level]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageItems = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const remove = async (id: string) => {
    await deleteAnalysis(id);
    reload();
  };

  const exportCsv = () => {
    const rows = [
      ['id', 'created_at', 'score', 'risk_level', 'scam_type', 'intents', 'psychology', 'conversation'],
      ...filtered.map((a) => [
        a.id,
        a.created_at,
        String(a.score),
        a.risk_level,
        a.scam_type,
        a.detected_intents.join('; '),
        a.psychology_flags.join('; '),
        a.conversation.replace(/"/g, '""').replace(/\n/g, ' '),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c)}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `humanfirewall-history-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-accent-cyan/20 bg-accent-cyan/5 px-3 py-1 text-xs font-600 uppercase tracking-[0.18em] text-accent-cyan">
            <HistoryIcon className="h-3.5 w-3.5" /> History
          </span>
          <h1 className="mt-3 font-display text-3xl font-700 tracking-tight text-white sm:text-4xl">
            Analysis History
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-ghost text-sm" onClick={exportCsv} disabled={filtered.length === 0}>
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <Link to="/analyzer" className="btn-primary text-sm">
            New Analysis
          </Link>
        </div>
      </div>

      {/* Filters */}
      <Card hover={false} className="mt-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search conversation, scam type, intents…"
              className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder:text-slate-500"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {RISK_LEVELS.map((l) => (
              <button
                key={l}
                onClick={() => {
                  setLevel(l);
                  setPage(1);
                }}
                className={`chip border ${
                  level === l
                    ? 'border-accent-cyan/40 bg-accent-cyan/10 text-accent-cyan'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {l === 'all' ? 'All' : l}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* List */}
      <div className="mt-6">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass h-24 animate-pulse" />
            ))}
          </div>
        ) : pageItems.length === 0 ? (
          <EmptyState
            icon={<HistoryIcon className="h-7 w-7" />}
            title={items.length === 0 ? 'No analyses yet' : 'No matches'}
            subtitle={items.length === 0 ? 'Run the analyzer to build your history.' : 'Try a different search or filter.'}
          />
        ) : (
          <div className="space-y-3">
            {pageItems.map((a) => (
              <div key={a.id} className="glass group p-4">
                <div className="flex items-start gap-4">
                  <div
                    className="grid h-14 w-14 shrink-0 place-items-center rounded-xl font-display text-xl font-700"
                    style={{
                      color: riskColor(a.risk_level),
                      background: `${riskColor(a.risk_level)}15`,
                      boxShadow: `0 0 16px -4px ${riskColor(a.risk_level)}`,
                    }}
                  >
                    {a.score}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-600 text-white">{a.scam_type}</span>
                      <RiskBadge level={a.risk_level} />
                      <span className="text-xs text-slate-500">
                        {new Date(a.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">{a.conversation}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {a.detected_intents.slice(0, 4).map((i) => (
                        <span key={i} className="chip border-accent-blue/20 bg-accent-blue/5 text-accent-blue">
                          {i}
                        </span>
                      ))}
                      {a.psychology_flags.slice(0, 3).map((p) => (
                        <span key={p} className="chip border-violet-400/20 bg-violet-400/5 text-violet-300">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => remove(a.id)}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition-colors hover:border-red-400/40 hover:text-red-400"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Showing {(current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={current === 1}
              className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-300 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm tabular-nums text-slate-300">
              {current} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={current === totalPages}
              className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-300 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function riskColor(level: RiskLevel): string {
  return {
    safe: '#10b981',
    low: '#84cc16',
    moderate: '#f59e0b',
    high: '#f97316',
    critical: '#ef4444',
  }[level];
}
