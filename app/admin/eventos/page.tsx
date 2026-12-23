'use client';

import { useState } from 'react';
import { CalendarDays, MapPin, Plus, X, CheckCircle2, Users } from 'lucide-react';
import { useSauces } from '@/components/SaucesProvider';
import type { EventBooth, EventParticipant, EventStatus } from '@/lib/types';

const DAYS_IN_JAN = Array.from({ length: 31 }, (_, i) => i + 1);
// Jan 1 2027 starts on Friday (offset 4 for Mon-Sun grid)
const START_OFFSET = 4;

export default function AdminEventosPage() {
  const { state, addEvent, addEventParticipant, assignBooth } = useSauces();
  const [selectedBoothCode, setSelectedBoothCode] = useState<string>('A1');
  const [eventModal, setEventModal] = useState(false);
  const [participantModal, setParticipantModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Event form
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCategory, setEvtCategory] = useState('Festival cultural');
  const [evtDay, setEvtDay] = useState(25);
  const [evtTime, setEvtTime] = useState('20:00 hs');
  const [evtLocation, setEvtLocation] = useState('Predio Municipal Andolucas');
  const [evtDesc, setEvtDesc] = useState('');

  // Participant form
  const [pName, setPName] = useState('');
  const [pRole, setPRole] = useState<EventParticipant['role']>('Artesano');
  const [pBooth, setPBooth] = useState('A4');
  const [pPhone, setPPhone] = useState('');

  const featured = state.events[0];
  const selectedBooth: EventBooth | undefined = state.eventBooths.find(
    (b) => b.code === selectedBoothCode
  );
  const eventDays = new Set(state.events.map((e) => e.dayNumber));

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!evtTitle.trim()) return;
    addEvent({
      title: evtTitle.trim(),
      category: evtCategory,
      dateLabel: `${String(evtDay).padStart(2, '0')} Ene`,
      dayNumber: evtDay,
      timeLabel: evtTime,
      location: evtLocation,
      description: evtDesc.trim() || 'Actividad cultural incluida en la agenda estival municipal.',
      status: 'En planificación' as EventStatus,
    });
    setEvtTitle('');
    setEvtDesc('');
    setEventModal(false);
    notify('Evento agregado al calendario de Enero 2027.');
  }

  function handleAddParticipant(e: React.FormEvent) {
    e.preventDefault();
    if (!pName.trim()) return;
    addEventParticipant({
      eventId: featured?.id || 'evt-1',
      name: pName.trim(),
      role: pRole,
      boothCode: pBooth,
      status: 'Confirmado',
      phone: pPhone.trim() || '(0380) 449-0188',
    });
    assignBooth(pBooth, pName.trim(), 'Ocupado');
    setPName('');
    setPPhone('');
    setParticipantModal(false);
    notify(`${pName.trim()} asignado al puesto ${pBooth}.`);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
            Eventos y Festivales
          </h1>
          <p className="text-sm text-on-surface-variant">
            Organización de fiestas regionales, ferias artesanales y distribución de puestos (Demo).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEventModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Crear evento</span>
        </button>
      </div>

      {toast && (
        <div className="rounded-md border border-primary/30 bg-surface-variant px-4 py-2.5 flex items-center gap-2 text-sm text-primary font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 6 KPIs */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Próximos eventos', value: state.events.length },
          { label: 'Eventos realizados', value: 12 },
          { label: 'Artistas', value: state.eventParticipants.filter((p) => p.role === 'Artista').length + 6 },
          { label: 'Artesanos', value: 16 },
          { label: 'Puestos totales', value: state.eventBooths.length },
          { label: 'Inscriptos', value: state.eventParticipants.length },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-lg border border-outline-variant bg-surface-lowest p-4 space-y-1"
          >
            <p className="text-xs text-on-surface-variant">{kpi.label}</p>
            <p className="font-headline text-2xl font-bold text-on-surface tabular-nums">
              {kpi.value}
            </p>
          </div>
        ))}
      </section>

      {/* Calendar + Featured Event */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-lg border border-outline-variant bg-surface-lowest p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-base font-bold text-on-surface">
              Calendario · Enero 2027
            </h2>
            <CalendarDays className="w-4 h-4 text-primary" />
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-on-surface-variant">
            {['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {Array.from({ length: START_OFFSET }).map((_, i) => (
              <div key={`empty-${i}`} className="h-9" />
            ))}
            {DAYS_IN_JAN.map((day) => {
              const hasEvent = eventDays.has(day);
              return (
                <div
                  key={day}
                  className={`h-9 rounded-md flex items-center justify-center tabular-nums font-medium ${
                    hasEvent
                      ? 'bg-secondary text-on-secondary font-bold'
                      : 'text-on-surface bg-surface-low/60'
                  }`}
                >
                  {day}
                </div>
              );
            })}
          </div>
          <div className="pt-2 border-t border-outline-variant/60 space-y-2">
            {state.events.map((ev) => (
              <div key={ev.id} className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-on-surface font-medium">{ev.title}</span>
                <span className="font-mono text-secondary shrink-0 tabular-nums">{ev.dateLabel}</span>
              </div>
            ))}
          </div>
        </div>

        {featured && (
          <article className="lg:col-span-7 rounded-lg border border-outline-variant bg-surface-lowest overflow-hidden flex flex-col justify-between">
            <div className="relative h-56 overflow-hidden">
              <img
                src={featured.image}
                alt={featured.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B14]/85 via-[#1E1B14]/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 space-y-1.5 text-white">
                <p className="text-xs font-medium text-[#EFE7DB]">
                  {featured.category} · {featured.status}
                </p>
                <h2 className="font-headline text-2xl font-bold">{featured.title}</h2>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-on-surface-variant leading-relaxed">{featured.description}</p>
              <div className="flex flex-wrap items-center gap-6 text-sm text-on-surface">
                <span className="flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-primary" />
                  <span>{featured.dateLabel} · {featured.timeLabel}</span>
                </span>
                <span className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-secondary" />
                  <span>{featured.location}</span>
                </span>
              </div>
            </div>
          </article>
        )}
      </section>

      {/* Interactive Booth Layout Map */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-lg border border-outline-variant bg-surface-lowest p-6 space-y-4">
          <div>
            <h2 className="font-headline text-lg font-bold text-on-surface">
              Mapa de distribución de puestos (Demo)
            </h2>
            <p className="text-xs text-on-surface-variant">
              Seleccioná un puesto para consultar o liberar su asignación.
            </p>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {state.eventBooths.map((booth) => {
              const selected = booth.code === selectedBoothCode;
              const style =
                booth.status === 'Ocupado'
                  ? 'bg-surface-variant text-primary border-primary/30'
                  : booth.status === 'Reservado'
                  ? 'bg-secondary-container text-on-secondary-container border-secondary/30'
                  : 'bg-surface-low text-on-surface border-outline-variant';
              return (
                <button
                  key={booth.id}
                  type="button"
                  onClick={() => setSelectedBoothCode(booth.code)}
                  className={`p-3 rounded-md border text-left transition-all ${style} ${
                    selected ? 'ring-2 ring-primary' : ''
                  }`}
                >
                  <p className="font-mono text-sm font-bold">{booth.code}</p>
                  <p className="text-xs truncate">{booth.type}</p>
                  <p className="text-[11px] opacity-80 mt-0.5">{booth.status}</p>
                </button>
              );
            })}
          </div>
        </div>

        {selectedBooth && (
          <div className="lg:col-span-5 rounded-lg border border-outline-variant bg-surface-low p-6 space-y-4">
            <div>
              <p className="text-xs font-semibold text-secondary">{selectedBooth.zone}</p>
              <h3 className="font-headline text-xl font-bold text-on-surface">
                Puesto {selectedBooth.code} — {selectedBooth.type}
              </h3>
            </div>
            <div className="space-y-1.5 text-sm">
              <p>
                <span className="text-on-surface-variant">Estado:</span>{' '}
                <strong className="text-on-surface">{selectedBooth.status}</strong>
              </p>
              <p>
                <span className="text-on-surface-variant">Asignado a:</span>{' '}
                <strong className="text-on-surface">
                  {selectedBooth.assignedTo || 'Sin asignar'}
                </strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {selectedBooth.status === 'Disponible' ? (
                <button
                  type="button"
                  onClick={() => {
                    setPBooth(selectedBooth.code);
                    setParticipantModal(true);
                  }}
                  className="px-4 py-2 rounded-md bg-primary text-on-primary text-xs font-semibold"
                >
                  Asignar participante
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    assignBooth(selectedBooth.code, null, 'Disponible');
                    notify(`Puesto ${selectedBooth.code} liberado.`);
                  }}
                  className="px-4 py-2 rounded-md border border-outline-variant bg-surface-lowest text-xs font-semibold text-on-surface"
                >
                  Liberar puesto
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Participants Table */}
      <section className="rounded-lg border border-outline-variant bg-surface-lowest overflow-hidden">
        <div className="p-5 border-b border-outline-variant flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            <h2 className="font-headline text-lg font-bold text-on-surface">
              Inscriptos y estado de participación
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setParticipantModal(true)}
            className="px-3.5 py-2 rounded-md bg-secondary text-on-secondary text-xs font-semibold hover:opacity-90 whitespace-nowrap"
          >
            Inscribir participante
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-low border-b border-outline-variant text-xs font-semibold text-on-surface-variant">
              <tr>
                <th className="px-5 py-3">Nombre</th>
                <th className="px-5 py-3">Rol</th>
                <th className="px-5 py-3">Puesto</th>
                <th className="px-5 py-3">Teléfono</th>
                <th className="px-5 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {state.eventParticipants.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3 font-semibold text-on-surface">{p.name}</td>
                  <td className="px-5 py-3 text-on-surface-variant">{p.role}</td>
                  <td className="px-5 py-3 font-mono text-xs text-primary">{p.boothCode}</td>
                  <td className="px-5 py-3 font-mono text-xs text-on-surface-variant tabular-nums">
                    {p.phone}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`text-xs font-semibold ${
                        p.status === 'Confirmado' ? 'text-primary' : 'text-secondary'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create Event Modal */}
      {eventModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setEventModal(false)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleCreateEvent}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold text-on-surface">
                Crear nuevo evento o festival
              </h2>
              <button
                type="button"
                onClick={() => setEventModal(false)}
                className="w-8 h-8 rounded-full bg-surface-low flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Nombre del evento</span>
                <input
                  required
                  type="text"
                  value={evtTitle}
                  onChange={(e) => setEvtTitle(e.target.value)}
                  placeholder="Ej: Noche de Artesanos y Música"
                  className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1 text-sm">
                  <span className="font-medium">Día de enero</span>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={evtDay}
                    onChange={(e) => setEvtDay(Number(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm tabular-nums"
                  />
                </label>
                <label className="block space-y-1 text-sm">
                  <span className="font-medium">Horario</span>
                  <input
                    type="text"
                    value={evtTime}
                    onChange={(e) => setEvtTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
                  />
                </label>
              </div>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Categoría</span>
                <select
                  value={evtCategory}
                  onChange={(e) => setEvtCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
                >
                  <option>Festival cultural</option>
                  <option>Feria local</option>
                  <option>Música y danza</option>
                  <option>Experiencia guiada</option>
                </select>
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Lugar</span>
                <input
                  type="text"
                  value={evtLocation}
                  onChange={(e) => setEvtLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
                />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Descripción</span>
                <textarea
                  rows={2}
                  value={evtDesc}
                  onChange={(e) => setEvtDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEventModal(false)}
                className="px-4 py-2 rounded-md border border-outline-variant text-sm font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-primary text-on-primary text-sm font-semibold"
              >
                Guardar evento
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Enroll Participant Modal */}
      {participantModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setParticipantModal(false)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleAddParticipant}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold text-on-surface">
                Inscribir participante o puesto
              </h2>
              <button
                type="button"
                onClick={() => setParticipantModal(false)}
                className="w-8 h-8 rounded-full bg-surface-low flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Nombre o emprendimiento</span>
                <input
                  required
                  type="text"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1 text-sm">
                  <span className="font-medium">Rol</span>
                  <select
                    value={pRole}
                    onChange={(e) => setPRole(e.target.value as EventParticipant['role'])}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
                  >
                    <option value="Artesano">Artesano</option>
                    <option value="Puesto comercial">Puesto comercial</option>
                    <option value="Artista">Artista</option>
                  </select>
                </label>
                <label className="block space-y-1 text-sm">
                  <span className="font-medium">Puesto</span>
                  <select
                    value={pBooth}
                    onChange={(e) => setPBooth(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
                  >
                    {state.eventBooths.map((b) => (
                      <option key={b.code} value={b.code}>
                        {b.code} ({b.status})
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Teléfono</span>
                <input
                  type="text"
                  value={pPhone}
                  onChange={(e) => setPPhone(e.target.value)}
                  placeholder="(0380) 449-0188"
                  className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-low text-sm"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setParticipantModal(false)}
                className="px-4 py-2 rounded-md border border-outline-variant text-sm font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-secondary text-on-secondary text-sm font-semibold"
              >
                Confirmar inscripción
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
