import React, { useState, useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import { FiCheckCircle, FiUsers, FiUserX, FiTrendingUp, FiCalendar, FiSearch } from "react-icons/fi";
import { useAgents, useReservations } from "../../hooks/useSupervisionData";

const Analytics = () => {
  const { network } = useOutletContext();
  const { data: agents } = useAgents();
  const { data: reservations } = useReservations();

  const [dateFrom, setDateFrom] = useState("2026-01-12");
  const [dateTo, setDateTo] = useState("2026-02-11");
  const [search, setSearch] = useState("");

  // Calculer les statistiques
  const stats = useMemo(() => {
    // Compter toutes les missions
    let totalMissions = 0;
    let completedMissions = 0;
    const agentMissionCount = {};

    reservations.forEach((r) => {
      (r.assignments || []).forEach((m) => {
        totalMissions++;
        if (m.status === "DONE") {
          completedMissions++;
        }
        agentMissionCount[m.agent_id] = (agentMissionCount[m.agent_id] || 0) + 1;
      });
    });

    // Compter agents actifs et inactifs
    const activeAgents = agents.filter((a) => a.current_shift !== null).length;
    const inactiveAgents = agents.length - activeAgents;

    // Taux de complétion
    const completionRate = totalMissions > 0 ? Math.round((completedMissions / totalMissions) * 100) : 0;

    // Top agents
    const topAgents = Object.entries(agentMissionCount)
      .map(([agentId, count]) => {
        const agent = agents.find((a) => a.user_id === agentId);
        // Compter par statut
        const upcoming = reservations.flatMap((r) => r.assignments || [])
          .filter((m) => m.agent_id === agentId && m.status === "ASSIGNED").length;
        const inProgress = reservations.flatMap((r) => r.assignments || [])
          .filter((m) => m.agent_id === agentId && m.status === "IN_PROGRESS").length;
        const done = reservations.flatMap((r) => r.assignments || [])
          .filter((m) => m.agent_id === agentId && m.status === "DONE").length;
        
        return {
          id: agentId,
          name: agent?.full_name || "Agent inconnu",
          total: count,
          done,
          upcoming,
          inProgress,
        };
      })
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);

    return {
      totalMissions: completedMissions,
      activeAgents,
      inactiveAgents,
      completionRate,
      topAgents,
    };
  }, [agents, reservations]);

  // Trajets filtrés par date
  const filteredTrips = useMemo(() => {
    const trips = [];
    reservations.forEach((r) => {
      const voyage = r.voyages;
      if (!voyage) return;

      // Utiliser la date du voyage
      const tripDate = new Date(voyage.date || voyage.created_at);
      const from = new Date(dateFrom);
      const to = new Date(dateTo);

      if (tripDate >= from && tripDate <= to) {
        // Trouver l'agent assigné
        const mission = (r.assignments || [])[0];
        const agent = mission ? agents.find((a) => a.user_id === mission.agent_id) : null;

        // Obtenir les infos depuis les segments
        const segments = r.segments || [];
        const firstSegment = segments[0];
        const lastSegment = segments[segments.length - 1];
        
        const start = firstSegment?.from_label || "—";
        const end = lastSegment?.to_label || "—";
        const mode = firstSegment?.mode || "bus";
        const startTime = firstSegment?.start_time 
          ? new Date(firstSegment.start_time).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
          : "—";
        const endTime = lastSegment?.end_time
          ? new Date(lastSegment.end_time).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
          : "—";

        const traveler = r.profiles?.full_name || "Voyageur inconnu";
        const searchText = `${traveler} ${agent?.full_name || ""} ${voyage.ref_code || ""} ${start} ${end}`.toLowerCase();

        if (!search || searchText.includes(search.toLowerCase())) {
          trips.push({
            id: r.id,
            ref: voyage.ref_code || `VYG-${r.id?.slice(0, 8)}`,
            date: tripDate,
            traveler,
            start,
            end,
            mode: mode.charAt(0).toUpperCase() + mode.slice(1),
            time: `${startTime} — ${endTime}`,
            agent: agent?.full_name || "—",
            status: mission?.status || "upcoming",
          });
        }
      }
    });

    return trips.sort((a, b) => b.date - a.date);
  }, [reservations, agents, dateFrom, dateTo, search]);

  // Agents disponibles/inactifs
  const availableAgents = agents.filter((a) => a.current_shift !== null);
  const allAgentsHaveMissions = stats.topAgents.length === agents.length;

  return (
    <div className="px-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <FiTrendingUp className="text-primary text-2xl" />
          <h2 className="text-2xl font-semibold">Analytics — Suivi des agents</h2>
        </div>
        <p className="text-text-muted text-sm">
          Statistiques de charge de travail, suivi d'inactivité et trajets détaillés.
        </p>
      </div>

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-text-muted">Missions effectuées</span>
            <div className="w-12 h-12 rounded-xl bg-success/15 text-success flex items-center justify-center">
              <FiCheckCircle className="text-xl" />
            </div>
          </div>
          <p className="text-4xl font-bold text-text">{stats.totalMissions}</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-text-muted">Agents actifs</span>
            <div className="w-12 h-12 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
              <FiUsers className="text-xl" />
            </div>
          </div>
          <p className="text-4xl font-bold text-text">{stats.activeAgents}</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-text-muted">Agents inactifs</span>
            <div className="w-12 h-12 rounded-xl bg-warning/15 text-warning flex items-center justify-center">
              <FiUserX className="text-xl" />
            </div>
          </div>
          <p className="text-4xl font-bold text-text">{stats.inactiveAgents}</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-text-muted">Taux de complétion</span>
            <div className="w-12 h-12 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
              <FiTrendingUp className="text-xl" />
            </div>
          </div>
          <p className="text-4xl font-bold text-text">{stats.completionRate}%</p>
        </div>
      </div>

      {/* Deux colonnes : Top agents + Disponibles */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
        {/* Top agents sollicités */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <FiTrendingUp className="text-primary" />
            <h3 className="text-lg font-semibold">Top agents sollicités</h3>
          </div>
          <p className="text-xs text-text-muted mb-4">
            Classement par nombre total de missions
          </p>
          <div className="space-y-3">
            {stats.topAgents.length === 0 ? (
              <p className="text-sm text-text-muted text-center py-8">
                Aucune mission assignée.
              </p>
            ) : (
              stats.topAgents.map((agent, index) => (
                <div
                  key={agent.id}
                  className="flex items-center justify-between p-3 bg-bg-tertiary rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/15 text-primary flex items-center justify-center font-bold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{agent.name}</p>
                      <p className="text-xs text-text-muted">
                        {agent.total} total
                        <span className="mx-1">•</span>
                        <span className="text-green-400">{agent.done} ✓</span>
                        <span className="mx-1">•</span>
                        <span className="text-blue-400">{agent.inProgress} en cours</span>
                        <span className="mx-1">•</span>
                        <span className="text-orange-400">{agent.upcoming} à venir</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${Math.min((agent.total / stats.topAgents[0].total) * 100, 100)}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-text-muted">
                      {agent.total} missions
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Agents disponibles / inactifs */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <FiUsers className="text-warning" />
            <h3 className="text-lg font-semibold">Agents disponibles / inactifs</h3>
          </div>
          <p className="text-xs text-text-muted mb-4">
            Agents sans mission active — disponibles pour réaffectation
          </p>
          <div className="space-y-2">
            {allAgentsHaveMissions ? (
              <div className="flex items-center justify-center py-8">
                <p className="text-sm text-success">
                  Tous les agents ont des missions actives. 💪
                </p>
              </div>
            ) : availableAgents.length === 0 ? (
              <p className="text-sm text-text-muted text-center py-8">
                Aucun agent disponible actuellement.
              </p>
            ) : (
              availableAgents.map((agent) => (
                <div
                  key={agent.user_id}
                  className="flex items-center justify-between p-3 bg-bg-tertiary rounded-xl"
                >
                  <div>
                    <p className="text-sm font-semibold">{agent.full_name || "Agent"}</p>
                    <p className="text-xs text-text-muted">{agent.email}</p>
                  </div>
                  <span className="px-3 py-1 bg-success/15 text-success text-xs font-semibold rounded-lg">
                    Disponible
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Trajets par date */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <FiCalendar className="text-primary" />
          <h3 className="text-lg font-semibold">Trajets par date</h3>
        </div>
        <p className="text-xs text-text-muted mb-4">
          Requête globale : réservations filtrées avec noms des voyageurs et agents (JOIN)
        </p>

        {/* Filtres */}
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-text-muted whitespace-nowrap">Du</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-3 py-2 bg-bg-tertiary border border-border rounded-xl text-sm text-text focus:ring-2 focus:ring-primary focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-text-muted whitespace-nowrap">Au</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-3 py-2 bg-bg-tertiary border border-border rounded-xl text-sm text-text focus:ring-2 focus:ring-primary focus:outline-none"
            />
          </div>
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Rechercher par voyageur, agent, ref..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-bg-tertiary border border-border rounded-xl text-sm text-text focus:ring-2 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        <p className="text-xs text-text-muted mb-4">{filteredTrips.length} résultats</p>

        {/* Tableau */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-3 text-xs font-semibold text-text-muted">Date</th>
                <th className="text-left py-3 px-3 text-xs font-semibold text-text-muted">Ref</th>
                <th className="text-left py-3 px-3 text-xs font-semibold text-text-muted">Voyageur</th>
                <th className="text-left py-3 px-3 text-xs font-semibold text-text-muted">Trajet</th>
                <th className="text-left py-3 px-3 text-xs font-semibold text-text-muted">Mode</th>
                <th className="text-left py-3 px-3 text-xs font-semibold text-text-muted">Horaire</th>
                <th className="text-left py-3 px-3 text-xs font-semibold text-text-muted">Agent</th>
                <th className="text-left py-3 px-3 text-xs font-semibold text-text-muted">Statut mission</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrips.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-8 text-text-muted">
                    Aucun trajet trouvé pour cette période.
                  </td>
                </tr>
              ) : (
                filteredTrips.map((trip) => {
                  const statusMap = {
                    upcoming: { label: "Non assigné", color: "text-orange-400" },
                    in_progress: { label: "En cours", color: "text-blue-400" },
                    done: { label: "Terminée", color: "text-green-400" },
                    cancelled: { label: "Annulée", color: "text-red-400" },
                  };
                  const statusInfo = statusMap[trip.status] || statusMap.upcoming;

                  return (
                    <tr key={trip.id} className="border-b border-border/50 hover:bg-bg-tertiary/30">
                      <td className="py-3 px-3 text-text-secondary">
                        {trip.date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })}
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-primary font-mono text-xs">{trip.ref}</span>
                      </td>
                      <td className="py-3 px-3 font-semibold">{trip.traveler}</td>
                      <td className="py-3 px-3 text-text-secondary text-xs">
                        {trip.start} → {trip.end}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-1 bg-bg-tertiary rounded-lg text-xs">{trip.mode}</span>
                      </td>
                      <td className="py-3 px-3 text-text-secondary">{trip.time} —</td>
                      <td className="py-3 px-3 text-text-secondary">{trip.agent}</td>
                      <td className="py-3 px-3">
                        <span className={`font-semibold text-xs ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
