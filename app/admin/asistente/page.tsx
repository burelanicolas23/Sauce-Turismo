'use client';

import { useState } from 'react';
import { Bot, CheckCircle2, AlertCircle, Trash2, Plus, X } from 'lucide-react';
import { useSauces } from '@/components/SaucesProvider';
import type { UnansweredQuery } from '@/lib/types';

export default function AdminAsistentePage() {
  const { state, addFaq, deleteFaq, resolveUnansweredQuery } = useSauces();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState('Atractivos');
  const [toast, setToast] = useState<string | null>(null);

  const [resolving, setResolving] = useState<UnansweredQuery | null>(null);
  const [resolveAnswer, setResolveAnswer] = useState('');
  const [resolveCat, setResolveCat] = useState('Normativas');

  const pendingQueries = state.unansweredQueries.filter((q) => q.status === 'Pendiente');
  const resolutionRate = Math.round(
    (state.faqs.length / Math.max(1, state.faqs.length + pendingQueries.length)) * 100
  );

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  function handleAddFaq(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    addFaq({
      question: question.trim(),
      answer: answer.trim(),
      category,
    });
    setQuestion('');
    setAnswer('');
    notify('Respuesta oficial aprobada y disponible en Sauces te guía.');
  }

  function handleResolveSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!resolving || !resolveAnswer.trim()) return;
    resolveUnansweredQuery(resolving.id, resolving.query, resolveAnswer.trim(), resolveCat);
    setResolving(null);
    setResolveAnswer('');
    notify('Consulta resuelta y sumada a la base oficial aprobada.');
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
          Asistente Virtual &ldquo;Sauces te guía&rdquo;
        </h1>
        <p className="text-sm text-on-surface-variant">
          Control de respuestas aprobadas y revisión de consultas sin respuesta. Todo cambio se refleja en vivo en el asistente público.
        </p>
      </div>

      {toast && (
        <div className="rounded-md border border-primary/30 bg-surface-variant px-4 py-2.5 flex items-center gap-2 text-sm text-primary font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 4 KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
          <p className="text-xs text-on-surface-variant">Consultas recibidas</p>
          <p className="font-headline text-3xl font-bold tabular-nums">{state.inquiriesCount}</p>
          <p className="text-xs text-on-surface-variant">Últimos 30 días (Demo)</p>
        </div>
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
          <p className="text-xs text-on-surface-variant">Respuestas aprobadas</p>
          <p className="font-headline text-3xl font-bold text-primary tabular-nums">
            {state.faqs.length}
          </p>
          <p className="text-xs text-primary">Base oficial municipal</p>
        </div>
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
          <p className="text-xs text-on-surface-variant">Sin respuesta</p>
          <p className="font-headline text-3xl font-bold text-secondary tabular-nums">
            {pendingQueries.length}
          </p>
          <p className="text-xs text-secondary">Pendientes de revisión</p>
        </div>
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
          <p className="text-xs text-on-surface-variant">Resolución automática</p>
          <p className="font-headline text-3xl font-bold text-tertiary tabular-nums">
            {resolutionRate}%
          </p>
          <p className="text-xs text-tertiary">Con derivación a Turismo</p>
        </div>
      </section>

      {/* Unanswered Queue */}
      <section className="rounded-lg border border-outline-variant bg-surface-lowest overflow-hidden">
        <div className="p-5 border-b border-outline-variant flex items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-lg font-bold text-on-surface flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-secondary" />
              Consultas que no pudieron responderse
            </h2>
            <p className="text-xs text-on-surface-variant">
              El asistente derivó estas preguntas a Turismo Municipal por falta de datos confirmados.
            </p>
          </div>
          <span className="text-xs font-semibold text-secondary whitespace-nowrap tabular-nums">
            {pendingQueries.length} pendientes
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-low border-b border-outline-variant text-xs font-semibold text-on-surface-variant">
              <tr>
                <th className="px-5 py-3">Fecha</th>
                <th className="px-5 py-3">Consulta del turista</th>
                <th className="px-5 py-3">Motivo</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {state.unansweredQueries.map((q) => (
                <tr key={q.id}>
                  <td className="px-5 py-3.5 font-mono text-xs text-on-surface-variant whitespace-nowrap tabular-nums">
                    {q.date}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-on-surface">{q.query}</td>
                  <td className="px-5 py-3.5 text-on-surface-variant">{q.reason}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`text-xs font-semibold ${
                        q.status === 'Respondida' ? 'text-primary' : 'text-secondary'
                      }`}
                    >
                      {q.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    {q.status === 'Pendiente' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setResolving(q);
                          setResolveAnswer('');
                        }}
                        className="px-3 py-1.5 rounded-md bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
                      >
                        Responder y aprobar
                      </button>
                    ) : (
                      <span className="text-xs text-on-surface-variant">Incorporada</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Approved FAQs + Add Form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-primary" />
            <h2 className="font-headline text-lg font-bold text-on-surface">
              Preguntas frecuentes aprobadas
            </h2>
          </div>

          <div className="space-y-3">
            {state.faqs.map((faq) => (
              <article
                key={faq.id}
                className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs text-on-surface-variant">
                      <span className="font-semibold text-primary">Aprobada</span>
                      <span aria-hidden="true"> · </span>
                      <span>{faq.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums">{faq.updatedAt}</span>
                    </p>
                    <h3 className="font-headline text-base font-bold text-on-surface">
                      {faq.question}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteFaq(faq.id)}
                    aria-label="Eliminar respuesta"
                    className="p-1.5 rounded-md text-on-surface-variant hover:text-error hover:bg-error-container/40 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-on-surface-variant leading-relaxed">{faq.answer}</p>
              </article>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleAddFaq}
          className="lg:col-span-5 rounded-lg border border-outline-variant bg-surface-low p-6 space-y-4 sticky top-24"
        >
          <div>
            <h2 className="font-headline text-lg font-bold text-on-surface">
              Agregar respuesta oficial
            </h2>
            <p className="text-xs text-on-surface-variant">
              Solo esta información será utilizada por &ldquo;Sauces te guía&rdquo;.
            </p>
          </div>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Pregunta frecuente</span>
            <input
              required
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ej: ¿Se permite hacer fuego en Andolucas?"
              className="w-full px-3 py-2.5 rounded-md border border-outline-variant bg-surface-lowest text-sm"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Categoría</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-md border border-outline-variant bg-surface-lowest text-sm"
            >
              <option>Atractivos</option>
              <option>Servicios</option>
              <option>Acceso</option>
              <option>Eventos</option>
              <option>Normativas</option>
            </select>
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Respuesta aprobada</span>
            <textarea
              required
              rows={4}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Escribí la respuesta confirmada por Turismo Municipal..."
              className="w-full px-3 py-2.5 rounded-md border border-outline-variant bg-surface-lowest text-sm"
            />
          </label>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container"
          >
            <Plus className="w-4 h-4" />
            <span>Aprobar y publicar respuesta</span>
          </button>
        </form>
      </section>

      {/* Resolve Unanswered Modal */}
      {resolving && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setResolving(null)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleResolveSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-headline text-lg font-bold text-on-surface">
                Responder y aprobar consulta
              </h2>
              <button
                type="button"
                onClick={() => setResolving(null)}
                className="w-8 h-8 rounded-full bg-surface-low flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm font-medium text-on-surface bg-surface-low p-3 rounded-md border border-outline-variant">
              {resolving.query}
            </p>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Categoría</span>
              <select
                value={resolveCat}
                onChange={(e) => setResolveCat(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
              >
                <option>Normativas</option>
                <option>Tarifas</option>
                <option>Acceso</option>
                <option>Servicios</option>
              </select>
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Respuesta oficial</span>
              <textarea
                required
                rows={3}
                value={resolveAnswer}
                onChange={(e) => setResolveAnswer(e.target.value)}
                placeholder="Cargá la información confirmada por Turismo..."
                className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setResolving(null)}
                className="px-4 py-2 rounded-md border border-outline-variant text-sm font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-primary text-on-primary text-sm font-semibold"
              >
                Aprobar respuesta
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
