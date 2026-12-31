'use client';

import { useState, use } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Share2,
  CheckCircle2,
  Clock,
  CreditCard,
  Accessibility,
  MapPin,
  Navigation,
  Phone,
  Car,
  Flame,
  Store,
  Landmark,
  Users,
  Compass,
  Mountain,
  Camera,
  X,
  MessageCircle,
  Bath,
} from 'lucide-react';
import { PublicHeader } from '@/components/PublicHeader';
import { PublicFooter } from '@/components/PublicFooter';
import { useSauces } from '@/components/SaucesProvider';

function ServiceIcon({ name }: { name: string }) {
  switch (name) {
    case 'parking':
      return <Car className="w-5 h-5 text-primary" />;
    case 'bath':
      return <Bath className="w-5 h-5 text-primary" />;
    case 'flame':
      return <Flame className="w-5 h-5 text-secondary" />;
    case 'store':
      return <Store className="w-5 h-5 text-secondary" />;
    case 'landmark':
      return <Landmark className="w-5 h-5 text-primary" />;
    case 'users':
      return <Users className="w-5 h-5 text-primary" />;
    case 'compass':
      return <Compass className="w-5 h-5 text-tertiary" />;
    case 'mountain':
      return <Mountain className="w-5 h-5 text-tertiary" />;
    case 'camera':
      return <Camera className="w-5 h-5 text-secondary" />;
    default:
      return <MapPin className="w-5 h-5 text-primary" />;
  }
}

export default function AttractionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { state } = useSauces();
  const [sharedToast, setSharedToast] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<{ url: string; caption: string } | null>(null);

  const attraction = state.attractions.find((a) => a.slug === slug);

  if (!attraction) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <PublicHeader />
        <main className="flex-1 max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
          <h1 className="font-headline text-3xl font-bold text-on-surface">Atractivo no encontrado</h1>
          <p className="text-on-surface-variant">El destino solicitado no se encuentra en la guía oficial.</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al inicio
          </Link>
        </main>
        <PublicFooter />
      </div>
    );
  }

  async function handleShare() {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
      }
    } catch {
      // Clipboard fallback ignored
    }
    setSharedToast(true);
    setTimeout(() => setSharedToast(false), 3000);
  }

  const others = state.attractions.filter((a) => a.slug !== attraction.slug).slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicHeader />

      {/* Sub-header action strip */}
      <div className="bg-surface-lowest border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <Link
            href="/#atractivos"
            className="inline-flex items-center gap-2 text-sm font-semibold text-on-surface hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Atractivos turísticos</span>
          </Link>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-outline-variant bg-surface-low text-sm font-medium text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap shrink-0"
          >
            <Share2 className="w-4 h-4 text-primary" />
            <span>Compartir</span>
          </button>
        </div>
      </div>

      {sharedToast && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div className="rounded-md border border-primary/30 bg-surface-variant px-4 py-2.5 flex items-center gap-2 text-sm text-primary font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Enlace de {attraction.name} listo para compartir.</span>
          </div>
        </div>
      )}

      <main className="flex-1">
        {/* Hero image */}
        <section className="relative bg-inverse-surface overflow-hidden">
          <div className="relative h-[340px] sm:h-[420px] flex items-end">
            <img
              src={attraction.heroImage}
              alt={attraction.name}
              className="absolute inset-0 w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B14]/90 via-[#1E1B14]/40 to-transparent" />
            <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-[#EFE7DB]">
                <span>{attraction.category}</span>
                <span aria-hidden="true">·</span>
                <span>Estado: {attraction.status}</span>
                <span aria-hidden="true">·</span>
                <span>{attraction.locality}, La Rioja</span>
              </div>
              <h1 className="font-headline text-3xl sm:text-5xl font-bold text-white tracking-tight">
                {attraction.name}
              </h1>
              <p className="text-xs text-[#E9E2D5]/80">
                Estado sujeto a actualización de la Municipalidad de San Blas de los Sauces.
              </p>
            </div>
          </div>
        </section>

        {/* Main Detail Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left column */}
          <div className="lg:col-span-8 space-y-12">
            <section className="space-y-3">
              <h2 className="font-headline text-2xl font-bold text-on-surface">
                {attraction.slug === 'hualco' ? 'Ficha informativa del sitio' : 'Sobre este lugar'}
              </h2>
              <p className="text-base text-on-surface-variant leading-relaxed max-w-prose">
                {attraction.description}
              </p>
            </section>

            {/* Gallery */}
            <section className="space-y-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-headline text-2xl font-bold text-on-surface">Galería de fotografías</h2>
                <span className="text-xs font-mono text-on-surface-variant tabular-nums">
                  {attraction.gallery.length} imágenes
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {attraction.gallery.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxImg({ url: item.url, caption: item.caption })}
                    className="group relative aspect-[4/3] rounded-lg overflow-hidden border border-outline-variant bg-surface-container text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <img
                      src={item.url}
                      alt={item.caption}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-3">
                      <p className="text-xs text-white font-medium">{item.caption}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Info strips */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-2">
                <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>Horarios de visita</span>
                </div>
                <p className="text-sm text-on-surface-variant leading-relaxed">{attraction.hours}</p>
              </div>

              <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-2">
                <div className="flex items-center gap-2 text-secondary font-semibold text-sm">
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span>Tarifas de ingreso</span>
                </div>
                <p className="text-sm text-on-surface-variant leading-relaxed">{attraction.fees}</p>
              </div>

              <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-2">
                <div className="flex items-center gap-2 text-tertiary font-semibold text-sm">
                  <Accessibility className="w-4 h-4 shrink-0" />
                  <span>Accesibilidad</span>
                </div>
                <p className="text-sm text-on-surface-variant leading-relaxed">{attraction.accessibility}</p>
              </div>
            </section>

            {/* Services */}
            <section className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="font-headline text-2xl font-bold text-on-surface">Servicios disponibles</h2>
                <span className="text-xs text-on-surface-variant">Demostrativo</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {attraction.services.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-lg border border-outline-variant bg-surface-lowest p-4 flex flex-col gap-2"
                  >
                    <ServiceIcon name={s.icon} />
                    <span className="text-sm font-medium text-on-surface">{s.label}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Facilities */}
            <section className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="font-headline text-2xl font-bold text-on-surface">Instalaciones del predio</h2>
                <span className="text-xs text-on-surface-variant">Demostrativo</span>
              </div>
              <ul className="divide-y divide-outline-variant border-y border-outline-variant">
                {attraction.facilities.map((item) => (
                  <li key={item} className="py-3.5 text-sm text-on-surface flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Right sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-lg border border-outline-variant bg-surface-lowest p-6 space-y-5">
              <h2 className="font-headline text-lg font-bold text-on-surface">Ubicación y cómo llegar</h2>

              <div className="rounded-md bg-surface-low border border-outline-variant p-4 space-y-1.5 text-sm">
                <div className="flex items-center gap-2 font-semibold text-on-surface">
                  <MapPin className="w-4 h-4 text-secondary shrink-0" />
                  <span>{attraction.locality}, San Blas de los Sauces</span>
                </div>
                <p className="text-xs text-on-surface-variant pl-6">
                  Distancia: {attraction.distanceFromSanBlas}
                </p>
                <p className="text-xs font-mono text-tertiary pl-6 tabular-nums">
                  {attraction.coordinates}
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-on-surface">Indicaciones para llegar</h3>
                <ol className="space-y-2.5 text-sm text-on-surface-variant">
                  {attraction.directions.map((step, i) => (
                    <li key={step} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-semibold text-primary mt-0.5 tabular-nums">
                        {i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${attraction.name}, San Blas de los Sauces, La Rioja`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors"
              >
                <Navigation className="w-4 h-4" />
                <span>Abrir ubicación en mapa</span>
              </a>
            </div>

            <div className="rounded-lg border border-outline-variant bg-surface-low p-6 space-y-4">
              <h2 className="font-headline text-lg font-bold text-on-surface">Atención al visitante</h2>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Para confirmar horarios, estado de caminos y tarifas vigentes, comunicate con Turismo Municipal (Demo).
              </p>
              <div className="space-y-2 text-sm text-on-surface">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-primary shrink-0" />
                  <span className="tabular-nums">(0380) 400-0000</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  <span>Ruta Nacional 40 · Oficina Municipal</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => alert('El asistente «Sauces te guía» estará disponible próximamente.')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-secondary/70 text-on-secondary text-sm font-semibold cursor-pointer hover:opacity-90 transition-opacity"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Sauces te guía (Próximamente)</span>
              </button>
            </div>
          </aside>
        </div>

        {/* Other attractions */}
        <section className="bg-surface-low border-t border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
            <h2 className="font-headline text-2xl font-bold text-on-surface">Otros lugares cercanos</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {others.map((o) => (
                <Link
                  key={o.slug}
                  href={`/atractivos/${o.slug}`}
                  className="rounded-lg border border-outline-variant bg-surface-lowest overflow-hidden hover:border-primary transition-colors flex flex-col"
                >
                  <div className="aspect-video overflow-hidden bg-surface-container">
                    <img
                      src={o.heroImage}
                      alt={o.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="p-4 space-y-1">
                    <p className="text-xs text-secondary font-medium">{o.category}</p>
                    <h3 className="font-headline text-base font-bold text-on-surface">{o.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Gallery Lightbox */}
      {lightboxImg && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-inverse-surface rounded-lg overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setLightboxImg(null)}
              aria-label="Cerrar fotografía"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxImg.url}
              alt={lightboxImg.caption}
              className="w-full max-h-[75vh] object-contain bg-black"
              referrerPolicy="no-referrer"
            />
            <div className="px-5 py-3 text-sm text-[#EFE7DB]">{lightboxImg.caption}</div>
          </div>
        </div>
      )}

      <PublicFooter />
    </div>
  );
}
