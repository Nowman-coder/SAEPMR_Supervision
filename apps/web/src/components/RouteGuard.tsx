'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';

const PUBLIC_PATHS = ['/', '/auth/login', '/auth/signup', '/checkin'];

export default function RouteGuard({ children }: { children: React.ReactNode }) {
    // Mock Auth State
    const [isAuthenticated, setIsAuthenticated] = useState(true); // Default true for demo
    const [isAgent, setIsAgent] = useState(true); // Default true for demo
    const router = useRouter();
    const pathname = usePathname();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate check
        const checkAuth = async () => {
            // Allow public paths
            if (PUBLIC_PATHS.some(path => pathname.startsWith(path))) {
                setLoading(false);
                return;
            }

            // For demo, we just simulate a delay then allow. 
            // In real app, check Supabase session.
            await new Promise(resolve => setTimeout(resolve, 500));

            if (!isAuthenticated) {
                router.push('/auth/login');
            } else {
                setLoading(false);
            }
        };

        checkAuth();
    }, [pathname, isAuthenticated, router]);

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
                <CircularProgress />
            </Box>
        );
    }

    return <>{children}</>;
}
