'use client';

import React from 'react';
import AgentMissionDetails from '@/components/flexitrip/pages/AgentMissionDetails';
import { useMission } from '@/lib/apiHooks';
import { useRouter } from 'next/navigation';
import Container from '@mui/material/Container';

export default function MissionDetailsPage({ params }: { params: { id: string } }) {
    const mission = useMission(params.id);
    const router = useRouter();

    if (!mission) {
        return <div>Mission non trouvée</div>;
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <AgentMissionDetails
                mission={mission}
                onBack={() => router.push('/agent/dashboard')}
            />
        </Container>
    );
}
