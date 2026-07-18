import { useState } from 'react';
import { Mail, MessageSquare, Send, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { Card, SectionTitle } from '../components/ui';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Contact"
        title="Get in touch with the HumanFirewall team"
        subtitle="Questions, research collaboration, or integration help — we'd love to hear from you."
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4">
          <Card hover={false}>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent-cyan/10 text-accent-cyan ring-1 ring-accent-cyan/30">
              <Mail className="h-5 w-5" />
            </div>
            <h4 className="mt-4 font-display text-base font-600 text-white">Email</h4>
            <p className="mt-1 text-sm text-slate-400">contact@humanfirewall.ai</p>
          </Card>
          <Card hover={false}>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent-blue/10 text-accent-blue ring-1 ring-accent-blue/30">
              <MessageSquare className="h-5 w-5" />
            </div>
            <h4 className="mt-4 font-display text-base font-600 text-white">Discord</h4>
            <p className="mt-1 text-sm text-slate-400">Join the research community</p>
          </Card>
          <Card hover={false}>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-400/10 text-violet-400 ring-1 ring-violet-400/30">
              <MapPin className="h-5 w-5" />
            </div>
            <h4 className="mt-4 font-display text-base font-600 text-white">Location</h4>
            <p className="mt-1 text-sm text-slate-400">Remote-first · Global</p>
          </Card>
          <Card hover={false}>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400/10 text-emerald-400 ring-1 ring-emerald-400/30">
              <Phone className="h-5 w-5" />
            </div>
            <h4 className="mt-4 font-display text-base font-600 text-white">Cybercrime helpline</h4>
            <p className="mt-1 text-sm text-slate-400">India: 1930 · cybercrime.gov.in</p>
          </Card>
        </div>

        <Card hover={false} className="lg:col-span-2">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-xs font-600 uppercase tracking-wider text-slate-400">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-600"
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="text-xs font-600 uppercase tracking-wider text-slate-400">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-600"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="text-xs font-600 uppercase tracking-wider text-slate-400">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={5}
                className="mt-1.5 w-full resize-none rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-600"
                placeholder="How can we help?"
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              <Send className="h-4 w-4" />
              Send message
            </button>
            {sent && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                Thanks — we'll get back to you within 48 hours.
              </div>
            )}
          </form>
        </Card>
      </div>
    </div>
  );
}
