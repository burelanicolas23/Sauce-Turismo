'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Headset,
  ShieldCheck,
  Send,
  ArrowRight,
  Phone,
  MapPin,
  X,
  Loader2,
  AlertCircle,
  Compass,
} from 'lucide-react';
import { useSauces } from '@/components/SaucesProvider';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  relatedSlugs?: string[];
  needsHumanFollowup?: boolean;
  error?: boolean;
}

const QUICK_PROMPTS = [
  '¿Qué lugares puedo visitar?',
  '¿Dónde puedo alojarme?',
  '¿Qué actividades puedo realizar?',
  '¿Dónde puedo comer?',
  '¿Qué eventos hay?',
  '¿Cómo llegar a los atractivos?',
];

export default function AsistentePage() {
  const { state, logUnansweredQuery } = useSauces();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: '¡Hola! Soy tu asistente turístico de San Blas de los Sauces. Elegí una opción rápida o escribí tu consulta abajo.',
    },
    {
      id: 'seed-user',
      role: 'user',
      text: '¿Qué lugares puedo visitar?',
    },
    {
      id: 'seed-bot',
      role: 'assistant',
      text: 'Estos son los atractivos principales aprobados por la Municipalidad para recorrer en el departamento:',
      relatedSlugs: ['andolucas', 'hualco'],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const msgCounterRef = useRef(0);

  const nextId = (prefix: string) => {
    msgCounterRef.current += 1;
    return `${prefix}-${msgCounterRef.current}`;
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, loading]);

  async function sendQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: nextId('u'),
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          faqs: state.faqs.filter((f) => f.approved).map((f) => ({
            question: f.question,
            answer: f.answer,
            category: f.category,
          })),
          attractions: state.attractions.map((a) => ({
            slug: a.slug,
            name: a.name,
            category: a.category,
            status: a.status,
            summary: a.summary,
            locality: a.locality,
          })),
          events: state.events.map((e) => ({
            title: e.title,
            dateLabel: e.dateLabel,
            location: e.location,
            status: e.status,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo obtener respuesta.');
      }

      if (data.needsHumanFollowup) {
        logUnansweredQuery(trimmed, 'Derivada desde Sauces te guía');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: nextId('a'),
          role: 'assistant',
          text: data.reply,
          relatedSlugs: Array.isArray(data.relatedSlugs) ? data.relatedSlugs : [],
          needsHumanFollowup: Boolean(data.needsHumanFollowup),
        },
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error de conexión con el asistente.';
      setMessages((prev) => [
        ...prev,
        {
          id: nextId('e'),
          role: 'assistant',
          text: msg,
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface-container flex justify-center">
      <div className="min-h-screen w-full max-w-2xl bg-background border-x border-outline-variant/60 flex flex-col">
        {/* Contextual header */}
        <header className="sticky top-0 z-30 bg-surface-lowest border-b border-outline-variant px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              aria-label="Volver al inicio"
              className="inline-flex shrink-0 items-center justify-center w-10 h-10 rounded-full bg-surface-low border border-outline-variant text-on-surface hover:bg-surface-container transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="font-headline text-base font-bold text-primary leading-tight truncate">
                Sauces te guía
              </h1>
              <p className="text-xs text-on-surface-variant truncate">Información oficial municipal</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setContactOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 px-3.5 py-2 rounded-md bg-secondary-container text-on-secondary-container text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <Headset className="w-4 h-4" />
            <span>Turismo</span>
          </button>
        </header>

        {/* Official info notice */}
        <div className="bg-surface-low border-b border-outline-variant px-4 py-2.5 flex items-center gap-2.5 text-xs text-on-surface-variant">
          <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
          <p>
            Solo mostramos datos aprobados por la Municipalidad. Si algo no está confirmado, podés consultar a Turismo.
          </p>
        </div>

        {/* Conversation */}
        <main className="flex-1 px-4 py-5 pb-28 space-y-5 overflow-y-auto">
          {/* Quick questions */}
          <section aria-label="Preguntas rápidas" className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => sendQuestion(q)}
                className="px-3.5 py-2 rounded-md bg-surface-lowest border border-outline-variant text-xs font-semibold text-primary hover:border-primary hover:bg-surface-low transition-colors disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </section>

          {/* Messages */}
          <div className="space-y-4">
            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="bg-primary text-on-primary rounded-lg rounded-tr-sm px-4 py-2.5 max-w-[85%] text-sm leading-relaxed">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              const matchedAttractions = (msg.relatedSlugs || [])
                .map((s) => state.attractions.find((a) => a.slug === s))
                .filter((a): a is NonNullable<typeof a> => Boolean(a));

              return (
                <div key={msg.id} className="flex items-start gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      msg.error ? 'bg-error-container text-error' : 'bg-surface-variant text-primary'
                    }`}
                  >
                    {msg.error ? <AlertCircle className="w-4 h-4" /> : <Compass className="w-4 h-4" />}
                  </div>
                  <div className="space-y-2.5 max-w-[88%] flex-1">
                    <div
                      className={`rounded-lg rounded-tl-sm px-4 py-3 text-sm leading-relaxed border ${
                        msg.error
                          ? 'bg-error-container/50 border-error/30 text-on-error-container'
                          : 'bg-surface-lowest border-outline-variant text-on-surface'
                      }`}
                    >
                      <p>{msg.text}</p>
                      {msg.needsHumanFollowup && (
                        <button
                          type="button"
                          onClick={() => setContactOpen(true)}
                          className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-secondary text-on-secondary text-xs font-semibold"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>Contactar a Turismo Municipal</span>
                        </button>
                      )}
                    </div>

                    {matchedAttractions.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {matchedAttractions.map((attr) => (
                          <article
                            key={attr.slug}
                            className="rounded-lg border border-outline-variant bg-surface-lowest overflow-hidden flex flex-col justify-between"
                          >
                            <div className="aspect-[16/9] overflow-hidden bg-surface-container">
                              <img
                                src={attr.heroImage}
                                alt={attr.name}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="p-3 space-y-1.5">
                              <div className="text-xs text-primary font-medium">{attr.status}</div>
                              <h2 className="font-headline text-sm font-bold text-on-surface">
                                {attr.name}
                              </h2>
                              <p className="text-xs text-on-surface-variant line-clamp-2">
                                {attr.summary}
                              </p>
                              <Link
                                href={`/atractivos/${attr.slug}`}
                                className="mt-1 inline-flex items-center justify-center gap-1.5 w-full px-3 py-2 rounded-md bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
                              >
                                <span>Conocer lugar</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-surface-variant text-primary flex items-center justify-center shrink-0">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
                <div className="rounded-lg border border-outline-variant bg-surface-lowest px-4 py-3 text-sm text-on-surface-variant">
                  Consultando la guía oficial municipal...
                </div>
              </div>
            )}
          </div>

          <div ref={bottomRef} />
        </main>

        {/* Bottom input bar */}
        <footer className="sticky bottom-0 z-30 bg-surface-lowest border-t border-outline-variant px-4 py-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex items-center gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder="Escribí tu pregunta sobre San Blas..."
              className="flex-1 px-4 py-2.5 rounded-md border border-outline-variant bg-surface-low text-sm text-on-surface focus:border-primary focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Enviar consulta"
              className="w-11 h-11 shrink-0 rounded-md bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container transition-colors disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </footer>
      </div>

      {/* Contact modal */}
      {contactOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setContactOpen(false)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-xl border border-outline-variant bg-surface-lowest p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-lg font-bold text-on-surface">
                Oficina de Turismo Municipal
              </h2>
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                aria-label="Cerrar"
                className="w-8 h-8 rounded-full bg-surface-low flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Para horarios, tarifas actualizadas o estado de caminos, comunicate con nuestro equipo municipal (Datos de demostración):
            </p>
            <div className="space-y-2 text-sm">
              <div className="p-3 rounded-md bg-surface-low flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-primary shrink-0" />
                <span>Ruta Nacional 40 · San Blas de los Sauces, La Rioja</span>
              </div>
              <div className="p-3 rounded-md bg-surface-low flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <span className="tabular-nums">Tel. Turismo (Demo): (0380) 400-0000</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setContactOpen(false)}
              className="w-full py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
