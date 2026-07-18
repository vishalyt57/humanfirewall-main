import { Shield, Mail, Github, FileText, BookOpen, Activity } from 'lucide-react';
import { Link } from '../lib/router';

const FOOTER_LINKS = [
  {
    title: 'Product',
    links: [
      { label: 'Analyzer', to: '/analyzer' },
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'History', to: '/history' },
      { label: 'Statistics', to: '/statistics' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Research', to: '/research' },
      { label: 'API Docs', to: '/api' },
      { label: 'About', to: '/about' },
      { label: 'Contact', to: '/contact' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative mt-24 border-t border-white/10 bg-bg-panel/40">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent-blue/30 to-accent-cyan/20 ring-1 ring-accent-cyan/40">
                <Shield className="h-5 w-5 text-accent-cyan" strokeWidth={2.5} />
              </span>
              <span className="font-display text-lg font-700 text-white">
                HUMAN<span className="text-accent-cyan">FIREWALL</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              AI-powered psychological scam detection. We detect the manipulation
              tactics behind social-engineering attacks — not just keywords — so
              you can stop fraud before it happens.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-accent-cyan/40 hover:text-accent-cyan"
                aria-label="GitHub"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="mailto:contact@humanfirewall.ai"
                className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-accent-cyan/40 hover:text-accent-cyan"
                aria-label="Email"
              >
                <Mail className="h-4 w-4" />
              </a>
              <Link
                to="/api"
                className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-accent-cyan/40 hover:text-accent-cyan"
                aria-label="API Docs"
              >
                <FileText className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {FOOTER_LINKS.map((col) => (
            <div key={col.title}>
              <h4 className="text-xs font-600 uppercase tracking-[0.18em] text-slate-500">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      className="text-sm text-slate-400 transition-colors hover:text-accent-cyan"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} HumanFirewall. Built for research, education, and defense.
          </p>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Detection engine online
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              v1.0 Research
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5" />
              18 intents · 12 tactics
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
