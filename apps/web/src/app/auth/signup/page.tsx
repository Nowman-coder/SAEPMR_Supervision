'use client';

import { useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { useRouter } from 'next/navigation';
import {
    Box,
    Button,
    TextField,
    Typography,
    Container,
    Alert,
    Paper,
    MenuItem,
    FormControl,
    InputLabel,
    Select,
    OutlinedInput,
    Chip,
    FormLabel,
    FormGroup,
    FormControlLabel,
    Checkbox
} from '@mui/material';
import Link from 'next/link';
import { AppRole } from '@/lib/dbTypes';

const ROLES: { value: AppRole; label: string }[] = [
    { value: 'traveler', label: 'Voyageur' },
    { value: 'pmr', label: 'Voyageur PMR' },
    { value: 'agent', label: 'Agent' },
    { value: 'admin', label: 'Admin' }, // For demo purposes
];

const PMR_CODES_OPTIONS = [
    { value: 'WC', label: 'Fauteuil roulant (WC)' },
    { value: 'BLIND', label: 'Malvoyant (BLIND)' },
    { value: 'DEAF', label: 'Malentendant (DEAF)' },
    { value: 'DPNA', label: 'Handicap intellectuel (DPNA)' },
    { value: 'WCHC', label: 'Immobile (WCHC)' },
];

const SPECIFIC_NEEDS_OPTIONS = [
    { key: 'assistance_aeroport', label: 'Assistance en gare/aéroport' },
    { key: 'rampe_acces', label: 'Besoin de rampe d\'accès' },
    { key: 'aide_transfert', label: 'Aide au transfert' },
    { key: 'siege_adapte', label: 'Siège adapté' },
    { key: 'assistance_embarquement', label: 'Assistance à l\'embarquement' },
];

export default function SignupPage() {
    const { signUp } = useAuth();
    const router = useRouter();

    // Basic fields
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [role, setRole] = useState<AppRole>('traveler');

    // PMR specific fields
    const [phone, setPhone] = useState('');
    const [dob, setDob] = useState('');
    const [emergencyContact, setEmergencyContact] = useState('');
    const [emergencyPhone, setEmergencyPhone] = useState('');
    const [handicapType, setHandicapType] = useState('');
    const [pmrCodes, setPmrCodes] = useState<string[]>([]);
    const [specificNeeds, setSpecificNeeds] = useState<Record<string, boolean>>({});

    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSpecificNeedChange = (key: string, checked: boolean) => {
        setSpecificNeeds(prev => ({ ...prev, [key]: checked }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        try {
            let additionalData: any = {
                phone,
                date_of_birth: dob,
            };

            if (role === 'pmr') {
                additionalData = {
                    ...additionalData,
                    emergency_contact: emergencyContact,
                    emergency_phone: emergencyPhone,
                    type_handicap: handicapType,
                    pmr_codes: pmrCodes,
                    besoins_specifiques: specificNeeds
                };
            }

            const data = await signUp(email, password, fullName, role, additionalData);

            // If session exists, we were auto-logged in
            if (data.session) {
                router.push('/');
            } else {
                // If no session, might need email confirmation
                setSuccess(true);
            }
        } catch (err: any) {
            setError(err.message || "Erreur lors de l'inscription");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <Container maxWidth="xs" sx={{ mt: 8 }}>
                <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="h5" gutterBottom fontWeight="bold">Inscription Réussie !</Typography>
                    <Alert severity="info" sx={{ mt: 2, mb: 3 }}>
                        Veuillez vérifier vos e-mails pour confirmer votre compte.
                    </Alert>
                    <Button variant="contained" component={Link} href="/auth/login" fullWidth>
                        Aller à la page de connexion
                    </Button>
                </Paper>
            </Container>
        );
    }

    return (
        <Container maxWidth="sm" sx={{ mt: 8, mb: 8 }}>
            <Paper elevation={3} sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Typography component="h1" variant="h5" mb={3} fontWeight="bold">
                    Inscription
                </Typography>

                {error && <Alert severity="error" sx={{ width: '100%', mb: 2 }}>{error}</Alert>}

                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>

                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        id="fullName"
                        label="Nom complet"
                        name="fullName"
                        autoComplete="name"
                        autoFocus
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                    />
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        id="email"
                        label="Adresse Email"
                        name="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        name="password"
                        label="Mot de passe"
                        type="password"
                        id="password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                        <TextField
                            fullWidth
                            label="Date de naissance"
                            type="date"
                            InputLabelProps={{ shrink: true }}
                            value={dob}
                            onChange={(e) => setDob(e.target.value)}
                        />
                        <TextField
                            fullWidth
                            label="Téléphone"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                        />
                    </Box>

                    <TextField
                        select
                        margin="normal"
                        required
                        fullWidth
                        label="Rôle"
                        value={role}
                        onChange={(e) => setRole(e.target.value as AppRole)}
                        sx={{ mb: 2 }}
                    >
                        {ROLES.map((option) => (
                            <MenuItem key={option.value} value={option.value}>
                                {option.label}
                            </MenuItem>
                        ))}
                    </TextField>

                    {role === 'pmr' && (
                        <Box sx={{ mt: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 2, bgcolor: '#fafafa' }}>
                            <Typography variant="subtitle1" fontWeight="bold" gutterBottom color="primary">
                                Informations PMR
                            </Typography>

                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                <TextField
                                    fullWidth
                                    label="Type de handicap"
                                    placeholder="Ex: Fauteuil roulant manuel"
                                    value={handicapType}
                                    onChange={(e) => setHandicapType(e.target.value)}
                                />

                                <FormControl fullWidth>
                                    <InputLabel>Codes PMR</InputLabel>
                                    <Select
                                        multiple
                                        value={pmrCodes}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setPmrCodes(typeof val === 'string' ? val.split(',') : val);
                                        }}
                                        input={<OutlinedInput label="Codes PMR" />}
                                        renderValue={(selected) => (
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                                {selected.map((value) => (
                                                    <Chip key={value} label={value} />
                                                ))}
                                            </Box>
                                        )}
                                    >
                                        {PMR_CODES_OPTIONS.map((code) => (
                                            <MenuItem key={code.value} value={code.value}>
                                                {code.label}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>

                                <FormControl component="fieldset" variant="standard">
                                    <FormLabel component="legend">Besoins Spécifiques</FormLabel>
                                    <FormGroup>
                                        {SPECIFIC_NEEDS_OPTIONS.map((need) => (
                                            <FormControlLabel
                                                key={need.key}
                                                control={
                                                    <Checkbox
                                                        checked={!!specificNeeds[need.key]}
                                                        onChange={(e) => handleSpecificNeedChange(need.key, e.target.checked)}
                                                        name={need.key}
                                                    />
                                                }
                                                label={need.label}
                                            />
                                        ))}
                                    </FormGroup>
                                </FormControl>

                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <TextField
                                        fullWidth
                                        label="Contact d'urgence (Nom)"
                                        value={emergencyContact}
                                        onChange={(e) => setEmergencyContact(e.target.value)}
                                    />
                                    <TextField
                                        fullWidth
                                        label="Contact d'urgence (Tél)"
                                        value={emergencyPhone}
                                        onChange={(e) => setEmergencyPhone(e.target.value)}
                                    />
                                </Box>
                            </Box>
                        </Box>
                    )}

                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        sx={{ mt: 3, mb: 2 }}
                        disabled={loading}
                    >
                        {loading ? 'Inscription...' : "S'inscrire"}
                    </Button>
                    <Box display="flex" justifyContent="center">
                        <Link href="/auth/login" style={{ textDecoration: 'none' }}>
                            <Typography variant="body2" color="primary">
                                Déjà un compte ? Se connecter
                            </Typography>
                        </Link>
                    </Box>
                </Box>
            </Paper>
        </Container>
    );
}
