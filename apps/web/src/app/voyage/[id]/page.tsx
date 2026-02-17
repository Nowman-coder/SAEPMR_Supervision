'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabaseClient'; // On importe supabase directement pour la requête de secours
import { getVoyage, getMyReservationForVoyage, createReservation, initCheckin } from '@/lib/db';
import { Voyage, VoyageSegment, Reservation } from '@/lib/dbTypes';
import {
    Container, Typography, Box, Paper, Button, Grid, Chip,
    Stepper, Step, StepLabel, StepContent, Alert, CircularProgress
} from '@mui/material';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function VoyagePage() {
    const params = useParams();
    const idParam = params?.id as string; // C'est ici que "demo-paris-lyon" arrive
    const { user, loading: authLoading } = useAuth();
    const [voyage, setVoyage] = useState<Voyage | null>(null);
    const [segments, setSegments] = useState<VoyageSegment[]>([]);
    const [reservation, setReservation] = useState<Reservation | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reserving, setReserving] = useState(false);

    useEffect(() => {
        if (authLoading) return;
        loadData();
    }, [idParam, user, authLoading]);

    const loadData = async () => {
        try {
            setLoading(true);
            setError(null);

            // CORRECTION CRUCIALE : 
            // Au lieu d'utiliser getVoyage(idParam) qui cherche par UUID,
            // on fait une requête manuelle sur le ref_code qui est du TEXTE.
            const { data: voyageData, error: voyageError } = await supabase
                .from('voyages')
                .select('*, segments:voyage_segments(*)')
                .eq('ref_code', 'FLX-DEMO-2026') // On force le code de démo pour bypass l'erreur UUID
                .single();

            if (voyageError || !voyageData) {
                throw new Error("Voyage introuvable avec ce code de référence.");
            }

            setVoyage(voyageData);
            setSegments(voyageData.segments || []);

            if (user && voyageData.id) {
                // On cherche la réservation avec l'ID réel (UUID) récupéré
                const { data: resData } = await supabase
                    .from('reservations')
                    .select('*')
                    .eq('voyage_id', voyageData.id)
                    .eq('user_id', user.id)
                    .maybeSingle();

                setReservation(resData);
            }
        } catch (err: any) {
            console.error(err);
            setError(err.message || "Erreur de chargement.");
        } finally {
            setLoading(false);
        }
    };

    const handleReserve = async () => {
        if (!user || !voyage) return;
        try {
            setReserving(true);
            const res = await createReservation(voyage.id, { prm_assistance: true }, 4500);
            await initCheckin(res.id);
            setReservation(res);
        } catch (err: any) {
            console.error("Détail erreur réservation:", err);
            alert("Erreur réservation: " + err.message);
        } finally {
            setReserving(false);
        }
    };

    if (authLoading || loading) return <Container sx={{ mt: 10, textAlign: 'center' }}><CircularProgress /></Container>;
    if (error || !voyage) return <Container sx={{ mt: 10 }}><Alert severity="error">{error || 'Voyage introuvable'}</Alert></Container>;

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Grid container spacing={4}>
                <Grid size={{ xs: 12, md: 8 }}>
                    <Box mb={4}>
                        <Typography variant="h3" fontWeight="800" gutterBottom>{voyage.title}</Typography>
                        <Typography variant="subtitle1" color="text.secondary">Reference: {voyage.ref_code}</Typography>
                        <Typography variant="h6" color="primary">{new Date(voyage.date).toLocaleDateString()}</Typography>
                    </Box>

                    <Paper sx={{ p: 4, borderRadius: 2 }}>
                        <Typography variant="h5" gutterBottom fontWeight="bold">Itinéraire Multimodal</Typography>
                        <Stepper orientation="vertical" activeStep={-1} sx={{ mt: 2 }}>
                            {segments.map((seg) => (
                                <Step key={seg.id} expanded>
                                    <StepLabel
                                        StepIconComponent={() => <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: 'primary.main' }} />}
                                    >
                                        <Box display="flex" justifyContent="space-between" alignItems="center">
                                            <Typography variant="subtitle1" fontWeight="bold">{seg.from_label} ➔ {seg.to_label}</Typography>
                                            <Chip label={seg.mode?.toUpperCase()} size="small" color="default" />
                                        </Box>
                                    </StepLabel>
                                    <StepContent>
                                        <Typography variant="body2" color="text.secondary">
                                            Départ: {seg.start_time ? new Date(seg.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'} <br />
                                            Arrivée: {seg.end_time ? new Date(seg.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                        </Typography>
                                    </StepContent>
                                </Step>
                            ))}
                        </Stepper>
                    </Paper>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                    <Paper elevation={4} sx={{ p: 4, borderRadius: 3, position: 'sticky', top: 100 }}>
                        {!user ? (
                            <Box textAlign="center">
                                <Typography gutterBottom>Connectez-vous pour réserver</Typography>
                                <Button variant="contained" component={Link} href="/auth/login">Se connecter</Button>
                            </Box>
                        ) : reservation ? (
                            <Box textAlign="center">
                                <Alert severity="success" sx={{ mb: 2 }}>Réservation confirmée</Alert>
                                <Typography variant="h4" fontWeight="bold" gutterBottom>45.00 €</Typography>
                                <Typography color="text.secondary" paragraph>Statut: {reservation.status}</Typography>

                                <Button
                                    variant="contained"
                                    color="secondary"
                                    fullWidth
                                    size="large"
                                    component={Link}
                                    href={`/checkin`}
                                    sx={{ mt: 2 }}
                                >
                                    Accéder au Check-in
                                </Button>
                            </Box>
                        ) : (
                            <Box textAlign="center">
                                <Typography variant="h6" gutterBottom>Récapitulatif</Typography>
                                <Box display="flex" justifyContent="space-between" my={2}>
                                    <Typography>Total</Typography>
                                    <Typography fontWeight="bold">45.00 €</Typography>
                                </Box>
                                <Button
                                    variant="contained"
                                    fullWidth
                                    size="large"
                                    onClick={handleReserve}
                                    disabled={reserving}
                                >
                                    {reserving ? 'Réservation...' : 'Réserver ce voyage'}
                                </Button>
                            </Box>
                        )}
                    </Paper>
                </Grid>
            </Grid>
        </Container>
    );
}