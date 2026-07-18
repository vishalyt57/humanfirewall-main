import { useState } from 'react';
import { Copy, CheckCircle2, Code2, Terminal } from 'lucide-react';
import { Card, SectionTitle } from '../components/ui';

const ENDPOINTS = [
  {
    method: 'POST',
    path: '/analyze',
    desc: 'Analyze a conversation and return a full detection result.',
    body: {
      conversation: 'Your account will be suspended. Share the OTP now.',
    },
    response: {
      score: 78,
      risk_level: 'high',
      confidence: 0.86,
      scam_type: 'Bank Scam',
      detected_intents: ['OTP', 'Threat', 'Urgency', 'Bank'],
      psychology_flags: ['Fear', 'Urgency', 'Authority'],
      reasoning: 'The scammer attempts to exploit fear and urgency…',
      recommendation: 'Do not respond. Report to cybercrime helpline 1930.',
    },
  },
  {
    method: 'GET',
    path: '/history',
    desc: 'List previously analyzed conversations, newest first.',
    body: null,
    response: [
      { id: 'uuid', score: 78, risk_level: 'high', scam_type: 'Bank Scam', created_at: '2026-07-17T10:00:00Z' },
    ],
  },
  {
    method: 'GET',
    path: '/report/:id',
    desc: 'Fetch a single analysis with full chart data and timeline.',
    body: null,
    response: { id: 'uuid', score: 78, threat_timeline: [], chart_data: {} },
  },
  {
    method: 'GET',
    path: '/stats',
    desc: 'Aggregate statistics across all analyses.',
    body: null,
    response: {
      total_analyses: 142,
      scams_detected: 98,
      safe_messages: 44,
      average_risk: 61.4,
      risk_distribution: { safe: 44, low: 12, moderate: 18, high: 42, critical: 26 },
    },
  },
];

const SAMPLE = `// Analyze a conversation
import { analyzeConversation } from './engine/analyzer';

const result = analyzeConversation(rawText);
console.log(result.score);        // 0-100
console.log(result.riskLevel);    // 'safe' | 'low' | 'moderate' | 'high' | 'critical'
console.log(result.scamType);     // 'Bank Scam'
console.log(result.reasoning);    // plain-English explanation`;

export default function ApiDocs() {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="API Reference"
        title="Programmatic access to the detection engine"
        subtitle="The analyzer pipeline is fully modular. Use it in-app or import the engine directly in any TypeScript project."
      />

      {/* Engine import */}
      <Card hover={false} className="mt-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-accent-cyan" />
            <h3 className="font-display text-base font-600 text-white">Import the engine</h3>
          </div>
          <button
            onClick={() => copy('engine', SAMPLE)}
            className="btn-ghost text-xs"
          >
            {copied === 'engine' ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copied === 'engine' ? 'Copied' : 'Copy'}
          </button>
        </div>
        <pre className="mt-4 overflow-auto rounded-lg border border-white/10 bg-black/40 p-4 font-mono text-xs leading-relaxed text-slate-300">
{SAMPLE}
        </pre>
      </Card>

      {/* Endpoints */}
      <div className="mt-10 space-y-4">
        {ENDPOINTS.map((ep) => (
          <Card key={ep.path} hover={false}>
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`chip border px-2.5 py-1 text-xs font-700 ${
                  ep.method === 'POST'
                    ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
                    : 'border-accent-blue/30 bg-accent-blue/10 text-accent-blue'
                }`}
              >
                {ep.method}
              </span>
              <code className="font-mono text-sm text-white">{ep.path}</code>
              <span className="text-sm text-slate-400">{ep.desc}</span>
            </div>

            {ep.body && (
              <div className="mt-4">
                <div className="text-xs font-600 uppercase tracking-wider text-slate-500">Request body</div>
                <pre className="mt-2 overflow-auto rounded-lg border border-white/10 bg-black/40 p-3 font-mono text-xs text-slate-300">
{JSON.stringify(ep.body, null, 2)}
                </pre>
              </div>
            )}

            <div className="mt-4">
              <div className="text-xs font-600 uppercase tracking-wider text-slate-500">Response</div>
              <pre className="mt-2 overflow-auto rounded-lg border border-white/10 bg-black/40 p-3 font-mono text-xs text-slate-300">
{JSON.stringify(ep.response, null, 2)}
              </pre>
            </div>
          </Card>
        ))}
      </div>

      {/* CLI */}
      <Card hover={false} className="mt-10">
        <div className="flex items-center gap-2">
          <Terminal className="h-5 w-5 text-accent-cyan" />
          <h3 className="font-display text-base font-600 text-white">Module layout</h3>
        </div>
        <pre className="mt-4 overflow-auto rounded-lg border border-white/10 bg-black/40 p-4 font-mono text-xs leading-relaxed text-slate-300">
{`src/engine/
  preprocessing.ts   # normalize, extract entities, tokenize
  intents.ts         # 18-intent lexicon + phrase matcher
  psychology.ts      # 12-tactic manipulation detector
  classifier.ts      # scam-type classification (14 families)
  risk.ts            # weighted scoring + confidence + recommendation
  summary.ts         # plain-English explanation generator
  analyzer.ts        # orchestrator — runs the full pipeline`}
        </pre>
      </Card>
    </div>
  );
}
