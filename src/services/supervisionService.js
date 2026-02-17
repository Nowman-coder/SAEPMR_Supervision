/**
 * supervisionService.js
 * ─────────────────────
 * Toutes les fonctions de lecture / écriture Supabase
 * utilisées par le back‑office Supervision.
 */
import { supabase } from "../api/supabaseClient";

// ──────────────────────────────────────────────
// 1. AGENTS
// ──────────────────────────────────────────────

/**
 * Récupère tous les profils agent + leurs shifts actuels.
 * La FK agent_shifts.agent_id → profiles.user_id
 * permet le select imbriqué.
 */
export async function fetchAgents() {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      `
      user_id,
      email,
      full_name,
      role,
      phone,
      agent_shifts (
        id,
        start_at,
        end_at,
        type
      )
    `
    )
    .eq("role", "agent")
    .order("full_name", { ascending: true });

  if (error) throw error;

  // Normalise : chaque agent a au plus 1 shift actif
  return data.map((agent) => ({
    ...agent,
    current_shift: agent.agent_shifts?.[0] ?? null,
  }));
}

// ──────────────────────────────────────────────
// 2. VOYAGEURS PMR
// ──────────────────────────────────────────────

/**
 * Récupère tous les voyageurs (role = 'traveler' ou 'pmr').
 */
export async function fetchTravelers() {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      `
      user_id,
      email,
      full_name,
      role,
      phone,
      type_handicap,
      besoins_specifiques,
      pmr_codes,
      emergency_contact,
      emergency_phone
    `
    )
    .in("role", ["traveler", "pmr"])
    .order("full_name", { ascending: true });

  if (error) throw error;
  return data;
}

// ──────────────────────────────────────────────
// 3. RÉSERVATIONS ACTIVES + SEGMENTS + MISSIONS
// ──────────────────────────────────────────────

/**
 * Récupère les réservations actives avec toute la chaîne :
 *   reservation → voyage → voyage_segments
 *   reservation → assignments (+ profil de l'agent assigné)
 *   reservation → profiles (le voyageur)
 */
export async function fetchActiveReservations() {
  const { data, error } = await supabase
    .from("reservations")
    .select(
      `
      id,
      traveler_profile,
      needs,
      created_at,
      updated_at,
      user_id,
      voyage_id,
      profiles!reservations_user_id_fkey (
        user_id,
        full_name,
        email,
        phone,
        type_handicap,
        pmr_codes,
        besoins_specifiques
      ),
      voyages!reservations_voyage_id_fkey (
        id,
        title,
        date,
        ref_code,
        created_at
      )
    `
    )
    .order("created_at", { ascending: false });

  if (error) throw error;

  // Pour chaque réservation, on récupère aussi les segments du voyage
  // via une requête séparée (plus fiable que le select imbriqué via FK indirecte)
  const voyageIds = [...new Set(data.map((r) => r.voyage_id))];
  
  let segments = [];
  if (voyageIds.length > 0) {
    const { data: segData, error: segError } = await supabase
      .from("voyage_segments")
      .select("*")
      .in("voyage_id", voyageIds)
      .order("voyage_id", { ascending: true })
      .order("idx", { ascending: true });

    if (segError) throw segError;
    segments = segData || [];
  }

  // Récupérer les assignments (missions) pour tous les segments de ces voyages
  const segmentIds = segments.map((s) => s.id);
  let assignments = [];
  if (segmentIds.length > 0) {
    const { data: assignData, error: assignError } = await supabase
      .from("assignments")
      .select(
        `
        id,
        segment_id,
        agent_id,
        status,
        assigned_at,
        completed_at,
        profiles:agent_id (
          user_id,
          full_name,
          email,
          phone
        )
      `
      )
      .in("segment_id", segmentIds);

    if (assignError) throw assignError;
    assignments = assignData || [];
  }

  // Attacher les segments et assignments à chaque réservation
  return data.map((reservation) => {
    const voyageSegments = segments.filter(
      (s) => s.voyage_id === reservation.voyage_id
    );

    const segmentAssignments = voyageSegments.flatMap((seg) =>
      assignments.filter((a) => a.segment_id === seg.id)
    );

    return {
      ...reservation,
      segments: voyageSegments,
      assignments: segmentAssignments,
    };
  });
}

// ──────────────────────────────────────────────
// 4. KPIs (compteurs pour le dashboard)
// ──────────────────────────────────────────────

export async function fetchKPIs() {
  // Requêtes en parallèle pour les compteurs
  const [
    { count: pmrWaiting },
    { count: agentsOnShift },
    { count: missionsInProgress },
    { count: missionsTotal },
  ] = await Promise.all([
    // Réservations actives
    supabase
      .from("reservations")
      .select("id", { count: "exact", head: true }),

    // Agents avec shift actif
    supabase
      .from("agent_shifts")
      .select("id", { count: "exact", head: true }),

    // Assignments en cours
    supabase
      .from("assignments")
      .select("id", { count: "exact", head: true })
      .eq("status", "IN_PROGRESS"),

    // Total assignments
    supabase
      .from("assignments")
      .select("id", { count: "exact", head: true }),
  ]);

  return {
    pmrWaiting: pmrWaiting ?? 0,
    agentsOnShift: agentsOnShift ?? 0,
    missionsInProgress: missionsInProgress ?? 0,
    missionsTotal: missionsTotal ?? 0,
  };
}

// ──────────────────────────────────────────────
// 5. DISPATCHING — Assigner un agent à un segment
// ──────────────────────────────────────────────

/**
 * Crée une assignment pour lier un agent à un segment précis.
 *
 * @param {string} agentId        UUID de l'agent (profiles.user_id)
 * @param {string} segmentId      UUID du segment (voyage_segments.id) - OBLIGATOIRE
 */
export async function assignAgentToSegment(agentId, segmentId) {
  if (!segmentId) {
    throw new Error("segmentId is required for assignment");
  }

  // Vérifier si une assignment existe déjà pour ce segment
  const { data: existing } = await supabase
    .from("assignments")
    .select("id")
    .eq("segment_id", segmentId)
    .maybeSingle();

  if (existing) {
    // Mettre à jour l'assignment existant
    const { data, error } = await supabase
      .from("assignments")
      .update({
        agent_id: agentId,
        status: "ASSIGNED",
      })
      .eq("id", existing.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Créer une nouvelle assignment
  const { data, error } = await supabase
    .from("assignments")
    .insert({
      segment_id: segmentId,
      agent_id: agentId,
      status: "ASSIGNED",
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Met à jour le statut d'une assignment.
 * Si le statut devient DONE, définit automatiquement completed_at.
 */
export async function updateMissionStatus(assignmentId, newStatus) {
  const updateData = { status: newStatus };
  
  // Si le statut est DONE, définir completed_at au timestamp actuel
  if (newStatus === "DONE") {
    updateData.completed_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("assignments")
    .update(updateData)
    .eq("id", assignmentId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Supprime une assignment (dé-assigner un agent).
 */
export async function unassignMission(assignmentId) {
  const { error } = await supabase
    .from("assignments")
    .delete()
    .eq("id", assignmentId);

  if (error) throw error;
}

// ──────────────────────────────────────────────
// 6. NOTIFICATIONS (pour les alertes du layout)
// ──────────────────────────────────────────────

export async function fetchUnreadNotifications() {
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("status", "PENDING")
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) throw error;
  return data || [];
}

export async function markNotificationRead(notificationId) {
  const { error } = await supabase
    .from("notifications")
    .update({ 
      status: "DONE",
      responded_at: new Date().toISOString()
    })
    .eq("id", notificationId);

  if (error) throw error;
}
