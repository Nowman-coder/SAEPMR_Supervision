import React, { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { FiUser, FiMapPin, FiClock, FiSearch } from "react-icons/fi";
import { useAgents, useReservations } from "../../hooks/useSupervisionData";

const STATUS_LABELS = {
  upcoming: "À faire",
  in_progress: "En cours",
  done: "Terminée",
  cancelled: "Annulée",
};

const statusBadge = (status) => {
  const map = {
    upcoming: "bg-orange-500/20 text-orange-400",
    in_progress: "bg-blue-500/20 text-blue-400",
    done: "bg-green-500/20 text-green-400",
    cancelled: "bg-red-500/20 text-red-400",
  };
  return map[status] || "bg-gray-500/20 text-gray-400";
};

const Agents = () => {
  const { network } = useOutletContext();
  const { data: agents, loading: agentsLoading, error: agentsError } = useAgents();
  const { data: reservations } = useReservations();

  const [search, setSearch] = useState("");
  const [dispoFilter, setDispoFilter] = useState("Tous");
  const [selectedAgent, setSelectedAgent] = useState(null);

  // Filtrer les agents
  const filteredAgents = agents.filter((agent) => {
    const matchSearch =
      !search ||
      (agent.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (agent.email || "").toLowerCase().includes(search.toLowerCase());

    const hasShift = agent.current_shift !== null;
    const matchDispo =
      dispoFilter === "Tous" ||
      (dispoFilter === "Disponible" && hasShift) ||
      (dispoFilter === "Indisponible" && !hasShift);

    return matchSearch && matchDispo;
  });

  // Trouver les missions d'un agent
  const getMissionsForAgent = (agentId) => {
    const missions = [];
    reservations.forEach((r) => {
      (r.assignments || []).forEach((m) => {
        if (m.agent_id === agentId) {
          const segment = (r.segments || []).find((s) => s.id === m.segment_id);
          missions.push({
            ...m,
            reservation: r,
            segment,
            traveler: r.profiles,
            voyage: r.voyages,
          });
        }
      });
    });
    return missions;
  };

  const dispoFilters = ["Tous", "Disponible", "Indisponible"];

  return (
    <div className="px-8">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold">Agents terrain</h2>
        <p className="text-text-muted text-sm">
          {agents.length} agent(s) enregistré(s) — Réseau : {network}
        </p>
      </div>

      {/* Filtres */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Rechercher un agent…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl text-sm text-text focus:ring-2 focus:ring-primary focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          {dispoFilters.map((filter) => (
            <button
              key={filter}
              onClick={() => setDispoFilter(filter)}
              className={`px-5 py-2 rounded-lg font-semibold whitespace-nowrap transition-all text-sm ${
                dispoFilter === filter
                  ? "bg-primary text-white"
                  : "bg-card border border-border text-text hover:border-primary"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Erreur */}
      {agentsError && (
        <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
          Erreur : {agentsError}
        </div>
      )}

      {/* Liste des agents */}
      {agentsLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-text-muted text-sm">Chargement des agents…</div>
        </div>
      ) : filteredAgents.length === 0 ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-text-muted text-sm">Aucun agent trouvé.</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
          {filteredAgents.map((agent) => {
            const shift = agent.current_shift;
            const isAvailable = shift !== null;
            const missions = getMissionsForAgent(agent.user_id);
            const activeMissions = missions.filter(
              (m) => m.status === "ASSIGNED" || m.status === "IN_PROGRESS"
            );

            return (
              <button
                key={agent.user_id}
                onClick={() =>
                  setSelectedAgent(
                    selectedAgent?.user_id === agent.user_id ? null : agent
                  )
                }
                className={`bg-card border rounded-2xl p-5 text-left transition hover:border-primary/60 ${
                  selectedAgent?.user_id === agent.user_id
                    ? "border-primary"
                    : "border-border"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
                      <FiUser />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">
                        {agent.full_name || "Agent"}
                      </p>
                      <p className="text-xs text-text-muted">{agent.email}</p>
                    </div>
                  </div>
                  <span
                    className={`w-3 h-3 rounded-full mt-1 ${
                      isAvailable ? "bg-success" : "bg-red-500"
                    }`}
                    title={isAvailable ? "Disponible" : "Indisponible"}
                  />
                </div>

                <div className="space-y-1.5 text-xs text-text-secondary">
                  {shift ? (
                    <>
                      <div className="flex items-center gap-2">
                        <FiClock className="text-text-muted" />
                        <span>Shift: {shift.type}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FiClock className="text-text-muted" />
                        <span>
                          {new Date(shift.start_at).toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          -
                          {new Date(shift.end_at).toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="text-text-muted">Aucun shift actif</div>
                  )}
                </div>

                <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between">
                  <span className="text-xs text-text-muted">
                    {activeMissions.length} mission(s) active(s)
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      isAvailable
                        ? "bg-success/15 text-success"
                        : "bg-red-500/15 text-red-400"
                    }`}
                  >
                    {isAvailable ? "Disponible" : "Indisponible"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Détail agent sélectionné — ses missions */}
      {selectedAgent && (
        <div className="bg-card border border-border rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">
                Missions de {selectedAgent.full_name || "l'agent"}
              </h3>
              <p className="text-text-muted text-sm">
                {selectedAgent.email} •{" "}
                {selectedAgent.current_shift ? `Shift: ${selectedAgent.current_shift.type}` : "Aucun shift"}
              </p>
            </div>
            <button
              onClick={() => setSelectedAgent(null)}
              className="text-text-muted hover:text-text text-sm"
            >
              ✕ Fermer
            </button>
          </div>

          {(() => {
            const missions = getMissionsForAgent(selectedAgent.user_id);
            if (missions.length === 0) {
              return (
                <p className="text-text-muted text-sm py-4">
                  Aucune mission assignée à cet agent.
                </p>
              );
            }

            return (
              <div className="space-y-3">
                {missions.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between bg-bg-tertiary rounded-xl px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold">
                        {m.segment
                          ? `${m.segment.from_label} → ${m.segment.to_label}`
                          : m.voyage?.title || "Mission"}
                      </p>
                      <p className="text-xs text-text-muted">
                        Voyageur : {m.traveler?.full_name || "—"} •{" "}
                        {m.voyage?.ref_code || ""}
                        {m.segment?.start_time &&
                          ` • ${new Date(m.segment.start_time).toLocaleString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                            day: "2-digit",
                            month: "2-digit",
                          })}`}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-lg text-xs font-semibold ${statusBadge(
                        m.status
                      )}`}
                    >
                      {STATUS_LABELS[m.status] || m.status}
                    </span>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};

export default Agents;
