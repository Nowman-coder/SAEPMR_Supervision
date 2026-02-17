'use client';

import React, { useState } from 'react';
// @ts-ignore
import { Step, Status, Notification } from '@/lib/flexiTypes';
import StatusBadge from './StatusBadge';
import { Train, Bus, Plane, Car, User, Bell, ChevronDown, ChevronUp, CheckCircle, Info, AlertTriangle } from 'lucide-react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Collapse from '@mui/material/Collapse';
import Avatar from '@mui/material/Avatar';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid'; // Fixed import

interface TimelineProps {
  steps: Step[];
  compact?: boolean;
}

const NotificationItem: React.FC<{ note: Notification }> = ({ note }) => {
  const getIcon = () => {
    switch (note.type) {
      case 'success': return <CheckCircle size={14} className="text-white" />;
      case 'warning': return <AlertTriangle size={14} className="text-white" />;
      default: return <Info size={14} className="text-white" />;
    }
  };

  const getBgColor = () => {
    switch (note.type) {
      case 'success': return 'success.main';
      case 'warning': return 'warning.main';
      default: return 'secondary.main';
    }
  }

  return (
    <Box sx={{ display: 'flex', gap: 2, py: 1, pl: 2, position: 'relative', '&:before': { content: '""', position: 'absolute', left: 0, top: 0, bottom: 0, width: 2, bgcolor: 'divider' } }}>
      {!note.isRead && <Box sx={{ position: 'absolute', left: -5, top: 16, width: 8, height: 8, borderRadius: '50%', bgcolor: 'info.main' }} />}
      <Avatar sx={{ width: 24, height: 24, bgcolor: getBgColor(), color: 'white' }}>
        {getIcon()}
      </Avatar>
      <Box>
        <Typography variant="body2" fontWeight="medium">{note.message}</Typography>
        <Typography variant="caption" color="text.secondary">{note.timestamp}</Typography>
      </Box>
    </Box>
  );
};

const Timeline: React.FC<TimelineProps> = ({ steps, compact = false }) => {
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});

  const toggleNotifications = (stepId: string) => {
    setExpandedSteps(prev => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  const getIcon = (mode: string) => {
    switch (mode) {
      case 'train': return <Train size={20} />;
      case 'bus': return <Bus size={20} />;
      case 'plane': return <Plane size={20} />;
      case 'car': return <Car size={20} />;
      default: return <Train size={20} />;
    }
  };

  const getStatusColor = (status: Status) => {
    switch (status) {
      case 'pending': return 'grey.400';
      case 'assigned': return 'info.main';
      case 'in-progress': return 'warning.main';
      case 'completed': return 'success.main';
      default: return 'grey.300';
    }
  };

  return (
    <Stack spacing={0}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const statusColor = getStatusColor(step.status);
        const hasNotifications = step.notifications && step.notifications.length > 0;
        const isExpanded = expandedSteps[step.id] || (step.status === 'in-progress' && !compact);

        return (
          <Box key={step.id} sx={{ display: 'flex' }}>
            {/* Left Column: Icon & Line */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mr: 2, minWidth: 40 }}>
              <Avatar sx={{ bgcolor: statusColor, color: 'white', width: 40, height: 40, border: 4, borderColor: 'background.paper', zIndex: 1 }}>
                {getIcon(step.mode)}
              </Avatar>
              {!isLast && (
                <Box sx={{ flexGrow: 1, width: 2, bgcolor: 'divider', my: -1 }} />
              )}
            </Box>

            {/* Right Column: Content */}
            <Box sx={{ pb: 4, flex: 1, pt: 1 }}>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={0.5}>
                <Typography variant="caption" fontWeight="bold" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                  {step.mode}
                </Typography>
                <StatusBadge status={step.status} />
              </Box>

              <Typography variant="h6" fontWeight="medium" mb={0.5}>
                {step.from} <Typography component="span" color="secondary.main" mx={0.5}>→</Typography> {step.to}
              </Typography>

              <Typography variant="body2" color="text.secondary" display="flex" alignItems="center" gap={1}>
                {step.departureTime} <span>-</span> {step.arrivalTime}
              </Typography>

              {!compact && step.agent && (
                <Box mt={2} display="flex" alignItems="center" gap={1} p={1} borderRadius={2} border={1} borderColor="divider" width="fit-content">
                  <Avatar sx={{ width: 24, height: 24, bgcolor: 'secondary.main', fontSize: '0.75rem' }}><User size={14} /></Avatar>
                  <Typography variant="caption" fontWeight="medium">{step.agent.name}</Typography>
                </Box>
              )}

              {/* Notification Accordion */}
              {!compact && hasNotifications && (
                <Box mt={2}>
                  <Button
                    startIcon={<Bell size={14} />}
                    endIcon={isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    onClick={() => toggleNotifications(step.id)}
                    size="small"
                    sx={{ color: 'secondary.main', textTransform: 'none', fontSize: '0.75rem', fontWeight: 600 }}
                  >
                    {step.notifications?.length} Notifications liées
                  </Button>

                  <Collapse in={isExpanded}>
                    <Box sx={{ bgcolor: 'background.default', borderRadius: 3, p: 2, mt: 1, border: 1, borderColor: 'divider' }}>
                      <Box display="flex" justifyContent="flex-end" mb={1}>
                        <Button size="small" sx={{ fontSize: '0.65rem', textTransform: 'uppercase' }}>Tout marquer comme lu</Button>
                      </Box>
                      <Stack spacing={0.5}>
                        {step.notifications?.map(note => (
                          <NotificationItem key={note.id} note={note} />
                        ))}
                      </Stack>
                    </Box>
                  </Collapse>
                </Box>
              )}
            </Box>
          </Box>
        );
      })}
    </Stack>
  );
};

export default Timeline;
