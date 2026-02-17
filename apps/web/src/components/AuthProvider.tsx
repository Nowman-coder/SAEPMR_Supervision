'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabaseClient';
import { AppRole, Profile } from '@/lib/dbTypes';

interface AuthContextType {
    session: Session | null;
    user: User | null;
    profile: Profile | null;
    role: AppRole | null;
    loading: boolean;
    signIn: (email: string, password: string) => Promise<any>;
    signUp: (email: string, password: string, fullName: string, role: AppRole, additionalData?: object) => Promise<any>;
    signOut: () => Promise<void>;
    refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    session: null,
    user: null,
    profile: null,
    role: null,
    loading: true,
    signIn: async () => { },
    signUp: async () => { },
    signOut: async () => { },
    refreshProfile: async () => { },
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [session, setSession] = useState<Session | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchProfile = useCallback(async (userId: string, retryCount = 0) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('user_id', userId)
                .single();

            if (error) {
                // Code PGRST116 = No rows found
                if (error.code === 'PGRST116' && retryCount < 3) {
                    console.log(`Profil non trouvé, tentative ${retryCount + 1}/3...`);
                    await new Promise(res => setTimeout(res, 1500));
                    return fetchProfile(userId, retryCount + 1);
                }

                console.error('Erreur lors de la récupération du profil:', error.message);
                setProfile(null);
            } else {
                setProfile(data as Profile);
            }
        } catch (err) {
            console.error('Erreur inattendue fetchProfile:', err);
            setProfile(null);
        } finally {
            // On libère le chargement même si le profil est introuvable après retries
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // 1. Récupération de la session initiale
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            if (session?.user) {
                fetchProfile(session.user.id);
            } else {
                setLoading(false);
            }
        });

        // 2. Écoute des changements d'état (Login/Logout)
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
            setSession(currentSession);
            setUser(currentSession?.user ?? null);

            if (currentSession?.user) {
                // On ne remet loading à true que si on change vraiment d'utilisateur
                setLoading(true);
                await fetchProfile(currentSession.user.id);
            } else {
                setProfile(null);
                setLoading(false);
            }
        });

        return () => subscription.unsubscribe();
    }, [fetchProfile]);

    const signIn = async (email: string, password: string) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return data;
    };

    const signUp = async (email: string, password: string, fullName: string, role: AppRole, additionalData?: object) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    role: role,
                    ...additionalData,
                },
                emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : undefined,
            },
        });
        if (error) throw error;
        return data;
    };

    const signOut = async () => {
        try {
            setLoading(true);
            await supabase.auth.signOut();
        } finally {
            setProfile(null);
            setSession(null);
            setUser(null);
            setLoading(false);
        }
    };

    const refreshProfile = async () => {
        if (user) {
            setLoading(true);
            await fetchProfile(user.id);
        }
    };

    return (
        <AuthContext.Provider value={{
            session,
            user,
            profile,
            role: profile?.role ?? null,
            loading,
            signIn,
            signUp,
            signOut,
            refreshProfile
        }}>
            {children}
        </AuthContext.Provider>
    );
}