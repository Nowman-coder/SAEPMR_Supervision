/**
 * useSupervisionData.js
 * ─────────────────────
 * Custom hooks React pour la supervision.
 * Chaque hook gère : fetch initial, loading, error, refetch,
 * et abonnement Realtime Supabase pour les mises à jour en direct.
 */
import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "../api/supabaseClient";
import {
  fetchAgents,
  fetchTravelers,
  fetchActiveReservations,
  fetchKPIs,
} from "../services/supervisionService";

// ──────────────────────────────────────────────
// Hook générique (DRY)
// ──────────────────────────────────────────────
function useSupabaseQuery(queryFn) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  const refetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await queryFn();
      if (mountedRef.current) {
        setData(result);
      }
    } catch (err) {
      console.error("[useSupabaseQuery]", err);
      if (mountedRef.current) setError(err.message ?? String(err));
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [queryFn]);

  useEffect(() => {
    mountedRef.current = true;
    refetch();
    return () => {
      mountedRef.current = false;
    };
  }, [refetch]);

  return { data, loading, error, refetch, setData };
}

// ──────────────────────────────────────────────
// 1. useAgents
// ──────────────────────────────────────────────
export function useAgents() {
  const queryFn = useCallback(() => fetchAgents(), []);
  const hook = useSupabaseQuery(queryFn);

  useEffect(() => {
    // Realtime : écoute les changements sur profiles (agent) et agent_shifts
    const channel = supabase
      .channel("agents-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        () => hook.refetch()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "agent_shifts" },
        () => hook.refetch()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return hook;
}

// ──────────────────────────────────────────────
// 2. useTravelers
// ──────────────────────────────────────────────
export function useTravelers() {
  const queryFn = useCallback(() => fetchTravelers(), []);
  const hook = useSupabaseQuery(queryFn);

  useEffect(() => {
    const channel = supabase
      .channel("travelers-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        () => hook.refetch()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return hook;
}

// ──────────────────────────────────────────────
// 3. useReservations
// ──────────────────────────────────────────────
export function useReservations() {
  const queryFn = useCallback(() => fetchActiveReservations(), []);
  const hook = useSupabaseQuery(queryFn);

  useEffect(() => {
    const channel = supabase
      .channel("reservations-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reservations" },
        () => hook.refetch()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "assignments" },
        () => hook.refetch()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "voyage_segments" },
        () => hook.refetch()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return hook;
}

// ──────────────────────────────────────────────
// 4. useKPIs
// ──────────────────────────────────────────────
export function useKPIs() {
  const [kpis, setKpis] = useState({
    pmrWaiting: 0,
    agentsOnShift: 0,
    missionsInProgress: 0,
    missionsTotal: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  const refetch = useCallback(async () => {
    try {
      setLoading(true);
      const result = await fetchKPIs();
      if (mountedRef.current) setKpis(result);
    } catch (err) {
      console.error("[useKPIs]", err);
      if (mountedRef.current) setError(err.message ?? String(err));
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    refetch();

    // Rafraîchir les KPIs toutes les 30 secondes
    const interval = setInterval(refetch, 30_000);

    // Aussi écouter les changements en temps réel
    const channel = supabase
      .channel("kpis-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reservations" },
        () => refetch()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "assignments" },
        () => refetch()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "agent_shifts" },
        () => refetch()
      )
      .subscribe();

    return () => {
      mountedRef.current = false;
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [refetch]);

  return { kpis, loading, error, refetch };
}
