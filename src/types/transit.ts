export type TransportMode =
  | 'TransJakarta'
  | 'JakLingko'
  | 'KRL'
  | 'LRT'
  | 'MRT'
  | 'Jalan Kaki'
  | 'Multi-Moda';

export type RouteStatus =
  | 'Berjalan Lancar'
  | 'Padat Merayap'
  | 'Transit Terjadwal'
  | 'Tiba di Tujuan';

export interface TransitStep {
  id: string;
  stepNumber: number;
  mode: Exclude<TransportMode, 'Multi-Moda'>;
  instruction: string;
  detail: string;
  durationOrDistance: string;
  coordinates: [number, number];
  stationName: string;
}

export interface RouteStop {
  name: string;
  coordinates: [number, number];
  mode: Exclude<TransportMode, 'Multi-Moda'>;
  order?: number;
}

export interface TransitRoute {
  id: string;
  mode: TransportMode;
  origin: string;
  destination: string;
  status: RouteStatus;
  eta: string;
  currentLocation: string;
  totalDuration: string;
  durationMinutes?: number;
  isFastest?: boolean;
  modeCombination?: string;
  corridorName: string;
  pathCoordinates: [number, number][];
  steps: TransitStep[];
  intermediateStops?: RouteStop[];
  approachStops?: RouteStop[];
}

export interface StationStop {
  id: string;
  name: string;
  type: 'KRL' | 'MRT' | 'LRT' | 'TransJakarta' | 'JakLingko' | 'Terpadu';
  coordinates: [number, number];
  address: string;
  nextArrival: string;
  crowdLevel: 'Lengang' | 'Normal' | 'Padat';
}

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  quickActions?: string[];
}
