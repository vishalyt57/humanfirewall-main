import { Target, Eye, Heart, Shield, Users, BookOpen, Cpu, Lock } from 'lucide-react';
import { SectionTitle, Card } from '../components/ui';

const VALUES = [
  { icon: Eye, title: 'Transparency', desc: 'Every verdict is explainable. We show the tactics, intents, and signals behind a score — never a black box.' },
  { icon: Shield, title: 'Defense first', desc: 'We exist to reduce fraud harm. Our tools are free to use for individuals and researchers.' },
  { icon: Lock, title: 'Privacy', desc: 'Analysis runs in your browser. Your conversations are never sold or shared with third parties.' },
  { icon: Heart, title: 'Empathy', desc: 'Scam victims face shame and blame. Our product is built to help, not to judge.' },
];

const STATS = [
  { value: '18', label: 'Intents detected' },
  { value: '12', label: 'Psychology tactics' },
  { value: '14', label: 'Scam families' },
  { value: '5', label: 'Risk levels' },
];

export default function About() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="About"
        title="Built to defend the human layer of security"
        subtitle="HumanFirewall is a research-grade, AI-ready platform that detects psychological manipulation — the tactics scammers use to bypass technology and exploit people."
      />

      {/* Mission */}
      <Card hover={false} className="mt-10 bg-gradient-to-br from-accent-blue/10 to-accent-cyan/5">
        <div className="flex items-center gap-2 text-accent-cyan">
          <Target className="h-5 w-5" />
          <h3 className="font-display text-lg font-600 text-white">Mission</h3>
        </div>
        <p className="mt-3 text-base leading-relaxed text-slate-300">
          Traditional spam filters catch keywords. They miss the actual attack — the fear, urgency, and authority a scammer weaves into a message. HumanFirewall closes that gap by detecting the <em>manipulation</em>, not just the words, and explaining it in plain English so people can make better decisions.
        </p>
      </Card>

      {/* Stats */}
      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {STATS.map((s) => (
          <Card key={s.label} hover={false} className="text-center">
            <div className="font-display text-4xl font-700 text-accent-cyan">{s.value}</div>
            <div className="mt-1 text-xs uppercase tracking-wider text-slate-400">{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Values */}
      <div className="mt-16">
        <h3 className="font-display text-2xl font-700 text-white">What we believe</h3>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {VALUES.map((v) => (
            <Card key={v.title}>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent-cyan/10 text-accent-cyan ring-1 ring-accent-cyan/30">
                <v.icon className="h-5 w-5" />
              </div>
              <h4 className="mt-4 font-display text-base font-600 text-white">{v.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{v.desc}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Use cases */}
      <div className="mt-16">
        <h3 className="font-display text-2xl font-700 text-white">Who it's for</h3>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { icon: Users, title: 'Individuals', desc: 'Check any suspicious message before you act on it.' },
            { icon: BookOpen, title: 'Researchers', desc: 'A transparent, auditable baseline for scam-detection ML research.' },
            { icon: Cpu, title: 'Developers', desc: 'A modular engine you can embed in your own security product.' },
          ].map((u) => (
            <Card key={u.title}>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-accent-blue ring-1 ring-white/10">
                <u.icon className="h-5 w-5" />
              </div>
              <h4 className="mt-4 font-display text-base font-600 text-white">{u.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{u.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
