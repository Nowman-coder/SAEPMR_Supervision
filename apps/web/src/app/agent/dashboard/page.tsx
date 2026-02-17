'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { getAgentMissions } from '@/lib/db';
import { AgentMission } from '@/lib/dbTypes';
import {
    Container, Typography, Box, Paper, Tabs, Tab, CircularProgress,
    Card, CardContent, Chip, Button, Alert
} from '@mui/material';
import Link from 'next/link';

export default function AgentDashboard() {
    const { user, role, loading: authLoading } = useAuth();
    const [missions, setMissions] = useState<(AgentMission & { reservation: any })[]>([]);
    const [loading, setLoading] = useState(true);
    const [tabValue, setTabValue] = useState(0);

    useEffect(() => {
        if (authLoading) return;
        if (role === 'agent' || role === 'admin') {
            loadMissions();
        }
    }, [role, authLoading]);

    const loadMissions = async () => {
        try {
            setLoading(true);
            const data = await getAgentMissions(); // Fetch all and filter in UI for smooth tabs
            setMissions(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (authLoading) return <Container sx={{ mt: 10, textAlign: 'center' }}><CircularProgress /></Container>;

    if (!user || (role !== 'agent' && role !== 'admin')) {
        return (
            <Container sx={{ mt: 10 }}>
                <Alert severity="error">
                    <Typography variant="h6">Accès Refusé</Typography>
                    Vous devez être connecté en tant qu'Agent pour accéder à cet espace.
                </Alert>
                <Button sx={{ mt: 2 }} variant="contained" component={Link} href="/auth/login">Se connecter</Button>
            </Container>
        );
    }

    const filteredMissions = missions.filter(m => {
        if (tabValue === 0) return m.status === 'upcoming';
        if (tabValue === 1) return m.status === 'in_progress';
        if (tabValue === 2) return m.status === 'done';
        return true;
    });

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box mb={4} display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="h4" fontWeight="bold">Tableau de bord Agent</Typography>
                <Button variant="outlined" onClick={loadMissions}>Actualiser</Button>
            </Box>

            <Paper sx={{ mb: 4 }}>
                <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} centered>
                    <Tab label="À venir" />
                    <Tab label="En cours" />
                    <Tab label="Terminées" />
                </Tabs>
            </Paper>

            {loading ? (
                <Box textAlign="center"><CircularProgress /></Box>
            ) : filteredMissions.length === 0 ? (
                <Box textAlign="center" py={4} color="text.secondary">
                    Aucune mission dans cette catégorie.
                </Box>
            ) : (
                <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(300px, 1fr))" gap={3}>
                    {filteredMissions.map((mission) => (
                        <Card key={mission.id} elevation={3}>
                            <CardContent>
                                <Box display="flex" justifyContent="space-between" mb={2}>
                                    <Chip label={mission.status.toUpperCase()} color={mission.status === 'upcoming' ? 'info' : mission.status === 'in_progress' ? 'warning' : 'success'} size="small" />
                                    <Typography variant="caption" color="text.secondary">{new Date(mission.created_at).toLocaleDateString()}</Typography>
                                </Box>
                                <Typography variant="h6" gutterBottom>Mission d'assistance</Typography>
                                <Typography variant="body2" paragraph>
                                    Voyageur: {mission.reservation?.traveler_profile?.full_name || 'Anonyme'} <br />
                                    Réservation: {mission.reservation_id?.substring(0, 8)}...
                                </Typography>

                                <Button variant="contained" fullWidth size="small" component={Link} href={`/checkin/${mission.reservation_id}`}>
                                    Voir le dossier
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </Box>
            )}
        </Container>
    );
}
