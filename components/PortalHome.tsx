'use client';

import Link from 'next/link';
import {
  Compass,
  Navigation,
  ArrowRight,
  BedDouble,
  Tent,
  UtensilsCrossed,
  Store,
  Cross,
  Info,
  Clock,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { PublicHeader } from './PublicHeader';
import { PublicFooter } from './PublicFooter';
import { Route40Map } from './Route40Map';
import { useSauces } from './SaucesProvider';
import { IMAGES } from '@/lib/data';

const SERVICE_CARDS = [
  {
    title: 'Alojamientos',
    description: 'Cabañas, hosterías y posadas familiares en distintas localidades.',
    meta: '12 opciones registradas',
    href: '/emprendedores?categoria=Alojamientos',
    icon: BedDouble,
    tone: 'bg-surface-variant text-primary',
  },
  {
    title: 'Campings y Balnearios',
    description: 'Parcelas con asadores, sombra de sauces, agua y sanitarios.',
    meta: '3 predios municipales activos',
    href: '/atractivos/andolucas',
    icon: Tent,
    tone: 'bg-surface-variant text-primary',
  },
  {
    title: 'Restaurantes y Gastronomía',
    description: 'Empanadas riojanas, cabrito, dulces caseros y vinos de la zona.',
    meta: '9 propuestas gastronómicas',
    href: '/emprendedores?categoria=Gastronom%C3%ADa',
    icon: UtensilsCrossed,
    tone: 'bg-secondary-container text-on-secondary-container',
  },
  {
    title: 'Comercios y Emprendedores',
    description: 'Artesanías en cerámica, tejidos, aceitunas, nueces y regionales.',
    meta: '18 emprendimientos locales',
    href: '/emprendedores',
    icon: Store,
    tone: 'bg-secondary-container text-on-secondary-container',
  },
  {
    title: 'Servicios locales',
    description: 'Estaciones de servicio, cajeros, hospital distrital y farmacias.',
    meta: 'Ver ubicaciones útiles',
    href: '/emprendedores?categoria=Servicios%20generales',
    icon: Cross,
    tone: 'bg-tertiary-container text-on-tertiary-container',
  },
  {
    title: 'Informes turísticos',
    description: 'Oficinas municipales de atención, mapas y asistencia virtual.',
    meta: 'Consultar a Sauces te guía',
    href: '/asistente',
    icon: Info,
    tone: 'bg-surface-variant text-primary',
  },
];

export function PortalHome() {
  const { state } = useSauces();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicHeader />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section id="inicio" className="relative overflow-hidden bg-inverse-surface">
          <div className="relative min-h-[500px] md:min-h-[580px] flex items-end">
            <img
              src={IMAGES.hero}
              alt="Paisaje panorámico de ríos, sauces y montañas en San Blas de los Sauces, La Rioja"
              className="absolute inset-0 w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B14]/90 via-[#1E1B14]/45 to-[#1E1B14]/15" />

            <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 md:py-20">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-2xl space-y-5"
              >
                <p className="text-xs sm:text-sm font-medium text-[#EFE7DB] tracking-wide">
                  Portal Oficial · Municipalidad de San Blas de los Sauces, La Rioja
                </p>

                <h1 className="font-headline text-4xl sm:text-5xl font-bold text-white leading-[1.1] tracking-tight text-balance">
                  Descubrí San Blas de los Sauces
                </h1>

                <p className="text-base sm:text-lg text-[#F7F0E3] max-w-xl leading-relaxed">
                  Naturaleza, cultura y experiencias que te esperan sobre la mítica Ruta Nacional 40.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                  <a
                    href="#atractivos"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors"
                  >
                    <Compass className="w-4 h-4" />
                    <span>Explorar destinos</span>
                  </a>
                  <a
                    href="#mapa"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-surface-lowest text-primary text-sm font-semibold hover:bg-surface-container transition-colors"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>Cómo llegar</span>
                  </a>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ATRACTIVOS TURÍSTICOS */}
        <section id="atractivos" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="space-y-2 mb-10 max-w-2xl">
            <p className="text-xs font-semibold text-secondary">Imperdibles del departamento</p>
            <h2 className="font-headline text-3xl font-bold text-on-surface tracking-tight">
              Atractivos turísticos
            </h2>
            <p className="text-base text-on-surface-variant leading-relaxed">
              Recorré quebradas de agua cristalina, patrimonio arqueológico diaguita y paisajes únicos sobre la Ruta Nacional 40.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {state.attractions.map((attr) => (
              <article
                key={attr.slug}
                className="h-full rounded-lg border border-outline-variant bg-surface-lowest overflow-hidden flex flex-col justify-between transition-colors hover:border-primary/60"
              >
                <div>
                  <div className="aspect-video w-full overflow-hidden bg-surface-container">
                    <img
                      src={attr.heroImage}
                      alt={attr.name}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="p-6 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                      <span className="font-semibold text-secondary">{attr.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-primary font-medium">{attr.status}</span>
                    </div>
                    <h3 className="font-headline text-xl font-bold text-on-surface">{attr.name}</h3>
                    <p className="text-sm text-on-surface-variant leading-relaxed">{attr.summary}</p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <Link
                    href={`/atractivos/${attr.slug}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors"
                  >
                    <span>Conocer lugar</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* SERVICIOS TURÍSTICOS */}
        <section id="servicios" className="bg-surface-low border-y border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
            <div className="space-y-2 mb-10 max-w-2xl">
              <p className="text-xs font-semibold text-secondary">Guía local habilitada · Contenido demostrativo</p>
              <h2 className="font-headline text-3xl font-bold text-on-surface tracking-tight">
                Servicios turísticos
              </h2>
              <p className="text-base text-on-surface-variant leading-relaxed">
                Encontrá dónde dormir, saborear comidas regionales, visitar emprendedores y resolver tus necesidades durante la estadía.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {SERVICE_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.title}
                    href={card.href}
                    className="rounded-lg border border-outline-variant bg-surface-lowest p-6 flex items-start gap-4 hover:border-primary transition-colors"
                  >
                    <span className={`inline-flex items-center justify-center w-11 h-11 rounded-md shrink-0 ${card.tone}`}>
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="space-y-1 min-w-0">
                      <h3 className="font-headline text-base font-bold text-on-surface">{card.title}</h3>
                      <p className="text-sm text-on-surface-variant leading-relaxed">{card.description}</p>
                      <p className="text-xs font-semibold text-primary pt-1">{card.meta}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* AGENDA DE EVENTOS */}
        <section id="eventos" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-secondary">Calendario demostrativo</p>
              <h2 className="font-headline text-3xl font-bold text-on-surface tracking-tight">
                Agenda de eventos
              </h2>
              <p className="text-base text-on-surface-variant leading-relaxed">
                Festivales populares, ferias de artesanos y actividades al aire libre. Las fechas y horarios mostrados son ilustrativos.
              </p>
            </div>
            <Link
              href="/admin/eventos"
              className="text-sm font-semibold text-primary hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Gestionar agenda →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {state.events.slice(0, 3).map((evt) => (
              <article
                key={evt.id}
                className="rounded-lg border border-outline-variant bg-surface-lowest p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-secondary">{evt.category}</span>
                    <span className="font-mono font-medium text-on-surface-variant tabular-nums">{evt.dateLabel}</span>
                  </div>
                  <h3 className="font-headline text-lg font-bold text-on-surface">{evt.title}</h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed">{evt.description}</p>
                </div>

                <div className="pt-4 border-t border-outline-variant/60 space-y-1.5 text-sm text-on-surface-variant">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary shrink-0" />
                    <span>{evt.timeLabel} (ilustrativo)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary shrink-0" />
                    <span>{evt.location}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* MAPA Y CÓMO LLEGAR */}
        <section id="mapa" className="bg-surface-low border-t border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-tertiary">Ubicación sobre Ruta Nacional 40</p>
                <h2 className="font-headline text-3xl font-bold text-on-surface tracking-tight">
                  Planificá tu recorrido
                </h2>
                <p className="text-base text-on-surface-variant">
                  Seleccioná un punto en el mapa esquemático para ver distancia, coordenadas y acceder a la ficha oficial.
                </p>
              </div>
              <Link
                href="/asistente"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-secondary text-on-secondary text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Preguntale a Sauces te guía</span>
              </Link>
            </div>

            <Route40Map attractions={state.attractions} />
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
