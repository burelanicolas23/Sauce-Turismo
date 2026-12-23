'use client';

import { useState } from 'react';
import { FileText, Download, X, CheckCircle2 } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useSauces } from '@/components/SaucesProvider';
import { Route40Map } from '@/components/Route40Map';
import {
  WEEKLY_TREND_DATA,
  MONTHLY_EVOLUTION_DATA,
  VISITOR_ORIGIN_DATA,
  INQUIRY_CATEGORIES_DATA,
} from '@/lib/data';

export default function AdminEstadisticasPage() {
  const { state } = useSauces();
  const [month, setMonth] = useState('Diciembre 2026');
  const [season, setSeason] = useState('Verano');
  const [attractionFilter, setAttractionFilter] = useState('Todos');
  const [reportModal, setReportModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const avgOccupancy = Math.round(
    (state.campings.reduce((acc, c) => acc + c.occupancy / c.capacity, 0) /
      Math.max(1, state.campings.length)) *
      100
  );

  const visitsComparison = state.attractions
    .filter((a) => attractionFilter === 'Todos' || a.slug === attractionFilter)
    .map((a) => ({ name: a.shortName, visitas: a.monthlyVisits }));

  const resolvedClaims = state.claims.filter((c) => c.status === 'Solucionado').length;
  const activeClaims = state.claims.length - resolvedClaims;

  function handleDownloadCsv() {
    const rows = [
      ['Atractivo', 'Localidad', 'Visitas estimadas', 'Estado'],
      ...state.attractions.map((a) => [a.name, a.locality, String(a.monthlyVisits), a.status]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `informe-sauces-${month.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setReportModal(false);
    setToast('Informe CSV descargado correctamente.');
    setTimeout(() => setToast(null), 3000);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
            Estadísticas y Reportes
          </h1>
          <p className="text-sm text-on-surface-variant">
            Tablero de indicadores turísticos para la toma de decisiones municipales (Datos de demostración).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setReportModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container whitespace-nowrap shrink-0"
        >
          <FileText className="w-4 h-4" />
          <span>Generar informe</span>
        </button>
      </div>

      {toast && (
        <div className="rounded-md border border-primary/30 bg-surface-variant px-4 py-2.5 flex items-center gap-2 text-sm text-primary font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Filter Bar */}
      <section className="rounded-lg border border-outline-variant bg-surface-lowest p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="block space-y-1 text-xs font-medium text-on-surface-variant">
          <span>Mes de corte</span>
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm text-on-surface"
          >
            <option>Diciembre 2026</option>
            <option>Noviembre 2026</option>
            <option>Octubre 2026</option>
            <option>Enero 2027</option>
          </select>
        </label>
        <label className="block space-y-1 text-xs font-medium text-on-surface-variant">
          <span>Temporada</span>
          <select
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm text-on-surface"
          >
            <option>Verano</option>
            <option>Primavera</option>
            <option>Invierno</option>
            <option>Otoño</option>
            <option>Todo el año</option>
          </select>
        </label>
        <label className="block space-y-1 text-xs font-medium text-on-surface-variant">
          <span>Atractivo turístico</span>
          <select
            value={attractionFilter}
            onChange={(e) => setAttractionFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm text-on-surface"
          >
            <option value="Todos">Todos los atractivos</option>
            {state.attractions.map((a) => (
              <option key={a.slug} value={a.slug}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
      </section>

      {/* 6 KPI Summary Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: 'Visitantes registrados', value: state.visitorsRegistered.toLocaleString('es-AR'), note: '+14% vs. mes anterior' },
          { label: 'Consultas turísticas', value: state.inquiriesCount.toLocaleString('es-AR'), note: 'Oficina y portal web' },
          { label: 'Ocupación de campings', value: `${avgOccupancy}%`, note: 'Promedio espacios habilitados' },
          { label: 'Emprendedores registrados', value: String(state.entrepreneurs.length), note: '7 rubros comerciales' },
          { label: 'Eventos realizados', value: '12', note: 'Ferias, peñas y festivales' },
          { label: 'Reclamos municipales', value: String(state.claims.length), note: `${resolvedClaims} solucionados · ${activeClaims} activos` },
        ].map((k) => (
          <div key={k.label} className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
            <p className="text-xs text-on-surface-variant">{k.label}</p>
            <p className="font-headline text-3xl font-bold text-on-surface tabular-nums">{k.value}</p>
            <p className="text-xs text-primary">{k.note}</p>
          </div>
        ))}
      </section>

      {/* Origin & Weekly Trend */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <article className="lg:col-span-5 rounded-lg border border-outline-variant bg-surface-lowest p-6 space-y-4">
          <div>
            <h2 className="font-headline text-base font-bold text-on-surface">
              Procedencia de visitantes
            </h2>
            <p className="text-xs text-on-surface-variant">Cuando fue informada (Demo)</p>
          </div>
          <div className="space-y-3.5">
            {VISITOR_ORIGIN_DATA.map((o) => (
              <div key={o.name} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{o.name}</span>
                  <span className="font-mono text-xs font-semibold tabular-nums">{o.pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-surface-container overflow-hidden">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${o.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="lg:col-span-7 rounded-lg border border-outline-variant bg-surface-lowest p-6 space-y-4">
          <div>
            <h2 className="font-headline text-base font-bold text-on-surface">
              Evolución de visitantes por semana
            </h2>
            <p className="text-xs text-on-surface-variant">Últimas 6 semanas · {month}</p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_TREND_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9E2D5" />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#434840' }} />
                <YAxis tick={{ fontSize: 11, fill: '#747970' }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #C3C8BE', fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="visitantes"
                  stroke="#334B2F"
                  strokeWidth={2.5}
                  fill="#DFE4D9"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      {/* Comparison & Monthly Evolution */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <article className="lg:col-span-6 rounded-lg border border-outline-variant bg-surface-lowest p-6 space-y-4">
          <div>
            <h2 className="font-headline text-base font-bold text-on-surface">
              Comparación de visitas entre atractivos
            </h2>
            <p className="text-xs text-on-surface-variant">Distribución estimada · {season}</p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={visitsComparison}
                layout="vertical"
                margin={{ top: 0, right: 20, left: 20, bottom: 0 }}
              >
                <XAxis type="number" tick={{ fontSize: 11, fill: '#747970' }} />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12, fill: '#1E1B14' }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #C3C8BE', fontSize: 12 }} />
                <Bar dataKey="visitas" fill="#994626" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="lg:col-span-6 rounded-lg border border-outline-variant bg-surface-lowest p-6 space-y-4">
          <div>
            <h2 className="font-headline text-base font-bold text-on-surface">Evolución mensual</h2>
            <p className="text-xs text-on-surface-variant">Visitantes por mes (2.° semestre 2026)</p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_EVOLUTION_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9E2D5" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#434840' }} />
                <YAxis tick={{ fontSize: 11, fill: '#747970' }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #C3C8BE', fontSize: 12 }} />
                <Bar dataKey="visitantes" fill="#144C53" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      {/* Categories & Map */}
      <section className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {INQUIRY_CATEGORIES_DATA.map((cat) => (
            <div key={cat.name} className="rounded-lg border border-outline-variant bg-surface-lowest p-4 space-y-2">
              <p className="text-xs text-on-surface-variant">{cat.name}</p>
              <p className="font-headline text-2xl font-bold tabular-nums" style={{ color: cat.color }}>
                {cat.pct}%
              </p>
              <div className="h-1.5 rounded-full bg-surface-container overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${cat.pct}%`, backgroundColor: cat.color }} />
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <h2 className="font-headline text-xl font-bold text-on-surface">
            Mapa con puntos de interés turístico
          </h2>
          <Route40Map attractions={state.attractions} compact />
        </div>
      </section>

      {/* Monthly Report Modal */}
      {reportModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setReportModal(false)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl border border-outline-variant bg-surface-lowest p-6 space-y-5 shadow-xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-secondary">{month} · {season}</p>
                <h2 className="font-headline text-xl font-bold text-on-surface">
                  Informe Mensual de Actividad Turística
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReportModal(false)}
                className="w-8 h-8 rounded-full bg-surface-low flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-md bg-surface-low border border-outline-variant p-4 space-y-2 text-sm">
              <p>
                <strong>Total visitantes registrados:</strong>{' '}
                <span className="tabular-nums">{state.visitorsRegistered.toLocaleString('es-AR')}</span>
              </p>
              <p>
                <strong>Ocupación promedio de campings:</strong>{' '}
                <span className="tabular-nums">{avgOccupancy}%</span>
              </p>
              <p>
                <strong>Atractivo más visitado:</strong> Andolucas (520 visitas estimadas)
              </p>
              <p>
                <strong>Reclamos solucionados:</strong>{' '}
                <span className="tabular-nums">{resolvedClaims} de {state.claims.length}</span>
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportModal(false)}
                className="px-4 py-2 rounded-md border border-outline-variant text-sm font-medium"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-on-primary text-sm font-semibold"
              >
                <Download className="w-4 h-4" />
                <span>Descargar CSV</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
