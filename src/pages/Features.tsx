import {
  Activity,
  BarChart3,
  Brain,
  Download,
  Fingerprint,
  Gauge,
  Globe,
  Lightbulb,
  Lock,
  Mic,
  ScanFace,
  Shield,
  Target,
  Clock,
  Upload,
  Zap,
} from 'lucide-react';
import { SectionTitle, Card } from '../components/ui';
import { Link } from '../lib/router';

const GROUPS = [
  {
    title: 'Detection Engines',
    icon: Brain,
    features: [
      { icon: Target, title: '18 Intent Detectors', desc: 'Money request, OTP, verification, urgency, threat, reward, bank, KYC, investment, crypto, delivery, police, government, remote access, gift card, loan, lottery, romance, sextortion, tech support.' },
      { icon: Brain, title: '12 Psychology Tactics', desc: 'Fear, urgency, authority, greed, trust, scarcity, isolation, curiosity, emotion, reciprocity, loss aversion, social proof — each scored independently.' },
      { icon: ScanFace, title: '14 Scam Classifications', desc: 'Bank, UPI, investment, courier, lottery, job, crypto, romance, identity theft, government, tech support, gift card, loan, sextortion.' },
      { icon: Gauge, title: 'Weighted Risk Score', desc: 'Transparent 0–100 score with confidence and a clear recommendation. Five risk levels: safe, low, moderate, high, critical.' },
      { icon: Lightbulb, title: 'Contextual Explanation', desc: 'Plain-English reasoning explains WHY the message is dangerous — citing the specific tactics and intents detected.' },
    ],
  },
  {
    title: 'Input & Analysis',
    icon: Activity,
    features: [
      { icon: Upload, title: 'Paste or Upload', desc: 'Paste any conversation, upload a TXT file, or use the example library to explore different scam patterns.' },
      { icon: Mic, title: 'Voice Input', desc: 'Dictate a conversation directly using the Web Speech API. Great for transcribing suspicious phone calls.' },
      { icon: Zap, title: 'Live Demo', desc: 'One-click demo loads a real scam example and runs the full pipeline so you can see the output instantly.' },
      { icon: Clock, title: 'Threat Timeline', desc: 'An ordered, timestamped view of every detected signal — entities, intents, and tactics — as they were identified.' },
    ],
  },
  {
    title: 'Reporting & Export',
    icon: Download,
    features: [
      { icon: Download, title: 'Multi-format export', desc: 'Download reports as TXT, JSON, or CSV. Copy a formatted report to the clipboard in one click.' },
      { icon: BarChart3, title: 'Dashboard charts', desc: 'Donut, bar, radar, sparkline, and heatmap visualizations of your analysis history and aggregate stats.' },
      { icon: Fingerprint, title: 'Entity extraction', desc: 'URLs, emails, phone numbers, currency amounts, and OTP-like codes are extracted and highlighted.' },
    ],
  },
  {
    title: 'Security & Architecture',
    icon: Shield,
    features: [
      { icon: Lock, title: 'Client-side analysis', desc: 'Detection runs in your browser. Conversations are persisted to your own Supabase project — never shared with third parties.' },
      { icon: Shield, title: 'OWASP-aligned', desc: 'Input validation, length limits, safe rendering, and RLS-protected storage from day one.' },
      { icon: Globe, title: 'Modular & extensible', desc: 'Each engine is a standalone module. Swap in sentence-transformer or BERT models without touching the UI.' },
    ],
  },
];

export default function Features() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Features"
        title="Everything you need to spot a scam"
        subtitle="A complete, modular detection platform — from preprocessing to explainable verdicts."
      />

      <div className="mt-12 space-y-12">
        {GROUPS.map((g) => (
          <div key={g.title}>
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-cyan/10 text-accent-cyan ring-1 ring-accent-cyan/30">
                <g.icon className="h-5 w-5" />
              </span>
              <h3 className="font-display text-xl font-700 text-white">{g.title}</h3>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.features.map((f) => (
                <Card key={f.title}>
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-accent-cyan ring-1 ring-white/10">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <h4 className="mt-4 font-display text-base font-600 text-white">{f.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.desc}</p>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 text-center">
        <Link to="/analyzer" className="btn-primary">
          <Activity className="h-4 w-4" />
          Try the Analyzer
        </Link>
      </div>
    </div>
  );
}
