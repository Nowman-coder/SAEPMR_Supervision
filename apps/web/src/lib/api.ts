import { Trip, Mission } from './flexiTypes';
import { MOCK_TRIP, MOCK_MISSIONS } from './flexiConstants';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:17777';

async function fetcher<T>(endpoint: string, fallback: T): Promise<T> {
    try {
        const res = await fetch(`${API_URL}${endpoint}`, { cache: 'no-store' }); // Disable cache for demo dynamics
        if (!res.ok) throw new Error('API Error');
        return await res.json();
    } catch (err) {
        console.warn(`[API] Fetch failed for ${endpoint}, using fallback.`, err);
        return fallback;
    }
}

export const api = {
    getVoyage: async (id: string): Promise<Trip> => {
        // Determine which fallback to use based on ID if we had multiple mocks
        return fetcher<Trip>(`/voyage/${id}`, MOCK_TRIP);
    },

    getMissions: async (status?: string): Promise<Mission[]> => {
        let endpoint = '/missions';
        if (status) endpoint += `?status=${status}`;
        // Simulate filtering locally if fallback used? 
        // For simplicity, just return all mocks in fallback, client side can filter or we filter here.
        return fetcher<Mission[]>(endpoint, MOCK_MISSIONS);
    },

    getCheckinStatus: async (reservationId: string): Promise<{ status: string }> => {
        return fetcher<{ status: string }>(`/checkin/${reservationId}`, { status: 'open' });
    },

    getNotifications: async (userId: string): Promise<any[]> => {
        // Return empty list mock
        return fetcher<any[]>(`/notifications/${userId}`, []);
    }
};
