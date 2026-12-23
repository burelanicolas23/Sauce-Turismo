'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Users,
  MessageSquare,
  Store,
  Tent,
  CalendarDays,
  AlertTriangle,
  Download,
  UserPlus,
  Megaphone,
  Clock,
  Accessibility,
  Waves,
  FileEdit,
  X,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { useSauces } from '@/components/SaucesProvider';
import {
  WEEKLY_VISITORS_DATA,
  INQUIRY_CHANNELS_DATA,
  INQUIRY_CATEGORIES_DATA,
} from '@/lib/data';

export default function AdminDashboardPage() {
  const { state, registerVisitor, addNotice } = useSauces();
  const [visitorModal, setVisitorModal] = useState(false);
  const [visitorCount, setVisitorCount] = useState(1);
  const [visitorSite, setVisitorSite] = useState('Camping de Andolucas');

  const [noticeModal, setNoticeModal] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeDesc, setNoticeDesc] = useState('');
  const [noticeIcon, setNoticeIcon] = useState<'schedule' | 'accessible' | 'water' | 'info'>('info');
  const [toast, setToast] = useState<string | null>(null);

  const activeCampings = state.campings.filter((c) => c.status === 'Habilitado').length;
  const activeClaims = state.claims.filter((c) => c.status !== 'Solucionado').length;
  const enabledEntrepreneurs = state.entrepreneurs.filter((e) => e.status === 'Habilitado').length;

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  function handleExportCsv() {
    const rows = [
      ['Indicador', 'Valor', 'Detalle'],
      ['Visitantes registrados', String(state.visitorsRegistered), 'Acumulado demostrativo'],
      ['Consultas turísticas', String(state.inquiriesCount), 'Oficina, WhatsApp y Portal'],
      ['Emprendedores habilitados', String(enabledEntrepreneurs), `Total cargados: ${state.entrepreneurs.length}`],
      ['Campings habilitados', String(activeCampings), `Total predios: ${state.campings.length}`],
      ['Eventos en agenda', String(state.events.length), 'Temporada verano'],
      ['Reclamos pendientes/en proceso', String(activeClaims), `Total reclamos: ${state.claims.length}`],
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reporte-sauces-turismo.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Reporte CSV descargado.');
  }

  function handleVisitorSubmit(e: React.FormEvent) {
    e.preventDefault();
    registerVisitor(Math.max(1, visitorCount), visitorSite);
    setVisitorModal(false);
    setVisitorCount(1);
    showToast(`Se registraron ${visitorCount} visitantes en ${visitorSite}.`);
  }

  function handleNoticeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeDesc.trim()) return;
    addNotice({
      title: noticeTitle.trim(),
      description: noticeDesc.trim(),
      icon: noticeIcon,
    });
    setNoticeTitle('');
    setNoticeDesc('');
    setNoticeModal(false);
    showToast('Nuevo aviso publicado en el panel.');
  }

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
            Resumen general de hoy
          </h1>
          <p className="text-sm text-on-surface-variant">
            Indicadores principales y cargas rápidas de la Oficina de Turismo Municipal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-outline-variant bg-surface-lowest text-sm font-semibold text-primary hover:bg-surface-low transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Exportar reporte</span>
          </button>
          <button
            type="button"
            onClick={() => setVisitorModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>Registrar visitante</span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-md border border-primary/30 bg-surface-variant px-4 py-2.5 flex items-center gap-2 text-sm text-primary font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 6 KPI Cards */}
      <section aria-label="Indicadores principales" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <article className="rounded-lg border border-outline-variant bg-surface-lowest p-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-on-surface-variant">Visitantes registrados</p>
            <p className="font-headline text-3xl font-bold text-on-surface tabular-nums">
              {state.visitorsRegistered.toLocaleString('es-AR')}
            </p>
            <p className="text-xs font-medium text-primary">+14% esta semana (Demo)</p>
          </div>
          <span className="w-10 h-10 rounded-md bg-surface-variant text-primary flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </span>
        </article>

        <article className="rounded-lg border border-outline-variant bg-surface-lowest p-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-on-surface-variant">Consultas turísticas</p>
            <p className="font-headline text-3xl font-bold text-on-surface tabular-nums">
              {state.inquiriesCount.toLocaleString('es-AR')}
            </p>
            <p className="text-xs font-medium text-tertiary">Oficina, WhatsApp y portal</p>
          </div>
          <span className="w-10 h-10 rounded-md bg-tertiary-container text-on-tertiary-container flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </span>
        </article>

        <Link
          href="/admin/emprendedores"
          className="rounded-lg border border-outline-variant bg-surface-lowest p-5 flex items-start justify-between gap-4 hover:border-primary transition-colors"
        >
          <div className="space-y-1">
            <p className="text-xs text-on-surface-variant">Emprendedores activos</p>
            <p className="font-headline text-3xl font-bold text-on-surface tabular-nums">
              {enabledEntrepreneurs}
            </p>
            <p className="text-xs font-medium text-primary">
              {state.entrepreneurs.filter((e) => e.status === 'Pendiente').length} pendientes de revisión
            </p>
          </div>
          <span className="w-10 h-10 rounded-md bg-surface-variant text-primary flex items-center justify-center shrink-0">
            <Store className="w-5 h-5" />
          </span>
        </Link>

        <Link
          href="/admin/campings"
          className="rounded-lg border border-outline-variant bg-surface-lowest p-5 flex items-start justify-between gap-4 hover:border-primary transition-colors"
        >
          <div className="space-y-1">
            <p className="text-xs text-on-surface-variant">Campings habilitados</p>
            <p className="font-headline text-3xl font-bold text-on-surface tabular-nums">
              {activeCampings} / {state.campings.length}
            </p>
            <p className="text-xs font-medium text-primary">Control operativo diario</p>
          </div>
          <span className="w-10 h-10 rounded-md bg-surface-variant text-primary flex items-center justify-center shrink-0">
            <Tent className="w-5 h-5" />
          </span>
        </Link>

        <Link
          href="/admin/eventos"
          className="rounded-lg border border-outline-variant bg-surface-lowest p-5 flex items-start justify-between gap-4 hover:border-primary transition-colors"
        >
          <div className="space-y-1">
            <p className="text-xs text-on-surface-variant">Eventos en agenda</p>
            <p className="font-headline text-3xl font-bold text-on-surface tabular-nums">
              {state.events.length}
            </p>
            <p className="text-xs font-medium text-on-surface-variant">Temporada Enero 2027</p>
          </div>
          <span className="w-10 h-10 rounded-md bg-tertiary-container text-on-tertiary-container flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5" />
          </span>
        </Link>

        <Link
          href="/admin/reclamos"
          className="rounded-lg border border-outline-variant bg-surface-lowest p-5 flex items-start justify-between gap-4 hover:border-secondary transition-colors"
        >
          <div className="space-y-1">
            <p className="text-xs text-on-surface-variant">Reclamos activos</p>
            <p className="font-headline text-3xl font-bold text-secondary tabular-nums">
              {activeClaims}
            </p>
            <p className="text-xs font-medium text-secondary">Requieren seguimiento</p>
          </div>
          <span className="w-10 h-10 rounded-md bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </span>
        </Link>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Visitors Bar Chart */}
        <article className="lg:col-span-5 rounded-lg border border-outline-variant bg-surface-lowest p-6 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-headline text-base font-bold text-on-surface">Visitantes por semana</h2>
              <p className="text-xs text-on-surface-variant">Últimos 7 días · Datos de demostración</p>
            </div>
            <span className="font-mono text-xs font-semibold text-primary tabular-nums">Total: 412</span>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_VISITORS_DATA} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#434840' }} axisLine={{ stroke: '#C3C8BE' }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#747970' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: '#F4EDE1' }}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #C3C8BE',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="visitantes" radius={[6, 6, 0, 0]}>
                  {WEEKLY_VISITORS_DATA.map((entry, idx) => (
                    <Cell
                      key={entry.day}
                      fill={idx >= 5 ? '#994626' : idx === 4 ? '#334B2F' : '#4A6345'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Activities Progress Bars */}
        <article className="lg:col-span-4 rounded-lg border border-outline-variant bg-surface-lowest p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-base font-bold text-on-surface">Actividades turísticas</h2>
            <p className="text-xs text-on-surface-variant">Preferencias registradas (Demo)</p>
          </div>
          <div className="space-y-4">
            {INQUIRY_CATEGORIES_DATA.map((item) => (
              <div key={item.name} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-on-surface">{item.name}</span>
                  <span className="font-mono text-xs font-semibold tabular-nums" style={{ color: item.color }}>
                    {item.pct}%
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-container overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>

        {/* Donut Chart */}
        <article className="lg:col-span-3 rounded-lg border border-outline-variant bg-surface-lowest p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-base font-bold text-on-surface">Consultas recibidas</h2>
            <p className="text-xs text-on-surface-variant">Por canal de atención</p>
          </div>
          <div className="h-36 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={INQUIRY_CHANNELS_DATA}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={36}
                  outerRadius={54}
                  paddingAngle={2}
                >
                  {INQUIRY_CHANNELS_DATA.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #C3C8BE', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="font-headline text-lg font-bold text-on-surface tabular-nums">
                {state.inquiriesCount}
              </span>
            </div>
          </div>
          <ul className="space-y-1.5 text-xs">
            {INQUIRY_CHANNELS_DATA.map((ch) => (
              <li key={ch.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-on-surface">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ch.color }} />
                  {ch.name}
                </span>
                <span className="font-mono font-semibold tabular-nums">{ch.value}%</span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      {/* Activity & Notices */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <article className="lg:col-span-7 rounded-lg border border-outline-variant bg-surface-lowest p-6 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h2 className="font-headline text-lg font-bold text-on-surface">Actividad reciente del equipo</h2>
              <p className="text-xs text-on-surface-variant">Acciones registradas por el área municipal</p>
            </div>
            <span className="text-xs font-semibold text-primary">Hoy</span>
          </div>
          <ul className="divide-y divide-outline-variant">
            {state.activities.slice(0, 6).map((act) => (
              <li key={act.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                      act.tone === 'terracotta'
                        ? 'bg-secondary-container text-on-secondary-container'
                        : act.tone === 'river'
                        ? 'bg-tertiary-container text-on-tertiary-container'
                        : 'bg-surface-variant text-primary'
                    }`}
                  >
                    {act.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm text-on-surface">
                      <strong>{act.actor}</strong> {act.action}
                    </p>
                    <p className="text-xs text-on-surface-variant">{act.section}</p>
                  </div>
                </div>
                <span className="font-mono text-xs text-on-surface-variant whitespace-nowrap shrink-0 tabular-nums">
                  {act.time}
                </span>
              </li>
            ))}
          </ul>
        </article>

        <article className="lg:col-span-5 rounded-lg border border-outline-variant bg-surface-low p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-lg font-bold text-on-surface">Avisos importantes</h2>
              <Megaphone className="w-5 h-5 text-secondary" />
            </div>

            <div className="space-y-3">
              {state.notices.slice(0, 4).map((notice) => (
                <div
                  key={notice.id}
                  className="rounded-md border border-outline-variant bg-surface-lowest p-4 flex items-start gap-3"
                >
                  {notice.icon === 'schedule' ? (
                    <Clock className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                  ) : notice.icon === 'accessible' ? (
                    <Accessibility className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  ) : notice.icon === 'water' ? (
                    <Waves className="w-4 h-4 text-tertiary shrink-0 mt-0.5" />
                  ) : (
                    <Megaphone className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-sm font-semibold text-on-surface">{notice.title}</p>
                    <p className="text-xs text-on-surface-variant leading-relaxed">{notice.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setNoticeModal(true)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-secondary text-on-secondary text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <FileEdit className="w-4 h-4" />
            <span>Publicar nuevo aviso</span>
          </button>
        </article>
      </section>

      {/* Register Visitor Modal */}
      {visitorModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setVisitorModal(false)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleVisitorSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold text-on-surface">Registrar visitantes</h2>
              <button
                type="button"
                onClick={() => setVisitorModal(false)}
                className="w-8 h-8 rounded-full bg-surface-low flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <label className="block space-y-1 text-sm">
                <span className="font-medium text-on-surface">Espacio turístico</span>
                <select
                  value={visitorSite}
                  onChange={(e) => setVisitorSite(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-md border border-outline-variant bg-surface-low text-sm"
                >
                  <option value="Camping de Andolucas">Camping de Andolucas</option>
                  <option value="Espacio recreativo La Olla">Espacio recreativo La Olla</option>
                  <option value="Sitio Arqueológico de Hualco">Sitio Arqueológico de Hualco</option>
                  <option value="Oficina de Turismo Municipal">Oficina de Turismo Municipal</option>
                </select>
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium text-on-surface">Cantidad de personas</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={visitorCount}
                  onChange={(e) => setVisitorCount(Number(e.target.value) || 1)}
                  className="w-full px-3 py-2.5 rounded-md border border-outline-variant bg-surface-low text-sm tabular-nums"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setVisitorModal(false)}
                className="px-4 py-2 rounded-md border border-outline-variant text-sm font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-primary text-on-primary text-sm font-semibold"
              >
                Guardar registro
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Publish Notice Modal */}
      {noticeModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setNoticeModal(false)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleNoticeSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold text-on-surface">Publicar nuevo aviso</h2>
              <button
                type="button"
                onClick={() => setNoticeModal(false)}
                className="w-8 h-8 rounded-full bg-surface-low flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <label className="block space-y-1 text-sm">
                <span className="font-medium text-on-surface">Título</span>
                <input
                  required
                  type="text"
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="Ej: Estado del camino a Hualco"
                  className="w-full px-3 py-2.5 rounded-md border border-outline-variant bg-surface-low text-sm"
                />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium text-on-surface">Descripción</span>
                <textarea
                  required
                  rows={3}
                  value={noticeDesc}
                  onChange={(e) => setNoticeDesc(e.target.value)}
                  placeholder="Detalle breve para el equipo municipal..."
                  className="w-full px-3 py-2.5 rounded-md border border-outline-variant bg-surface-low text-sm"
                />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium text-on-surface">Categoría</span>
                <select
                  value={noticeIcon}
                  onChange={(e) => setNoticeIcon(e.target.value as 'schedule' | 'accessible' | 'water' | 'info')}
                  className="w-full px-3 py-2.5 rounded-md border border-outline-variant bg-surface-low text-sm"
                >
                  <option value="info">Aviso general</option>
                  <option value="schedule">Horarios y tarifas</option>
                  <option value="water">Caudal y clima</option>
                  <option value="accessible">Accesibilidad</option>
                </select>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNoticeModal(false)}
                className="px-4 py-2 rounded-md border border-outline-variant text-sm font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-secondary text-on-secondary text-sm font-semibold"
              >
                Publicar aviso
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
