export type Status = 'pending' | 'assigned' | 'in-progress' | 'completed' | 'cancelled';
export type TransportMode = 'train' | 'bus' | 'plane' | 'car';

export interface Agent {
  id: string;
  name: string;
  avatarUrl?: string;
  phone?: string;
}

export interface Notification {
  id: string;
  stepId?: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  message: string;
  timestamp: string;
  isRead: boolean;
}

export interface Baggage {
  id: string;
  type: 'Valise Cabine' | 'Valise Soute' | 'Sac à dos';
  weight: string;
  ref: string;
  status: 'pending' | 'scanned';
  imageUrl?: string;
}

export interface MissionLog {
  id: string;
  type: 'standard' | 'exception';
  title: string;
  details?: string;
  timestamp: string;
}

export interface ProfileNeeds {
  wheelchair: 'none' | 'manual' | 'electric';
  visual: boolean;
  hearing: boolean;
  assistance: boolean;
  details?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  needs: ProfileNeeds;
}

export interface Step {
  id: string;
  mode: TransportMode;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  status: Status;
  agent?: Agent;
  notifications?: Notification[];
  transferInstructions?: string;
  transferMapUrl?: string; // Placeholder for map image
  disruption?: {
    active: boolean;
    message: string;
    severity: 'warning' | 'critical';
  };
}

export interface Trip {
  id: string;
  ref: string;
  title: string;
  dateRange: string;
  status: Status;
  steps: Step[];
  baggageCount?: number;
}

export interface Mission {
  id: string;
  tripId: string;
  passengerName: string;
  passengerAvatar?: string;
  passengerPhone?: string;
  needs: string[];
  step: Step;
  baggageCount: number;
  baggages: Baggage[];
}

