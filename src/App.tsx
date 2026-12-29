import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Ear,
  HandHeart,
  Heart,
  Languages,
  Loader2,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import { LANGUAGES, Language, t } from "@/lib/i18n";
import { askSahaya, speakReply } from "@/lib/sahaya";

type Turn =
  | { role: "user"; text: string }
  | { role: "sahaya"; text: string };

type AudioState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "playing"; url: string }
  | { kind: "error" };

const MAX_CHARS = 2000;

export default function App() {
  const [lang, setLang] = useState<Language>("en");
  const [message, setMessage] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audio, setAudio] = useState<AudioState>({ kind: "idle" });
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const dict = t(lang);

  useEffect(() => {
    document.documentElement.lang = LANGUAGES.find((l) => l.code === lang)?.htmlLang ?? "en";
  }, [lang]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (audio.kind === "playing") {
      URL.revokeObjectURL(audio.url);
    }
    setAudio({ kind: "idle" });
  }

  async function playReply(text: string) {
    stopAudio();
    setAudio({ kind: "loading" });
    try {
      const dataUrl = await speakReply(text, lang);
      const el = new Audio(dataUrl);
      audioRef.current = el;
      el.onended = () => {
        setAudio({ kind: "idle" });
        audioRef.current = null;
      };
      el.onerror = () => {
        setAudio({ kind: "error" });
        setError(dict.audioError);
        audioRef.current = null;
      };
      await el.play();
      setAudio({ kind: "playing", url: dataUrl });
    } catch (err) {
      setAudio({ kind: "error" });
      setError(
        err instanceof Error && err.message && !err.message.startsWith("Request failed")
          ? err.message
          : dict.audioError
      );
    }
  }

  async function submit(event?: React.FormEvent) {
    event?.preventDefault();
    const text = message.trim();
    if (!text || thinking) {
      return;
    }
    if (text.length > MAX_CHARS) {
      setError(dict.tooLong);
      return;
    }

    stopAudio();
    setError(null);
    setThinking(true);
    setTurns((prev) => [...prev, { role: "user", text }]);
    setMessage("");

    try {
      const reply = await askSahaya(text, lang);
      setTurns((prev) => [...prev, { role: "sahaya", text: reply }]);
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
      }, 50);
      try {
        await playReply(reply);
      } catch {
        // Speech is best-effort; the written reply is already shown.
      }
    } catch (err) {
      setTurns((prev) => prev.slice(0, -1));
      setMessage(text);
      setError(
        err instanceof Error && err.message && !err.message.startsWith("Request failed")
          ? err.message
          : dict.genericError
      );
    } finally {
      setThinking(false);
    }
  }

  const helplines = dict.helplines;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-stone-200/70 bg-stone-50/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <HandHeart className="h-5 w-5" aria-hidden />
            </span>
            <div className="leading-tight">
              <p className="text-base font-bold tracking-tight text-stone-900 sm:text-lg">
                SAHAYA AI
              </p>
              <p className="text-[11px] font-medium text-emerald-700 sm:text-xs">
                {dict.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Languages className="h-4 w-4 text-stone-400" aria-hidden />
            <label htmlFor="lang-select" className="sr-only">
              Language / भाषा
            </label>
            <select
              id="lang-select"
              value={lang}
              onChange={(e) => setLang(e.target.value as Language)}
              className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-sm font-semibold text-stone-700 transition-colors hover:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {/* Emergency banner */}
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />
          <p>
            <span className="font-semibold">{dict.emergency}: </span>
            {dict.disclaimer}
          </p>
        </div>

        {/* Hero */}
        <section className="relative mt-8 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-600 px-6 py-12 text-white sm:px-10 sm:py-16">
          <Heart
            className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 text-white/10"
            aria-hidden
          />
          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              {dict.tagline}
            </span>
            <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              {dict.heroTitle}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-emerald-50/95">
              {dict.heroSub}
            </p>
          </div>
        </section>

        {/* How it helps */}
        <section className="mt-10">
          <h2 className="text-xl font-bold text-stone-900 sm:text-2xl">
            {dict.howTitle}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {dict.howItems.map((item, index) => (
              <div
                key={item.title}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                  {index + 1}
                </span>
                <h3 className="mt-3 font-semibold text-stone-900">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Ask SAHAYA */}
        <section className="mt-12" ref={resultsRef}>
          <h2 className="text-xl font-bold text-stone-900 sm:text-2xl">
            {dict.inputLabel}
          </h2>

          <form
            onSubmit={submit}
            className="mt-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100"
          >
            <label htmlFor="problem" className="sr-only">
              {dict.inputLabel}
            </label>
            <textarea
              id="problem"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={dict.inputPlaceholder}
              rows={4}
              maxLength={MAX_CHARS + 100}
              className="w-full resize-none rounded-xl border-0 bg-transparent p-2 text-base leading-relaxed text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-0"
            />
            <div className="mt-2 flex items-center justify-between gap-3 border-t border-stone-100 pt-3">
              <span
                className={`text-xs tabular-nums ${
                  message.length > MAX_CHARS ? "font-semibold text-red-600" : "text-stone-400"
                }`}
              >
                {message.length}/{MAX_CHARS}
              </span>
              <button
                type="submit"
                disabled={!message.trim() || thinking || message.length > MAX_CHARS}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 hover:shadow focus:outline-none focus:ring-2 focus:ring-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {thinking ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    {dict.submitting}
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden />
                    {dict.submit}
                  </>
                )}
              </button>
            </div>
          </form>

          {message.length === 0 && (
            <div className="mt-3">
              <p className="text-sm text-stone-500">{dict.examplesLabel}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {dict.examples.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setMessage(example)}
                    className="rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-sm text-stone-600 transition-colors hover:border-emerald-400 hover:text-emerald-700"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* Conversation */}
          {turns.length > 0 && (
            <div className="mt-6 space-y-4" aria-live="polite">
              {turns.map((turn, index) =>
                turn.role === "user" ? (
                  <div key={index} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-md bg-stone-800 px-4 py-3 text-sm leading-relaxed text-white sm:max-w-[70%]">
                      <p className="mb-0.5 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                        {dict.you}
                      </p>
                      {turn.text}
                    </div>
                  </div>
                ) : (
                  <div key={index} className="flex justify-start">
                    <div className="max-w-[90%] rounded-2xl rounded-bl-md border border-emerald-100 bg-emerald-50/60 px-4 py-3 text-sm leading-relaxed text-stone-800 sm:max-w-[75%]">
                      <div className="mb-1 flex items-center justify-between gap-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                          {dict.sahaya}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            audio.kind === "playing"
                              ? stopAudio()
                              : playReply(turn.text)
                          }
                          disabled={audio.kind === "loading"}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700 shadow-sm ring-1 ring-emerald-200 transition-colors hover:bg-emerald-600 hover:text-white disabled:opacity-60"
                        >
                          {audio.kind === "loading" ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                              {dict.loadingAudio}
                            </>
                          ) : audio.kind === "playing" ? (
                            <>
                              <Square className="h-3 w-3" aria-hidden />
                              {dict.stop}
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3.5 w-3.5" aria-hidden />
                              {dict.listen}
                            </>
                          )}
                        </button>
                      </div>
                      <p className="whitespace-pre-wrap">{turn.text}</p>
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          <p className="mt-4 flex items-center gap-1.5 text-xs text-stone-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden />
            {dict.privacy}
          </p>
        </section>

        {/* Helplines */}
        <section className="mt-14">
          <h2 className="text-xl font-bold text-stone-900 sm:text-2xl">
            {dict.supportTitle}
          </h2>
          <p className="mt-1 text-sm text-stone-500">{dict.supportNote}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {helplines.map((line) => (
              <a
                key={line.number}
                href={`tel:${line.number.replace(/[^0-9]/g, "")}`}
                className="group rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <div className="flex items-center gap-2 text-emerald-700">
                  <Phone className="h-4 w-4" aria-hidden />
                  <span className="text-lg font-bold tracking-tight text-stone-900 group-hover:text-emerald-700">
                    {line.number}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-stone-800">
                  {line.name}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
                  {line.desc}
                </p>
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 bg-white py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 text-sm text-stone-500">
          <Ear className="h-4 w-4 text-emerald-600" aria-hidden />
          {dict.footer}
        </div>
      </footer>
    </div>
  );
}
