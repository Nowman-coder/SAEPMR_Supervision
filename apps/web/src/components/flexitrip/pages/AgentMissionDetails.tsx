'use client';

import React, { useState } from 'react';
import { Mission, MissionLog, Baggage, Status } from '@/lib/flexiTypes';
import FlexiCard from '@/components/flexitrip/Card';
import FlexiButton from '@/components/flexitrip/Button';
import StatusBadge from '@/components/flexitrip/StatusBadge';
import { Phone, MapPin, QrCode, Camera, Check, AlertTriangle, Box as BoxIcon, ChevronRight } from 'lucide-react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';

interface AgentMissionDetailsProps {
   mission: Mission;
   onBack: () => void;
}

const AgentMissionDetails: React.FC<AgentMissionDetailsProps> = ({ mission, onBack }) => {
   const [status, setStatus] = useState<Status>(mission.step.status);
   const [paxScanned, setPaxScanned] = useState(false);
   const [baggages, setBaggages] = useState<Baggage[]>(mission.baggages);
   const [logs, setLogs] = useState<MissionLog[]>([]);
   const [exceptionDetails, setExceptionDetails] = useState('');
   const [exceptionType, setExceptionType] = useState('Toilettes');
   const [toastMessage, setToastMessage] = useState<string | null>(null);

   const showToast = (msg: string) => {
      setToastMessage(msg);
   };

   const handleCloseToast = () => {
      setToastMessage(null);
   };

   const handleStatusChange = (newStatus: Status) => {
      setStatus(newStatus);
      if (newStatus === 'in-progress') {
         showToast("PMR notifié : Prise en charge en cours");
         addLog('standard', 'Prise en charge commencée');
      } else if (newStatus === 'completed') {
         showToast("PMR notifié : Étape terminée");
         addLog('standard', 'Mission terminée');
      }
   };

   const simulateScanPax = () => {
      setPaxScanned(true);
      showToast("QR Passager validé ✅");
      addLog('standard', 'Passager scanné');
   };

   const simulateScanBag = (bagId: string) => {
      setBaggages(prev => prev.map(b => b.id === bagId ? { ...b, status: 'scanned' } : b));
      showToast("Bagage scanné ✅");
   };

   const addException = () => {
      addLog('exception', `Arrêt : ${exceptionType}`, exceptionDetails);
      showToast(`PMR notifié : Arrêt exceptionnel (${exceptionType})`);
      setExceptionDetails('');
   };

   const addLog = (type: 'standard' | 'exception', title: string, details?: string) => {
      const newLog: MissionLog = {
         id: Date.now().toString(),
         type,
         title,
         details,
         timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      };
      setLogs(prev => [newLog, ...prev]);
   };

   const allBagsScanned = baggages.every(b => b.status === 'scanned');
   const canFinish = status === 'in-progress' && paxScanned && allBagsScanned;

   return (
      <Box sx={{ animation: 'fade-in 0.5s' }}>
         {/* Toast Notification Simulation */}
         <Snackbar open={!!toastMessage} autoHideDuration={3000} onClose={handleCloseToast} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
            <Alert onClose={handleCloseToast} severity="success" sx={{ width: '100%' }}>
               {toastMessage}
            </Alert>
         </Snackbar>

         <Box
            onClick={onBack}
            sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3, cursor: 'pointer', color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
         >
            <ChevronRight size={20} style={{ transform: 'rotate(180deg)' }} />
            <Typography variant="body2">Retour au Dashboard</Typography>
         </Box>

         <Grid container spacing={3}>

            {/* LEFT COLUMN: Mission Info & Actions */}
            <Grid size={{ xs: 12, lg: 7 }}>
               <Stack spacing={3}>
                  {/* Header */}
                  <FlexiCard>
                     <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                        <Box>
                           <Typography variant="h5" fontWeight="bold" display="flex" alignItems="center" gap={1}>
                              {mission.step.mode === 'train' ? 'Train' : 'Avion'}
                              <Box component="span" color="text.disabled">|</Box>
                              {mission.step.from} → {mission.step.to}
                           </Typography>
                           <Typography variant="body2" color="text.secondary" mt={0.5}>Étape 2/4 du voyage global</Typography>
                        </Box>
                        <StatusBadge status={status} />
                     </Box>
                  </FlexiCard>

                  {/* Passenger Info */}
                  <FlexiCard>
                     <Typography variant="h6" fontWeight="bold" mb={2}>Passager PMR</Typography>
                     <Box display="flex" alignItems="center" gap={2}>
                        <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.light', color: 'primary.dark', fontSize: '1.5rem', fontWeight: 'bold' }}>
                           {mission.passengerName.charAt(0)}
                        </Avatar>
                        <Box flex={1}>
                           <Typography variant="h6" fontWeight="bold">{mission.passengerName}</Typography>
                           <Box display="flex" gap={1} mt={1}>
                              {mission.needs.map(n => (
                                 <Box key={n} sx={{ px: 1, py: 0.5, bgcolor: 'warning.100', color: 'warning.900', borderRadius: 1, fontSize: '0.75rem', fontWeight: 600, backgroundColor: '#fef3c7' }}>
                                    {n}
                                 </Box>
                              ))}
                           </Box>
                        </Box>
                        <FlexiButton variant="secondary" size="sm" sx={{ minWidth: 40, width: 40, height: 40, p: 0, borderRadius: '50%' }}>
                           <Phone size={18} />
                        </FlexiButton>
                     </Box>
                  </FlexiCard>

                  {/* Itinerary */}
                  <FlexiCard>
                     <Typography variant="h6" fontWeight="bold" mb={2}>Itinéraire</Typography>
                     <Box sx={{ ml: 3, borderLeft: '2px dashed', borderColor: 'divider', pl: 3, py: 1, position: 'relative' }}>
                        <Box sx={{ position: 'relative', mb: 4 }}>
                           <Box sx={{ position: 'absolute', left: -33, width: 16, height: 16, borderRadius: '50%', bgcolor: 'secondary.main', border: '4px solid white', boxShadow: 1 }} />
                           <Typography variant="caption" color="text.secondary">{mission.step.departureTime}</Typography>
                           <Typography variant="subtitle1" fontWeight="bold">{mission.step.from}</Typography>
                           <Typography variant="caption" color="text.secondary" display="flex" alignItems="center" gap={0.5}><MapPin size={12} /> Hall 1, Point Rencontre</Typography>
                        </Box>
                        <Box sx={{ position: 'relative' }}>
                           <Box sx={{ position: 'absolute', left: -33, width: 16, height: 16, borderRadius: '50%', bgcolor: 'primary.main', border: '4px solid white', boxShadow: 1 }} />
                           <Typography variant="caption" color="text.secondary">{mission.step.arrivalTime}</Typography>
                           <Typography variant="subtitle1" fontWeight="bold">{mission.step.to}</Typography>
                        </Box>
                     </Box>
                  </FlexiCard>

                  {/* ACTIONS - CRITICAL US */}
                  <FlexiCard
                     sx={status === 'in-progress' ? { borderColor: 'primary.main', borderWidth: 2 } : {}}
                  >
                     <Typography variant="h6" fontWeight="bold" mb={2}>Actions de mission</Typography>

                     <Stack spacing={2}>
                        {status === 'assigned' && (
                           <Grid container spacing={2}>
                              <Grid size={{ xs: 6 }}>
                                 <FlexiButton variant="secondary" fullWidth sx={{ borderColor: 'warning.main', color: 'warning.main', '&:hover': { bgcolor: 'warning.50', borderColor: 'warning.dark' } }} onClick={() => showToast("PMR notifié : Agent en route")}>
                                    Je suis en route
                                 </FlexiButton>
                              </Grid>
                              <Grid size={{ xs: 6 }}>
                                 <FlexiButton fullWidth onClick={() => handleStatusChange('in-progress')}>
                                    Commencer prise en charge
                                 </FlexiButton>
                              </Grid>
                           </Grid>
                        )}

                        {status === 'in-progress' && (
                           <Stack spacing={2}>
                              {!canFinish && (
                                 <Alert severity="warning">
                                    Veuillez scanner le passager et tous les bagages pour terminer la mission.
                                 </Alert>
                              )}
                              <FlexiButton
                                 fullWidth
                                 variant="primary"
                                 disabled={!canFinish}
                                 sx={{
                                    bgcolor: canFinish ? 'success.main' : 'action.disabledBackground',
                                    '&:hover': { bgcolor: canFinish ? 'success.dark' : 'action.disabledBackground' }
                                 }}
                                 onClick={() => handleStatusChange('completed')}
                              >
                                 Terminer la mission
                              </FlexiButton>
                           </Stack>
                        )}

                        {status === 'completed' && (
                           <Alert severity="success" icon={<Check size={20} />}>
                              Mission terminée avec succès.
                           </Alert>
                        )}

                        <Box pt={2} mt={1} borderTop={1} borderColor="divider" display="flex" justifyContent="center">
                           <FlexiButton variant="text" sx={{ color: 'error.main' }}>
                              <AlertTriangle size={14} style={{ marginRight: 8 }} /> Signaler un problème
                           </FlexiButton>
                        </Box>
                     </Stack>
                  </FlexiCard>

                  {/* EXCEPTION LOGGER (US6/7) */}
                  {status === 'in-progress' && (
                     <FlexiCard>
                        <Typography variant="h6" fontWeight="bold" mb={2}>Arrêt exceptionnel</Typography>
                        <Box display="flex" gap={2} mb={2}>
                           <Select
                              value={exceptionType}
                              onChange={(e) => setExceptionType(e.target.value)}
                              size="small"
                              fullWidth
                           >
                              <MenuItem value="Toilettes">Toilettes</MenuItem>
                              <MenuItem value="Duty Free">Duty Free</MenuItem>
                              <MenuItem value="Pause Médicale">Pause Médicale</MenuItem>
                              <MenuItem value="Autre">Autre</MenuItem>
                           </Select>
                           <FlexiButton size="sm" onClick={addException} sx={{ minWidth: 120 }}>Ajouter</FlexiButton>
                        </Box>
                        <TextField
                           fullWidth
                           size="small"
                           placeholder="Détails (optionnel)"
                           value={exceptionDetails}
                           onChange={(e) => setExceptionDetails(e.target.value)}
                        />

                        {/* Mini Log */}
                        {logs.length > 0 && (
                           <Box mt={3} pt={2} borderTop={1} borderColor="divider">
                              <Typography variant="caption" color="text.secondary" fontWeight="bold" textTransform="uppercase" display="block" mb={1}>Historique Mission</Typography>
                              <Stack spacing={1.5}>
                                 {logs.map(log => (
                                    <Box key={log.id} display="flex" gap={2}>
                                       <Typography variant="caption" fontFamily="monospace" color="text.secondary" pt={0.5}>{log.timestamp}</Typography>
                                       <Box>
                                          <Typography variant="body2" fontWeight="medium" color={log.type === 'exception' ? 'warning.main' : 'text.primary'}>
                                             {log.title}
                                          </Typography>
                                          {log.details && <Typography variant="caption" color="text.secondary">{log.details}</Typography>}
                                       </Box>
                                    </Box>
                                 ))}
                              </Stack>
                           </Box>
                        )}
                     </FlexiCard>
                  )}
               </Stack>
            </Grid>

            {/* RIGHT COLUMN: Scanner & Bags */}
            <Grid size={{ xs: 12, lg: 5 }}>
               <Stack spacing={3}>

                  {/* SCANNER MODULE (US3) */}
                  <FlexiCard sx={{ borderColor: 'secondary.main', borderWidth: 3, p: 0 }} noPadding>
                     <Box sx={{ bgcolor: 'grey.900', height: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white', position: 'relative', p: 3 }}>
                        <QrCode size={64} style={{ marginBottom: 16, opacity: 0.5 }} />
                        <Typography variant="subtitle1" fontWeight="semibold" mb={0.5}>Scanner QR Passager</Typography>
                        <Typography variant="caption" color="grey.400">Placez le code dans le cadre</Typography>

                        {/* Scanner Overlay */}
                        <Box sx={{ position: 'absolute', inset: 32, border: 2, borderColor: 'secondary.main', borderRadius: 2, opacity: 0.5 }}>
                           {/* Corners would be nicer but simple border acceptable for MUI speed */}
                        </Box>

                        {paxScanned && (
                           <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(16, 185, 129, 0.9)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', animation: 'fadeIn 0.3s' }}>
                              <Check size={48} style={{ color: 'white', marginBottom: 8 }} />
                              <Typography variant="h6" color="white" fontWeight="bold">QR Passager Validé</Typography>
                           </Box>
                        )}
                     </Box>

                     <Box p={2} bgcolor="background.paper" borderTop={1} borderColor="divider" display="flex" flexDirection="column" gap={1}>
                        <FlexiButton
                           variant="secondary"
                           size="sm"
                           fullWidth
                           onClick={simulateScanPax}
                           disabled={paxScanned}
                        >
                           <Camera size={16} style={{ marginRight: 8 }} /> Simuler scan QR Passager
                        </FlexiButton>
                        <FlexiButton
                           variant="secondary"
                           size="sm"
                           fullWidth
                           onClick={() => {
                              const nextBag = baggages.find(b => b.status === 'pending');
                              if (nextBag) simulateScanBag(nextBag.id);
                           }}
                           disabled={baggages.every(b => b.status === 'scanned')}
                        >
                           <BoxIcon size={16} style={{ marginRight: 8 }} /> Simuler scan QR Bagage
                        </FlexiButton>
                     </Box>
                  </FlexiCard>

                  {/* BAGGAGE LIST */}
                  <FlexiCard>
                     <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Typography variant="h6" fontWeight="bold">Bagages du passager</Typography>
                        <Box sx={{ bgcolor: 'action.hover', px: 1, py: 0.5, borderRadius: 1 }}>
                           <Typography variant="caption" fontWeight="bold">
                              {baggages.filter(b => b.status === 'scanned').length} / {baggages.length}
                           </Typography>
                        </Box>
                     </Box>

                     <Stack spacing={1.5}>
                        {baggages.map(bag => (
                           <Box key={bag.id} display="flex" alignItems="center" gap={2} p={1.5} borderRadius={3} border={1} borderColor={bag.status === 'scanned' ? 'success.main' : 'divider'} bgcolor={bag.status === 'scanned' ? 'success.light' : 'transparent'} sx={{ backgroundColor: bag.status === 'scanned' ? '#ecfdf5' : 'transparent' }}>
                              <Box sx={{ width: 40, height: 40, bgcolor: 'background.paper', borderRadius: 1, border: 1, borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                 <BoxIcon size={20} className="text-secondary" />
                              </Box>
                              <Box flex={1}>
                                 <Typography variant="subtitle2" fontWeight="semibold">{bag.type}</Typography>
                                 <Typography variant="caption" color="text.secondary">{bag.weight} • {bag.ref}</Typography>
                              </Box>
                              {bag.status === 'scanned' ? (
                                 <Box sx={{ width: 32, height: 32, bgcolor: 'success.main', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                    <Check size={16} />
                                 </Box>
                              ) : (
                                 <FlexiButton
                                    variant="text"
                                    size="sm"
                                    sx={{ fontSize: '0.75rem', textDecoration: 'underline' }}
                                    onClick={() => simulateScanBag(bag.id)}
                                 >
                                    Force check
                                 </FlexiButton>
                              )}
                           </Box>
                        ))}
                        {baggages.length === 0 && (
                           <Typography variant="body2" color="text.secondary" textAlign="center" py={2} fontStyle="italic">Aucun bagage enregistré.</Typography>
                        )}
                     </Stack>
                  </FlexiCard>
               </Stack>
            </Grid>
         </Grid>
      </Box>
   );
};

export default AgentMissionDetails;
