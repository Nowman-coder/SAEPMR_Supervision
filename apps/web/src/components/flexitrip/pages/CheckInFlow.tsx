'use client';

import React, { useState, useRef } from 'react';
import FlexiCard from '@/components/flexitrip/Card';
import FlexiButton from '@/components/flexitrip/Button';
import { Camera, Check, Upload, Shield, QrCode, FileText, ChevronRight } from 'lucide-react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';

const STEPS = [
  { id: 1, label: 'Identité', icon: <FileText size={20} /> },
  { id: 2, label: 'Selfie', icon: <Camera size={20} /> },
  { id: 3, label: 'Bagages', icon: <ChevronRight size={20} /> },
  { id: 4, label: 'Sécurité', icon: <Shield size={20} /> },
  { id: 5, label: 'QR Code', icon: <QrCode size={20} /> },
];

const CheckInFlow: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0); // MUI Stepper uses 0-based index
  const [photo, setPhoto] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(false);

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const startCamera = async () => {
    setCameraActive(true);
    setCameraError(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error", err);
      setCameraError(true);
    }
  };

  const takePhoto = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setPhoto('https://picsum.photos/300/400'); // Mock
    setCameraActive(false);
  };

  const renderStepContent = (stepIndex: number) => {
    switch (stepIndex) {
      case 0: // Identities
        return (
          <Stack spacing={3} sx={{ animation: 'fade-in 0.5s' }}>
            <Box textAlign="center" mb={2}>
              <Typography variant="h5" fontWeight="bold">Vérification d'identité</Typography>
              <Typography variant="body2" color="text.secondary">Nous devons valider votre document de voyage.</Typography>
            </Box>

            <Box
              sx={{
                border: '2px dashed',
                borderColor: 'secondary.main',
                bgcolor: 'info.50',
                borderRadius: 4,
                p: 5,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'pointer',
                '&:hover': { bgcolor: 'info.100' }
              }}
            >
              <Upload size={48} className="text-secondary mb-4" />
              <Typography fontWeight="semibold" color="secondary.main">Glisser votre CNI/Passeport ici</Typography>
              <Typography variant="caption" color="text.disabled" mt={1}>ou cliquez pour parcourir</Typography>
            </Box>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField disabled fullWidth label="Nom" value="Moreau" variant="filled" />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField disabled fullWidth label="Prénom" value="Alice" variant="filled" />
              </Grid>
            </Grid>
          </Stack>
        );
      case 1: // Selfie
        return (
          <Stack spacing={3} sx={{ animation: 'fade-in 0.5s' }}>
            <Box textAlign="center" mb={2}>
              <Typography variant="h5" fontWeight="bold">Vérification faciale</Typography>
              <Typography variant="body2" color="text.secondary">Assurez-vous d'être bien éclairé.</Typography>
            </Box>

            <Box sx={{ position: 'relative', width: '100%', maxWidth: 320, mx: 'auto', aspectRatio: '3/4', bgcolor: 'black', borderRadius: 4, overflow: 'hidden', boxShadow: 3 }}>
              {!photo ? (
                <>
                  {cameraActive ? (
                    cameraError ? (
                      <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', bgcolor: 'grey.900', color: 'white', p: 3, textAlign: 'center' }}>
                        <Camera size={48} style={{ marginBottom: 16, color: 'grey' }} />
                        <Typography variant="h6" mb={1}>Caméra non disponible</Typography>
                        <Typography variant="caption" color="grey.400">L'accès est bloqué ou non supporté.<br />Vous pouvez simuler la photo.</Typography>
                      </Box>
                    ) : (
                      <video ref={videoRef} autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}></video>
                    )
                  ) : (
                    <Box sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'grey.900', color: 'white' }}>
                      <Camera size={48} />
                    </Box>
                  )}
                  {!cameraError && (
                    <Box sx={{ position: 'absolute', inset: 0, m: 6, border: 4, borderColor: 'secondary.main', borderRadius: '50%', opacity: 0.5, pointerEvents: 'none' }} />
                  )}
                </>
              ) : (
                <img src={photo} alt="Selfie" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              )}
            </Box>

            <Box display="flex" justifyContent="center" gap={2}>
              {!photo ? (
                !cameraActive ? (
                  <FlexiButton onClick={startCamera}>Activer la caméra</FlexiButton>
                ) : (
                  <FlexiButton onClick={takePhoto}>
                    {cameraError ? 'Simuler photo' : 'Prendre une photo'}
                  </FlexiButton>
                )
              ) : (
                <Stack alignItems="center" spacing={2}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'success.main', bgcolor: 'success.50', px: 2, py: 1, borderRadius: 4, fontWeight: 600 }}>
                    <Check size={20} /> Identité vérifiée
                  </Box>
                  <FlexiButton variant="text" onClick={() => setPhoto(null)}>Reprendre</FlexiButton>
                </Stack>
              )}
            </Box>
          </Stack>
        );
      case 2: // Baggages
        return (
          <Stack spacing={3} sx={{ animation: 'fade-in 0.5s' }}>
            <Box textAlign="center" mb={2}>
              <Typography variant="h5" fontWeight="bold">Enregistrement Bagages</Typography>
            </Box>

            <FlexiCard noPadding sx={{ display: 'flex', alignItems: 'center', p: 2, gap: 2 }}>
              <Box sx={{ width: 64, height: 64, bgcolor: 'grey.200', borderRadius: 2, backgroundImage: 'url(https://picsum.photos/100)', backgroundSize: 'cover' }} />
              <Box flex={1}>
                <Typography variant="subtitle1" fontWeight="semibold">Valise Cabine</Typography>
                <Typography variant="body2" color="text.secondary">12 kg</Typography>
              </Box>
              <FlexiButton variant="text" size="sm" sx={{ color: 'error.main' }}>Supprimer</FlexiButton>
            </FlexiCard>

            <Box sx={{ border: '2px dashed', borderColor: 'divider', borderRadius: 3, p: 3, textAlign: 'center' }}>
              <Typography color="text.secondary" mb={2}>Ajouter un autre bagage</Typography>
              <FlexiButton variant="secondary" size="sm">+ Ajouter</FlexiButton>
            </Box>
          </Stack>
        );
      case 3: // Security
        return (
          <Stack spacing={3} sx={{ animation: 'fade-in 0.5s' }}>
            <Box textAlign="center" mb={2}>
              <Typography variant="h5" fontWeight="bold">Questions de sécurité</Typography>
            </Box>
            <Stack spacing={2}>
              {['Vos bagages sont-ils toujours restés sous votre surveillance ?', 'Contiennent-ils des objets interdits (armes, explosifs) ?', 'Avez-vous accepté un colis d\'un inconnu ?'].map((q, i) => (
                <FlexiCard key={i} noPadding sx={{ p: 2, '&:hover': { bgcolor: 'action.hover' }, cursor: 'pointer' }}>
                  <FormControlLabel
                    control={<Checkbox defaultChecked sx={{ color: 'primary.main', '&.Mui-checked': { color: 'primary.main' } }} />}
                    label={<Typography variant="body1">{q}</Typography>}
                  />
                </FlexiCard>
              ))}
            </Stack>
          </Stack>
        );
      case 4: // QR Code
        return (
          <Stack spacing={4} textAlign="center" sx={{ animation: 'fade-in 0.5s' }}>
            <Box>
              <Typography variant="h4" fontWeight="bold" color="primary.main" mb={1}>Check-in terminé !</Typography>
              <Typography color="text.secondary">Vous êtes prêt à partir.</Typography>
            </Box>

            <Box sx={{ bgcolor: 'white', border: '2px dashed', borderColor: 'secondary.main', borderRadius: 4, p: 4, maxWidth: 300, mx: 'auto', boxShadow: 3 }}>
              <Box sx={{ bgcolor: 'white', p: 1, display: 'inline-block' }}>
                <QrCode size={180} />
              </Box>
              <Typography variant="h6" fontFamily="monospace" fontWeight="bold" mt={2}>FLX-2025-0012</Typography>
              <Typography variant="caption" color="text.secondary" mt={1} display="block">Scannez ce code à chaque étape</Typography>
            </Box>

            <Stack spacing={2} maxWidth={300} mx="auto">
              <FlexiButton variant="secondary" fullWidth>Télécharger le QR Code</FlexiButton>
            </Stack>
          </Stack>
        );
      default: return null;
    }
  };

  return (
    <Box maxWidth="md" mx="auto">
      {/* Stepper */}
      <FlexiCard sx={{ mb: 3, position: 'sticky', top: 24, zIndex: 10 }} noPadding>
        <Box sx={{ width: '100%', overflowX: 'auto', p: 3 }}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {STEPS.map((step) => (
              <Step key={step.id}>
                <StepLabel>{step.label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>
      </FlexiCard>

      {/* Content */}
      <FlexiCard sx={{ minHeight: 400 }}>
        {renderStepContent(activeStep)}

        {/* Navigation Buttons */}
        {activeStep < 4 && (
          <Box display="flex" justifyContent="space-between" mt={4} pt={3} borderTop={1} borderColor="divider">
            <FlexiButton
              variant="text"
              onClick={handleBack}
              disabled={activeStep === 0}
            >
              Retour
            </FlexiButton>
            <FlexiButton
              onClick={handleNext}
              disabled={activeStep === 1 && !photo}
            >
              {activeStep === 3 ? 'Terminer' : 'Continuer'}
            </FlexiButton>
          </Box>
        )}
      </FlexiCard>
    </Box>
  );
};

export default CheckInFlow;
