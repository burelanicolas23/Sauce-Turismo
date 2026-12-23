'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ChevronRight } from 'lucide-react';

const NAV_LINKS = [
  { href: '/#atractivos', label: 'Atractivos' },
  { href: '/emprendedores', label: 'Emprendedores' },
  { href: '/#eventos', label: 'Eventos' },
  { href: '/asistente', label: 'Sauces te guía' },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <Link
          href="/"
          className="font-headline text-lg font-bold tracking-tight text-primary whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-sm"
        >
          Sauces Turismo
        </Link>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const active =
              link.href !== '/#atractivos' &&
              link.href !== '/#eventos' &&
              pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-primary ${
                  active
                    ? 'text-primary underline underline-offset-8 decoration-2 decoration-primary'
                    : link.href === '/asistente'
                    ? 'text-secondary hover:text-primary'
                    : 'text-on-surface-variant'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile drawer button */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-md bg-primary text-on-primary hover:bg-primary-container transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Panel municipal
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-outline-variant bg-surface-low text-on-surface hover:bg-surface-container transition-colors"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          aria-label="Menú móvil"
          className="md:hidden border-t border-outline-variant bg-surface-low px-4 py-3"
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
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between px-3 py-3 rounded-md text-sm font-medium text-on-surface hover:bg-surface-lowest"
                >
                  {link.label} <ChevronRight className="w-4 h-4 text-on-surface-variant" />
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center px-4 py-3 rounded-md bg-primary text-on-primary text-sm font-semibold"
              >
                Panel municipal
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
