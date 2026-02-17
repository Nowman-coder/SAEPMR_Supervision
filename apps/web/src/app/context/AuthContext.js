import React, { createContext, useState, useEffect, useContext } from 'react';
import { supabase } from '../lib/supabaseClient';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Initial session check
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user) {
                setUser(session.user);
                fetchProfile(session.user.id);
            } else {
                setLoading(false);
            }
        });

        // Listen for changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session?.user) {
                setUser(session.user);
                fetchProfile(session.user.id);
            } else {
                setUser(null);
                setProfile(null);
                setLoading(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const fetchProfile = async (userId) => {
        const { data } = await supabase.from('profiles').select('*').eq('user_id', userId).single();
        if (data) setProfile(data);
        setLoading(false);
    };

    const login = async ({ email, password }) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return data.user;
    };

    const signup = async ({ email, password, fullName, role }) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { full_name: fullName, role: role }
            }
        });
        if (error) throw error;
        return data.user;
    };

    const logout = async () => {
        await supabase.auth.signOut();
    };

    const value = {
        user: profile ? { ...user, ...profile } : user, // Merge profile data for legacy compatibility
        profile,
        loading,
        login,
        logout,
        signup,
        getUserById: async (id) => {
            const { data } = await supabase.from('profiles').select('*').eq('user_id', id).single();
            return data;
        },
        updateUserProfile: async (updates) => {
            const { data, error } = await supabase.from('profiles').update(updates).eq('user_id', user.id).select().single();
            if (error) throw error;
            setProfile(data);
            return data;
        }
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useLegacyAuth = () => useContext(AuthContext);
