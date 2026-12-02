import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Brain,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  Copy,
  Download,
  FileJson,
  FileText,
  Lightbulb,
  Link2,
  Mail,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Target,
  Trash2,
} from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import type { AnalysisResult } from '../lib/types';
import { DonutChart, HBarChart, RadarChart } from '../components/Charts';
import RiskGauge from '../components/RiskGauge';
import { Card, EmptyState, RiskBadge } from '../components/ui';

interface StoredResult {
  result: AnalysisResult;
  conversation: string;
}

const RISK_COLOR: Record<string, string> = {
  safe: '#10b981',
  low: '#84cc16',
  moderate: '#f59e0b',
  high: '#f97316',
  critical: '#ef4444',
};

export default function Results() {
  const { navigate } = useRouter();
  const [stored, setStored] = useState<StoredResult | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem('humanfirewall:lastResult');
    if (!raw) return;
    try {
      setStored(JSON.parse(raw) as StoredResult);
    } catch {
      // ignore
    }
  }, []);

  const reportText = useMemo(() => {
    if (!stored) return '';
    const r = stored.result;
    return [
      'HUMANFIREWALL — SCAM ANALYSIS REPORT',
      '=====================================',
      `Generated: ${new Date().toLocaleString()}`,
      '',
      `RISK SCORE: ${r.score}/100  [${r.riskLevel.toUpperCase()}]`,
      `CONFIDENCE: ${Math.round(r.confidence * 100)}%`,
      `SCAM TYPE: ${r.scamType}`,
      '',
      'CONVERSATION:',
      '------------',
      stored.conversation,
      '',
      'DETECTED INTENTS:',
      r.detectedIntents.map((i) => `  - ${i}`).join('\n') || '  (none)',
      '',
      'PSYCHOLOGY FLAGS:',
      r.psychologyFlags.map((p) => `  - ${p}`).join('\n') || '  (none)',
      '',
      'REASONING:',
      '----------',
      r.reasoning,
      '',
      'RECOMMENDATION:',
      '---------------',
      r.recommendation,
      '',
      'EXTRACTED ENTITIES:',
      `  URLs: ${r.extractedEntities.urls.join(', ') || '(none)'}`,
      `  Emails: ${r.extractedEntities.emails.join(', ') || '(none)'}`,
      `  Phones: ${r.extractedEntities.phones.join(', ') || '(none)'}`,
      `  Currencies: ${r.extractedEntities.currencies.join(', ') || '(none)'}`,
    ].join('\n');
  }, [stored]);

  if (!stored) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <EmptyState
          icon={<ShieldCheck className="h-7 w-7" />}
          title="No analysis yet"
          subtitle="Run the analyzer to see a detailed breakdown of the detected manipulation tactics, risk score, and recommendations."
        />
        <div className="mt-6 text-center">
          <Link to="/analyzer" className="btn-primary">
            Open Analyzer
          </Link>
        </div>
      </div>
    );
  }

  const r = stored.result;
  const color = RISK_COLOR[r.riskLevel];

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const download = (format: 'txt' | 'json' | 'csv') => {
    let blob: Blob;
    let name: string;
    if (format === 'json') {
      blob = new Blob([JSON.stringify({ ...r, conversation: stored.conversation, generatedAt: new Date().toISOString() }, null, 2)], { type: 'application/json' });
      name = `humanfirewall-report-${Date.now()}.json`;
    } else if (format === 'csv') {
      const rows = [
        ['field', 'value'],
        ['score', String(r.score)],
        ['risk_level', r.riskLevel],
        ['confidence', String(r.confidence)],
        ['scam_type', r.scamType],
        ['detected_intents', r.detectedIntents.join('; ')],
        ['psychology_flags', r.psychologyFlags.join('; ')],
        ['reasoning', r.reasoning],
        ['recommendation', r.recommendation],
        ['conversation', stored.conversation],
      ];
      const csv = rows.map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
      blob = new Blob([csv], { type: 'text/csv' });
      name = `humanfirewall-report-${Date.now()}.csv`;
    } else {
      blob = new Blob([reportText], { type: 'text/plain' });
      name = `humanfirewall-report-${Date.now()}.txt`;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const intentData = r.chartData.intents.map((d, i) => ({ ...d, color: ['#22d3ee', '#3b82f6', '#6366f1', '#a855f7', '#ec4899'][i % 5] }));
  const psychData = r.chartData.psychology.map((d, i) => ({ ...d, color: ['#f59e0b', '#f97316', '#ef4444', '#ec4899', '#a855f7'][i % 5] }));
  const riskDist = [
    { label: 'Intents', value: r.chartData.riskBreakdown[0]?.value ?? 0, color: '#22d3ee' },
    { label: 'Psychology', value: r.chartData.riskBreakdown[1]?.value ?? 0, color: '#3b82f6' },
    { label: 'Entities', value: r.chartData.riskBreakdown[2]?.value ?? 0, color: '#a855f7' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-accent-cyan/20 bg-accent-cyan/5 px-3 py-1 text-xs font-600 uppercase tracking-[0.18em] text-accent-cyan">
            Analysis Result
          </span>
          <h1 className="mt-3 font-display text-3xl font-700 tracking-tight text-white sm:text-4xl">
            {r.riskLevel === 'safe' ? 'No significant threat detected' : `${r.scamType} — ${r.riskLevel.toUpperCase()} risk`}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn-ghost text-xs" onClick={copyReport}>
            {copied ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button className="btn-ghost text-xs" onClick={() => download('txt')}>
            <FileText className="h-4 w-4" /> TXT
          </button>
          <button className="btn-ghost text-xs" onClick={() => download('json')}>
            <FileJson className="h-4 w-4" /> JSON
          </button>
          <button className="btn-ghost text-xs" onClick={() => download('csv')}>
            <Download className="h-4 w-4" /> CSV
          </button>
          <Link to="/analyzer" className="btn-primary text-xs">
            New Analysis
          </Link>
        </div>
      </div>

      {/* Top row: gauge + reasoning */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Card hover={false} className="lg:col-span-1 flex flex-col items-center justify-center">
          <RiskGauge score={r.score} riskLevel={r.riskLevel} />
          <div className="mt-4 flex items-center gap-2 text-sm text-slate-400">
            <Target className="h-4 w-4 text-accent-cyan" />
            Heuristic confidence: <span className="font-600 text-white">{Math.round(r.confidence * 100)}%</span>
          </div>
          <div className="mt-1 flex items-center gap-2 text-sm text-slate-400">
            <ShieldAlert className="h-4 w-4" style={{ color }} />
            Scam type: <span className="font-600 text-white">{r.scamType}</span>
          </div>
        </Card>

        <Card hover={false} className="lg:col-span-2">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-accent-cyan" />
            <h2 className="font-display text-lg font-600 text-white">Contextual Explanation</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{r.reasoning}</p>

          <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-400" />
              <span className="text-sm font-600 text-amber-300">Recommendation</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{r.recommendation}</p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {r.detectedIntents.map((i) => (
              <span key={i} className="chip border-accent-blue/30 bg-accent-blue/10 text-accent-blue">
                <Target className="h-3 w-3" /> {i}
              </span>
            ))}
            {r.psychologyFlags.map((p) => (
              <span key={p} className="chip border-violet-400/30 bg-violet-400/10 text-violet-300">
                <Brain className="h-3 w-3" /> {p}
              </span>
            ))}
            {r.detectedIntents.length === 0 && r.psychologyFlags.length === 0 && (
              <span className="chip border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
                <CheckCircle2 className="h-3 w-3" /> No manipulation signals
              </span>
            )}
          </div>
        </Card>
      </div>

      {/* Charts row */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card hover={false}>
          <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
            Detected Intents
          </h3>
          <div className="mt-4">
            {intentData.length > 0 ? <HBarChart data={intentData} /> : <p className="text-sm text-slate-500">No intents detected.</p>}
          </div>
        </Card>
        <Card hover={false}>
          <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
            Psychology Tactics
          </h3>
          <div className="mt-4">
            {psychData.length > 0 ? <HBarChart data={psychData} /> : <p className="text-sm text-slate-500">No tactics detected.</p>}
          </div>
        </Card>
        <Card hover={false}>
          <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
            Risk Breakdown
          </h3>
          <div className="mt-4">
            <DonutChart data={riskDist} size={180} />
          </div>
        </Card>
      </div>

      {/* Radar + Timeline */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card hover={false}>
          <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
            Threat Radar
          </h3>
          <div className="mt-4 flex justify-center">
            <RadarChart
              data={[
                ...r.chartData.intents.slice(0, 6),
                ...r.chartData.psychology.slice(0, 6),
              ].slice(0, 8)}
              size={280}
            />
          </div>
        </Card>

        <Card hover={false}>
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-accent-cyan" />
            <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
              Threat Timeline
            </h3>
          </div>
          <div className="mt-5 space-y-3">
            {r.threatTimeline.length === 0 && (
              <p className="text-sm text-slate-500">No timeline events.</p>
            )}
            {r.threatTimeline.map((e, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-1 flex flex-col items-center">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      e.severity === 'danger'
                        ? 'bg-red-400 shadow-glow-red'
                        : e.severity === 'warning'
                          ? 'bg-amber-400'
                          : 'bg-accent-cyan'
                    }`}
                  />
                  {i < r.threatTimeline.length - 1 && (
                    <span className="my-1 h-8 w-px bg-white/10" />
                  )}
                </div>
                <div className="flex-1 pb-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-200">{e.event}</span>
                    <span className="text-xs tabular-nums text-slate-500">{e.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Entities + Conversation */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card hover={false}>
          <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
            Extracted Entities
          </h3>
          <div className="mt-4 space-y-3 text-sm">
            <EntityRow icon={<Link2 className="h-4 w-4" />} label="URLs" items={r.extractedEntities.urls} />
            <EntityRow icon={<Mail className="h-4 w-4" />} label="Emails" items={r.extractedEntities.emails} />
            <EntityRow icon={<Phone className="h-4 w-4" />} label="Phones" items={r.extractedEntities.phones} />
            <EntityRow icon={<AlertTriangle className="h-4 w-4" />} label="Currencies" items={r.extractedEntities.currencies} />
          </div>
        </Card>

        <Card hover={false} className="lg:col-span-2">
          <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
            Analyzed Conversation
          </h3>
          <pre className="mt-4 max-h-80 overflow-auto whitespace-pre-wrap rounded-lg border border-white/10 bg-black/30 p-4 font-mono text-xs leading-relaxed text-slate-300">
{stored.conversation}
          </pre>
        </Card>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <RiskBadge level={r.riskLevel} />
        <div className="flex items-center gap-2">
          <button
            className="btn-ghost text-xs"
            onClick={() => {
              sessionStorage.removeItem('humanfirewall:lastResult');
              navigate('/history');
            }}
          >
            <Trash2 className="h-4 w-4" /> View History
          </button>
          <button className="btn-ghost text-xs" onClick={copyReport}>
            <ClipboardCopy className="h-4 w-4" /> Copy Report
          </button>
        </div>
      </div>
    </div>
  );
}

function EntityRow({ icon, label, items }: { icon: React.ReactNode; label: string; items: string[] }) {
  return (
    <div>
      <div className="flex items-center gap-2 text-slate-400">
        <span className="text-accent-cyan">{icon}</span>
        <span className="text-xs font-600 uppercase tracking-wider">{label}</span>
        <span className="ml-auto text-xs text-slate-500">{items.length}</span>
      </div>
      {items.length > 0 ? (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {items.slice(0, 6).map((it, i) => (
            <span key={i} className="rounded-md bg-white/5 px-2 py-1 font-mono text-xs text-slate-300">
              {it}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-1.5 text-xs text-slate-600">None detected</p>
      )}
    </div>
  );
}
