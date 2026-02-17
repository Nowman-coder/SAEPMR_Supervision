import { useState, useEffect } from 'react';
import { UserProfile, Trip, Mission, Notification } from './flexiTypes';
import { MOCK_TRIP, MOCK_MISSIONS } from './flexiConstants';

// --- MOCK DATA ---
const INITIAL_PROFILE: UserProfile = {
    id: 'u1',
    name: 'Alice Moreau',
    email: 'alice.moreau@example.com',
    needs: {
        wheelchair: 'manual',
        visual: false,
        hearing: false,
        assistance: true,
        details: 'Besoin d\'aide pour les correspondances courtes.'
    }
};

// --- HOOKS ---

export const useProfile = () => {
    // Simulate fetching profile
    const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
    const [loading, setLoading] = useState(false);

    const updateProfile = async (newNeeds: any) => {
        setLoading(true);
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 800));
        setProfile(prev => ({ ...prev, needs: { ...prev.needs, ...newNeeds } }));
        setLoading(false);
    };

    return { profile, loading, updateProfile };
};

export const useVoyage = (id: string) => {
    // Simulate fetching trip
    // In a real app we'd filter MOCK_TRIP or fetch
    const [trip, setTrip] = useState<Trip>(MOCK_TRIP);

    // Inject mock disruption data if not present just for demo
    useEffect(() => {
        if (!trip.steps[1].disruption) {
            const updatedTrip = { ...trip };
            updatedTrip.steps[1].disruption = {
                active: true,
                severity: 'warning',
                message: 'Ascenseur Hall 2 en panne. Veuillez utiliser la rampe Sud.'
            };
            updatedTrip.steps[1].transferInstructions = "Traverser le Hall 1, prendre l'escalator ou l'ascenseur Sud vers le niveau -1.";
            setTrip(updatedTrip);
        }
    }, []);

    const notifyApproaching = async () => {
        // Call POST /api/notifications/approaching
        console.log("POST /api/notifications/approaching");
        return new Promise(resolve => setTimeout(resolve, 500));
    };

    return { trip, notifyApproaching };
};

export const useMission = (id: string) => {
    const mission = MOCK_MISSIONS.find(m => m.id === id);
    // If not found, Mock a generic one or return null
    return mission || MOCK_MISSIONS[0];
};

export const useWallet = () => {
    // Return list of past/future trips as "tickets"
    return {
        tickets: [
            { id: 't1', title: 'Paris → Grenoble', date: '12 Oct 2025', ref: 'FLX-8822', qrCode: 'mock-qr-1' },
            { id: 't2', title: 'Lyon → Marseille', date: '20 Nov 2025', ref: 'FLX-9901', qrCode: 'mock-qr-2' }
        ]
    };
};
