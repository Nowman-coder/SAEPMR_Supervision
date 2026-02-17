import React, { useState, useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import {
  FiAlertTriangle,
  FiChevronDown,
  FiChevronUp,
  FiUserPlus,
  FiCheckCircle,
  FiSearch,
  FiList,
  FiCalendar,
} from "react-icons/fi";
import { useReservations, useAgents } from "../../hooks/useSupervisionData";
import AssignAgentModal from "./AssignAgentModal";

const MODE_LABELS = { car: "Voiture", train: "Train", bus: "Bus", plane: "Avion" };
const SEGMENT_STATUS = {
  upcoming: { label: "À venir", cls: "bg-orange-500/20 text-orange-400" },
  in_progress: { label: "En cours", cls: "bg-blue-500/20 text-blue-400" },
  done: { label: "Terminé", cls: "bg-green-500/20 text-green-400" },
  issue: { label: "Incident", cls: "bg-red-500/20 text-red-400" },
};
const MISSION_STATUS = {
  upcoming: { label: "À faire", cls: "bg-orange-500/20 text-orange-400" },
  in_progress: { label: "En cours", cls: "bg-blue-500/20 text-blue-400" },
  done: { label: "Terminée", cls: "bg-green-500/20 text-green-400" },
  cancelled: { label: "Annulée", cls: "bg-red-500/20 text-red-400" },
};

const STEP_LABELS = {
  home_checkin: "Check-in domicile",
  identity_document: "Document d'identité",
  baggage_drop: "Dépôt bagages",
  agent_pickup: "Prise en charge",
  security_control: "Contrôle sécurité",
  exception_duty_free: "Duty Free",
  exception_toilet: "Toilettes",
  boarding: "Embarquement",
};

const Missions = () => {
  const { network } = useOutletContext();
  const {
    data: reservations,
    loading: resLoading,
    error: resError,
    refetch: refetchReservations,
  } = useReservations();
  const { data: agents } = useAgents();

  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [assignModal, setAssignModal] = useState(null); // { reservationId, segmentId }
  const [viewMode, setViewMode] = useState("list"); // "list" ou "calendar"
  const [dateFrom, setDateFrom] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [dateTo, setDateTo] = useState(() => {
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    return nextWeek.toISOString().split('T')[0];
  });

  const filtered = reservations.filter((r) => {
    const travelerName = r.profiles?.full_name || "";
    const voyageRef = r.voyages?.ref_code || "";
    const matchSearch =
      !search ||
      travelerName.toLowerCase().includes(search.toLowerCase()) ||
      voyageRef.toLowerCase().includes(search.toLowerCase());

    return matchSearch;
  });

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // Grouper les réservations par date pour la vue calendrier
  const reservationsByDate = useMemo(() => {
    if (viewMode !== "calendar") return {};

    const grouped = {};
    const from = new Date(dateFrom);
    const to = new Date(dateTo);

    filtered.forEach((r) => {
      const voyage = r.voyages;
      if (!voyage?.date) return;

      const voyageDate = new Date(voyage.date);
      if (voyageDate >= from && voyageDate <= to) {
        const dateKey = voyage.date; // Format YYYY-MM-DD
        if (!grouped[dateKey]) {
          grouped[dateKey] = [];
        }
        grouped[dateKey].push(r);
      }
    });

    // Trier par date
    return Object.keys(grouped)
      .sort()
      .reduce((acc, key) => {
        acc[key] = grouped[key];
        return acc;
      }, {});
  }, [viewMode, filtered, dateFrom, dateTo]);

  return (
    <div className="px-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold">Interventions PMR</h2>
          <p className="text-text-muted text-sm">
            {reservations.length} réservation(s) active(s) — Réseau : {network}
          </p>
        </div>

        {/* Boutons de bascule vue */}
        <div className="flex gap-2 bg-card border border-border rounded-xl p-1">
          <button
            onClick={() => setViewMode("list")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
              viewMode === "list"
                ? "bg-primary text-white"
                : "text-text-muted hover:text-text"
            }`}
          >
            <FiList />
            Liste
          </button>
          <button
            onClick={() => setViewMode("calendar")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
              viewMode === "calendar"
                ? "bg-primary text-white"
                : "text-text-muted hover:text-text"
            }`}
          >
            <FiCalendar />
            Calendrier
          </button>
        </div>
      </div>

      {/* Filtres + Search */}
      <div className="flex flex-col gap-3 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1 max-w-md">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Rechercher par voyageur ou ref…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl text-sm text-text focus:ring-2 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        {/* Filtres de date pour vue calendrier */}
        {viewMode === "calendar" && (
          <div className="flex items-center gap-3 bg-card border border-border rounded-xl p-4">
            <FiCalendar className="text-primary" />
            <div className="flex items-center gap-2">
              <label className="text-sm text-text-muted whitespace-nowrap">Du</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="px-3 py-2 bg-bg-tertiary border border-border rounded-lg text-sm text-text focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-text-muted whitespace-nowrap">Au</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="px-3 py-2 bg-bg-tertiary border border-border rounded-lg text-sm text-text focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <p className="text-xs text-text-muted ml-auto">
              {Object.keys(reservationsByDate).length} jour(s) avec missions
            </p>
          </div>
        )}
      </div>

      {/* Erreur */}
      {resError && (
        <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
          Erreur : {resError}
        </div>
      )}

      {/* Loading */}
      {resLoading ? (
        <div className="flex items-center justify-center py-20">
          <p className="text-text-muted text-sm">Chargement des réservations…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex items-center justify-center py-20">
          <p className="text-text-muted text-sm">Aucune réservation trouvée.</p>
        </div>
      ) : viewMode === "calendar" ? (
        /* VUE CALENDRIER */
        <div className="space-y-6">
          {Object.keys(reservationsByDate).length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <p className="text-text-muted text-sm">Aucune mission pour cette période.</p>
            </div>
          ) : (
            Object.entries(reservationsByDate).map(([dateKey, dayReservations]) => {
              const date = new Date(dateKey);
              const dayLabel = date.toLocaleDateString("fr-FR", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              });

              return (
                <div key={dateKey} className="bg-card border border-border rounded-2xl overflow-hidden">
                  {/* En-tête du jour */}
                  <div className="bg-primary/10 border-b border-border px-6 py-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-text capitalize">
                        {dayLabel}
                      </h3>
                      <span className="px-3 py-1 bg-primary/15 text-primary rounded-full text-sm font-semibold">
                        {dayReservations.length} mission(s)
                      </span>
                    </div>
                  </div>

                  {/* Liste des missions du jour */}
                  <div className="divide-y divide-border">
                    {dayReservations.map((reservation) => {
                      const traveler = reservation.profiles;
                      const voyage = reservation.voyages;
                      const segments = reservation.segments || [];
                      const missions = reservation.assignments || [];
                      const isExpanded = expandedId === reservation.id;

                      const unassignedCount = segments.filter((seg) => {
                        return !missions.some((m) => m.segment_id === seg.id);
                      }).length;

                      return (
                        <div key={reservation.id}>
                          {/* Header de la réservation */}
                          <button
                            onClick={() => toggleExpand(reservation.id)}
                            className="w-full px-6 py-4 flex items-center justify-between hover:bg-bg-tertiary/50 transition text-left"
                          >
                            <div className="flex items-center gap-4">
                              <div className="text-left">
                                <p className="text-sm font-semibold">
                                  {traveler?.full_name || "Voyageur inconnu"}
                                </p>
                                <p className="text-xs text-text-muted">
                                  {voyage?.ref_code || "—"} • {segments[0]?.from_label || "—"} → {segments[segments.length - 1]?.to_label || "—"}
                                </p>
                              </div>
                              {traveler?.type_handicap?.length > 0 && (
                                <div className="flex gap-1">
                                  {traveler.type_handicap.map((h) => (
                                    <span
                                      key={h}
                                      className="px-2 py-0.5 bg-primary/10 text-primary rounded-lg text-xs"
                                    >
                                      {h}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-3">
                              {unassignedCount > 0 && (
                                <span className="px-2 py-0.5 bg-warning/15 text-warning rounded-full text-xs font-semibold">
                                  {unassignedCount} non assigné(s)
                                </span>
                              )}
                              <span className="text-xs text-text-muted">
                                {segments.length} segment(s)
                              </span>
                              {isExpanded ? (
                                <FiChevronUp className="text-text-muted" />
                              ) : (
                                <FiChevronDown className="text-text-muted" />
                              )}
                            </div>
                          </button>

                          {/* Détails expandés - même contenu que la vue liste */}
                          {isExpanded && (
                            <div className="border-t border-border bg-bg-secondary/30">
                              {/* Segments */}
                              <div className="px-6 py-4">
                                <p className="text-xs font-semibold text-text-muted mb-3 uppercase tracking-wide">
                                  Segments du voyage
                                </p>

                                {segments.length === 0 ? (
                                  <p className="text-text-muted text-sm py-2">
                                    Aucun segment pour ce voyage.
                                  </p>
                                ) : (
                                  <div className="space-y-3">
                                    {segments.map((segment) => {
                                      const mission = missions.find(
                                        (m) => m.segment_id === segment.id
                                      );
                                      const assignedAgent = mission?.profiles;
                                      const segStatus =
                                        SEGMENT_STATUS[segment.status] ||
                                        SEGMENT_STATUS.upcoming;

                                      return (
                                        <div
                                          key={segment.id}
                                          className="flex flex-col md:flex-row md:items-center justify-between bg-bg-tertiary rounded-xl px-4 py-3 gap-3"
                                        >
                                          {/* Info segment */}
                                          <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                              <span className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary font-medium">
                                                {MODE_LABELS[segment.mode] || segment.mode}
                                              </span>
                                              <span
                                                className={`text-xs px-2 py-0.5 rounded font-medium ${segStatus.cls}`}
                                              >
                                                {segStatus.label}
                                              </span>
                                            </div>
                                            <p className="text-sm font-semibold">
                                              {segment.from_label} → {segment.to_label}
                                            </p>
                                            <p className="text-xs text-text-muted">
                                              {segment.start_time
                                                ? new Date(segment.start_time).toLocaleString(
                                                    "fr-FR",
                                                    {
                                                      day: "2-digit",
                                                      month: "2-digit",
                                                      hour: "2-digit",
                                                      minute: "2-digit",
                                                    }
                                                  )
                                                : "Horaire non défini"}
                                              {segment.end_time &&
                                                ` → ${new Date(segment.end_time).toLocaleString(
                                                  "fr-FR",
                                                  { hour: "2-digit", minute: "2-digit" }
                                                )}`}
                                            </p>
                                          </div>

                                          {/* Agent assigné ou bouton d'assignation */}
                                          <div className="flex items-center gap-2">
                                            {mission ? (
                                              <div className="flex items-center gap-2">
                                                <FiCheckCircle className="text-success" />
                                                <div className="text-right">
                                                  <p className="text-sm font-medium">
                                                    {assignedAgent?.full_name || "Agent"}
                                                  </p>
                                                  <span
                                                    className={`text-xs px-2 py-0.5 rounded font-medium ${
                                                      MISSION_STATUS[mission.status]?.cls ||
                                                      ""
                                                    }`}
                                                  >
                                                    {MISSION_STATUS[mission.status]?.label ||
                                                      mission.status}
                                                  </span>
                                                </div>
                                              </div>
                                            ) : (
                                              <button
                                                onClick={() =>
                                                  setAssignModal({
                                                    reservationId: reservation.id,
                                                    segmentId: segment.id,
                                                    segmentLabel: `${segment.from_label} → ${segment.to_label}`,
                                                    travelerName:
                                                      traveler?.full_name || "Voyageur",
                                                  })
                                                }
                                                className="flex items-center gap-2 px-4 py-2 bg-primary/15 text-primary rounded-xl text-sm font-semibold hover:bg-primary hover:text-white transition"
                                              >
                                                <FiUserPlus />
                                                Assigner
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* VUE LISTE (existante) */
        <div className="space-y-4">
          {filtered.map((reservation) => {
            const traveler = reservation.profiles;
            const voyage = reservation.voyages;
            const segments = reservation.segments || [];
            const missions = reservation.assignments || [];
            const isExpanded = expandedId === reservation.id;

            // Nombre de segments sans agent
            const unassignedCount = segments.filter((seg) => {
              return !missions.some((m) => m.segment_id === seg.id);
            }).length;

            return (
              <div
                key={reservation.id}
                className="bg-card border border-border rounded-2xl overflow-hidden"
              >
                {/* Header de la réservation */}
                <button
                  onClick={() => toggleExpand(reservation.id)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-bg-tertiary/50 transition text-left"
                >
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-sm font-semibold">
                        {traveler?.full_name || "Voyageur inconnu"}
                      </p>
                      <p className="text-xs text-text-muted">
                        {voyage?.ref_code || "—"} • {voyage?.title || "Voyage"} •{" "}
                        {voyage?.date
                          ? new Date(voyage.date).toLocaleDateString("fr-FR")
                          : ""}
                      </p>
                    </div>
                    {traveler?.type_handicap?.length > 0 && (
                      <div className="flex gap-1">
                        {traveler.type_handicap.map((h) => (
                          <span
                            key={h}
                            className="px-2 py-0.5 bg-primary/10 text-primary rounded-lg text-xs"
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {unassignedCount > 0 && (
                      <span className="px-2 py-0.5 bg-warning/15 text-warning rounded-full text-xs font-semibold">
                        {unassignedCount} non assigné(s)
                      </span>
                    )}
                    <span className="text-xs text-text-muted">
                      {segments.length} segment(s)
                    </span>
                    {isExpanded ? (
                      <FiChevronUp className="text-text-muted" />
                    ) : (
                      <FiChevronDown className="text-text-muted" />
                    )}
                  </div>
                </button>

                {/* Détails expandés */}
                {isExpanded && (
                  <div className="border-t border-border">
                    {/* Info voyageur */}
                    <div className="px-6 py-3 bg-bg-secondary/50 border-b border-border/50">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                        <div>
                          <span className="text-text-muted">Email</span>
                          <p className="text-text-secondary">
                            {traveler?.email || "—"}
                          </p>
                        </div>
                        <div>
                          <span className="text-text-muted">Téléphone</span>
                          <p className="text-text-secondary">
                            {traveler?.phone || "—"}
                          </p>
                        </div>
                        <div>
                          <span className="text-text-muted">Codes PMR</span>
                          <p className="text-text-secondary">
                            {traveler?.pmr_codes?.join(", ") || "—"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Segments — chaque segment est indépendant */}
                    <div className="px-6 py-4">
                      <p className="text-xs font-semibold text-text-muted mb-3 uppercase tracking-wide">
                        Segments du voyage (chaque segment = 1 prise en charge agent)
                      </p>

                      {segments.length === 0 ? (
                        <p className="text-text-muted text-sm py-2">
                          Aucun segment pour ce voyage.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {segments.map((segment) => {
                            const mission = missions.find(
                              (m) => m.segment_id === segment.id
                            );
                            const assignedAgent = mission?.profiles;
                            const segStatus =
                              SEGMENT_STATUS[segment.status] ||
                              SEGMENT_STATUS.upcoming;

                            return (
                              <div
                                key={segment.id}
                                className="flex flex-col md:flex-row md:items-center justify-between bg-bg-tertiary rounded-xl px-4 py-3 gap-3"
                              >
                                {/* Info segment */}
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary font-medium">
                                      {MODE_LABELS[segment.mode] || segment.mode}
                                    </span>
                                    <span
                                      className={`text-xs px-2 py-0.5 rounded font-medium ${segStatus.cls}`}
                                    >
                                      {segStatus.label}
                                    </span>
                                  </div>
                                  <p className="text-sm font-semibold">
                                    {segment.from_label} → {segment.to_label}
                                  </p>
                                  <p className="text-xs text-text-muted">
                                    {segment.start_time
                                      ? new Date(segment.start_time).toLocaleString(
                                          "fr-FR",
                                          {
                                            day: "2-digit",
                                            month: "2-digit",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                          }
                                        )
                                      : "Horaire non défini"}
                                    {segment.end_time &&
                                      ` → ${new Date(segment.end_time).toLocaleString(
                                        "fr-FR",
                                        { hour: "2-digit", minute: "2-digit" }
                                      )}`}
                                  </p>
                                </div>

                                {/* Agent assigné ou bouton d'assignation */}
                                <div className="flex items-center gap-2">
                                  {mission ? (
                                    <div className="flex items-center gap-2">
                                      <FiCheckCircle className="text-success" />
                                      <div className="text-right">
                                        <p className="text-sm font-medium">
                                          {assignedAgent?.full_name || "Agent"}
                                        </p>
                                        <span
                                          className={`text-xs px-2 py-0.5 rounded font-medium ${
                                            MISSION_STATUS[mission.status]?.cls ||
                                            ""
                                          }`}
                                        >
                                          {MISSION_STATUS[mission.status]?.label ||
                                            mission.status}
                                        </span>
                                      </div>
                                    </div>
                                  ) : (
                                    <button
                                      onClick={() =>
                                        setAssignModal({
                                          reservationId: reservation.id,
                                          segmentId: segment.id,
                                          segmentLabel: `${segment.from_label} → ${segment.to_label}`,
                                          travelerName:
                                            traveler?.full_name || "Voyageur",
                                        })
                                      }
                                      className="flex items-center gap-2 px-4 py-2 bg-primary/15 text-primary rounded-xl text-sm font-semibold hover:bg-primary hover:text-white transition"
                                    >
                                      <FiUserPlus />
                                      Assigner un agent
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal d'assignation */}
      {assignModal && (
        <AssignAgentModal
          reservationId={assignModal.reservationId}
          segmentId={assignModal.segmentId}
          segmentLabel={assignModal.segmentLabel}
          travelerName={assignModal.travelerName}
          agents={agents}
          onClose={() => setAssignModal(null)}
          onAssigned={() => {
            setAssignModal(null);
            refetchReservations();
          }}
        />
      )}
    </div>
  );
};

export default Missions;
