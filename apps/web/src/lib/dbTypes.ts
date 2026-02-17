export type AppRole = 'traveler' | 'pmr' | 'agent' | 'admin';
export type WalletTxType = 'topup' | 'debit' | 'credit' | 'points_add' | 'points_spend';
export type ReservationStatus = 'draft' | 'confirmed' | 'cancelled' | 'in_progress' | 'completed';
export type SegmentMode = 'car' | 'train' | 'bus' | 'plane';
export type SegmentStatus = 'upcoming' | 'in_progress' | 'done' | 'issue';
export type StepCode =
    | 'home_checkin'
    | 'baggage_drop'
    | 'agent_pickup'
    | 'security_control'
    | 'exception_duty_free'
    | 'exception_toilet'
    | 'boarding';

export type StepStatus = 'todo' | 'in_progress' | 'done' | 'skipped' | 'failed';
export type BaggageStatus = 'registered' | 'dropped' | 'loaded' | 'delivered' | 'issue';
export type MissionStatus = 'upcoming' | 'in_progress' | 'done' | 'cancelled';

export interface Profile {
    user_id: string;
    email: string | null;
    full_name: string | null;
    role: AppRole;
    pmr_codes: string[];
    preferences: any;
    created_at: string;
    updated_at: string;
}

export interface WalletAccount {
    user_id: string;
    balance_cents: number;
    points: number;
    created_at: string;
    updated_at: string;
}

export interface WalletTransaction {
    id: string;
    user_id: string;
    type: WalletTxType;
    amount_cents: number;
    points: number;
    reference: string | null;
    created_at: string;
}

export interface Voyage {
    id: string;
    title: string;
    date: string;
    ref_code: string;
    created_at: string;
}

export interface VoyageSegment {
    id: string;
    voyage_id: string;
    idx: number;
    mode: SegmentMode;
    from_label: string;
    to_label: string;
    start_time: string | null;
    end_time: string | null;
    status: SegmentStatus;
    details: any;
}

export interface Reservation {
    id: string;
    user_id: string;
    voyage_id: string;
    status: ReservationStatus;
    traveler_profile: any;
    needs: any;
    total_cents: number;
    created_at: string;
}

export interface CheckinSession {
    id: string;
    reservation_id: string;
    boarding_qr: string | null;
    current_step: StepCode;
    is_completed: boolean;
    created_at: string;
    updated_at: string;
}

export interface CheckinStep {
    id: string;
    session_id: string;
    step: StepCode;
    status: StepStatus;
    payload: any;
    created_at: string;
    updated_at: string;
}

export interface Baggage {
    id: string;
    reservation_id: string;
    label: string;
    code: string;
    baggage_qr: string | null;
    weight_kg: number | null;
    status: BaggageStatus;
    created_at: string;
}

export interface AgentMission {
    id: string;
    reservation_id: string;
    agent_id: string;
    segment_id: string | null;
    status: MissionStatus;
    created_at: string;
}

export interface Notification {
    id: string;
    user_id: string;
    type: string;
    title: string;
    body: string | null;
    read_at: string | null;
    created_at: string;
}
