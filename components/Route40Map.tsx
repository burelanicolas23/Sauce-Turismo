'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MapPin, Navigation, ArrowRight } from 'lucide-react';
import type { Attraction } from '@/lib/types';

interface Route40MapProps {
  attractions: Attraction[];
  compact?: boolean;
}

export function Route40Map({ attractions, compact = false }: Route40MapProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(attractions[0]?.slug || 'andolucas');
  const selected = attractions.find((a) => a.slug === selectedSlug) || attractions[0];

  if (!selected) return null;

  return (
    <div className={`grid grid-cols-1 ${compact ? 'lg:grid-cols-12' : 'lg:grid-cols-12'} gap-6 items-stretch`}>
      {/* Stylized topographic corridor SVG map */}
      <div className="lg:col-span-7 relative rounded-lg border border-outline-variant bg-[#F2ECE0] overflow-hidden min-h-[300px] sm:min-h-[360px]">
        <svg
          viewBox="0 0 600 380"
          className="w-full h-full object-cover"
          role="img"
          aria-label="Mapa esquemático de atractivos sobre la Ruta Nacional 40"
        >
          {/* Subtle Sierra de Velasco ridge contours */}
          <path
            d="M0 90 Q120 40 240 110 T480 60 L600 90 L600 0 L0 0 Z"
            fill="#E5D9C7"
          />
          <path
            d="M0 320 Q150 280 300 330 T600 290 L600 380 L0 380 Z"
            fill="#E5D9C7"
          />
          <path
            d="M360 0 Q440 130 560 190 L600 200 L600 0 Z"
            fill="#DFCBB5"
            opacity="0.7"
          />
          {/* Valley oasis river */}
          <path
            d="M280 0 C260 80 320 140 290 210 C265 270 250 320 270 380"
            fill="none"
            stroke="#3B6E75"
            strokeWidth="12"
            strokeLinecap="round"
            opacity="0.3"
          />
          <path
            d="M280 0 C260 80 320 140 290 210 C265 270 250 320 270 380"
            fill="none"
            stroke="#144C53"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Ruta Nacional 40 */}
          <path
            d="M312 0 C318 90 355 150 325 220 C300 280 285 330 305 380"
            fill="none"
            stroke="#333028"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M312 0 C318 90 355 150 325 220 C300 280 285 330 305 380"
            fill="none"
            stroke="#FFF8F0"
            strokeWidth="1.2"
            strokeDasharray="6 6"
          />
          {/* Subtle grid labels */}
          <text x="20" y="28" fill="#747970" fontSize="11" fontFamily="Source Code Pro, monospace">
            SIERRA DE VELASCO · LA RIOJA
          </text>
          <text x="348" y="362" fill="#434840" fontSize="11" fontWeight="600" fontFamily="Instrument Sans, sans-serif">
            Ruta Nacional 40
          </text>
          {/* San Blas town anchor */}
          <circle cx="315" cy="188" r="5" fill="#1E1B14" />
          <text x="326" y="192" fill="#1E1B14" fontSize="11" fontWeight="700" fontFamily="Mulish, sans-serif">
            San Blas
          </text>
        </svg>

        {/* Interactive Attraction Markers */}
        {attractions.map((attr) => {
          const isSelected = attr.slug === selected.slug;
          return (
            <button
              key={attr.slug}
              type="button"
              onClick={() => setSelectedSlug(attr.slug)}
              style={{ left: `${attr.mapX}%`, top: `${attr.mapY}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary whitespace-nowrap ${
                isSelected
                  ? 'bg-primary text-on-primary shadow-md scale-105 z-20'
                  : 'bg-surface-lowest text-on-surface border border-outline-variant hover:border-primary z-10'
              }`}
            >
              <MapPin className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-on-primary' : 'text-secondary'}`} />
              <span>{attr.shortName}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Attraction Detail Panel */}
      <div className="lg:col-span-5 rounded-lg border border-outline-variant bg-surface-lowest overflow-hidden flex flex-col justify-between">
        <div>
          <div className="aspect-[16/9] w-full bg-surface-container overflow-hidden">
            <img
              src={selected.heroImage}
              alt={selected.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs text-on-surface-variant">
              <span className="font-semibold text-secondary">{selected.category}</span>
              <span aria-hidden="true">·</span>
              <span>{selected.distanceFromSanBlas}</span>
            </div>
            <h3 className="font-headline text-xl font-bold text-on-surface">{selected.name}</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">{selected.summary}</p>
            <div className="pt-2 flex items-center gap-2 text-xs font-mono text-on-surface-variant tabular-nums">
              <Navigation className="w-3.5 h-3.5 text-tertiary shrink-0" />
              <span>{selected.coordinates}</span>
              <span aria-hidden="true">·</span>
              <span>{selected.locality}</span>
            </div>
          </div>
        </div>

        <div className="px-6 pb-6 pt-2 flex items-center gap-3">
          <Link
            href={`/atractivos/${selected.slug}`}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors"
          >
            <span>Ver ficha completa</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
