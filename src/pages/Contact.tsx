import { useState } from 'react';
import {
  Mail,
  MessageSquare,
  Send,
  MapPin,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import { Card, SectionTitle } from '../components/ui';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();

    // Replace this with EmailJS/Web3Forms later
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
        title="Get in Touch"
        subtitle="Feel free to contact me regarding AI, Cybersecurity, Software Development, Research Collaboration, or Freelance Projects."
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-3">

        {/* Contact Cards */}

        <div className="space-y-4">

          <Card hover={false}>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent-cyan/10 text-accent-cyan ring-1 ring-accent-cyan/30">
              <Mail className="h-5 w-5" />
            </div>

            <h4 className="mt-4 font-display text-base font-600 text-white">
              Email
            </h4>

            <p className="mt-1 text-sm text-slate-400 break-all">
              vishalyt0757@gmail.com
            </p>
          </Card>

          <Card hover={false}>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent-blue/10 text-accent-blue ring-1 ring-accent-blue/30">
              <MessageSquare className="h-5 w-5" />
            </div>

            <h4 className="mt-4 font-display text-base font-600 text-white">
              Name
            </h4>

            <p className="mt-1 text-sm text-slate-400">
              Vishal
            </p>
          </Card>

          <Card hover={false}>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-400/10 text-violet-400 ring-1 ring-violet-400/30">
              <MapPin className="h-5 w-5" />
            </div>

            <h4 className="mt-4 font-display text-base font-600 text-white">
              College
            </h4>

            <p className="mt-1 text-sm text-slate-400">
              Guru Nanak Dev Engineering College,
              <br />
              Ludhiana
            </p>
          </Card>

          <Card hover={false}>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400/10 text-emerald-400 ring-1 ring-emerald-400/30">
              <GraduationCap className="h-5 w-5" />
            </div>

            <h4 className="mt-4 font-display text-base font-600 text-white">
              Branch
            </h4>

            <p className="mt-1 text-sm text-slate-400">
              Computer Science & Engineering (CSE)
            </p>
          </Card>

        </div>

        {/* Contact Form */}

        <Card hover={false} className="lg:col-span-2">

          <form onSubmit={submit} className="space-y-4">

            <div>
              <label className="text-xs font-600 uppercase tracking-wider text-slate-400">
                Your Name
              </label>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Enter your name"
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-600"
              />
            </div>

            <div>
              <label className="text-xs font-600 uppercase tracking-wider text-slate-400">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-600"
              />
            </div>

            <div>
              <label className="text-xs font-600 uppercase tracking-wider text-slate-400">
                Message
              </label>

              <textarea
                rows={6}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                placeholder="Write your message..."
                className="mt-1.5 w-full resize-none rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-600"
              />
            </div>

            <button
              type="submit"
              className="btn-primary flex w-full items-center justify-center gap-2"
            >
              <Send className="h-4 w-4" />
              Send Message
            </button>

            {sent && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                Thank you for contacting me! I will get back to you as soon as possible.
              </div>
            )}

          </form>

        </Card>

      </div>
    </div>
  );
}