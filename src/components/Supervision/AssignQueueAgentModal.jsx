import React, { useMemo, useState } from "react";
import { FiUser, FiCheck, FiClock, FiMapPin } from "react-icons/fi";

const DAY_LABELS = {
  1: "Lun",
  2: "Mar",
  3: "Mer",
  4: "Jeu",
  5: "Ven",
  6: "Sam",
  7: "Dim",
};

const toMinutes = (timeValue) => {
  if (!timeValue) return null;
  const [h, m] = timeValue.split(":");
  return Number(h) * 60 + Number(m);
};

const getIsoDate = (dateValue) => {
  if (!dateValue) return null;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
};

const getDayOfWeek = (dateValue) => {
  if (!dateValue) return null;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;
  const jsDay = date.getDay();
  return ((jsDay + 6) % 7) + 1; // Lundi=1, Dimanche=7
};

const AssignQueueAgentModal = ({
  queueItem,
  agents,
  planning,
  queueItems,
  onClose,
  onAssigned,
}) => {
  const [selectedAgentId, setSelectedAgentId] = useState(null);
  const reservation = queueItem?.supervision_reservations;

  const availableAgents = useMemo(() => {
    const reservationDate = reservation?.start_time || reservation?.created_at;
    const reservationDay = getDayOfWeek(reservationDate);
    const reservationDateIso = getIsoDate(reservationDate);
    const resStartMin = reservation?.start_time
      ? toMinutes(new Date(reservation.start_time).toTimeString().slice(0, 5))
      : null;
    const resEndMin = reservation?.end_time
      ? toMinutes(new Date(reservation.end_time).toTimeString().slice(0, 5))
      : null;

    const isBusy = (agentId) =>
      queueItems.some(
        (item) =>
          item.id !== queueItem.id &&
          item.status === "assigned" &&
          item.assigned_agent_id === agentId
      );

    const matchesSlot = (slot) => {
      if (!slot.is_active) return false;
      if (reservation?.station && slot.station) {
        if (slot.station.toLowerCase() !== reservation.station.toLowerCase()) {
          return false;
        }
      }

      if (slot.specific_date && reservationDateIso) {
        if (slot.specific_date !== reservationDateIso) return false;
      } else if (reservationDay && slot.day_of_week) {
        if (slot.day_of_week !== reservationDay) return false;
      }

      const slotStart = toMinutes(slot.start_time);
      const slotEnd = toMinutes(slot.end_time);
      if (resStartMin !== null && slotStart !== null && slotEnd !== null) {
        const endToCheck = resEndMin ?? resStartMin;
        return resStartMin >= slotStart && endToCheck <= slotEnd;
      }

      return true;
    };

    return agents
      .map((agent) => {
        const slots = planning.filter(
          (slot) => slot.agent_id === agent.user_id && matchesSlot(slot)
        );
        const busy = isBusy(agent.user_id);
        return { agent, slots, busy };
      })
      .sort((a, b) => {
        const aScore = a.busy ? 2 : a.slots.length === 0 ? 1 : 0;
        const bScore = b.busy ? 2 : b.slots.length === 0 ? 1 : 0;
        return aScore - bScore;
      });
  }, [agents, planning, queueItems, queueItem, reservation]);

  const handleAssign = () => {
    if (!selectedAgentId) return;
    onAssigned(selectedAgentId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        aria-label="Fermer"
      />

      <div className="relative z-50 w-[600px] max-w-[92vw] max-h-[85vh] flex flex-col rounded-2xl bg-card border border-border shadow-xl">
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
            Reservation :{" "}
            <span className="text-text font-medium">
              {reservation?.traveler_name || "Voyageur"}
            </span>
          </p>
          <p className="text-sm text-text-muted">
            Station :{" "}
            <span className="text-text font-medium">
              {reservation?.station || "—"}
            </span>
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2">
          {availableAgents.length === 0 ? (
            <p className="text-text-muted text-sm py-4 text-center">
              Aucun agent disponible.
            </p>
          ) : (
            availableAgents.map(({ agent, slots, busy }) => {
              const isSelected = selectedAgentId === agent.user_id;
              const isAvailable = slots.length > 0 && !busy;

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
                    <div className="flex items-center gap-2 text-xs text-text-muted">
                      <FiMapPin className="flex-shrink-0" />
                      <span className="truncate">
                        {slots[0]?.station || "Planning inconnu"}
                      </span>
                    </div>
                    {slots.length > 0 && (
                      <div className="flex items-center gap-2 text-xs text-text-muted mt-1">
                        <FiClock />
                        <span>
                          {DAY_LABELS[slots[0].day_of_week] || "Jour"} {slots[0].start_time} → {slots[0].end_time}
                        </span>
                      </div>
                    )}
                    {busy && (
                      <p className="text-xs text-red-400 mt-1">
                        Deja assigne a une reservation.
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${
                      isAvailable
                        ? "bg-success/15 text-success"
                        : "bg-red-500/15 text-red-400"
                    }`}
                  >
                    {isAvailable ? "Dispo" : "Indispo"}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-6 py-4 border-t border-border flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-medium bg-bg-tertiary border border-border text-text-secondary hover:text-text transition"
          >
            Annuler
          </button>
          <button
            onClick={handleAssign}
            disabled={!selectedAgentId}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-accent text-white hover:shadow-glow transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Assigner
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssignQueueAgentModal;
