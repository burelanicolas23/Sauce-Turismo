export type AttractionStatus = 'Habilitado' | 'Caudal óptimo' | 'Visitas guiadas' | 'Con guía local' | 'Acceso directo' | 'Mantenimiento';

export interface Attraction {
  slug: string;
  name: string;
  shortName: string;
  category: string;
  status: AttractionStatus;
  locality: string;
  summary: string;
  description: string;
  heroImage: string;
  gallery: { id: string; url: string; caption: string; slot: 'portada' | 'galeria' | 'tarjeta' }[];
  hours: string;
  fees: string;
  accessibility: string;
  distanceFromSanBlas: string;
  coordinates: string;
  mapX: number; // % coordinate on schematic Route 40 SVG map
  mapY: number;
  services: { icon: string; label: string }[];
  facilities: string[];
  directions: string[];
  monthlyVisits: number;
}

export type EntrepreneurCategory =
  | 'Alojamientos'
  | 'Gastronomía'
  | 'Artesanías'
  | 'Productos regionales'
  | 'Transporte'
  | 'Guías turísticos'
  | 'Servicios generales';

export type EntrepreneurStatus = 'Habilitado' | 'Pendiente';

export interface Entrepreneur {
  id: string;
  name: string;
  owner: string;
  category: EntrepreneurCategory;
  locality: string;
  description: string;
  address: string;
  phone: string;
  whatsapp: string;
  status: EntrepreneurStatus;
  createdAt: string;
  coordinates: string;
}

export interface Camping {
  id: string;
  slug: string;
  name: string;
  locality: string;
  status: 'Habilitado' | 'Mantenimiento' | 'Cerrado';
  occupancy: number;
  capacity: number;
  staff: string[];
  image: string;
  dailyTasks: { id: string; label: string; done: boolean }[];
}

export type EventStatus = 'Confirmado' | 'En planificación' | 'Realizado';

export interface EventBooth {
  id: string;
  code: string;
  zone: string;
  type: 'Artesanos' | 'Gastronomía' | 'Productores' | 'Escenario' | 'Turismo';
  assignedTo: string | null;
  status: 'Ocupado' | 'Disponible' | 'Reservado';
}

export interface EventParticipant {
  id: string;
  eventId: string;
  name: string;
  role: 'Artista' | 'Artesano' | 'Puesto comercial';
  boothCode: string;
  status: 'Confirmado' | 'Pendiente';
  phone: string;
}

export interface MunicipalEvent {
  id: string;
  title: string;
  category: string;
  dateLabel: string;
  dayNumber: number;
  timeLabel: string;
  location: string;
  description: string;
  status: EventStatus;
  image: string;
}

export type ClaimCategory =
  | 'Limpieza'
  | 'Sanitarios'
  | 'Alumbrado'
  | 'Cartelería'
  | 'Caminos'
  | 'Instalaciones'
  | 'Residuos'
  | 'Otros';

export type ClaimStatus = 'Pendiente' | 'En proceso' | 'Solucionado';
export type ClaimPriority = 'Alta' | 'Media' | 'Baja';

export interface ClaimHistoryEntry {
  id: string;
  title: string;
  detail: string;
  author: string;
  timestamp: string;
}

export interface MaintenanceClaim {
  id: string;
  date: string;
  description: string;
  place: string;
  locationDetail: string;
  category: ClaimCategory;
  responsibleArea: string;
  assignedCrew: string;
  priority: ClaimPriority;
  status: ClaimStatus;
  coordinates: string;
  image: string;
  resolvedAt?: string;
  history: ClaimHistoryEntry[];
}

export interface TeamActivity {
  id: string;
  initials: string;
  actor: string;
  action: string;
  section: string;
  time: string;
  tone: 'olive' | 'terracotta' | 'river';
}

export interface MunicipalNotice {
  id: string;
  title: string;
  description: string;
  icon: 'schedule' | 'accessible' | 'water' | 'info';
  createdAt: string;
}

export interface AssistantFAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  relatedSlug?: string;
  approved: boolean;
  updatedAt: string;
}

export interface UnansweredQuery {
  id: string;
  date: string;
  query: string;
  reason: string;
  status: 'Pendiente' | 'Respondida';
}

export interface GalleryItem {
  id: string;
  attractionSlug: string;
  attractionName: string;
  url: string;
  caption: string;
  slot: 'Portada / Banner principal' | 'Galería de fotografías y ficha' | 'Tarjeta secundaria';
  updatedAt: string;
}

export interface SaucesState {
  visitorsRegistered: number;
  inquiriesCount: number;
  attractions: Attraction[];
  entrepreneurs: Entrepreneur[];
  campings: Camping[];
  events: MunicipalEvent[];
  eventParticipants: EventParticipant[];
  eventBooths: EventBooth[];
  claims: MaintenanceClaim[];
  activities: TeamActivity[];
  notices: MunicipalNotice[];
  faqs: AssistantFAQ[];
  unansweredQueries: UnansweredQuery[];
  gallery: GalleryItem[];
}
