'use client';

import { Suspense, useEffect, useState } from 'react';
import { Box, Button, Container, Typography, Grid, Paper } from '@mui/material';
import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabaseClient';

export default function Home() {
  const { user, loading } = useAuth();
  const [latestReservation, setLatestReservation] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      // Fetch latest reservation for quick access
      const fetchLatest = async () => {
        const { data } = await supabase
          .from('reservations')
          .select('id')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();
        if (data) setLatestReservation(data.id);
      };
      fetchLatest();
    }
  }, [user]);

  if (loading) return null;

  return (
    <Container maxWidth="lg" sx={{ mt: 8 }}>
      <Box textAlign="center" mb={6}>
        <Typography variant="h2" component="h1" fontWeight="800" gutterBottom sx={{ background: 'linear-gradient(45deg, #2E7D32 30%, #4CAF50 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Bienvenue sur FlexiTrip
        </Typography>
        <Typography variant="h5" color="text.secondary" gutterBottom>
          L'expérience de voyage fluide et accessible pour tous.
        </Typography>
      </Box>

      <Grid container spacing={4} justifyContent="center">

        {/* VOYAGE CARD */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper elevation={3} sx={{ p: 4, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', borderRadius: 4 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">Réserver un voyage</Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Découvrez notre voyage de démonstration : Paris - Lyon (Multimodal).
            </Typography>
            <Box mt="auto">
              <Button variant="contained" size="large" component={Link} href="/voyage/demo-paris-lyon">
                Voir le voyage
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* CHECKIN CARD */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper elevation={3} sx={{ p: 4, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', borderRadius: 4 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">Mon Check-in</Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Accédez à votre assistant de voyage en temps réel.
            </Typography>
            <Box mt="auto">
              {latestReservation ? (
                <Button variant="contained" color="secondary" size="large" component={Link} href={`/checkin/${latestReservation}`}>
                  Reprendre mon trajet
                </Button>
              ) : (
                <Button variant="outlined" disabled>
                  Aucune réservation
                </Button>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* AGENT CARD */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper elevation={3} sx={{ p: 4, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', borderRadius: 4 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">Espace Agent</Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Gérez les missions d'assistance et les bagages.
            </Typography>
            <Box mt="auto">
              <Button variant="outlined" color="primary" size="large" component={Link} href="/agent/dashboard">
                Accéder
              </Button>
            </Box>
          </Paper>
        </Grid>

      </Grid>
    </Container>
  );
}
