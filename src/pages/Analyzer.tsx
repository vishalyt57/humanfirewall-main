import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Eraser,
  FileUp,
  Mic,
  MicOff,
  ScanLine,
  Sparkles,
  Square,
  Upload,
} from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { analyzeConversation } from '../engine/analyzer';
import { saveAnalysis } from '../lib/persistence';
import { EXAMPLE_CONVERSATIONS } from '../lib/knowledge';
import { Card } from '../components/ui';

const STAGES = [
  'Preprocessing text…',
  'Extracting entities…',
  'Detecting intents…',
  'Analyzing psychology…',
  'Classifying scam type…',
  'Computing risk score…',
  'Generating explanation…',
];

export default function Analyzer() {
  const { navigate } = useRouter();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [showExamples, setShowExamples] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<any>(null);

  // Run demo if ?demo=1
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.split('?')[1] ?? '');
    if (params.get('demo') === '1') {
      setText(EXAMPLE_CONVERSATIONS[0].text);
    }
  }, []);

  const charCount = text.length;
  const wordCount = useMemo(
    () => (text.trim() ? text.trim().split(/\s+/).length : 0),
    [text],
  );

  const runAnalysis = async () => {
    if (!text.trim()) {
      setError('Paste a conversation to analyze.');
      return;
    }
    setError(null);
    setLoading(true);
    setStage(0);
    setProgress(0);

    // Animate stages for UX while doing the real work.
    const stageTimer = setInterval(() => {
      setStage((s) => Math.min(STAGES.length - 1, s + 1));
    }, 220);
    const progTimer = setInterval(() => {
      setProgress((p) => Math.min(95, p + Math.random() * 12));
    }, 120);

    try {
      const result = analyzeConversation(text);
      await saveAnalysis(text, result);
      // Brief delay so the progress bar completes.
      await new Promise((r) => setTimeout(r, 600));
      clearInterval(stageTimer);
      clearInterval(progTimer);
      setProgress(100);
      // Store result in sessionStorage for the Results page.
      sessionStorage.setItem('humanfirewall:lastResult', JSON.stringify({ result, conversation: text }));
      setTimeout(() => navigate('/results'), 300);
    } catch (e) {
      clearInterval(stageTimer);
      clearInterval(progTimer);
      setError(e instanceof Error ? e.message : 'Analysis failed.');
      setLoading(false);
    }
  };

  const clear = () => {
    setText('');
    setError(null);
  };

  const onFile = async (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      setError('File too large (max 2 MB).');
      return;
    }
    try {
      const content = await file.text();
      setText(content.slice(0, 20000));
    } catch {
      setError('Could not read file. Please paste the text manually.');
    }
  };

  const toggleVoice = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Voice input not supported in this browser. Try Chrome or Edge.');
      return;
    }
    if (recording) {
      recognitionRef.current?.stop();
      setRecording(false);
      return;
    }
    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';
    rec.onresult = (e: any) => {
      let full = '';
      for (let i = 0; i < e.results.length; i++) {
        full += e.results[i][0].transcript;
      }
      setText(full);
    };
   rec.onerror = (event: any) => {
  console.error("SpeechRecognition Error:", event);
  console.error("Error type:", event.error);

  setRecording(false);

  switch (event.error) {
    case "not-allowed":
      setError("Microphone permission denied.");
      break;

    case "audio-capture":
      setError("No microphone detected.");
      break;

    case "network":
      setError("Speech recognition network error.");
      break;

    case "no-speech":
      setError("No speech detected.");
      break;

    case "aborted":
      setError("Speech recognition stopped.");
      break;

    default:
      setError(`Speech error: ${event.error}`);
  }
};
    rec.onend = () => setRecording(false);
    rec.start();
    recognitionRef.current = rec;
    setRecording(true);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-accent-cyan/20 bg-accent-cyan/5 px-3 py-1 text-xs font-600 uppercase tracking-[0.18em] text-accent-cyan">
          <ScanLine className="h-3.5 w-3.5" />
          Analyzer
        </span>
        <h1 className="mt-4 font-display text-4xl font-700 tracking-tight text-white sm:text-5xl">
          Paste a conversation. Get a verdict.
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-400">
          Drop in any SMS, email, chat message, or call transcript. The detection engines will surface the manipulation tactics, risk score, and a recommended action.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card hover={false} className="p-0">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
              <span className="text-xs font-600 uppercase tracking-wider text-slate-400">
                Conversation input
              </span>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span>{wordCount} words</span>
                <span>{charCount} chars</span>
              </div>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 20000))}
              placeholder="Example: 'Dear customer, your account will be suspended within 24 hours. Share the OTP to verify. This is urgent — failure will result in legal action.'"
              className="h-72 w-full resize-none bg-transparent px-5 py-4 font-mono text-sm leading-relaxed text-slate-200 placeholder:text-slate-600 focus:outline-none"
              disabled={loading}
            />
            <div className="flex flex-wrap items-center gap-2 border-t border-white/10 px-5 py-3">
              <button
                className="btn-primary disabled:opacity-50"
                onClick={runAnalysis}
                disabled={loading || !text.trim()}
              >
                {loading ? (
                  <>
                    <Square className="h-4 w-4 animate-pulse" /> Analyzing…
                  </>
                ) : (
                  <>
                    <Activity className="h-4 w-4" /> Analyze
                  </>
                )}
              </button>
              <button className="btn-ghost" onClick={clear} disabled={loading || !text}>
                <Eraser className="h-4 w-4" /> Clear
              </button>
              <button
                className="btn-ghost"
                onClick={toggleVoice}
                disabled={loading}
                title="Voice input"
              >
                {recording ? (
                  <>
                    <MicOff className="h-4 w-4 text-red-400" /> Stop
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" /> Voice
                  </>
                )}
              </button>
              <button
                className="btn-ghost"
                onClick={() => fileRef.current?.click()}
                disabled={loading}
                title="Upload TXT"
              >
                <FileUp className="h-4 w-4" /> Upload
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".txt,text/plain"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onFile(f);
                  e.target.value = '';
                }}
              />
              <button
                className="btn-ghost"
                onClick={() => setShowExamples((s) => !s)}
                disabled={loading}
              >
                <Sparkles className="h-4 w-4" /> Examples
              </button>
            </div>
          </Card>

          {error && (
            <div className="mt-3 rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {showExamples && (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {EXAMPLE_CONVERSATIONS.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => {
                    setText(ex.text);
                    setShowExamples(false);
                  }}
                  className="glass group p-3 text-left transition-all hover:border-accent-cyan/30"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-600 text-white">{ex.label}</span>
                    <span
                      className={`chip border ${
                        ex.isScam
                          ? 'border-red-400/30 bg-red-400/10 text-red-300'
                          : 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
                      }`}
                    >
                      {ex.isScam ? 'Scam' : 'Safe'}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{ex.text}</p>
                </button>
              ))}
            </div>
          )}

          {loading && (
            <Card hover={false} className="mt-4">
              <div className="flex items-center gap-3">
                <div className="relative grid h-10 w-10 place-items-center">
                  <div className="absolute inset-0 rounded-full border-2 border-accent-cyan/20" />
                  <div className="absolute inset-0 animate-spin-slow rounded-full border-2 border-transparent border-t-accent-cyan" />
                  <ScanLine className="h-4 w-4 text-accent-cyan" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-600 text-white">{STAGES[stage]}</span>
                    <span className="text-xs tabular-nums text-slate-400">{Math.round(progress)}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-cyan transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card hover={false}>
            <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
              Tips for best results
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>• Paste the full message, not just a snippet.</li>
              <li>• Include sender claims, threats, and any URLs or numbers.</li>
              <li>• OTPs, phone numbers, and links are extracted automatically.</li>
              <li>• Try the example conversations to see different scam patterns.</li>
            </ul>
          </Card>
          <Card hover={false}>
            <h3 className="font-display text-sm font-600 uppercase tracking-wider text-slate-400">
              What gets detected
            </h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {['Fear', 'Urgency', 'Authority', 'Greed', 'Scarcity', 'Isolation', 'OTP', 'Money Request', 'Crypto', 'Remote Access', 'Gift Card', 'Romance', 'Sextortion'].map(
                (t) => (
                  <span key={t} className="chip border-accent-cyan/20 bg-accent-cyan/5 text-accent-cyan">
                    {t}
                  </span>
                ),
              )}
            </div>
          </Card>
          <Card hover={false} className="bg-gradient-to-br from-accent-blue/10 to-accent-cyan/5">
            <div className="flex items-center gap-2 text-accent-cyan">
              <Upload className="h-4 w-4" />
              <span className="text-sm font-600">Want the full history?</span>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Every analysis is saved to your dashboard. View trends, export reports, and track scam types over time.
            </p>
            <Link to="/dashboard" className="mt-3 inline-flex text-xs font-600 text-accent-cyan hover:underline">
              Go to Dashboard →
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
