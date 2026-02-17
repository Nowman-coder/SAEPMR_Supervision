import React, { useState } from "react";
import { FiUser, FiMapPin, FiCheck } from "react-icons/fi";
import { assignAgentToSegment } from "../../services/supervisionService";

/**
 * Modal pour assigner un agent à un segment de réservation.
 *
 * Props :
 *  - reservationId   : UUID de la réservation
 *  - segmentId       : UUID du segment (peut être null pour la résa globale)
 *  - segmentLabel    : ex. "Gare de Lyon → Nice"
 *  - travelerName    : nom du voyageur PMR
 *  - agents          : tableau d'agents (depuis useAgents)
 *  - onClose         : callback fermeture
 *  - onAssigned      : callback après assignation réussie
 */
const AssignAgentModal = ({
  reservationId,
  segmentId,
  segmentLabel,
  travelerName,
  agents,
  onClose,
  onAssigned,
}) => {
  const [selectedAgentId, setSelectedAgentId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  // Filtrer : agents disponibles en priorité
  const availableAgents = agents
    .filter((a) => {
      const matchSearch =
        !search ||
        (a.full_name || "").toLowerCase().includes(search.toLowerCase());
      return matchSearch;
    })
    .sort((a, b) => {
      // Disponibles en premier
      const aAvail = a.current_shift !== null ? 0 : 1;
      const bAvail = b.current_shift !== null ? 0 : 1;
      return aAvail - bAvail;
    });

  const handleAssign = async () => {
    if (!selectedAgentId || !segmentId) return;
    setSubmitting(true);
    setError(null);

    try {
      await assignAgentToSegment(selectedAgentId, segmentId);
      onAssigned();
    } catch (err) {
      console.error("Erreur assignation :", err);
      setError(err.message || "Échec de l'assignation.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        aria-label="Fermer"
      />

      {/* Modal */}
      <div className="relative z-50 w-[560px] max-w-[92vw] max-h-[85vh] flex flex-col rounded-2xl bg-card border border-border shadow-xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Assigner un agent</h3>
            <button
              type="button"
              onClick={onClose}
              className="text-text-muted hover:text-text transition text-xl"
            >
              ✕
            </button>
          </div>
          <p className="text-sm text-text-muted mt-1">
            Voyageur : <span className="text-text font-medium">{travelerName}</span>
          </p>
          {segmentLabel && (
            <p className="text-sm text-text-muted">
              Segment : <span className="text-text font-medium">{segmentLabel}</span>
            </p>
          )}
        </div>

        {/* Search */}
        <div className="px-6 pt-4">
          <input
            type="text"
            placeholder="Rechercher un agent…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2.5 bg-bg-secondary border border-border rounded-xl text-sm text-text focus:ring-2 focus:ring-primary focus:outline-none"
          />
        </div>

        {/* Liste des agents */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2">
          {availableAgents.length === 0 ? (
            <p className="text-text-muted text-sm py-4 text-center">
              Aucun agent trouvé.
            </p>
          ) : (
            availableAgents.map((agent) => {
              const shift = agent.current_shift;
              const isAvailable = shift !== null;
              const isSelected = selectedAgentId === agent.user_id;

              return (
                <button
                  key={agent.user_id}
                  onClick={() => setSelectedAgentId(agent.user_id)}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-left transition ${
                    isSelected
                      ? "bg-primary/15 border-2 border-primary"
                      : "bg-bg-tertiary border-2 border-transparent hover:border-border-light"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isSelected
                        ? "bg-primary text-white"
                        : "bg-bg-secondary text-text-muted"
                    }`}
                  >
                    {isSelected ? <FiCheck /> : <FiUser />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold truncate">
                        {agent.full_name || agent.email}
                      </p>
                      <span
                        className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          isAvailable ? "bg-success" : "bg-red-500"
                        }`}
                      />
                    </div>
                    {shift && (
                      <div className="flex items-center gap-2 text-xs text-text-muted">
                        <p className="truncate">
                          Shift: {shift.type}
                        </p>
                      </div>
                    )}
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${
                      isAvailable
                        ? "bg-success/15 text-success"
                        : "bg-red-500/15 text-red-400"
                    }`}
                  >
                    {isAvailable ? "Dispo" : "Occupé"}
                  </span>
                </button>
              );
            })
          )}}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border flex items-center justify-between">
          {error && (
            <p className="text-red-400 text-xs flex-1 mr-4">{error}</p>
          )}
          <div className="flex gap-3 ml-auto">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-sm font-medium bg-bg-tertiary border border-border text-text-secondary hover:text-text transition"
            >
              Annuler
            </button>
            <button
              onClick={handleAssign}
              disabled={!selectedAgentId || submitting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-accent text-white hover:shadow-glow transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? "Assignation…" : "Confirmer l'assignation"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignAgentModal;
