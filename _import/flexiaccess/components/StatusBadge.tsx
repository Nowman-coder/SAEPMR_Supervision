import React from 'react';
import { Status } from '../types';

interface StatusBadgeProps {
  status: Status;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const config = {
    pending: { bg: 'bg-status-pendingBg', text: 'text-status-pending', label: 'À venir' },
    assigned: { bg: 'bg-status-assignedBg', text: 'text-blue-700', label: 'Assigné' },
    'in-progress': { bg: 'bg-status-progressBg', text: 'text-yellow-800', label: 'En cours' },
    completed: { bg: 'bg-status-completedBg', text: 'text-status-completed', label: 'Terminé' },
    cancelled: { bg: 'bg-red-100', text: 'text-red-800', label: 'Annulé' },
  };

  const current = config[status];

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-xl text-xs font-semibold ${current.bg} ${current.text}`}>
      {current.label}
    </span>
  );
};

export default StatusBadge;
