import React, { createContext, useState, useEffect } from "react";
import { supabase } from "./api/supabaseClient";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Charge le profil public.profiles pour l'utilisateur Supabase Auth
  const loadProfile = async (authUser) => {
    if (!authUser) {
      setProfile(null);
      return;
    }
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", authUser.id)
        .single();

      if (error) {
        console.error("Erreur chargement profil :", error);
      } else {
        setProfile(data);
      }
    } catch (err) {
      console.error("Erreur profil :", err);
    }
  };

  useEffect(() => {
    // 1. Récupérer la session existante au montage
    const initSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        const authUser = session?.user ?? null;
        setUser(authUser);
        await loadProfile(authUser);
      } catch (err) {
        console.error("Erreur session Supabase :", err);
      } finally {
        setLoading(false);
      }
    };

    initSession();

    // 2. Écouter les changements d'état d'authentification
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const authUser = session?.user ?? null;
      setUser(authUser);
      await loadProfile(authUser);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Logout helper
  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  };

  return (
    <UserContext.Provider value={{ user, setUser, profile, loading, signOut }}>
      {children}
    </UserContext.Provider>
  );
};
