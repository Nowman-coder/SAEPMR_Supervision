'use client';

import React, { useState } from 'react';
import { Mission } from '@/lib/flexiTypes';
import FlexiCard from '@/components/flexitrip/Card';
import FlexiButton from '@/components/flexitrip/Button';
import StatusBadge from '@/components/flexitrip/StatusBadge';
import { MOCK_MISSIONS } from '@/lib/flexiConstants';
import { ClipboardList, Clock, Briefcase } from 'lucide-react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Container from '@mui/material/Container';

interface AgentDashboardProps {
   onMissionSelect: (mission: Mission) => void;
}

const AgentDashboard: React.FC<AgentDashboardProps> = ({ onMissionSelect }) => {
   const [activeTab, setActiveTab] = useState<'todo' | 'progress' | 'done'>('progress');

   const filterMissions = (tab: string) => {
      return MOCK_MISSIONS.filter(m => {
         if (tab === 'todo') return m.step.status === 'assigned' || m.step.status === 'pending';
         if (tab === 'progress') return m.step.status === 'in-progress';
         if (tab === 'done') return m.step.status === 'completed';
         return false;
      });
   };

   const missions = filterMissions(activeTab);

   const StatCard = ({ label, count, color }: { label: string, count: number, color: string }) => (
      <FlexiCard noPadding sx={{ p: 2, borderLeft: 4, borderColor: color }}>
         <Typography variant="body2" color="text.secondary" fontWeight="medium">{label}</Typography>
         <Typography variant="h4" fontWeight="bold" color="text.primary" mt={1}>{count}</Typography>
      </FlexiCard>
   );

   return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
         <Stack spacing={4}>
            {/* Header & Stats */}
            <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'flex-end' }} gap={2}>
               <Box>
                  <Typography variant="h4" fontWeight="bold" color="text.primary">Dashboard</Typography>
                  <Typography variant="body1" color="text.secondary">Bienvenue, Agent Sophie.</Typography>
               </Box>
               <Box sx={{
                  textAlign: 'right',
                  typography: 'body2',
                  color: 'text.secondary',
                  bgcolor: 'background.paper',
                  px: 2, py: 1,
                  borderRadius: 2,
                  border: 1,
                  borderColor: 'divider'
               }}>
                  {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
               </Box>
            </Box>

            <Grid container spacing={2}>
               <Grid size={{ xs: 12, md: 4 }}>
                  <StatCard label="Missions aujourd'hui" count={12} color="#3b82f6" />
               </Grid>
               <Grid size={{ xs: 12, md: 4 }}>
                  <StatCard label="En cours" count={filterMissions('progress').length} color="#fb923c" />
               </Grid>
               <Grid size={{ xs: 12, md: 4 }}>
                  <StatCard label="Terminées" count={filterMissions('done').length} color="#10b981" />
               </Grid>
            </Grid>

            {/* Main Content */}
            <Grid container spacing={3}>

               {/* Sidebar Navigation */}
               <Grid size={{ xs: 12, lg: 3 }} sx={{ display: { xs: 'none', lg: 'block' } }}>
                  <FlexiCard noPadding>
                     <Stack>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 3, py: 2, bgcolor: 'action.hover', color: 'secondary.main', borderLeft: 4, borderColor: 'secondary.main', fontWeight: 600 }}>
                           <ClipboardList size={20} /> Dashboard
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 3, py: 2, color: 'text.secondary', '&:hover': { bgcolor: 'action.hover' }, cursor: 'pointer' }}>
                           <Briefcase size={20} /> Mes Missions
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 3, py: 2, color: 'text.secondary', '&:hover': { bgcolor: 'action.hover' }, cursor: 'pointer' }}>
                           <Clock size={20} /> Historique
                        </Box>
                     </Stack>
                  </FlexiCard>
               </Grid>

               {/* Missions List */}
               <Grid size={{ xs: 12, lg: 9 }}>
                  <FlexiCard>
                     <Box display="flex" alignItems="center" justifyContent="space-between" mb={3} pb={2} borderBottom={1} borderColor="divider">
                        <Typography variant="h6" fontWeight="bold">Liste des missions</Typography>
                        <Stack direction="row" spacing={1} bgcolor="action.hover" p={0.5} borderRadius={3}>
                           {[
                              { id: 'todo', label: 'À venir' },
                              { id: 'progress', label: 'En cours' },
                              { id: 'done', label: 'Terminées' }
                           ].map((tab) => (
                              <Box
                                 key={tab.id}
                                 onClick={() => setActiveTab(tab.id as any)}
                                 sx={{
                                    px: 2, py: 0.5, borderRadius: 2, fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s',
                                    ...(activeTab === tab.id ? { bgcolor: 'background.paper', boxShadow: 1, color: 'text.primary' } : { color: 'text.secondary' })
                                 }}
                              >
                                 {tab.label}
                              </Box>
                           ))}
                        </Stack>
                     </Box>

                     <Stack spacing={2}>
                        {missions.length === 0 && (
                           <Typography textAlign="center" py={4} color="text.disabled">Aucune mission trouvée pour ce statut.</Typography>
                        )}
                        {missions.map(mission => (
                           <MissionItem key={mission.id} mission={mission} onSelect={() => onMissionSelect(mission)} />
                        ))}
                     </Stack>
                  </FlexiCard>
               </Grid>
            </Grid>
         </Stack>
      </Container>
   );
};

const MissionItem: React.FC<{ mission: Mission, onSelect: () => void }> = ({ mission, onSelect }) => {
   const isProgress = mission.step.status === 'in-progress';

   return (
      <Box
         sx={{
            p: 3,
            borderRadius: 4,
            border: 1,
            borderColor: isProgress ? 'warning.light' : 'divider',
            bgcolor: isProgress ? 'warning.50' : 'background.paper',
            backgroundColor: isProgress ? 'rgba(249, 115, 22, 0.05)' : 'background.paper',
            transition: 'all 0.2s',
            '&:hover': { boxShadow: 1 }
         }}
      >
         <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
            <Box display="flex" alignItems="center" gap={2}>
               <Avatar sx={{ bgcolor: 'info.light', color: 'info.contrastText', width: 40, height: 40, fontWeight: 'bold' }}>
                  {mission.step.mode === 'train' ? 'TR' : 'AV'}
               </Avatar>
               <Box>
                  <Typography variant="subtitle1" fontWeight="bold">{mission.step.from} → {mission.step.to}</Typography>
                  <Typography variant="caption" color="text.secondary" display="flex" alignItems="center" gap={0.5}>
                     <Clock size={12} /> {mission.step.departureTime} - {mission.step.arrivalTime}
                  </Typography>
               </Box>
            </Box>
            <StatusBadge status={mission.step.status} />
         </Box>

         <Grid container spacing={2} mb={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
               <Box sx={{ bgcolor: 'background.paper', p: 1.5, borderRadius: 2, border: 1, borderColor: 'divider' }}>
                  <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>Passager PMR</Typography>
                  <Typography variant="body2" fontWeight="semibold">{mission.passengerName}</Typography>
               </Box>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
               <Box sx={{ bgcolor: 'background.paper', p: 1.5, borderRadius: 2, border: 1, borderColor: 'divider' }}>
                  <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>Besoins</Typography>
                  <Box display="flex" flexWrap="wrap" gap={0.5}>
                     {mission.needs.map(n => (
                        <Chip key={n} label={n} size="small" sx={{ height: 20, fontSize: '0.65rem', bgcolor: 'secondary.light', color: 'secondary.contrastText' }} />
                     ))}
                  </Box>
               </Box>
            </Grid>
         </Grid>

         <Box display="flex" gap={1} justifyContent="flex-end" mt={1}>
            {mission.step.status === 'assigned' && (
               <FlexiButton size="sm" fullWidth onClick={onSelect}>Prendre en charge</FlexiButton>
            )}
            {mission.step.status === 'in-progress' && (
               <>
                  <FlexiButton variant="text" size="sm" sx={{ color: 'error.main' }} onClick={onSelect}>Signaler problème</FlexiButton>
                  <FlexiButton size="sm" sx={{ bgcolor: 'success.main', '&:hover': { bgcolor: 'success.dark' } }} onClick={onSelect}>Terminer Mission</FlexiButton>
               </>
            )}
            {(mission.step.status === 'completed' || mission.step.status === 'pending') && (
               <FlexiButton variant="secondary" size="sm" onClick={onSelect}>Voir détails</FlexiButton>
            )}
         </Box>
      </Box>
   );
};

export default AgentDashboard;
