'use client';

import React, { useState } from 'react';
import { useWallet } from '@/lib/apiHooks';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import { QrCode, Calendar, Ticket, X } from 'lucide-react';

export default function WalletPage() {
    const { tickets } = useWallet();
    const [selectedTicket, setSelectedTicket] = useState<any | null>(null);

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Typography variant="h4" fontWeight="bold" mb={4}>Mon Portefeuille</Typography>

            <Grid container spacing={3}>
                {tickets.map((ticket) => (
                    <Grid size={{ xs: 12, md: 6 }} key={ticket.id}>
                        <Card
                            sx={{
                                p: 0,
                                display: 'flex',
                                flexDirection: 'column',
                                cursor: 'pointer',
                                transition: 'transform 0.2s',
                                '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 },
                                position: 'relative',
                                overflow: 'hidden'
                            }}
                            onClick={() => setSelectedTicket(ticket)}
                        >
                            {/* Ticket "Stub" look */}
                            <Box sx={{ bgcolor: 'secondary.main', p: 3, color: 'white' }}>
                                <Typography variant="h6" fontWeight="bold">{ticket.title}</Typography>
                                <Typography variant="body2" sx={{ opacity: 0.9 }}>Réf: {ticket.ref}</Typography>
                            </Box>
                            <Box sx={{ p: 3, bgcolor: 'background.paper', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                    <Box display="flex" alignItems="center" gap={1} color="text.secondary" mb={1}>
                                        <Calendar size={16} />
                                        <Typography variant="body2">{ticket.date}</Typography>
                                    </Box>
                                    <Box display="flex" alignItems="center" gap={1} color="primary.main">
                                        <Ticket size={16} />
                                        <Typography variant="body2" fontWeight="bold">Billet Validé</Typography>
                                    </Box>
                                </Box>
                                <QrCode size={48} className="text-gray-800" />
                            </Box>

                            {/* Decorative circles for ticket punch holes */}
                            <Box sx={{ position: 'absolute', top: '50%', left: -10, width: 20, height: 20, bgcolor: 'background.default', borderRadius: '50%', transform: 'translateY(-50%)' }} />
                            <Box sx={{ position: 'absolute', top: '50%', right: -10, width: 20, height: 20, bgcolor: 'background.default', borderRadius: '50%', transform: 'translateY(-50%)' }} />
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* QR Code Modal */}
            <Dialog open={!!selectedTicket} onClose={() => setSelectedTicket(null)} maxWidth="xs" fullWidth>
                <Box position="absolute" right={8} top={8}>
                    <IconButton onClick={() => setSelectedTicket(null)}>
                        <X size={24} />
                    </IconButton>
                </Box>
                <DialogContent sx={{ textAlign: 'center', py: 6 }}>
                    {selectedTicket && (
                        <>
                            <Typography variant="h5" fontWeight="bold" mb={1}>{selectedTicket.title}</Typography>
                            <Typography color="text.secondary" mb={4}>{selectedTicket.date}</Typography>

                            <Box sx={{ p: 3, border: '4px dashed', borderColor: 'secondary.main', borderRadius: 4, display: 'inline-block', mb: 3 }}>
                                <QrCode size={200} />
                            </Box>

                            <Typography variant="caption" display="block" color="text.secondary">
                                Présentez ce code aux bornes et aux agents.
                            </Typography>
                            <Typography variant="h6" fontFamily="monospace" mt={2} bgcolor="grey.100" py={1} borderRadius={1}>
                                {selectedTicket.ref}
                            </Typography>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </Container>
    );
}
