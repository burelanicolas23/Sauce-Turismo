'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Compass,
  Search,
  Trees,
  Landmark,
  Mountain,
  UtensilsCrossed,
  Calendar,
  MapPin,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  X,
  Clock,
} from 'lucide-react';
import { useSauces } from './SaucesProvider';

const INTENT_CATEGORIES = [
  { id: 'Naturaleza', label: 'Naturaleza y ríos', icon: Trees, desc: 'Quebradas y pozones de agua' },
  { id: 'Historia', label: 'Historia y cultura', icon: Landmark, desc: 'Sitio arqueológico de Hualco' },
  { id: 'Aventura', label: 'Aventura y trekking', icon: Mountain, desc: 'Cascadas y senderos serranos' },
  { id: 'Gastronomia', label: 'Gastronomía y regionales', icon: UtensilsCrossed, desc: 'Comida riojana y artesanías' },
];

export function VisitorJourney() {
  const { state } = useSauces();
  const [selectedIntent, setSelectedIntent] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Planner state
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [duration, setDuration] = useState('2 días (Fin de semana)');
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(['andolucas', 'hualco']);
  const [itinerarySummary, setItinerarySummary] = useState(false);

  const filteredAttractions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.attractions.filter((a) => {
      if (selectedIntent) {
        if (selectedIntent === 'Naturaleza' && !a.category.toLowerCase().includes('quebrada') && !a.category.toLowerCase().includes('olla')) return false;
        if (selectedIntent === 'Historia' && !a.category.toLowerCase().includes('cultura') && !a.name.toLowerCase().includes('hualco')) return false;
        if (selectedIntent === 'Aventura' && !a.category.toLowerCase().includes('senderismo') && !a.category.toLowerCase().includes('cascada')) return false;
        if (selectedIntent === 'Gastronomia' && !a.category.toLowerCase().includes('ruta')) return false;
      }
      if (q) {
        const matchesText = `${a.name} ${a.summary} ${a.description} ${a.locality} ${a.category}`.toLowerCase().includes(q);
        if (!matchesText) return false;
      }
      return true;
    });
  }, [state.attractions, selectedIntent, searchQuery]);

  const togglePlannerSlug = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  return (
    <div className="space-y-12">
      {/* Intent Selector & Smart Search Box */}
      <div className="rounded-2xl border border-outline-variant bg-surface-lowest p-6 sm:p-8 shadow-sm space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Planificador interactivo de visita</span>
          </span>
          <h2 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
            ¿Qué querés hacer en San Blas de los Sauces?
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant">
            Explorá por categoría de interés o escribí tu consulta en el buscador inteligente.
          </p>
        </div>

        {/* Smart Search Bar */}
        <div className="max-w-xl mx-auto relative">
          <Search className="w-5 h-5 text-on-surface-variant absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSelectedIntent(null);
            }}
            placeholder="Ej: «Quiero conocer lugares con agua», «historia», «ruta 40»..."
            className="w-full pl-12 pr-4 py-3.5 rounded-full border border-outline-variant bg-surface-low text-sm sm:text-base text-on-surface focus:border-primary focus:outline-none shadow-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Intent Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {INTENT_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = selectedIntent === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedIntent(active ? null : cat.id);
                  setSearchQuery('');
                }}
                className={`p-5 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 ${
                  active
                    ? 'border-primary bg-primary text-on-primary shadow-md'
                    : 'border-outline-variant bg-surface-low hover:border-primary/60 text-on-surface'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`w-10 h-10 rounded-lg flex items-center justify-center ${active ? 'bg-white/20 text-white' : 'bg-surface-variant text-primary'}`}>
                    <Icon className="w-5 h-5" />
                  </span>
                  {active && <CheckCircle2 className="w-5 h-5 text-white" />}
                </div>
                <div>
                  <h3 className="font-headline font-bold text-base">{cat.label}</h3>
                  <p className={`text-xs mt-0.5 ${active ? 'text-white/80' : 'text-on-surface-variant'}`}>
                    {cat.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-outline-variant/60 flex-wrap gap-4">
          <span className="text-xs text-on-surface-variant">
            Mostrando <strong className="text-on-surface">{filteredAttractions.length}</strong> atractivos filtrados
          </span>
          <button
            type="button"
            onClick={() => setPlannerOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-secondary text-on-secondary text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            <Calendar className="w-4 h-4" />
            <span>Armar planificador de recorrido</span>
          </button>
        </div>
      </div>

      {/* Filtered Results Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-headline text-xl font-bold text-on-surface">
            Resultados filtrados para tu visita
          </h3>
          {(selectedIntent || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedIntent(null);
                setSearchQuery('');
              }}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Ver todos los destinos
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {filteredAttractions.map((attr) => (
            <article
              key={attr.slug}
              className="h-full rounded-lg border border-outline-variant bg-surface-lowest overflow-hidden flex flex-col justify-between transition-colors hover:border-primary/60"
            >
              <div>
                <div className="aspect-video w-full overflow-hidden bg-surface-container relative">
                  <img
                    src={attr.heroImage}
                    alt={attr.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 right-3">
                    <button
                      type="button"
                      onClick={() => togglePlannerSlug(attr.slug)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm transition-colors ${
                        selectedSlugs.includes(attr.slug)
                          ? 'bg-primary text-on-primary'
                          : 'bg-white/90 text-on-surface hover:bg-white'
                      }`}
                    >
                      {selectedSlugs.includes(attr.slug) ? '✓ En planificador' : '+ Agregar a plan'}
                    </button>
                  </div>
                </div>
                <div className="p-6 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                    <span className="font-semibold text-secondary">{attr.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-primary font-medium">{attr.status}</span>
                  </div>
                  <h4 className="font-headline text-xl font-bold text-on-surface">{attr.name}</h4>
                  <p className="text-sm text-on-surface-variant leading-relaxed">{attr.summary}</p>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2 flex items-center gap-2">
                <Link
                  href={`/atractivos/${attr.slug}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors"
                >
                  <span>Ver ficha completa</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Planner Modal / Drawer */}
      {plannerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPlannerOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-outline-variant bg-surface-lowest p-6 sm:p-8 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-secondary">Planificador oficial</span>
                <h3 className="font-headline text-2xl font-bold text-on-surface">Planificá tu recorrido</h3>
              </div>
              <button
                type="button"
                onClick={() => setPlannerOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-low flex items-center justify-center text-on-surface hover:bg-surface-container"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <label className="block space-y-1.5 text-sm">
                <span className="font-semibold text-on-surface">Tiempo disponible</span>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-outline-variant bg-surface-low text-sm text-on-surface"
                >
                  <option>1 día (Escapada express)</option>
                  <option>2 días (Fin de semana)</option>
                  <option>3+ días (Recorrido completo por el valle)</option>
                </select>
              </label>

              <div className="space-y-2">
                <span className="font-semibold text-on-surface text-sm block">
                  Atractivos seleccionados ({selectedSlugs.length})
                </span>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {state.attractions.map((a) => {
                    const isSelected = selectedSlugs.includes(a.slug);
                    return (
                      <button
                        key={a.slug}
                        type="button"
                        onClick={() => togglePlannerSlug(a.slug)}
                        className={`w-full p-3 rounded-lg border text-left flex items-center justify-between text-sm transition-colors ${
                          isSelected
                            ? 'border-primary bg-surface-variant text-primary font-semibold'
                            : 'border-outline-variant bg-surface-low text-on-surface'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-secondary shrink-0" />
                          <span>{a.name}</span>
                        </span>
                        <span className="text-xs">{isSelected ? '✓ Seleccionado' : '+ Agregar'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-outline-variant/60 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPlannerOpen(false)}
                className="px-4 py-2.5 rounded-md border border-outline-variant text-sm font-medium text-on-surface"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => setItinerarySummary(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container"
              >
                <Compass className="w-4 h-4" />
                <span>Generar resumen de visita</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Itinerary Summary Modal */}
      {itinerarySummary && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setItinerarySummary(false)}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-outline-variant bg-surface-lowest p-6 sm:p-8 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-primary">Resumen oficial de visita</span>
                <h3 className="font-headline text-2xl font-bold text-on-surface">Itinerario sugerido</h3>
              </div>
              <button
                type="button"
                onClick={() => setItinerarySummary(false)}
                className="w-8 h-8 rounded-full bg-surface-low flex items-center justify-center text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl border border-outline-variant bg-surface-low p-4 space-y-3 text-sm">
              <div className="flex items-center gap-2 font-semibold text-on-surface">
                <Clock className="w-4 h-4 text-primary" />
                <span>Duración estimada: {duration}</span>
              </div>
              <p className="text-xs text-on-surface-variant">
                Recorrido optimizado sobre la Ruta Nacional 40 y accesos serranos en San Blas de los Sauces.
              </p>
              <ul className="space-y-2 pt-2 border-t border-outline-variant/60">
                {selectedSlugs.map((slug, idx) => {
                  const attr = state.attractions.find((a) => a.slug === slug);
                  if (!attr) return null;
                  return (
                    <li key={slug} className="flex items-start gap-3 p-2 rounded-md bg-surface-lowest border border-outline-variant">
                      <span className="w-6 h-6 rounded-full bg-primary text-on-primary text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="space-y-0.5">
                        <p className="font-semibold text-on-surface">{attr.name}</p>
                        <p className="text-xs text-on-surface-variant">{attr.summary}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="pt-4 border-t border-outline-variant/60 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setItinerarySummary(false);
                  setPlannerOpen(false);
                }}
                className="w-full py-3 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container text-center"
              >
                ¡Listo para emprender la visita!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
