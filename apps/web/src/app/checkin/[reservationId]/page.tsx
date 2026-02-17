'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    getCheckin, initCheckin, advanceCheckinStep
} from '@/lib/db';
import { CheckinSession, CheckinStep, StepCode } from '@/lib/dbTypes';
import {
    Container, Typography, Box, Paper, Button, Step, StepLabel, Stepper,
    CircularProgress, Alert, Card, CardContent
} from '@mui/material';
import QRCode from 'react-qr-code';

const STEP_ORDER: StepCode[] = [
    'home_checkin',
    'baggage_drop',
    'agent_pickup',
    'security_control',
    'exception_duty_free',
    'exception_toilet',
    'boarding'
];

const STEP_LABELS: Record<StepCode, string> = {
    home_checkin: 'Enregistrement en ligne',
    baggage_drop: 'Dépose bagages',
    agent_pickup: 'Prise en charge Agent',
    security_control: 'Contrôle Sécurité',
    exception_duty_free: 'Pause Duty Free',
    exception_toilet: 'Pause Toilettes',
    boarding: 'Embarquement'
};

import { useParams } from 'next/navigation';

export default function CheckinPage() {
    const params = useParams();
    const reservationId = params?.reservationId as string;
    const [session, setSession] = useState<CheckinSession | null>(null);
    const [steps, setSteps] = useState<CheckinStep[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (reservationId) loadCheckin();
    }, [reservationId]);

    const loadCheckin = async () => {
        try {
            setLoading(true);
            const data = await getCheckin(reservationId);

            if (!data || !data.session) {
                // Init checkin if not exists
                await initCheckin(reservationId);
                // Reload
                const newData = await getCheckin(reservationId);
                setSession(newData?.session || null);
                setSteps(newData?.steps || []);
            } else {
                setSession(data.session);
                setSteps(data.steps);
            }
        } catch (err: any) {
            console.error(err);
            setError("Erreur chargement checkin: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAdvance = async (step: StepCode, status: 'done' | 'skipped', payload: any = {}) => {
        try {
            setActionLoading(true);
            await advanceCheckinStep(reservationId, step, status, payload);
            await loadCheckin(); // Reload state
        } catch (err: any) {
            alert("Action échouée: " + err.message);
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <Container sx={{ mt: 10, textAlign: 'center' }}><CircularProgress /></Container>;
    if (error) return <Container sx={{ mt: 10 }}><Alert severity="error">{error}</Alert></Container>;
    if (!session) return null;

    const currentStepCode = session.current_step;
    const activeStepIndex = STEP_ORDER.indexOf(currentStepCode);
    const isCompleted = session.is_completed;

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
                Suivi de voyage
            </Typography>

            <Paper sx={{ p: 4, mb: 4, borderRadius: 2 }}>
                <Stepper activeStep={isCompleted ? STEP_ORDER.length : activeStepIndex} orientation="vertical">
                    {STEP_ORDER.map((code, index) => {
                        const stepData = steps.find(s => s.step === code);
                        const status = stepData?.status || 'todo';
                        const isActive = code === currentStepCode && !isCompleted;

                        return (
                            <Step key={code} expanded={true}>
                                <StepLabel error={status === 'failed'}>
                                    <Typography variant="h6">{STEP_LABELS[code]}</Typography>
                                    <Typography variant="caption" color="text.secondary">Statut: {status.toUpperCase()}</Typography>
                                </StepLabel>

                                <Box sx={{ mb: 2 }}>
                                    {isActive && (
                                        <Card variant="outlined" sx={{ mt: 2, bgcolor: '#f9fafb' }}>
                                            <CardContent>
                                                <Typography gutterBottom>
                                                    Action requise pour cette étape.
                                                </Typography>

                                                <Box display="flex" gap={2} mt={2}>
                                                    {/* DYNAMIC ACTIONS BASED ON STEP */}
                                                    {code === 'home_checkin' && (
                                                        <Button variant="contained" onClick={() => handleAdvance(code, 'done')} disabled={actionLoading}>
                                                            Valider mon enregistrement
                                                        </Button>
                                                    )}

                                                    {code === 'baggage_drop' && (
                                                        <Button variant="contained" onClick={() => handleAdvance(code, 'done', { bags: 1 })} disabled={actionLoading}>
                                                            Déposer Bagage
                                                        </Button>
                                                    )}

                                                    {code === 'agent_pickup' && (
                                                        <Button variant="contained" color="warning" onClick={() => handleAdvance(code, 'done')} disabled={actionLoading}>
                                                            Confirmer prise en charge
                                                        </Button>
                                                    )}

                                                    {code === 'security_control' && (
                                                        <Button variant="contained" color="secondary" onClick={() => handleAdvance(code, 'done')} disabled={actionLoading}>
                                                            Passer Sécurité
                                                        </Button>
                                                    )}

                                                    {(code === 'exception_duty_free' || code === 'exception_toilet') && (
                                                        <>
                                                            <Button variant="contained" onClick={() => handleAdvance(code, 'done')} disabled={actionLoading}>
                                                                Utiliser
                                                            </Button>
                                                            <Button variant="outlined" onClick={() => handleAdvance(code, 'skipped', { reason: 'No need' })} disabled={actionLoading}>
                                                                Passer
                                                            </Button>
                                                        </>
                                                    )}

                                                    {code === 'boarding' && (
                                                        <Button variant="contained" color="success" onClick={() => handleAdvance(code, 'done')} disabled={actionLoading}>
                                                            Embarquer
                                                        </Button>
                                                    )}
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    )}
                                </Box>
                            </Step>
                        );
                    })}
                </Stepper>
            </Paper>

            {/* FINAL QR CODE */}
            {(isCompleted || currentStepCode === 'boarding') && session.boarding_qr && (
                <Paper elevation={6} sx={{ p: 4, textAlign: 'center', borderRadius: 4, bgcolor: '#e8f5e9' }}>
                    <Typography variant="h5" gutterBottom fontWeight="bold" color="success.main">
                        Prêt à embarquer !
                    </Typography>
                    <Box p={2} bgcolor="white" display="inline-block" borderRadius={2}>
                        <QRCode value={session.boarding_qr} size={200} />
                    </Box>
                    <Typography variant="caption" display="block" mt={1} fontFamily="monospace">
                        {session.boarding_qr}
                    </Typography>
                </Paper>
            )}

        </Container>
    );
}
