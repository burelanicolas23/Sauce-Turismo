'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Mountain,
  Images,
  Tent,
  Store,
  CalendarDays,
  Wrench,
  BarChart3,
  Bot,
  ExternalLink,
  Bell,
  Menu,
  X,
  RotateCcw,
} from 'lucide-react';
import { useSauces } from './SaucesProvider';

const NAV_ITEMS = [
  { href: '/admin', label: 'Inicio', icon: LayoutDashboard, exact: true },
  { href: '/admin/galeria', label: 'Galería de atractivos', icon: Images },
  { href: '/admin/campings', label: 'Campings y balnearios', icon: Tent },
  { href: '/admin/emprendedores', label: 'Emprendedores', icon: Store },
  { href: '/admin/eventos', label: 'Eventos y festivales', icon: CalendarDays },
  { href: '/admin/reclamos', label: 'Reclamos y mantenimiento', icon: Wrench, badgeKey: 'claims' as const },
  { href: '/admin/estadisticas', label: 'Estadísticas y reportes', icon: BarChart3 },
  { href: '/admin/asistente', label: 'Asistente virtual', icon: Bot, badgeKey: 'unanswered' as const },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, resetDemoData } = useSauces();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const activeClaimsCount = state.claims.filter((c) => c.status !== 'Solucionado').length;
  const pendingQueriesCount = state.unansweredQueries.filter((q) => q.status === 'Pendiente').length;

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  }

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div>
        <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between gap-3">
          <Link href="/admin" className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Mountain className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block font-headline text-sm font-bold text-primary leading-tight truncate">
                SAUCES
              </span>
              <span className="block text-xs text-secondary leading-tight truncate">
                Gestión Municipal
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Cerrar menú"
            className="lg:hidden w-8 h-8 rounded-md flex items-center justify-center text-on-surface-variant hover:bg-surface-low"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav aria-label="Menú de administración" className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            const badge =
              item.badgeKey === 'claims'
                ? activeClaimsCount
                : item.badgeKey === 'unanswered'
                ? pendingQueriesCount
                : 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface hover:bg-surface-low'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-on-primary' : item.badgeKey === 'claims' ? 'text-secondary' : 'text-primary'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {badge > 0 && (
                  <span
                    className={`text-xs font-mono font-semibold tabular-nums px-1.5 py-0.5 rounded-sm ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-secondary-container text-on-secondary-container'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-outline-variant space-y-2">
        <Link
          href="/"
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-md border border-outline-variant bg-surface-low text-sm font-medium text-primary hover:bg-surface-container transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          <span>Ver portal público</span>
        </Link>
        <button
          type="button"
          onClick={resetDemoData}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs text-on-surface-variant hover:text-on-surface hover:bg-surface-low transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restablecer datos demo</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-on-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-surface-lowest border-r border-outline-variant sticky top-0 h-screen overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/40"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-64 max-w-[82vw] h-full bg-surface-lowest border-r border-outline-variant overflow-y-auto"
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Container */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-surface-lowest border-b border-outline-variant px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú lateral"
              className="lg:hidden w-10 h-10 rounded-md border border-outline-variant bg-surface-low flex items-center justify-center shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="font-headline text-base sm:text-lg font-bold text-on-surface leading-tight truncate">
                Panel Municipal · Área de Turismo
              </p>
              <p className="text-xs text-on-surface-variant truncate hidden sm:block">
                Municipalidad de San Blas de los Sauces, La Rioja · Datos de demostración
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notificaciones municipales"
                className="relative w-10 h-10 rounded-full border border-outline-variant bg-surface-low flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-secondary text-on-secondary text-[11px] font-semibold flex items-center justify-center tabular-nums">
                  3
                </span>
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-lg border border-outline-variant bg-surface-lowest shadow-lg p-4 z-50 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="font-headline text-sm font-bold text-on-surface">
                      Notificaciones (Demo)
                    </p>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-primary font-semibold"
                    >
                      Cerrar
                    </button>
                  </div>
                  <ul className="space-y-2 text-xs text-on-surface-variant">
                    <li className="p-2.5 rounded-md bg-surface-low">
                      {state.entrepreneurs.filter((e) => e.status === 'Pendiente').length} solicitudes de emprendedores pendientes de revisión.
                    </li>
                    <li className="p-2.5 rounded-md bg-surface-low">
                      {activeClaimsCount} reclamos activos asignados a cuadrillas municipales.
                    </li>
                    <li className="p-2.5 rounded-md bg-surface-low">
                      {pendingQueriesCount} consultas derivadas desde Sauces te guía esperan respuesta oficial.
                    </li>
                  </ul>
                </div>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-outline-variant">
              <div className="w-9 h-9 rounded-full bg-primary text-on-primary text-xs font-bold flex items-center justify-center">
                LM
              </div>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-on-surface">Laura Morales</p>
                <p className="text-xs text-on-surface-variant">Oficina de Turismo</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1320px] w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
