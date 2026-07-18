import { useEffect, useState } from 'react';
import { Shield, Menu, X, Github, Activity } from 'lucide-react';
import { Link, useRouter } from '../lib/router';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Analyzer', to: '/analyzer' },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'History', to: '/history' },
  { label: 'Statistics', to: '/statistics' },
  { label: 'Research', to: '/research' },
  { label: 'API', to: '/api' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const { path } = useRouter();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [path]);

  const isActive = (to: string) => (to === '/' ? path === '/' : path.startsWith(to));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-bg-base/80 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-2.5">
          <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent-blue/30 to-accent-cyan/20 ring-1 ring-accent-cyan/40">
            <Shield className="h-5 w-5 text-accent-cyan" strokeWidth={2.5} />
            <span className="absolute inset-0 rounded-xl bg-accent-cyan/20 blur-md transition-opacity group-hover:opacity-100 opacity-0" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-base font-700 tracking-tight text-white">
              HUMAN<span className="text-accent-cyan">FIREWALL</span>
            </span>
            <span className="text-[10px] font-500 uppercase tracking-[0.18em] text-slate-400">
              Psychological Scam Detection
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`relative rounded-lg px-3 py-2 text-sm font-500 transition-colors ${
                isActive(item.to)
                  ? 'text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {isActive(item.to) && (
                <span className="absolute inset-0 rounded-lg bg-accent-cyan/10 ring-1 ring-accent-cyan/30" />
              )}
              <span className="relative">{item.label}</span>
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="btn-ghost px-3 py-2 text-xs"
            aria-label="GitHub"
          >
            <Github className="h-4 w-4" />
            GitHub
          </a>
          <Link to="/analyzer" className="btn-primary px-4 py-2 text-xs">
            <Activity className="h-4 w-4" />
            Analyze
          </Link>
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-200 lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-bg-base/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <div className="grid gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-lg px-3 py-2.5 text-sm font-500 ${
                  isActive(item.to)
                    ? 'bg-accent-cyan/10 text-white ring-1 ring-accent-cyan/30'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
