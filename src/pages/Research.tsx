import { Brain, BookOpen, Cpu, GitBranch, Layers, Network, Target, Workflow } from 'lucide-react';
import { SectionTitle, Card } from '../components/ui';
import { INTENT_PATTERNS, PSYCHOLOGY_PATTERNS } from '../lib/knowledge';

const PIPELINE = [
  { name: 'Preprocessing', desc: 'Unicode NFKC normalization, emoji semantic tagging, entity extraction (URLs, emails, phones, currencies, OTPs), tokenization.' },
  { name: 'Intent Detection', desc: 'Lexicon + phrase matching across 18 high-level intents with weighted evidence collection.' },
  { name: 'Psychology Engine', desc: '12 manipulation tactics — fear, urgency, authority, greed, scarcity, isolation, and more — each scored independently.' },
  { name: 'Risk Engine', desc: 'Weighted combination of intent + psychology + entity signals, normalized to a 0–100 score with a confidence estimate.' },
  { name: 'Classification', desc: 'Maps intent + keyword signals to one of 14 scam families with a dominance-based confidence value.' },
  { name: 'AI Summary', desc: 'Composes a plain-English explanation referencing the top tactics, intents, and entities — explaining WHY, not just WHAT.' },
];

const FUTURE = [
  { icon: Cpu, title: 'Sentence-Transformer embeddings', desc: 'Semantic similarity for paraphrased scam messages and zero-shot intent detection.' },
  { icon: Network, title: 'BERT / RoBERTa / DistilBERT', desc: 'Fine-tuned sequence classifiers for scam vs. safe with calibrated probabilities.' },
  { icon: Layers, title: 'ONNX Runtime inference', desc: 'Hardware-accelerated, edge-deployable models for sub-100ms latency.' },
  { icon: GitBranch, title: 'Multilingual detection', desc: 'Hindi, Punjabi, and mixed-script conversations using XLM-R and LaBSE.' },
  { icon: Brain, title: 'LLM explanation layer', desc: 'Optional LLM-generated narrative for higher-stakes verdicts with citations.' },
  { icon: Workflow, title: 'Active learning feedback loop', desc: 'User feedback retrains the classifier weekly, improving recall on novel scam patterns.' },
];

export default function Research() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Research"
        title="The science behind HumanFirewall"
        subtitle="A modular detection pipeline grounded in social-engineering research, designed for future ML augmentation."
      />

      {/* Pipeline */}
      <div className="mt-12">
        <h3 className="flex items-center gap-2 font-display text-xl font-600 text-white">
          <Workflow className="h-5 w-5 text-accent-cyan" />
          Detection Pipeline
        </h3>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PIPELINE.map((p, i) => (
            <Card key={p.name} className="relative">
              <span className="absolute right-4 top-3 font-display text-3xl font-700 text-white/5">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h4 className="font-display text-base font-600 text-white">{p.name}</h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{p.desc}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Psychology patterns */}
      <div className="mt-16">
        <h3 className="flex items-center gap-2 font-display text-xl font-600 text-white">
          <Brain className="h-5 w-5 text-accent-cyan" />
          Psychology Patterns
        </h3>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PSYCHOLOGY_PATTERNS.map((p) => (
            <Card key={p.name} hover={false}>
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-cyan/10 text-accent-cyan">
                  <Target className="h-4 w-4" />
                </span>
                <h4 className="font-display text-base font-600 text-white">{p.name}</h4>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">{p.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.signals.slice(0, 5).map((s) => (
                  <span key={s} className="chip border-white/10 bg-white/5 text-slate-400">
                    {s}
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Intent patterns */}
      <div className="mt-16">
        <h3 className="flex items-center gap-2 font-display text-xl font-600 text-white">
          <Target className="h-5 w-5 text-accent-cyan" />
          Intent Patterns
        </h3>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {INTENT_PATTERNS.map((p) => (
            <Card key={p.name} hover={false}>
              <h4 className="font-display text-base font-600 text-white">{p.name}</h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{p.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.signals.map((s) => (
                  <span key={s} className="chip border-accent-blue/20 bg-accent-blue/5 text-accent-blue">
                    {s}
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Future AI */}
      <div className="mt-16">
        <h3 className="flex items-center gap-2 font-display text-xl font-600 text-white">
          <Cpu className="h-5 w-5 text-accent-cyan" />
          Future AI Roadmap
        </h3>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {FUTURE.map((f) => (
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

      {/* Citation */}
      <div className="mt-16">
        <Card hover={false} className="bg-gradient-to-br from-accent-blue/10 to-accent-cyan/5">
          <div className="flex items-center gap-2 text-accent-cyan">
            <BookOpen className="h-5 w-5" />
            <h3 className="font-display text-lg font-600 text-white">Research Foundation</h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            HumanFirewall builds on social-engineering taxonomy research (Cialdini's influence
            principles, MITRE ATT&CK social-engineery techniques, and empirical scam-corpus
            studies from the APWG and Cybercrime reporting portals). The rule-based engine
            is intentionally transparent and auditable so that future ML layers can be
            benchmarked against it.
          </p>
        </Card>
      </div>
    </div>
  );
}
