'use client';

import React, { useState } from 'react';
import FlexiCard from '@/components/flexitrip/Card';
import Timeline from '@/components/flexitrip/Timeline';
import StatusBadge from '@/components/flexitrip/StatusBadge';
import FlexiButton from '@/components/flexitrip/Button';
import { Trip } from '@/lib/flexiTypes';
import { Map, QrCode, Download, MessageCircle, Phone, Navigation, AlertTriangle } from 'lucide-react';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Fab from '@mui/material/Fab';
import Snackbar from '@mui/material/Snackbar';
import { useVoyage } from '@/lib/apiHooks';

interface TripDetailsProps {
  trip: Trip; // Keeping prop for compatibility but using hook for enriched data
}

const TripDetails: React.FC<TripDetailsProps> = ({ trip: initialTrip }) => {
  const { trip, notifyApproaching } = useVoyage(initialTrip.id);
  const [notified, setNotified] = useState(false);

  // Find active disruption (mock logic)
  const activeDisruption = trip.steps.find(s => s.disruption?.active)?.disruption;
  const transferStep = trip.steps.find(s => s.transferInstructions);

  const handleApproaching = async () => {
    await notifyApproaching();
    setNotified(true);
  };

  return (
    <Box sx={{ position: 'relative', animation: 'fade-in 0.5s' }}>

      {/* DISRUPTION ALERT */}
      {activeDisruption && (
        <Alert severity={activeDisruption.severity === 'critical' ? 'error' : 'warning'} sx={{ mb: 3, borderRadius: 2 }}>
          <AlertTitle sx={{ fontWeight: 'bold' }}>Attention : Perturbation en cours</AlertTitle>
          {activeDisruption.message}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Left Column: Details */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <Stack spacing={3}>

            {/* Header Section */}
            <FlexiCard>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                <Box>
                  <Typography variant="h4" fontWeight="bold" mb={1}>{trip.title}</Typography>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="body2" color="text.secondary">{trip.dateRange}</Typography>
                    <Box sx={{ px: 1, py: 0.25, bgcolor: 'action.hover', borderRadius: 1 }}>
                      <Typography variant="caption" fontFamily="monospace" color="text.secondary">{trip.ref}</Typography>
                    </Box>
                  </Box>
                </Box>
                <StatusBadge status={trip.status} />
              </Box>
            </FlexiCard>

            {/* Timeline Section */}
            <FlexiCard>
              <Typography variant="h5" fontWeight="bold" mb={3}>Votre Itinéraire</Typography>
              <Timeline steps={trip.steps} />
            </FlexiCard>

            {/* Guidage / Transfer Section */}
            {transferStep && (
              <FlexiCard sx={{ borderColor: 'info.main', borderWidth: 1 }}>
                <Box display="flex" alignItems="center" gap={1} mb={2} color="info.main">
                  <Navigation />
                  <Typography variant="h6" fontWeight="bold">Guidage Correspondance</Typography>
                </Box>
                <Typography mb={2}>{transferStep.transferInstructions}</Typography>

                {/* Mock Map Placeholder */}
                <Box sx={{ bgcolor: 'grey.100', height: 200, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                  <Map size={48} className="text-secondary opacity-50" />
                  <Typography variant="caption" color="text.secondary" sx={{ position: 'absolute', bottom: 8 }}>Carte intérieure Gare de Lyon</Typography>

                  {/* Overlay path mock */}
                  <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
                    <path d="M 50 150 Q 150 50 250 150 T 450 150" stroke="#2eb378" strokeWidth="4" fill="none" strokeDasharray="5,5" />
                    <circle cx="50" cy="150" r="5" fill="#2eb378" />
                    <circle cx="450" cy="150" r="5" fill="#d32f2f" />
                  </svg>
                </Box>
              </FlexiCard>
            )}

            {/* Baggage Section */}
            <Box>
              <Typography variant="h6" fontWeight="bold" mb={2}>Bagages Enregistrés</Typography>
              <Grid container spacing={2}>
                {[1, 2].map((i) => (
                  <Grid size={{ xs: 12, sm: 6 }} key={i}>
                    <FlexiCard noPadding sx={{ p: 2 }}>
                      <Box display="flex" alignItems="center" gap={2}>
                        <Box sx={{ width: 64, height: 64, bgcolor: 'grey.300', borderRadius: 2, backgroundSize: 'cover', backgroundImage: `url(https://picsum.photos/100/100?random=${i})` }} />
                        <Box>
                          <Typography variant="subtitle1" fontWeight="semibold">Valise Soute</Typography>
                          <Typography variant="body2" color="text.secondary">23 kg</Typography>
                          <Box display="flex" alignItems="center" gap={0.5} mt={0.5} color="secondary.main">
                            <QrCode size={12} />
                            <Typography variant="caption">BAG-00{i}</Typography>
                          </Box>
                        </Box>
                      </Box>
                    </FlexiCard>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Stack>
        </Grid>

        {/* Right Column: Map & Actions */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Stack spacing={3}>

            {/* Map Card */}
            <Box sx={{ borderRadius: 4, border: 4, borderColor: 'secondary.main', overflow: 'hidden', height: 320, position: 'relative', bgcolor: 'grey.100' }}>
              {/* Mock Map */}
              <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'info.50', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Map size={48} className="opacity-50 text-secondary" />
              </Box>
              <Box sx={{ position: 'absolute', bottom: 16, left: 16, bgcolor: 'white', px: 2, py: 1, borderRadius: 3, boxShadow: 2 }}>
                <Typography variant="subtitle2" fontWeight="bold">Suivi en temps réel</Typography>
              </Box>
            </Box>

            {/* Documents & Actions */}
            <FlexiCard>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                <Typography variant="h6" fontWeight="bold">Documents</Typography>
                <QrCode className="text-primary" size={24} />
              </Box>

              <Stack spacing={2}>
                <FlexiButton variant="secondary" fullWidth>
                  <Download size={16} style={{ marginRight: 8 }} /> Télécharger le billet
                </FlexiButton>
                <FlexiButton variant="secondary" fullWidth>
                  <Download size={16} style={{ marginRight: 8 }} /> Récapitulatif Voyage
                </FlexiButton>
              </Stack>
            </FlexiCard>

            <FlexiCard sx={{ background: 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)' }}>
              <Typography variant="h6" fontWeight="bold" mb={2}>Besoin d'aide ?</Typography>
              <Box display="flex" gap={2}>
                <FlexiButton size="sm" fullWidth>
                  <MessageCircle size={16} style={{ marginRight: 8 }} /> Chat
                </FlexiButton>
                <FlexiButton size="sm" variant="text" fullWidth sx={{ bgcolor: 'white', border: 1, borderColor: 'divider' }}>
                  <Phone size={16} style={{ marginRight: 8 }} /> Appeler
                </FlexiButton>
              </Box>
            </FlexiCard>
          </Stack>
        </Grid>
      </Grid>

      {/* "J'approche" Button - FAB */}
      <Box position="fixed" bottom={32} right={32} zIndex={100}>
        <Fab
          variant="extended"
          color="secondary"
          size="large"
          onClick={handleApproaching}
          disabled={notified}
          sx={{ fontWeight: 'bold', px: 4, py: 1 }}
        >
          <Navigation style={{ marginRight: 8 }} />
          {notified ? "Signalé !" : "Je suis là / J'approche"}
        </Fab>
      </Box>

      <Snackbar open={notified} autoHideDuration={3000} onClose={() => setNotified(false)}>
        <Alert severity="success" variant="filled">
          Votre présence a été signalée à l'agent !
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default TripDetails;
