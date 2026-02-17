import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { FiAlertTriangle } from "react-icons/fi";

const RiskConnections = () => {
  const { network } = useOutletContext();
  const [alerted, setAlerted] = useState({});

  useEffect(() => {
    const activeIds = Object.keys(alerted).filter((id) => alerted[id]);
    if (activeIds.length === 0) return undefined;

    const timer = setTimeout(() => {
      setAlerted((prev) => {
        const next = { ...prev };
        activeIds.forEach((id) => {
          next[id] = false;
        });
        return next;
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, [alerted]);

  const risks = [
    {
      id: "RC-1",
      title: "SNCF → Air France",
      train: "TGV 8421 (retard 12 min)",
      flight: "AF 1234 (embarquement -20 min)",
      buffer: "6 min (min requis : 15)",
    },
    {
      id: "RC-2",
      title: "RATP → SNCF",
      train: "RER B (incident signalisation)",
      flight: "TGV 6123 (départ 10 min)",
      buffer: "4 min (min requis : 12)",
    },
    {
      id: "RC-3",
      title: "SNCF → RATP",
      train: "TER 781 (retard 8 min)",
      flight: "Métro L1 (correspondance serrée)",
      buffer: "5 min (min requis : 10)",
    },
    {
      id: "RC-4",
      title: "Air France → SNCF",
      train: "AF 987 (arrivée tardive)",
      flight: "TGV 7456 (embarquement -15 min)",
      buffer: "3 min (min requis : 15)",
    },
  ];

  return (
    <div className="px-8">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold">Correspondances à risque</h2>
        <p className="text-text-muted text-sm">Réseau : {network}</p>
      </div>


      <div className="space-y-4">
        {risks.map((risk) => (
          <div key={risk.id} className="card-modern">
            <div className="flex items-center gap-3 mb-3">
              <FiAlertTriangle className="text-warning text-lg" />
              <h3 className="text-lg font-semibold">{risk.title}</h3>
            </div>
            <p className="text-text-secondary text-sm">{risk.train}</p>
            <p className="text-text-secondary text-sm">→ {risk.flight}</p>
            <p className="text-warning text-sm font-semibold mt-2">
              Buffer estimé : {risk.buffer}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                className="btn-secondary"
                onClick={() => {
                  setAlerted((prev) => ({ ...prev, [risk.id]: true }));
                }}
              >
                Alerter
              </button>
            </div>
            {alerted[risk.id] && (
              <div className="mt-3 bg-bg-tertiary border border-border rounded-lg px-3 py-2">
                <span className="text-sm text-text">🔔 Les agents et les voyageurs ont été informés.</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default RiskConnections;
