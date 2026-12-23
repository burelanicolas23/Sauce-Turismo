'use client';

import { useState, useMemo } from 'react';
import { Store, Clock, CheckCircle2, Layers, Search, Plus, MapPin, Phone } from 'lucide-react';
import { useSauces } from '@/components/SaucesProvider';
import { LOCALITIES, ENTREPRENEUR_CATEGORIES } from '@/lib/data';
import type { EntrepreneurCategory, EntrepreneurStatus } from '@/lib/types';

export default function AdminEmprendedoresPage() {
  const { state, addEntrepreneur, setEntrepreneurStatus } = useSauces();
  const [filterStatus, setFilterStatus] = useState<'Todos' | EntrepreneurStatus>('Todos');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Registration form state with live preview
  const [name, setName] = useState('');
  const [owner, setOwner] = useState('');
  const [category, setCategory] = useState<EntrepreneurCategory>('Gastronomía');
  const [locality, setLocality] = useState<string>('San Blas');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');

  const total = state.entrepreneurs.length;
  const pendingCount = state.entrepreneurs.filter((e) => e.status === 'Pendiente').length;
  const enabledCount = state.entrepreneurs.filter((e) => e.status === 'Habilitado').length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.entrepreneurs.filter((e) => {
      if (filterStatus !== 'Todos' && e.status !== filterStatus) return false;
      if (q && !`${e.name} ${e.owner} ${e.locality} ${e.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.entrepreneurs, filterStatus, search]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !owner.trim()) return;
    addEntrepreneur({
      name: name.trim(),
      owner: owner.trim(),
      category,
      locality,
      address: address.trim() || `Centro, ${locality}`,
      phone: phone.trim() || '(0380) 449-0199',
      whatsapp: (phone.trim() || '5493804490199').replace(/\D/g, ''),
      description:
        description.trim() ||
        'Emprendimiento local registrado desde el Panel Municipal de San Blas de los Sauces.',
      status: 'Habilitado',
    });
    notify(`"${name.trim()}" registrado y publicado en el portal.`);
    setName('');
    setOwner('');
    setAddress('');
    setPhone('');
    setDescription('');
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
            Administración de Emprendedores
          </h1>
          <p className="text-sm text-on-surface-variant">
            Registro, revisión y publicación de comercios en el portal turístico (Datos de demostración).
          </p>
        </div>
        <a
          href="#registrar-form"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar emprendedor</span>
        </a>
      </div>

      {toast && (
        <div className="rounded-md border border-primary/30 bg-surface-variant px-4 py-2.5 flex items-center gap-2 text-sm text-primary font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-on-surface-variant">
            <span>Total registrados</span>
            <Store className="w-4 h-4 text-primary" />
          </div>
          <p className="font-headline text-3xl font-bold tabular-nums">{total}</p>
        </div>
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-on-surface-variant">
            <span>Pendientes de revisión</span>
            <Clock className="w-4 h-4 text-secondary" />
          </div>
          <p className="font-headline text-3xl font-bold text-secondary tabular-nums">{pendingCount}</p>
        </div>
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-on-surface-variant">
            <span>Habilitados</span>
            <CheckCircle2 className="w-4 h-4 text-primary" />
          </div>
          <p className="font-headline text-3xl font-bold text-primary tabular-nums">{enabledCount}</p>
        </div>
        <div className="rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-on-surface-variant">
            <span>Categorías</span>
            <Layers className="w-4 h-4 text-tertiary" />
          </div>
          <p className="font-headline text-3xl font-bold tabular-nums">{ENTREPRENEUR_CATEGORIES.length}</p>
        </div>
      </section>

      {/* Table */}
      <section className="rounded-lg border border-outline-variant bg-surface-lowest overflow-hidden">
        <div className="p-5 border-b border-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 rounded-md bg-surface-low w-fit">
            {(['Todos', 'Pendiente', 'Habilitado'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterStatus(tab)}
                className={`px-3.5 py-1.5 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap ${
                  filterStatus === tab
                    ? 'bg-surface-lowest text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab === 'Todos' ? 'Todos' : tab === 'Pendiente' ? 'Pendientes' : 'Habilitados'}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar comercio o localidad..."
              className="w-full pl-9 pr-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-low border-b border-outline-variant text-xs font-semibold text-on-surface-variant">
              <tr>
                <th className="px-5 py-3">Emprendimiento</th>
                <th className="px-5 py-3">Titular</th>
                <th className="px-5 py-3">Categoría</th>
                <th className="px-5 py-3">Localidad</th>
                <th className="px-5 py-3">Teléfono</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.map((emp) => (
                <tr key={emp.id} className="hover:bg-surface-low/60 transition-colors">
                  <td className="px-5 py-3.5 font-semibold text-on-surface">{emp.name}</td>
                  <td className="px-5 py-3.5 text-on-surface-variant">{emp.owner}</td>
                  <td className="px-5 py-3.5 text-on-surface-variant">{emp.category}</td>
                  <td className="px-5 py-3.5 text-on-surface-variant">{emp.locality}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-on-surface-variant tabular-nums">
                    {emp.phone}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`text-xs font-semibold ${
                        emp.status === 'Habilitado' ? 'text-primary' : 'text-secondary'
                      }`}
                    >
                      {emp.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    {emp.status === 'Pendiente' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEntrepreneurStatus(emp.id, 'Habilitado');
                          notify(`${emp.name} habilitado en el portal público.`);
                        }}
                        className="px-3 py-1.5 rounded-md bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
                      >
                        Aprobar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEntrepreneurStatus(emp.id, 'Pendiente');
                          notify(`${emp.name} pasó a revisión.`);
                        }}
                        className="px-3 py-1.5 rounded-md border border-outline-variant text-xs font-medium text-on-surface hover:bg-surface-container"
                      >
                        Pausar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Register Form + Live Portal Preview */}
      <section id="registrar-form" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-lg border border-outline-variant bg-surface-lowest p-6 space-y-4"
        >
          <div>
            <h2 className="font-headline text-xl font-bold text-on-surface">
              Registrar nuevo emprendedor
            </h2>
            <p className="text-xs text-on-surface-variant">
              La vista previa de la derecha se actualiza en tiempo real.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Nombre del emprendimiento</span>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Sabores de los Sauces"
                className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Titular o responsable</span>
              <input
                required
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="Ej: Ana Torres"
                className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Categoría comercial</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EntrepreneurCategory)}
                className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
              >
                {ENTREPRENEUR_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Localidad</span>
              <select
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
              >
                {LOCALITIES.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Dirección</span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ej: Av. San Martín 120"
                className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Teléfono / WhatsApp</span>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(0380) 449-0120"
                className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
              />
            </label>
          </div>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Descripción breve</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contá qué productos o servicios ofrece este emprendimiento..."
              className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
            />
          </label>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setName('');
                setOwner('');
                setAddress('');
                setPhone('');
                setDescription('');
              }}
              className="px-4 py-2 rounded-md border border-outline-variant text-sm font-medium"
            >
              Limpiar formulario
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container"
            >
              Guardar y publicar
            </button>
          </div>
        </form>

        {/* Live Portal Preview */}
        <aside className="lg:col-span-5 space-y-3">
          <h2 className="font-headline text-base font-bold text-on-surface">
            Vista previa en el portal público
          </h2>
          <article className="rounded-lg border border-outline-variant bg-surface-lowest p-6 space-y-4">
            <div className="flex items-start justify-between gap-2 text-xs">
              <span className="font-semibold text-secondary">{category}</span>
              <span className="text-on-surface-variant">{locality}</span>
            </div>
            <div>
              <h3 className="font-headline text-xl font-bold text-on-surface">
                {name.trim() || 'Sabores de los Sauces (Ejemplo)'}
              </h3>
              <p className="text-xs text-on-surface-variant">
                Titular: {owner.trim() || 'Ana Torres'}
              </p>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              {description.trim() ||
                'Emprendimiento local dedicado a productos regionales, gastronomía y atención directa al visitante.'}
            </p>
            <div className="space-y-1.5 text-xs text-on-surface-variant pt-2 border-t border-outline-variant/60">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>{address.trim() || `Ruta Nacional 40, ${locality}`}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="tabular-nums">{phone.trim() || '(0380) 449-0120'}</span>
              </div>
            </div>
          </article>
        </aside>
      </section>
    </div>
  );
}
