import React, { useEffect, useRef } from "react";
import { useOutletContext } from "react-router-dom";
import {
  FiMapPin,
  FiAlertTriangle,
  FiUsers,
  FiClock,
  FiActivity,
  FiCheckCircle,
} from "react-icons/fi";
import mapboxgl from "mapbox-gl";
import { useKPIs, useAgents, useReservations } from "../../hooks/useSupervisionData";

mapboxgl.accessToken = process.env.REACT_APP_MAPBOX_TOKEN;

const NetworkOverview = () => {
  const { network } = useOutletContext();
  const mapContainerRef = useRef(null);

  // ── Données en temps réel ──
  const { kpis, loading: kpiLoading } = useKPIs();
  const { data: agents, loading: agentsLoading } = useAgents();
  const { data: reservations, loading: reservationsLoading } = useReservations();

  // Calculer les segments non assignés
  const unassignedSegments = reservations.reduce((count, r) => {
    const assignedSegmentIds = (r.assignments || []).map((m) => m.segment_id);
    const unassigned = (r.segments || []).filter(
      (s) => !assignedSegmentIds.includes(s.id) && s.status !== "done"
    );
    return count + unassigned.length;
  }, 0);

  const availableAgents = agents.filter(
    (a) => a.current_shift !== null
  );

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: [2.3522, 48.8566],
      zoom: 10,
    });

    return () => map.remove();
  }, []);

  const kpiCards = [
    {
      label: "Réservations actives",
      value: kpiLoading ? "…" : kpis.pmrWaiting,
      icon: <FiClock />,
      color: "text-warning",
      bgColor: "bg-warning/15",
    },
    {
      label: "Segments non assignés",
      value: reservationsLoading ? "…" : unassignedSegments,
      icon: <FiAlertTriangle />,
      color: "text-error",
      bgColor: "bg-error/15",
    },
    {
      label: "Agents disponibles",
      value: agentsLoading ? "…" : availableAgents.length,
      icon: <FiUsers />,
      color: "text-success",
      bgColor: "bg-success/15",
    },
    {
      label: "Missions en cours",
      value: kpiLoading ? "…" : kpis.missionsInProgress,
      icon: <FiActivity />,
      color: "text-primary",
      bgColor: "bg-primary/15",
    },
  ];

  return (
    <div className="px-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold">Dashboard Supervision</h2>
          <p className="text-text-muted text-sm">
            Vision instantanée du réseau : {network}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {kpiCards.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-card border border-border rounded-2xl p-5 flex items-center gap-4 hover:border-primary/40 transition"
          >
            <div
              className={`w-12 h-12 rounded-xl ${kpi.bgColor} ${kpi.color} flex items-center justify-center text-xl`}
            >
              {kpi.icon}
            </div>
            <div>
              <p className="text-text-muted text-sm">{kpi.label}</p>
              <p className="text-2xl font-semibold">{kpi.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Map + Résumé rapide */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Map */}
        <div className="xl:col-span-2 h-[420px] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Plan réseau</h3>
            <span className="text-text-muted text-sm">{network}</span>
          </div>
          <div className="flex-1 rounded-2xl overflow-hidden border border-border">
            <div ref={mapContainerRef} className="w-full h-full" />
          </div>
        </div>

        {/* Sidebar résumé */}
        <div className="flex flex-col gap-4">
          {/* Derniers agents disponibles */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <FiUsers className="text-success" />
              Agents disponibles ({availableAgents.length})
            </h3>
            {agentsLoading ? (
              <p className="text-text-muted text-sm">Chargement…</p>
            ) : availableAgents.length === 0 ? (
              <p className="text-text-muted text-sm">Aucun agent disponible</p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {availableAgents.slice(0, 6).map((agent) => (
                  <div
                    key={agent.user_id}
                    className="flex items-center justify-between px-3 py-2 bg-bg-tertiary rounded-xl"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {agent.full_name || agent.email}
                      </p>
                      <p className="text-xs text-text-muted">
                        {agent.current_shift ? `Shift: ${agent.current_shift.type}` : "—"}
                      </p>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-success" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dernières réservations */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <FiMapPin className="text-primary" />
              Réservations récentes
            </h3>
            {reservationsLoading ? (
              <p className="text-text-muted text-sm">Chargement…</p>
            ) : reservations.length === 0 ? (
              <p className="text-text-muted text-sm">Aucune réservation active</p>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {reservations.slice(0, 5).map((r) => {
                  const traveler = r.profiles;
                  const voyage = r.voyages;
                  const hasMission = r.assignments?.length > 0;
                  return (
                    <div
                      key={r.id}
                      className="px-3 py-2 bg-bg-tertiary rounded-xl"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">
                          {traveler?.full_name || "Voyageur"}
                        </p>
                        {hasMission ? (
                          <FiCheckCircle className="text-success text-sm" />
                        ) : (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-warning/15 text-warning">
                            Non assigné
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-text-muted">
                        {voyage?.ref_code} — {voyage?.title || "Voyage"}
                      </p>
                      <p className="text-xs text-text-muted">
                        {r.segments?.length || 0} segment(s)
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetworkOverview;
