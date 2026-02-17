import { supabase } from './supabaseClient';
import type {
    Voyage, VoyageSegment, Reservation, CheckinSession, CheckinStep,
    AgentMission, WalletAccount, WalletTransaction, StepCode, StepStatus, CheckinStep as CheckinStepType, Notification
} from './dbTypes';

// --- VOYAGE ---

export async function getVoyage(voyageId: string) {
    const { data: voyage, error: vError } = await supabase
        .from('voyages')
        .select('*')
        .eq('id', voyageId)
        .single();

    if (vError) throw vError;

    const { data: segments, error: sError } = await supabase
        .from('voyage_segments')
        .select('*')
        .eq('voyage_id', voyageId)
        .order('idx', { ascending: true });

    if (sError) throw sError;

    return { voyage: voyage as Voyage, segments: segments as VoyageSegment[] };
}

// --- RESERVATION ---

export async function getMyReservationForVoyage(voyageId: string) {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session?.user) return null;

    const { data, error } = await supabase
        .from('reservations')
        .select('*')
        .eq('voyage_id', voyageId)
        .eq('user_id', session.session.user.id)
        .maybeSingle();

    if (error) throw error;
    return data as Reservation | null;
}

export async function createReservation(voyageId: string, needs: any = {}, totalCents: number = 0) {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session?.user) throw new Error('Not authenticated');

    const { data, error } = await supabase
        .from('reservations')
        .insert({
            user_id: session.session.user.id,
            voyage_id: voyageId,
            status: 'confirmed',
            needs,
            total_cents: totalCents,
            traveler_profile: {}
        })
        .select()
        .single();

    if (error) throw error;
    return data as Reservation;
}

// --- CHECKIN ---

export async function getCheckin(reservationId: string) {
    const { data: session, error: sError } = await supabase
        .from('checkin_sessions')
        .select('*')
        .eq('reservation_id', reservationId)
        .maybeSingle();

    if (sError) throw sError;
    if (!session) return null;

    const { data: steps, error: stError } = await supabase
        .from('checkin_steps')
        .select('*')
        .eq('session_id', session.id);

    if (stError) throw stError;

    // Manual sort by step enum order helper could be added if needed, 
    // but let's rely on list order for now or sort in UI
    return { session: session as CheckinSession, steps: steps as CheckinStep[] };
}

export async function initCheckin(reservationId: string) {
    const { data, error } = await supabase.rpc('init_checkin', { p_reservation_id: reservationId });
    if (error) throw error;
    return data as string; // returns session id
}

export async function advanceCheckinStep(reservationId: string, step: StepCode, status: StepStatus, payload: any = {}) {
    const { error } = await supabase.rpc('advance_checkin_step', {
        p_reservation_id: reservationId,
        p_step: step,
        p_status: status,
        p_payload: payload
    });
    if (error) throw error;
}

// --- AGENT ---

export async function getAgentMissions(status?: string) {
    let query = supabase.from('agent_missions').select('*, reservation:reservations(*, voyage:voyages(*))');
    if (status) {
        query = query.eq('status', status);
    }
    const { data, error } = await query;
    if (error) throw error;
    return data as (AgentMission & { reservation: any })[];
}

// --- WALLET ---

export async function getWallet() {
    const { data, error } = await supabase
        .from('wallet_accounts')
        .select('*')
        .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 is no rows
    return data as WalletAccount | null;
}

export async function listWalletTx() {
    const { data, error } = await supabase
        .from('wallet_transactions')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data as WalletTransaction[];
}

export async function walletTopup(amountCents: number, reference?: string) {
    const { error } = await supabase.rpc('wallet_topup', {
        p_amount_cents: amountCents,
        p_reference: reference ?? null,
    });
    if (error) throw error;
}

export async function walletDebit(amountCents: number, reference?: string) {
    const { error } = await supabase.rpc('wallet_debit', {
        p_amount_cents: amountCents,
        p_reference: reference ?? null,
    });
    if (error) throw error;
}

// --- NOTIFICATIONS ---

export async function getNotifications() {
    const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Notification[];
}

export async function markNotificationRead(id: string) {
    const { error } = await supabase
        .from('notifications')
        .update({ read_at: new Date().toISOString() })
        .eq('id', id);
    if (error) throw error;
}
