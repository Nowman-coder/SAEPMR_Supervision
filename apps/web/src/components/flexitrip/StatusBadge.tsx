import React from 'react';
import Chip from '@mui/material/Chip';
// @ts-ignore
import { Status } from '@/lib/flexiTypes';

interface StatusBadgeProps {
  status: string | Status;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  let color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' = 'default';
  let label = status;

  switch (status) {
    case 'pending':
      color = 'default';
      label = 'À venir';
      break;
    case 'assigned':
      color = 'info';
      label = 'Assigné';
      break;
    case 'in-progress':
      color = 'warning';
      label = 'En cours';
      break;
    case 'completed':
      color = 'success';
      label = 'Terminé';
      break;
    case 'cancelled':
      color = 'error';
      label = 'Annulé';
      break;
    case 'CONFIRMED':
      color = 'success';
      label = 'Confirmé';
      break;
    default:
      color = 'default';
  }

  return (
    <Chip
      label={label}
      color={color}
      size="small"
      sx={{ fontWeight: 600, borderRadius: 2 }}
    />
  );
};

export default StatusBadge;
