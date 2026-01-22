import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import getSupabaseClient from '../lib/supabase';

interface AuthContextType {
    isAuthenticated: boolean;
    login: () => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const supabase = getSupabaseClient();
        let mounted = true;

        // Check initial session
        (async () => {
            try {
                const { data } = await supabase.auth.getSession();
                if (mounted && data?.session) {
                    setIsAuthenticated(true);
                }
            } catch (e) {
                // ignore
            }
        })();

        // Listen for auth state changes
        const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
            setIsAuthenticated(!!session);
        });

        return () => {
            mounted = false;
            try { sub.subscription.unsubscribe(); } catch { }
        };
    }, []);

    const login = useCallback(async () => {
        setIsAuthenticated(true);
    }, []);

    const logout = useCallback(async () => {
        try {
            const supabase = getSupabaseClient();
            await supabase.auth.signOut();
        } catch (e) {
            console.warn('supabase signOut failed', e);
        }
        setIsAuthenticated(false);
    }, []);

    return (
        <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return ctx;
};
