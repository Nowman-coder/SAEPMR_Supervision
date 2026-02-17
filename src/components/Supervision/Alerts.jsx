import React from "react";
import { useOutletContext } from "react-router-dom";
import { FiAlertCircle } from "react-icons/fi";

const Alerts = () => {
  const { network, alerts } = useOutletContext();

  const incidentStatusClass = (status) => {
    switch (status) {
      case "En cours":
        return "bg-blue-500/20 text-blue-400";
      case "Terminé":
        return "bg-green-500/20 text-green-400";
      case "Incident":
        return "bg-red-500/20 text-red-400";
      default:
        return "bg-orange-500/20 text-orange-400";
    }
  };

  const incidentList = [
    ...alerts,
    {
      id: "AL-2",
      title: "Retard critique",
      network: "RATP",
      time: "09:05",
      description: "Affluence élevée — renfort demandé",
      owner: "Superviseur Y",
      status: "En cours",
    },
    {
      id: "AL-3",
      title: "Absence agent",
      network: "Air France",
      time: "10:20",
      description: "Agent indisponible — remplacement en cours",
      owner: "Superviseur Z",
      status: "En cours",
    },
    {
      id: "AL-4",
      title: "Mission retardée",
      network: "SNCF",
      time: "11:10",
      description: "Mission clôturée — dossier archivé",
      owner: "Superviseur X",
      status: "Terminé",
    },
    {
      id: "AL-5",
      title: "Incident matériel",
      network: "RATP",
      time: "12:00",
      description: "Fauteuil en panne — intervention technique",
      owner: "Superviseur Y",
      status: "Incident",
    },
  ];

  return (
    <div className="px-8">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold">Alertes & incidents</h2>
        <p className="text-text-muted text-sm">Réseau : {network}</p>
      </div>

      <div className="space-y-4">
        {incidentList.map((alert) => (
          <div key={alert.id} className="card-modern border-transparent rounded-none">
            <div className="flex items-center gap-3 mb-2">
              <FiAlertCircle className="text-warning text-lg" />
              <h3 className="text-lg font-semibold">{alert.title}</h3>
              {alert.status && (
                <span
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${incidentStatusClass(
                    alert.status
                  )}`}
                >
                  {alert.status}
                </span>
              )}
            </div>
            <p className="text-text-secondary text-sm">
              🟥 {alert.network} — {alert.time}
            </p>
            <p className="text-text-secondary text-sm mt-2">{alert.description}</p>
            <p className="text-text-muted text-xs mt-2">
              Responsable : {alert.owner}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Alerts;
