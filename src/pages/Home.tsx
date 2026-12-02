import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Brain,
  ChevronDown,
  FileText,
  Fingerprint,
  Gauge,
  Lightbulb,
  Lock,
  Mic,
  Network,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import Particles from '../components/Particles';
import AnimatedShield from '../components/AnimatedShield';
import { Link } from '../lib/router';
import { SectionTitle, Card } from '../components/ui';
import { fetchStats } from '../lib/persistence';

const TYPING_PHRASES = [
  'Detect psychological manipulation before it becomes fraud.',
  'See the fear, urgency, and authority behind the message.',
  'Explain WHY a conversation is dangerous — not just that it is.',
  'Stop social engineering at the human layer.',
];

function useTypewriter(phrases: string[]) {
  const [text, setText] = useState('');
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = phrases[phraseIdx % phrases.length];
    let timeout: ReturnType<typeof setTimeout>;
    if (!deleting && text === current) {
      timeout = setTimeout(() => setDeleting(true), 2200);
    } else if (deleting && text === '') {
      setDeleting(false);
      setPhraseIdx((i) => i + 1);
    } else {
      timeout = setTimeout(
        () => {
          setText((t) =>
            deleting ? current.slice(0, t.length - 1) : current.slice(0, t.length + 1),
          );
        },
        deleting ? 28 : 48,
      );
    }
    return () => clearTimeout(timeout);
  }, [text, deleting, phraseIdx, phrases]);

  return text;
}

const FEATURES = [
  {
    icon: Brain,
    title: 'Psychology Engine',
    desc: 'Detects 12 manipulation tactics — fear, urgency, authority, greed, scarcity, isolation, and more.',
    accent: 'text-accent-cyan',
  },
  {
    icon: Target,
    title: 'Intent Detection',
    desc: '18 high-level intents: OTP, money request, KYC, crypto, remote access, gift card, lottery, and others.',
    accent: 'text-accent-blue',
  },
  {
    icon: Gauge,
    title: 'Weighted Risk Score',
    desc: 'A transparent 0–100 score with confidence and a clear recommendation — not a black box.',
    accent: 'text-violet-400',
  },
  {
    icon: Lightbulb,
    title: 'Contextual Explanation',
    desc: 'Plain-English reasoning explains WHY the message is dangerous, citing the tactics it uses.',
    accent: 'text-amber-400',
  },
  {
    icon: ScanFace,
    title: 'Scam Classification',
    desc: 'Classifies into 14 scam families: bank, UPI, courier, lottery, romance, crypto, tech support, and more.',
    accent: 'text-emerald-400',
  },
  {
    icon: Lock,
    title: 'Security First',
    desc: 'Input validation, rate limiting, and safe rendering — built to OWASP standards from day one.',
    accent: 'text-red-400',
  },
];

const HOW_STEPS = [
  {
    n: '01',
    icon: FileText,
    title: 'Paste the conversation',
    desc: 'Drop in any SMS, email, chat, or call transcript. Upload TXT or paste manually.',
  },
  {
    n: '02',
    icon: Network,
    title: 'Engines analyze in parallel',
    desc: 'Preprocessing, intent, psychology, risk, and classification engines run in sequence.',
  },
  {
    n: '03',
    icon: Brain,
    title: 'Get a human-readable verdict',
    desc: 'Risk score, confidence, detected tactics, scam type, and a recommended action.',
  },
];

const FAQS = [
  {
    q: 'How is HumanFirewall different from a spam filter?',
    a: 'Spam filters look for keywords and known senders. HumanFirewall detects the psychological tactics — fear, urgency, authority, isolation — that scammers use to bypass your judgment. It explains the manipulation, not just the message.',
  },
  {
    q: 'Does it send my conversation to a server?',
    a: 'Analysis runs client-side in your browser. Conversations are optionally persisted to your own Supabase project so you can review history — they are never shared with third parties.',
  },
  {
    q: 'What languages does it support?',
    a: 'The current engine is tuned for English and transliterated Hindi/Punjabi. Multilingual detection with sentence-transformer embeddings is on the research roadmap.',
  },
  {
    q: 'Can I use the API in my own app?',
    a: 'Yes. The detection pipeline is fully modular. See the API Docs page for the request/response shape and the engine module layout.',
  },
  {
    q: 'Is this a replacement for common sense?',
    a: 'No. HumanFirewall is a decision-support tool. It highlights manipulation signals so you can pause and verify independently — it never tells you to act or not act on its own.',
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="glass overflow-hidden">
      <button
        className="flex w-full items-center justify-between gap-4 p-5 text-left"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="font-display text-base font-600 text-white">{q}</span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-accent-cyan transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        className={`grid transition-all duration-300 ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <p className="px-5 pb-5 text-sm leading-relaxed text-slate-400">{a}</p>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const typed = useTypewriter(TYPING_PHRASES);
  const [stats, setStats] = useState<{ total: number; scams: number; safe: number; avg: number } | null>(null);

  useEffect(() => {
    fetchStats().then((s) =>
      setStats({
        total: s.total_analyses,
        scams: s.scams_detected,
        safe: s.safe_messages,
        avg: s.average_risk,
      }),
    );
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <Particles className="absolute inset-0 h-full w-full opacity-70" />
        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-accent-cyan/20 bg-accent-cyan/5 px-3 py-1 text-xs font-600 uppercase tracking-[0.18em] text-accent-cyan">
                <Sparkles className="h-3.5 w-3.5" />
                AI-Powered Social Engineering Defense
              </span>
              <h1 className="mt-5 font-display text-4xl font-700 leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Detect Psychological
                <br />
                Manipulation Before
                <br />
                It Becomes <span className="text-accent-cyan neon-text">Fraud</span>.
              </h1>
              <p className="caret mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
                {typed}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/analyzer" className="btn-primary">
                  <Activity className="h-4 w-4" />
                  Analyze Conversation
                </Link>
                <Link to="/analyzer?demo=1" className="btn-ghost">
                  <Zap className="h-4 w-4" />
                  Live Demo
                </Link>
                <a href="https://github.com" target="_blank" rel="noreferrer" className="btn-ghost">
                  <FileText className="h-4 w-4" />
                  Research Paper
                </a>
              </div>
              <div className="mt-10 flex items-center gap-6 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" /> 18 intents
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Brain className="h-4 w-4 text-accent-cyan" /> 12 tactics
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Fingerprint className="h-4 w-4 text-accent-blue" /> 14 scam types
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mic className="h-4 w-4 text-violet-400" /> Voice input
                </span>
              </div>
            </div>

            <div className="relative flex items-center justify-center">
              <AnimatedShield size={320} />
            </div>
          </div>

          {/* STATS STRIP */}
          <div className="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Conversations analyzed', value: stats?.total ?? '—', icon: <FileText className="h-4 w-4" /> },
              { label: 'Scams detected', value: stats?.scams ?? '—', icon: <ShieldCheck className="h-4 w-4 text-emerald-400" /> },
              { label: 'Safe messages', value: stats?.safe ?? '—', icon: <Lock className="h-4 w-4 text-accent-cyan" /> },
              { label: 'Avg risk score', value: stats ? Math.round(stats.avg) : '—', icon: <Gauge className="h-4 w-4 text-amber-400" /> },
            ].map((s) => (
              <div key={s.label} className="stat-card">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-slate-400">{s.label}</span>
                  {s.icon}
                </div>
                <div className="mt-2 font-display text-2xl font-700 text-white tabular-nums">
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="How it works"
          title="From suspicious message to clear verdict in seconds"
          subtitle="A modular pipeline of detection engines runs in sequence — each one transparent, explainable, and auditable."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {HOW_STEPS.map((s) => (
            <Card key={s.n} className="relative">
              <span className="absolute right-5 top-5 font-display text-5xl font-700 text-white/5">
                {s.n}
              </span>
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-accent-cyan/10 text-accent-cyan ring-1 ring-accent-cyan/30">
                <s.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-display text-lg font-600 text-white">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Capabilities"
          title="A detection engine, not a keyword filter"
          subtitle="Six specialized engines work together to surface the manipulation tactics behind a message."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title}>
              <div className={`grid h-11 w-11 place-items-center rounded-xl bg-white/5 ring-1 ring-white/10 ${f.accent}`}>
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-600 text-white">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.desc}</p>
            </Card>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link to="/features" className="btn-ghost">
            Explore all features
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="glass-strong relative overflow-hidden p-10 text-center">
          <div className="absolute inset-0 bg-radial-glow" />
          <div className="relative">
            <h2 className="font-display text-3xl font-700 text-white sm:text-4xl">
              Test a message right now.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-300">
              Paste any suspicious SMS, email, or chat. See the manipulation tactics, risk score, and a recommended action in seconds.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link to="/analyzer" className="btn-primary">
                <Activity className="h-4 w-4" />
                Open Analyzer
              </Link>
              <Link to="/dashboard" className="btn-ghost">
                View Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionTitle eyebrow="FAQ" title="Questions, answered" />
        <div className="mt-10 space-y-3">
          {FAQS.map((f) => (
            <FaqItem key={f.q} q={f.q} a={f.a} />
          ))}
        </div>
      </section>
    </div>
  );
}
