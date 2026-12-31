'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ChevronRight } from 'lucide-react';

const NAV_LINKS = [
  { href: '/#atractivos', label: 'Descubrir' },
  { href: '/#atractivos', label: 'Experiencias' },
  { href: '/emprendedores', label: 'Alojamientos y gastronomía' },
  { href: '/#eventos', label: 'Agenda' },
  { href: '/#mapa', label: 'Información útil' },
  { href: '#', label: 'Sauces te guía (Próximamente)', disabled: true },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lockedToast, setLockedToast] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
      {lockedToast && (
        <div className="bg-secondary text-on-secondary px-4 py-2 text-center text-xs font-semibold">
          El asistente «Sauces te guía» estará disponible próximamente. ¡El código permanece guardado para futuras actualizaciones!
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-element brand wordmark */}
        <Link
          href="/"
          className="font-headline text-sm sm:text-base font-bold tracking-tight text-primary whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-sm"
        >
          Sauces Experience <span className="font-normal text-xs text-secondary hidden sm:inline">— Destination Explorer</span>
        </Link>

        {/* Zone 2: Concise single-line nav links */}
        <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((link, idx) => {
            const active = pathname.startsWith(link.href) && link.href !== '/#atractivos';
            if (link.disabled) {
              return (
                <button
                  key={`${link.href}-${idx}`}
                  type="button"
                  onClick={() => {
                    setLockedToast(true);
                    setTimeout(() => setLockedToast(false), 4000);
                  }}
                  className="text-xs xl:text-sm font-medium text-on-surface-variant/60 cursor-pointer hover:text-on-surface-variant whitespace-nowrap shrink-0 transition-colors"
                  title="Próximamente disponible"
                >
                  {link.label}
                </button>
              );
            }
            return (
              <Link
                key={`${link.href}-${idx}`}
                href={link.href}
                className={`text-xs xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-primary ${
                  active
                    ? 'text-primary underline underline-offset-8 decoration-2 decoration-primary'
                    : 'text-on-surface-variant'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Primary action + mobile drawer button */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/#atractivos"
            className="inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-semibold rounded-md bg-primary text-on-primary hover:bg-primary-container transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Planificá tu visita
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-outline-variant bg-surface-low text-on-surface hover:bg-surface-container transition-colors"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          aria-label="Menú móvil"
          className="lg:hidden border-t border-outline-variant bg-surface-low px-4 py-3"
        >
          <ul className="flex flex-col gap-1">
            <li>
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between px-3 py-3 rounded-md bg-surface-lowest text-sm font-semibold text-primary"
              >
                Inicio <ChevronRight className="w-4 h-4" />
              </Link>
            </li>
            {NAV_LINKS.map((link, idx) => {
              if (link.disabled) {
                return (
                  <li key={`mob-${link.href}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        setLockedToast(true);
                        setTimeout(() => setLockedToast(false), 4000);
                      }}
                      className="w-full flex items-center justify-between px-3 py-3 rounded-md text-sm font-medium text-on-surface-variant/60 hover:bg-surface-lowest text-left"
                    >
                      {link.label} <span className="text-xs text-secondary font-semibold">Próx.</span>
                    </button>
                  </li>
                );
              }
              return (
                <li key={`mob-${link.href}-${idx}`}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between px-3 py-3 rounded-md text-sm font-medium text-on-surface hover:bg-surface-lowest"
                  >
                    {link.label} <ChevronRight className="w-4 h-4 text-on-surface-variant" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
