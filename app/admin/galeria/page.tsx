'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Upload, ExternalLink, Trash2, CheckCircle2, RefreshCw } from 'lucide-react';
import { useSauces } from '@/components/SaucesProvider';
import { IMAGES } from '@/lib/data';
import type { GalleryItem } from '@/lib/types';

const PRESET_PHOTOS = [
  { label: 'Valle y río al atardecer', url: IMAGES.hero },
  { label: 'Quebrada de Andolucas', url: IMAGES.andolucas },
  { label: 'Pircas de Hualco', url: IMAGES.hualco },
  { label: 'Pozón La Olla', url: IMAGES.laOlla },
  { label: 'Cascada Cola de la Novia', url: IMAGES.colaNovia },
  { label: 'Ruta Nacional 40', url: IMAGES.ruta40 },
];

export default function AdminGaleriaPage() {
  const { state, addGalleryItem, deleteGalleryItem, replaceGalleryImage } = useSauces();
  const [filterSlug, setFilterSlug] = useState('todos');
  const [attractionSlug, setAttractionSlug] = useState('hualco');
  const [slot, setSlot] = useState<GalleryItem['slot']>('Portada / Banner principal');
  const [caption, setCaption] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string>(IMAGES.hualco);
  const [toast, setToast] = useState<string | null>(null);

  const selectedAttraction =
    state.attractions.find((a) => a.slug === attractionSlug) || state.attractions[0];

  const filtered = useMemo(() => {
    if (filterSlug === 'todos') return state.gallery;
    return state.gallery.filter((g) => g.attractionSlug === filterSlug);
  }, [state.gallery, filterSlug]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAttraction) return;
    addGalleryItem({
      attractionSlug: selectedAttraction.slug,
      attractionName: selectedAttraction.name,
      url: previewUrl,
      caption: caption.trim() || `Fotografía oficial de ${selectedAttraction.shortName}`,
      slot,
    });
    setCaption('');
    notify(`Fotografía asignada a ${selectedAttraction.shortName} (${slot}).`);
  }

  function handleQuickReplace(item: GalleryItem) {
    const idx = PRESET_PHOTOS.findIndex((p) => p.url === item.url);
    const next = PRESET_PHOTOS[(idx + 1) % PRESET_PHOTOS.length];
    replaceGalleryImage(item.id, next.url);
    notify(`Foto reemplazada en ${item.attractionName}.`);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
          Galería Administrable de Atractivos
        </h1>
        <p className="text-sm text-on-surface-variant">
          Subí, reemplazá y asigná fotografías a cada lugar sin modificar código. Los cambios impactan en el portal público.
        </p>
      </div>

      {toast && (
        <div className="rounded-md border border-primary/30 bg-surface-variant px-4 py-2.5 flex items-center gap-2 text-sm text-primary font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 3 KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
          <p className="text-xs text-on-surface-variant">Fotografías publicadas</p>
          <p className="font-headline text-3xl font-bold tabular-nums">{state.gallery.length}</p>
          <p className="text-xs text-primary">En {state.attractions.length} atractivos</p>
        </div>
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
          <p className="text-xs text-on-surface-variant">Portadas asignadas</p>
          <p className="font-headline text-3xl font-bold tabular-nums">
            {state.attractions.length} / {state.attractions.length}
          </p>
          <p className="text-xs text-primary">Publicación directa activa</p>
        </div>
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
          <p className="text-xs text-on-surface-variant">Última actualización</p>
          <p className="font-headline text-3xl font-bold">Hoy</p>
          <p className="text-xs text-on-surface-variant">Sincronizado con fichas públicas</p>
        </div>
      </section>

      {/* Upload Form + Live Cover Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleUpload}
          className="lg:col-span-7 rounded-lg border border-outline-variant bg-surface-lowest p-6 space-y-4"
        >
          <div>
            <h2 className="font-headline text-lg font-bold text-on-surface">
              Subir y asignar nueva fotografía
            </h2>
            <p className="text-xs text-on-surface-variant">
              Elegí un archivo de tu computadora o seleccioná una toma de muestra del archivo municipal.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Atractivo turístico</span>
              <select
                value={attractionSlug}
                onChange={(e) => setAttractionSlug(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
              >
                {state.attractions.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Ubicación en el portal</span>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value as GalleryItem['slot'])}
                className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
              >
                <option>Portada / Banner principal</option>
                <option>Galería de fotografías y ficha</option>
                <option>Tarjeta secundaria</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Archivo de imagen (JPG o PNG)</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="block w-full text-xs text-on-surface-variant file:mr-4 file:py-2 file:px-4 file:rounded-md file:border file:border-outline-variant file:bg-surface-low file:text-xs file:font-semibold file:text-on-surface hover:file:bg-surface-container"
            />
          </label>

          <div className="space-y-1.5">
            <p className="text-xs text-on-surface-variant font-medium">
              O elegí una fotografía del banco oficial:
            </p>
            <div className="flex flex-wrap gap-2">
              {PRESET_PHOTOS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setPreviewUrl(p.url)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                    previewUrl === p.url
                      ? 'border-primary bg-surface-variant text-primary'
                      : 'border-outline-variant bg-surface-low text-on-surface-variant hover:border-primary'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Descripción breve</span>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Ej: Panorámica oficial al atardecer"
              className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
            />
          </label>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container"
          >
            <Upload className="w-4 h-4" />
            <span>Agregar a la galería</span>
          </button>
        </form>

        {/* Live Cover Preview */}
        <aside className="lg:col-span-5 space-y-3">
          <h2 className="font-headline text-base font-bold text-on-surface">
            Vista previa de portada
          </h2>
          <article className="rounded-lg border border-outline-variant bg-surface-lowest overflow-hidden">
            <div className="relative aspect-[16/10] bg-surface-container">
              <img
                src={previewUrl}
                alt="Vista previa de portada"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white space-y-0.5">
                <p className="text-xs text-[#EFE7DB]">{slot}</p>
                <h3 className="font-headline text-lg font-bold">{selectedAttraction?.name}</h3>
              </div>
            </div>
            <div className="p-4 flex items-center justify-between gap-2 text-xs">
              <span className="text-on-surface-variant truncate">
                {caption.trim() || 'Descripción de la fotografía'}
              </span>
              <Link
                href={`/atractivos/${selectedAttraction?.slug || 'hualco'}`}
                className="inline-flex items-center gap-1 text-primary font-semibold whitespace-nowrap shrink-0"
              >
                Ver ficha <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        </aside>
      </section>

      {/* Filterable Photo Library */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-headline text-lg font-bold text-on-surface">
            Biblioteca de fotografías por atractivo
          </h2>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFilterSlug('todos')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                filterSlug === 'todos'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-lowest border border-outline-variant text-on-surface-variant'
              }`}
            >
              Todos
            </button>
            {state.attractions.map((a) => (
              <button
                key={a.slug}
                type="button"
                onClick={() => setFilterSlug(a.slug)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                  filterSlug === a.slug
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-lowest border border-outline-variant text-on-surface-variant'
                }`}
              >
                {a.shortName}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-lg border border-outline-variant bg-surface-lowest overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] bg-surface-container overflow-hidden">
                  <img
                    src={item.url}
                    alt={item.caption}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-4 space-y-1">
                  <p className="text-xs text-secondary font-semibold">{item.slot}</p>
                  <h3 className="font-headline text-base font-bold text-on-surface">
                    {item.attractionName}
                  </h3>
                  <p className="text-xs text-on-surface-variant">{item.caption}</p>
                </div>
              </div>
              <div className="px-4 pb-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickReplace(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-outline-variant bg-surface-low text-xs font-semibold text-on-surface hover:bg-surface-container"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reemplazar foto</span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteGalleryItem(item.id)}
                  aria-label="Eliminar fotografía"
                  className="p-1.5 rounded-md text-on-surface-variant hover:text-error hover:bg-error-container/40"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
