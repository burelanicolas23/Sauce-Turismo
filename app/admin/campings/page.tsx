'use client';

import { useState } from 'react';
import { Users, CheckSquare, Square, Settings2, Plus, Minus, X } from 'lucide-react';
import { useSauces } from '@/components/SaucesProvider';
import type { Camping } from '@/lib/types';

export default function AdminCampingsPage() {
  const { state, updateCamping, toggleCampingTask } = useSauces();
  const [selected, setSelected] = useState<Camping | null>(null);

  const liveSelected = selected ? state.campings.find((c) => c.id === selected.id) || null : null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
          Campings y Balnearios
        </h1>
        <p className="text-sm text-on-surface-variant">
          Control operativo de espacios recreativos municipales, ocupación y tareas diarias (Datos de demostración).
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {state.campings.map((camp) => {
          const pct = Math.round((camp.occupancy / camp.capacity) * 100);
          return (
            <article
              key={camp.id}
              className="rounded-lg border border-outline-variant bg-surface-lowest overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] bg-surface-container overflow-hidden">
                  <img
                    src={camp.image}
                    alt={camp.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-5 space-y-4">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-on-surface-variant">{camp.locality}</span>
                      <span
                        className={`font-semibold ${
                          camp.status === 'Habilitado'
                            ? 'text-primary'
                            : camp.status === 'Mantenimiento'
                            ? 'text-secondary'
                            : 'text-error'
                        }`}
                      >
                        {camp.status}
                      </span>
                    </div>
                    <h2 className="font-headline text-lg font-bold text-on-surface">{camp.name}</h2>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-on-surface-variant">
                      <span>Ocupación actual</span>
                      <span className="font-mono font-semibold text-on-surface tabular-nums">
                        {camp.occupancy} / {camp.capacity} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-surface-container overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: pct > 80 ? '#994626' : '#334B2F',
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                    <Users className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>Personal asignado: {camp.staff.join(' · ')}</span>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateCamping(camp.id, { occupancy: camp.occupancy + 1 })}
                  className="px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-xs font-semibold text-on-surface hover:bg-surface-container"
                >
                  +1 ingreso
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(camp)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
                >
                  <Settings2 className="w-3.5 h-3.5" />
                  <span>Administrar</span>
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Management Modal */}
      {liveSelected && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl border border-outline-variant bg-surface-lowest p-6 space-y-5 shadow-xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-secondary">{liveSelected.locality}</p>
                <h2 className="font-headline text-xl font-bold text-on-surface">{liveSelected.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="w-8 h-8 rounded-full bg-surface-low flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 text-sm">
                <span className="font-semibold text-on-surface block">Estado operativo</span>
                <select
                  value={liveSelected.status}
                  onChange={(e) =>
                    updateCamping(liveSelected.id, {
                      status: e.target.value as Camping['status'],
                    })
                  }
                  className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
                >
                  <option value="Habilitado">Habilitado</option>
                  <option value="Mantenimiento">Mantenimiento</option>
                  <option value="Cerrado">Cerrado</option>
                </select>
              </div>

              <div className="space-y-1.5 text-sm">
                <span className="font-semibold text-on-surface block">Ocupación actual</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateCamping(liveSelected.id, { occupancy: liveSelected.occupancy - 5 })
                    }
                    aria-label="Restar 5 personas"
                    className="w-9 h-9 rounded-md border border-outline-variant bg-surface-low flex items-center justify-center"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="flex-1 text-center font-mono text-sm font-semibold tabular-nums">
                    {liveSelected.occupancy} / {liveSelected.capacity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateCamping(liveSelected.id, { occupancy: liveSelected.occupancy + 5 })
                    }
                    aria-label="Sumar 5 personas"
                    className="w-9 h-9 rounded-md border border-outline-variant bg-surface-low flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-on-surface">Tareas diarias del predio</h3>
              <ul className="divide-y divide-outline-variant border-y border-outline-variant">
                {liveSelected.dailyTasks.map((task) => (
                  <li key={task.id}>
                    <button
                      type="button"
                      onClick={() => toggleCampingTask(liveSelected.id, task.id)}
                      className="w-full py-3 flex items-center gap-3 text-left text-sm hover:bg-surface-low px-2 rounded-sm"
                    >
                      {task.done ? (
                        <CheckSquare className="w-4 h-4 text-primary shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-on-surface-variant shrink-0" />
                      )}
                      <span className={task.done ? 'line-through text-on-surface-variant' : 'text-on-surface'}>
                        {task.label}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-5 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
