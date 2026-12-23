'use client';

import { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, MapPin, Phone, MessageCircle, X, Navigation, RotateCcw } from 'lucide-react';
import { PublicHeader } from '@/components/PublicHeader';
import { PublicFooter } from '@/components/PublicFooter';
import { useSauces } from '@/components/SaucesProvider';
import { LOCALITIES, ENTREPRENEUR_CATEGORIES } from '@/lib/data';
import type { Entrepreneur } from '@/lib/types';

const CATEGORY_TONES: Record<string, string> = {
  Alojamientos: 'bg-surface-variant text-primary',
  Gastronomía: 'bg-secondary-container text-on-secondary-container',
  Artesanías: 'bg-secondary-container text-on-secondary-container',
  'Productos regionales': 'bg-surface-variant text-primary',
  Transporte: 'bg-tertiary-container text-on-tertiary-container',
  'Guías turísticos': 'bg-tertiary-container text-on-tertiary-container',
  'Servicios generales': 'bg-surface-container text-on-surface',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
}

function EmprendedoresContent() {
  const { state } = useSauces();
  const searchParams = useSearchParams();
  const initialCat = searchParams.get('categoria') || 'Todas';

  const [query, setQuery] = useState('');
  const [locality, setLocality] = useState('Todas');
  const [category, setCategory] = useState(initialCat);
  const [selectedMap, setSelectedMap] = useState<Entrepreneur | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.entrepreneurs.filter((e) => {
      if (e.status !== 'Habilitado') return false;
      if (locality !== 'Todas' && e.locality !== locality) return false;
      if (category !== 'Todas' && e.category !== category) return false;
      if (q && !`${e.name} ${e.description} ${e.category} ${e.locality}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [state.entrepreneurs, query, locality, category]);

  function clearFilters() {
    setQuery('');
    setLocality('Todas');
    setCategory('Todas');
  }

  return (
    <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-semibold text-secondary">Consumo local · Perfiles de ejemplo</p>
        <h1 className="font-headline text-3xl sm:text-4xl font-bold text-on-surface tracking-tight">
          Emprendedores y Servicios
        </h1>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Conectá de forma directa con habitantes y comerciantes de San Blas de los Sauces. Todos los perfiles mostrados son ficticios a modo de demostración.
        </p>
      </div>

      {/* Filters */}
      <section className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar emprendimiento o servicio..."
              className="w-full pl-10 pr-4 py-2.5 rounded-md border border-outline-variant bg-surface-low text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-5">
            <select
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              aria-label="Filtrar por localidad"
              className="w-full px-3.5 py-2.5 rounded-md border border-outline-variant bg-surface-low text-sm text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="Todas">Todas las localidades</option>
              {LOCALITIES.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Interactive Category Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {['Todas', ...ENTREPRENEUR_CATEGORIES].map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-low text-on-surface-variant border border-outline-variant hover:border-primary hover:text-primary'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-outline-variant/60 text-xs text-on-surface-variant">
          <span className="tabular-nums">
            Mostrando <strong className="text-on-surface">{visible.length}</strong> perfiles habilitados (ejemplo)
          </span>
          {(query || locality !== 'Todas' || category !== 'Todas') && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-primary font-semibold hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Limpiar filtros
            </button>
          )}
        </div>
      </section>

      {/* Cards Grid */}
      {visible.length === 0 ? (
        <div className="rounded-lg border border-outline-variant bg-surface-lowest py-16 px-6 text-center space-y-3">
          <h2 className="font-headline text-xl font-bold text-on-surface">
            No encontramos emprendimientos con esos filtros
          </h2>
          <p className="text-sm text-on-surface-variant">
            Probá quitando la búsqueda o seleccionando otra localidad.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-on-primary text-sm font-semibold"
          >
            Ver todos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {visible.map((emp) => (
            <article
              key={emp.id}
              className="h-full rounded-lg border border-outline-variant bg-surface-lowest p-6 flex flex-col justify-between gap-5 hover:border-primary/60 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-12 h-12 rounded-md flex items-center justify-center font-headline text-base font-bold shrink-0 ${
                      CATEGORY_TONES[emp.category] || 'bg-surface-variant text-primary'
                    }`}
                  >
                    {getInitials(emp.name)}
                  </div>
                  <div className="text-right text-xs text-on-surface-variant">
                    <p className="font-semibold text-secondary">{emp.category}</p>
                    <p>{emp.locality}</p>
                  </div>
                </div>

                <div>
                  <h2 className="font-headline text-lg font-bold text-on-surface">{emp.name}</h2>
                  <p className="text-xs text-on-surface-variant">Titular: {emp.owner}</p>
                </div>

                <p className="text-sm text-on-surface-variant leading-relaxed">{emp.description}</p>

                <div className="space-y-1.5 text-xs text-on-surface-variant pt-1">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>{emp.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="tabular-nums">{emp.phone} (Ejemplo)</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-outline-variant/60 flex flex-col gap-2">
                <a
                  href={`https://wa.me/${emp.whatsapp}?text=${encodeURIComponent(
                    `Hola! Vi ${emp.name} en Sauces Turismo Digital y quisiera consultar información.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Consultar por WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedMap(emp)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-outline-variant bg-surface-low text-on-surface text-xs font-semibold hover:bg-surface-container transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-secondary" />
                  <span>Ver ubicación en el mapa</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Location Modal */}
      {selectedMap && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedMap(null)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-secondary">{selectedMap.category}</p>
                <h3 className="font-headline text-xl font-bold text-on-surface">{selectedMap.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMap(null)}
                aria-label="Cerrar"
                className="w-8 h-8 rounded-full bg-surface-low flex items-center justify-center text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-md bg-surface-low border border-outline-variant p-4 space-y-1.5 text-sm">
              <p className="font-medium text-on-surface">{selectedMap.address}</p>
              <p className="text-xs font-mono text-tertiary tabular-nums">
                Coordenadas (Demo): {selectedMap.coordinates}
              </p>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${selectedMap.address}, La Rioja, Argentina`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold"
            >
              <Navigation className="w-4 h-4" />
              <span>Abrir en Google Maps</span>
            </a>
          </div>
        </div>
      )}
    </main>
  );
}

export default function EmprendedoresPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicHeader />
      <Suspense
        fallback={
          <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-16 text-sm text-on-surface-variant">
            Cargando directorio...
          </div>
        }
      >
        <EmprendedoresContent />
      </Suspense>
      <PublicFooter />
    </div>
  );
}
