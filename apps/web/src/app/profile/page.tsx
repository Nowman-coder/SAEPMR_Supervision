'use client';

import React from 'react';
import { useProfile } from '@/lib/apiHooks';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

export default function ProfilePage() {
    const { profile, loading, updateProfile } = useProfile();
    const [formData, setFormData] = React.useState(profile.needs);
    const [successOpen, setSuccessOpen] = React.useState(false);

    // Sync initial state if mock loads
    React.useEffect(() => {
        setFormData(profile.needs);
    }, [profile]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, checked, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async () => {
        await updateProfile(formData);
        setSuccessOpen(true);
    };

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Typography variant="h4" fontWeight="bold" mb={4}>Mon Profil Accessibilité</Typography>

            <Paper elevation={0} sx={{ p: 4, border: '1px solid #e5e7eb', borderRadius: 2 }}>
                <Grid container spacing={4}>

                    {/* General Info */}
                    <Grid size={{ xs: 12 }}>
                        <Typography variant="h6" fontWeight="bold" mb={2}>Informations Personnelles</Typography>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, md: 6 }}>
                                <TextField fullWidth label="Nom" value={profile.name} disabled variant="filled" />
                            </Grid>
                            <Grid size={{ xs: 12, md: 6 }}>
                                <TextField fullWidth label="Email" value={profile.email} disabled variant="filled" />
                            </Grid>
                        </Grid>
                    </Grid>

                    <Grid size={{ xs: 12 }}><Box borderBottom={1} borderColor="divider" /></Grid>

                    {/* Wheelchair */}
                    <Grid size={{ xs: 12 }}>
                        <FormControl>
                            <FormLabel id="wheelchair-group" sx={{ fontWeight: 'bold', color: 'text.primary', mb: 1 }}>Usage Fauteuil Roulant</FormLabel>
                            <RadioGroup
                                aria-labelledby="wheelchair-group"
                                name="wheelchair"
                                value={formData.wheelchair}
                                onChange={handleChange}
                            >
                                <FormControlLabel value="none" control={<Radio />} label="Aucun" />
                                <FormControlLabel value="manual" control={<Radio />} label="Manuel" />
                                <FormControlLabel value="electric" control={<Radio />} label="Électrique" />
                            </RadioGroup>
                        </FormControl>
                    </Grid>

                    <Grid size={{ xs: 12 }}><Box borderBottom={1} borderColor="divider" /></Grid>

                    {/* Other Needs */}
                    <Grid size={{ xs: 12 }}>
                        <Typography variant="h6" fontWeight="bold" mb={2}>Autres Besoins</Typography>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Paper variant="outlined" sx={{ p: 2 }}>
                                    <FormControlLabel
                                        control={<Switch checked={formData.visual} onChange={handleChange} name="visual" />}
                                        label="Déficience Visuelle"
                                    />
                                </Paper>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Paper variant="outlined" sx={{ p: 2 }}>
                                    <FormControlLabel
                                        control={<Switch checked={formData.hearing} onChange={handleChange} name="hearing" />}
                                        label="Déficience Auditive"
                                    />
                                </Paper>
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'info.50', borderColor: 'info.main' }}>
                                    <FormControlLabel
                                        control={<Switch checked={formData.assistance} onChange={handleChange} name="assistance" />}
                                        label={<Typography fontWeight="bold">Demande d'Assistance Humaine (Gares & Aéroports)</Typography>}
                                    />
                                    <Typography variant="caption" display="block" color="text.secondary" mt={1}>
                                        Un agent sera automatiquement notifié pour vous accueillir aux points de rencontre.
                                    </Typography>
                                </Paper>
                            </Grid>
                        </Grid>
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            label="Précisions supplémentaires"
                            name="details"
                            value={formData.details}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }} display="flex" justifyContent="flex-end">
                        <Button
                            variant="contained"
                            size="large"
                            onClick={handleSubmit}
                            disabled={loading}
                            startIcon={loading && <CircularProgress size={20} color="inherit" />}
                        >
                            {loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
                        </Button>
                    </Grid>

                </Grid>
            </Paper>

            <Snackbar open={successOpen} autoHideDuration={4000} onClose={() => setSuccessOpen(false)}>
                <Alert severity="success" variant="filled">
                    Profil mis à jour avec succès !
                </Alert>
            </Snackbar>
        </Container>
    );
}
