'use client';

import { useState, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, MapPin, History, CheckCircle2 } from 'lucide-react';
import { useSauces } from '@/components/SaucesProvider';
import type { ClaimPriority, ClaimStatus } from '@/lib/types';

export default function AdminReclamoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { state, updateClaim } = useSauces();
  const claim = state.claims.find((c) => c.id === id);

  const [status, setStatus] = useState<ClaimStatus>(claim?.status || 'En proceso');
  const [priority, setPriority] = useState<ClaimPriority>(claim?.priority || 'Alta');
  const [crew, setCrew] = useState(claim?.assignedCrew || 'Cuadrilla Eléctrica (Carlos Vega)');
  const [note, setNote] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  if (!claim) {
    return (
      <div className="py-16 text-center space-y-4">
        <h1 className="font-headline text-2xl font-bold text-on-surface">Reclamo no encontrado</h1>
        <Link
          href="/admin/reclamos"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-on-primary text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al listado
        </Link>
      </div>
    );
  }

  function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!claim) return;
    updateClaim(claim.id, status, crew, note, priority);
    setNote('');
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/admin/reclamos"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a Reclamos y Mantenimiento
          </Link>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface font-mono">
            Reclamo {claim.id}
          </h1>
          <p className="text-xs text-on-surface-variant">
            {claim.place} · Categoría: {claim.category} · Ingresado el {claim.date}
          </p>
        </div>

        <div className="text-sm font-semibold px-3.5 py-2 rounded-md border border-outline-variant bg-surface-lowest">
          Estado:{' '}
          <span
            className={
              claim.status === 'Solucionado'
                ? 'text-primary'
                : claim.status === 'En proceso'
                ? 'text-tertiary'
                : 'text-secondary'
            }
          >
            {claim.status}
          </span>
        </div>
      </div>

      {savedToast && (
        <div className="rounded-md border border-primary/30 bg-surface-variant px-4 py-2.5 flex items-center gap-2 text-sm text-primary font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Actuación registrada en el historial del reclamo.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Details */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-lg border border-outline-variant bg-surface-lowest p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-lg font-bold text-on-surface">Detalle de la incidencia</h2>
              <span
                className={`text-xs font-semibold ${
                  claim.priority === 'Alta'
                    ? 'text-error'
                    : claim.priority === 'Media'
                    ? 'text-secondary'
                    : 'text-on-surface-variant'
                }`}
              >
                Prioridad: {claim.priority}
              </span>
            </div>
            <p className="text-sm text-on-surface leading-relaxed">{claim.description}</p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-outline-variant/60 text-sm">
              <div>
                <dt className="text-xs text-on-surface-variant">Lugar turístico</dt>
                <dd className="font-medium text-on-surface">{claim.place}</dd>
              </div>
              <div>
                <dt className="text-xs text-on-surface-variant">Ubicación registrada</dt>
                <dd className="font-medium text-on-surface">{claim.locationDetail}</dd>
              </div>
              <div>
                <dt className="text-xs text-on-surface-variant">Área responsable</dt>
                <dd className="font-medium text-on-surface">{claim.responsibleArea}</dd>
              </div>
              <div>
                <dt className="text-xs text-on-surface-variant">Fecha de resolución</dt>
                <dd className="font-medium text-on-surface">
                  {claim.resolvedAt || 'Pendiente de cierre'}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-lg border border-outline-variant bg-surface-lowest overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-base font-bold text-on-surface">
                Fotografía adjunta y ubicación
              </h2>
              <span className="font-mono text-xs text-tertiary tabular-nums">
                {claim.coordinates}
              </span>
            </div>
            <div className="aspect-[16/9] bg-surface-container">
              <img
                src={claim.image}
                alt={`Referencia visual de ${claim.place}`}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="p-4 flex items-center gap-2 text-xs text-on-surface-variant">
              <MapPin className="w-4 h-4 text-secondary shrink-0" />
              <span>{claim.locationDetail}</span>
            </div>
          </section>

          <section className="rounded-lg border border-outline-variant bg-surface-lowest p-6 space-y-4">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-primary" />
              <h2 className="font-headline text-lg font-bold text-on-surface">
                Historial de actuaciones
              </h2>
            </div>
            <ul className="divide-y divide-outline-variant">
              {claim.history.map((h) => (
                <li key={h.id} className="py-3.5 space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-on-surface">{h.title}</p>
                    <span className="font-mono text-xs text-on-surface-variant whitespace-nowrap tabular-nums">
                      {h.timestamp}
                    </span>
                  </div>
                  <p className="text-sm text-on-surface-variant">{h.detail}</p>
                  <p className="text-xs text-primary font-medium">Registrado por: {h.author}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Action Form */}
        <aside className="lg:col-span-5">
          <form
            onSubmit={handleUpdate}
            className="rounded-lg border border-outline-variant bg-surface-low p-6 space-y-4 sticky top-24"
          >
            <h2 className="font-headline text-lg font-bold text-on-surface">Gestionar reclamo</h2>
            <p className="text-xs text-on-surface-variant">
              Cambiá el estado operativo, asigná cuadrilla o sumá una observación al expediente.
            </p>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Estado</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ClaimStatus)}
                className="w-full px-3 py-2.5 rounded-md border border-outline-variant bg-surface-lowest text-sm"
              >
                <option value="Pendiente">Pendiente</option>
                <option value="En proceso">En proceso</option>
                <option value="Solucionado">Solucionado</option>
              </select>
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Prioridad</span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ClaimPriority)}
                className="w-full px-3 py-2.5 rounded-md border border-outline-variant bg-surface-lowest text-sm"
              >
                <option value="Alta">Alta</option>
                <option value="Media">Media</option>
                <option value="Baja">Baja</option>
              </select>
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Cuadrilla o responsable asignado</span>
              <input
                type="text"
                value={crew}
                onChange={(e) => setCrew(e.target.value)}
                className="w-full px-3 py-2.5 rounded-md border border-outline-variant bg-surface-lowest text-sm"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Nueva actuación / observación</span>
              <textarea
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ej: Se reemplazó reflector LED y se verificó funcionamiento nocturno..."
                className="w-full px-3 py-2.5 rounded-md border border-outline-variant bg-surface-lowest text-sm"
              />
            </label>

            <button
              type="submit"
              className="w-full py-3 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors"
            >
              Guardar actualización
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
