'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Inbox, Clock, Wrench, CheckCircle2, Plus, X, ArrowRight } from 'lucide-react';
import { useSauces } from '@/components/SaucesProvider';
import { CLAIM_CATEGORIES } from '@/lib/data';
import type { ClaimCategory, ClaimPriority, ClaimStatus } from '@/lib/types';

const PLACES = [
  'Camping de Andolucas',
  'Espacio recreativo La Olla',
  'Sitio Arqueológico de Hualco',
  'Cola de la Novia',
  'Hito del Kilómetro 4.000',
  'Balneario Los Sauces',
];

export default function AdminReclamosPage() {
  const { state, addClaim } = useSauces();
  const [placeFilter, setPlaceFilter] = useState('Todos');
  const [catFilter, setCatFilter] = useState('Todas');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Form
  const [place, setPlace] = useState(PLACES[0]);
  const [category, setCategory] = useState<ClaimCategory>('Alumbrado');
  const [priority, setPriority] = useState<ClaimPriority>('Alta');
  const [responsibleArea, setResponsibleArea] = useState('Servicios Públicos');
  const [locationDetail, setLocationDetail] = useState('');
  const [description, setDescription] = useState('');

  const filtered = useMemo(() => {
    return state.claims.filter((c) => {
      if (placeFilter !== 'Todos' && c.place !== placeFilter) return false;
      if (catFilter !== 'Todas' && c.category !== catFilter) return false;
      if (statusFilter !== 'Todos' && c.status !== statusFilter) return false;
      return true;
    });
  }, [state.claims, placeFilter, catFilter, statusFilter]);

  const counts = {
    total: state.claims.length,
    pendiente: state.claims.filter((c) => c.status === 'Pendiente').length,
    proceso: state.claims.filter((c) => c.status === 'En proceso').length,
    solucionado: state.claims.filter((c) => c.status === 'Solucionado').length,
  };

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim()) return;
    const created = addClaim({
      place,
      category,
      priority,
      responsibleArea,
      assignedCrew: 'Por asignar',
      locationDetail: locationDetail.trim() || 'Sector principal',
      description: description.trim(),
      status: 'Pendiente' as ClaimStatus,
    });
    setDescription('');
    setLocationDetail('');
    setModalOpen(false);
    setToast(`Reclamo ${created.id} registrado en modo demostración.`);
    setTimeout(() => setToast(null), 3500);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
            Reclamos y Mantenimiento
          </h1>
          <p className="text-sm text-on-surface-variant">
            Recepción, asignación y seguimiento de incidencias en espacios turísticos (Datos de demostración).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-secondary text-on-secondary text-sm font-semibold hover:opacity-90 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar reclamo</span>
        </button>
      </div>

      {toast && (
        <div className="rounded-md border border-primary/30 bg-surface-variant px-4 py-2.5 flex items-center gap-2 text-sm text-primary font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-on-surface-variant">
            <span>Reclamos recibidos</span>
            <Inbox className="w-4 h-4 text-primary" />
          </div>
          <p className="font-headline text-3xl font-bold tabular-nums">{counts.total}</p>
        </div>
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-on-surface-variant">
            <span>Pendientes</span>
            <Clock className="w-4 h-4 text-secondary" />
          </div>
          <p className="font-headline text-3xl font-bold text-secondary tabular-nums">{counts.pendiente}</p>
        </div>
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-on-surface-variant">
            <span>En proceso</span>
            <Wrench className="w-4 h-4 text-tertiary" />
          </div>
          <p className="font-headline text-3xl font-bold text-tertiary tabular-nums">{counts.proceso}</p>
        </div>
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-on-surface-variant">
            <span>Solucionados</span>
            <CheckCircle2 className="w-4 h-4 text-primary" />
          </div>
          <p className="font-headline text-3xl font-bold text-primary tabular-nums">{counts.solucionado}</p>
        </div>
      </section>

      {/* Filters + Table */}
      <section className="rounded-lg border border-outline-variant bg-surface-lowest overflow-hidden">
        <div className="p-5 border-b border-outline-variant grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            value={placeFilter}
            onChange={(e) => setPlaceFilter(e.target.value)}
            aria-label="Filtrar por lugar"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
          >
            <option value="Todos">Todos los lugares</option>
            {PLACES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            aria-label="Filtrar por categoría"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
          >
            <option value="Todas">Todas las categorías</option>
            {CLAIM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filtrar por estado"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
          >
            <option value="Todos">Todos los estados</option>
            <option value="Pendiente">Pendiente</option>
            <option value="En proceso">En proceso</option>
            <option value="Solucionado">Solucionado</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-low border-b border-outline-variant text-xs font-semibold text-on-surface-variant">
              <tr>
                <th className="px-5 py-3">N° Reclamo</th>
                <th className="px-5 py-3">Fecha</th>
                <th className="px-5 py-3">Descripción</th>
                <th className="px-5 py-3">Lugar</th>
                <th className="px-5 py-3">Categoría</th>
                <th className="px-5 py-3">Prioridad</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-surface-low/60 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-primary whitespace-nowrap">
                    {c.id}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-on-surface-variant whitespace-nowrap tabular-nums">
                    {c.date}
                  </td>
                  <td className="px-5 py-3.5 max-w-xs truncate text-on-surface">{c.description}</td>
                  <td className="px-5 py-3.5 text-on-surface-variant whitespace-nowrap">{c.place}</td>
                  <td className="px-5 py-3.5 text-on-surface-variant">{c.category}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`text-xs font-semibold ${
                        c.priority === 'Alta'
                          ? 'text-error'
                          : c.priority === 'Media'
                          ? 'text-secondary'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {c.priority}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`text-xs font-semibold whitespace-nowrap ${
                        c.status === 'Solucionado'
                          ? 'text-primary'
                          : c.status === 'En proceso'
                          ? 'text-tertiary'
                          : 'text-secondary'
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <Link
                      href={`/admin/reclamos/${c.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <span>Gestionar</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* New Claim Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl border border-outline-variant bg-surface-lowest p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold text-on-surface">
                Registrar nuevo reclamo
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-low flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Lugar turístico</span>
                <select
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
                >
                  {PLACES.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Categoría</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ClaimCategory)}
                  className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
                >
                  {CLAIM_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Prioridad</span>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as ClaimPriority)}
                  className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
                >
                  <option value="Alta">Alta</option>
                  <option value="Media">Media</option>
                  <option value="Baja">Baja</option>
                </select>
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Área responsable</span>
                <select
                  value={responsibleArea}
                  onChange={(e) => setResponsibleArea(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
                >
                  <option>Servicios Públicos</option>
                  <option>Turismo Municipal</option>
                  <option>Obras y Mantenimiento</option>
                  <option>Ambiente e Higiene</option>
                  <option>Vialidad Municipal</option>
                </select>
              </label>
            </div>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Ubicación exacta</span>
              <input
                type="text"
                value={locationDetail}
                onChange={(e) => setLocationDetail(e.target.value)}
                placeholder="Ej: Poste N° 4 frente a sanitarios"
                className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Descripción de la incidencia</span>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-md border border-outline-variant text-sm font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-secondary text-on-secondary text-sm font-semibold"
              >
                Registrar reclamo
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
