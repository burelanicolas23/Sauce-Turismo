'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  SaucesState,
  Entrepreneur,
  MunicipalEvent,
  EventParticipant,
  MaintenanceClaim,
  ClaimStatus,
  ClaimPriority,
  MunicipalNotice,
  AssistantFAQ,
  GalleryItem,
  Camping,
  TeamActivity,
} from '@/lib/types';
import { INITIAL_STATE, IMAGES } from '@/lib/data';

const STORAGE_KEY = 'sauces_turismo_digital_v1';

interface SaucesContextValue {
  state: SaucesState;
  hydrated: boolean;
  resetDemoData: () => void;
  registerVisitor: (count?: number, note?: string) => void;
  addNotice: (notice: Omit<MunicipalNotice, 'id' | 'createdAt'>) => void;
  updateCamping: (id: string, patch: Partial<Pick<Camping, 'status' | 'occupancy'>>) => void;
  toggleCampingTask: (campingId: string, taskId: string) => void;
  addEntrepreneur: (item: Omit<Entrepreneur, 'id' | 'createdAt' | 'coordinates'>) => void;
  setEntrepreneurStatus: (id: string, status: Entrepreneur['status']) => void;
  addEvent: (evt: Omit<MunicipalEvent, 'id' | 'image'>) => void;
  addEventParticipant: (p: Omit<EventParticipant, 'id'>) => void;
  assignBooth: (code: string, assignedTo: string | null, status: 'Ocupado' | 'Disponible' | 'Reservado') => void;
  addClaim: (claim: Omit<MaintenanceClaim, 'id' | 'date' | 'history' | 'coordinates' | 'image'>) => MaintenanceClaim;
  updateClaim: (id: string, status: ClaimStatus, assignedCrew: string, note: string, priority?: ClaimPriority) => void;
  addFaq: (faq: Omit<AssistantFAQ, 'id' | 'updatedAt' | 'approved'>) => void;
  deleteFaq: (id: string) => void;
  resolveUnansweredQuery: (queryId: string, question: string, answer: string, category: string) => void;
  logUnansweredQuery: (query: string, reason: string) => void;
  addGalleryItem: (item: Omit<GalleryItem, 'id' | 'updatedAt'>) => void;
  deleteGalleryItem: (id: string) => void;
  replaceGalleryImage: (id: string, url: string) => void;
}

const SaucesContext = createContext<SaucesContextValue | null>(null);

function formatShortDate(d = new Date()): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

function formatNowTime(d = new Date()): string {
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${min} hs`;
}

function makeActivity(actor: string, initials: string, action: string, section: string, tone: TeamActivity['tone'] = 'olive'): TeamActivity {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    initials,
    actor,
    action,
    section,
    time: formatNowTime(),
    tone,
  };
}

export function SaucesProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SaucesState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<SaucesState>;
          setState((prev) => ({
            ...prev,
            ...parsed,
            attractions: parsed.attractions?.length ? parsed.attractions : prev.attractions,
            campings: parsed.campings?.length ? parsed.campings : prev.campings,
          }));
        }
      } catch {
        // Ignore corrupt localStorage and keep seed data
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota full (e.g. very large data URL)
    }
  }, [state, hydrated]);

  const resetDemoData = useCallback(() => {
    setState(INITIAL_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const registerVisitor = useCallback((count = 1, note?: string) => {
    setState((prev) => ({
      ...prev,
      visitorsRegistered: prev.visitorsRegistered + count,
      activities: [
        makeActivity(
          'Laura Morales',
          'LM',
          `registró ${count} ${count === 1 ? 'visitante' : 'visitantes'}${note ? ` en ${note}` : ''}.`,
          'Visitantes',
          'river'
        ),
        ...prev.activities.slice(0, 11),
      ],
    }));
  }, []);

  const addNotice = useCallback((notice: Omit<MunicipalNotice, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      notices: [
        {
          ...notice,
          id: `not-${Date.now()}`,
          createdAt: formatShortDate(),
        },
        ...prev.notices,
      ],
      activities: [
        makeActivity('Laura Morales', 'LM', `publicó el aviso "${notice.title}".`, 'Avisos', 'terracotta'),
        ...prev.activities.slice(0, 11),
      ],
    }));
  }, []);

  const updateCamping = useCallback((id: string, patch: Partial<Pick<Camping, 'status' | 'occupancy'>>) => {
    setState((prev) => {
      const target = prev.campings.find((c) => c.id === id);
      if (!target) return prev;
      const nextOccupancy = patch.occupancy !== undefined ? Math.max(0, Math.min(target.capacity, patch.occupancy)) : target.occupancy;
      return {
        ...prev,
        campings: prev.campings.map((c) => (c.id === id ? { ...c, ...patch, occupancy: nextOccupancy } : c)),
        activities: [
          makeActivity(
            'María Gómez',
            'MG',
            `actualizó ${target.name}${patch.status ? ` a ${patch.status}` : ` (${nextOccupancy}/${target.capacity} personas)`}.`,
            'Campings y balnearios',
            'olive'
          ),
          ...prev.activities.slice(0, 11),
        ],
      };
    });
  }, []);

  const toggleCampingTask = useCallback((campingId: string, taskId: string) => {
    setState((prev) => ({
      ...prev,
      campings: prev.campings.map((c) =>
        c.id !== campingId
          ? c
          : {
              ...c,
              dailyTasks: c.dailyTasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
            }
      ),
    }));
  }, []);

  const addEntrepreneur = useCallback((item: Omit<Entrepreneur, 'id' | 'createdAt' | 'coordinates'>) => {
    const newItem: Entrepreneur = {
      ...item,
      id: `emp-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      coordinates: '-28.4105, -67.0921',
    };
    setState((prev) => ({
      ...prev,
      entrepreneurs: [newItem, ...prev.entrepreneurs],
      activities: [
        makeActivity('Carlos Vega', 'CV', `registró el emprendimiento ${item.name} (${item.locality}).`, 'Emprendedores', 'terracotta'),
        ...prev.activities.slice(0, 11),
      ],
    }));
  }, []);

  const setEntrepreneurStatus = useCallback((id: string, status: Entrepreneur['status']) => {
    setState((prev) => {
      const target = prev.entrepreneurs.find((e) => e.id === id);
      if (!target) return prev;
      return {
        ...prev,
        entrepreneurs: prev.entrepreneurs.map((e) => (e.id === id ? { ...e, status } : e)),
        activities: [
          makeActivity('Laura Morales', 'LM', `marcó a ${target.name} como ${status}.`, 'Emprendedores', 'olive'),
          ...prev.activities.slice(0, 11),
        ],
      };
    });
  }, []);

  const addEvent = useCallback((evt: Omit<MunicipalEvent, 'id' | 'image'>) => {
    const newEvt: MunicipalEvent = {
      ...evt,
      id: `evt-${Date.now()}`,
      image: IMAGES.hero,
    };
    setState((prev) => ({
      ...prev,
      events: [...prev.events, newEvt].sort((a, b) => a.dayNumber - b.dayNumber),
      activities: [
        makeActivity('Laura Morales', 'LM', `creó el evento "${evt.title}".`, 'Eventos', 'river'),
        ...prev.activities.slice(0, 11),
      ],
    }));
  }, []);

  const addEventParticipant = useCallback((p: Omit<EventParticipant, 'id'>) => {
    setState((prev) => ({
      ...prev,
      eventParticipants: [{ ...p, id: `ep-${Date.now()}` }, ...prev.eventParticipants],
      activities: [
        makeActivity('Laura Morales', 'LM', `inscribió a ${p.name} (${p.role}).`, 'Eventos', 'river'),
        ...prev.activities.slice(0, 11),
      ],
    }));
  }, []);

  const assignBooth = useCallback((code: string, assignedTo: string | null, status: 'Ocupado' | 'Disponible' | 'Reservado') => {
    setState((prev) => ({
      ...prev,
      eventBooths: prev.eventBooths.map((b) => (b.code === code ? { ...b, assignedTo, status } : b)),
    }));
  }, []);

  const addClaim = useCallback(
    (claim: Omit<MaintenanceClaim, 'id' | 'date' | 'history' | 'coordinates' | 'image'>): MaintenanceClaim => {
      const nextNum = 42 + Math.floor(Math.random() * 50);
      const created: MaintenanceClaim = {
        ...claim,
        id: `REC-2026-${String(nextNum).padStart(3, '0')}`,
        date: formatShortDate(),
        coordinates: '-28.4310, -67.0985',
        image: claim.place.includes('Hualco')
          ? IMAGES.hualco
          : claim.place.includes('Olla')
          ? IMAGES.laOlla
          : claim.place.includes('Cola')
          ? IMAGES.colaNovia
          : claim.place.includes('Kilómetro')
          ? IMAGES.ruta40
          : IMAGES.andolucas,
        history: [
          {
            id: `h-${Date.now()}`,
            title: 'Reclamo registrado',
            detail: `Incidencia cargada para ${claim.place} y derivada a ${claim.responsibleArea}.`,
            author: 'Laura Morales',
            timestamp: `${formatShortDate().slice(0, 5)} · ${formatNowTime().replace(' hs', '')}`,
          },
        ],
      };
      setState((prev) => ({
        ...prev,
        claims: [created, ...prev.claims],
        activities: [
          makeActivity('Laura Morales', 'LM', `registró el reclamo ${created.id} en ${created.place}.`, 'Reclamos y mantenimiento', 'terracotta'),
          ...prev.activities.slice(0, 11),
        ],
      }));
      return created;
    },
    []
  );

  const updateClaim = useCallback(
    (id: string, status: ClaimStatus, assignedCrew: string, note: string, priority?: ClaimPriority) => {
      setState((prev) => ({
        ...prev,
        claims: prev.claims.map((c) => {
          if (c.id !== id) return c;
          const entry = {
            id: `h-${Date.now()}`,
            title: note.trim() ? `Estado: ${status} — ${assignedCrew}` : `Estado actualizado a ${status}`,
            detail: note.trim() || `Asignado a ${assignedCrew}.`,
            author: 'Laura Morales',
            timestamp: `${formatShortDate().slice(0, 5)} · ${formatNowTime().replace(' hs', '')}`,
          };
          return {
            ...c,
            status,
            assignedCrew,
            priority: priority ?? c.priority,
            resolvedAt: status === 'Solucionado' ? formatShortDate() : undefined,
            history: [entry, ...c.history],
          };
        }),
        activities: [
          makeActivity('Jorge Díaz', 'JD', `actualizó ${id} a ${status}.`, 'Reclamos y mantenimiento', 'olive'),
          ...prev.activities.slice(0, 11),
        ],
      }));
    },
    []
  );

  const addFaq = useCallback((faq: Omit<AssistantFAQ, 'id' | 'updatedAt' | 'approved'>) => {
    setState((prev) => ({
      ...prev,
      faqs: [
        {
          ...faq,
          id: `faq-${Date.now()}`,
          approved: true,
          updatedAt: formatShortDate(),
        },
        ...prev.faqs,
      ],
      activities: [
        makeActivity('Laura Morales', 'LM', `aprobó una nueva respuesta oficial para Sauces te guía.`, 'Asistente virtual', 'river'),
        ...prev.activities.slice(0, 11),
      ],
    }));
  }, []);

  const deleteFaq = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((f) => f.id !== id),
    }));
  }, []);

  const resolveUnansweredQuery = useCallback((queryId: string, question: string, answer: string, category: string) => {
    setState((prev) => ({
      ...prev,
      unansweredQueries: prev.unansweredQueries.map((q) => (q.id === queryId ? { ...q, status: 'Respondida' } : q)),
      faqs: [
        {
          id: `faq-${Date.now()}`,
          question,
          answer,
          category,
          approved: true,
          updatedAt: formatShortDate(),
        },
        ...prev.faqs,
      ],
      activities: [
        makeActivity('Laura Morales', 'LM', `resolvió una consulta pendiente del asistente virtual.`, 'Asistente virtual', 'river'),
        ...prev.activities.slice(0, 11),
      ],
    }));
  }, []);

  const logUnansweredQuery = useCallback((query: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      inquiriesCount: prev.inquiriesCount + 1,
      unansweredQueries: [
        {
          id: `uq-${Date.now()}`,
          date: formatShortDate(),
          query,
          reason,
          status: 'Pendiente',
        },
        ...prev.unansweredQueries,
      ],
    }));
  }, []);

  const addGalleryItem = useCallback((item: Omit<GalleryItem, 'id' | 'updatedAt'>) => {
    setState((prev) => {
      const nextGallery = [
        {
          ...item,
          id: `gal-${Date.now()}`,
          updatedAt: 'Hoy',
        },
        ...prev.gallery,
      ];
      const nextAttractions = prev.attractions.map((attr) => {
        if (attr.slug !== item.attractionSlug) return attr;
        if (item.slot === 'Portada / Banner principal') {
          return { ...attr, heroImage: item.url };
        }
        return {
          ...attr,
          gallery: [{ id: `ag-${Date.now()}`, url: item.url, caption: item.caption, slot: 'galeria' as const }, ...attr.gallery],
        };
      });
      return {
        ...prev,
        gallery: nextGallery,
        attractions: nextAttractions,
        activities: [
          makeActivity('Laura Morales', 'LM', `subió una fotografía a ${item.attractionName}.`, 'Galería de atractivos', 'olive'),
          ...prev.activities.slice(0, 11),
        ],
      };
    });
  }, []);

  const deleteGalleryItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((g) => g.id !== id),
    }));
  }, []);

  const replaceGalleryImage = useCallback((id: string, url: string) => {
    setState((prev) => {
      const target = prev.gallery.find((g) => g.id === id);
      if (!target) return prev;
      return {
        ...prev,
        gallery: prev.gallery.map((g) => (g.id === id ? { ...g, url, updatedAt: 'Hoy' } : g)),
        attractions:
          target.slot === 'Portada / Banner principal'
            ? prev.attractions.map((a) => (a.slug === target.attractionSlug ? { ...a, heroImage: url } : a))
            : prev.attractions,
      };
    });
  }, []);

  return (
    <SaucesContext.Provider
      value={{
        state,
        hydrated,
        resetDemoData,
        registerVisitor,
        addNotice,
        updateCamping,
        toggleCampingTask,
        addEntrepreneur,
        setEntrepreneurStatus,
        addEvent,
        addEventParticipant,
        assignBooth,
        addClaim,
        updateClaim,
        addFaq,
        deleteFaq,
        resolveUnansweredQuery,
        logUnansweredQuery,
        addGalleryItem,
        deleteGalleryItem,
        replaceGalleryImage,
      }}
    >
      {children}
    </SaucesContext.Provider>
  );
}

export function useSauces() {
  const ctx = useContext(SaucesContext);
  if (!ctx) throw new Error('useSauces debe utilizarse dentro de SaucesProvider');
  return ctx;
}
