import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { AppSettings } from '../types';
import { fetchAppSettings, upsertAppSettings } from '../lib/supabase';

const defaultSettings: AppSettings = {
    theme: 'light',
    accentColor: '#0066FF',
    brandName: '',
    tagline: '',
    logoLightUrl: '',
    logoDarkUrl: '',
    favicon16Url: '',
    favicon192Url: '',
    favicon512Url: '',
    email: '',
    address: '',
    whatsappNumber: '',
    facebookUrl: '',
    instagramUrl: '',
    twitterUrl: '',
    bankName: '',
    bankAccountNumber: '',
    bankAccountHolder: '',
    heroSlides: [],
};

interface AppSettingsContextType {
    appSettings: AppSettings;
    setAppSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
    saveSettings: (settings: AppSettings) => Promise<void>;
}

const AppSettingsContext = createContext<AppSettingsContextType | undefined>(undefined);

const shadeColor = (color: string, percent: number) => {
    let R = parseInt(color.substring(1, 3), 16);
    let G = parseInt(color.substring(3, 5), 16);
    let B = parseInt(color.substring(5, 7), 16);

    R = Math.min(255, Math.floor(R * (100 + percent) / 100));
    G = Math.min(255, Math.floor(G * (100 + percent) / 100));
    B = Math.min(255, Math.floor(B * (100 + percent) / 100));

    const RR = R.toString(16).padStart(2, '0');
    const GG = G.toString(16).padStart(2, '0');
    const BB = B.toString(16).padStart(2, '0');

    return `#${RR}${GG}${BB}`;
};

const useSupabaseEnabled = () => !!import.meta.env.VITE_SUPABASE_URL && !!import.meta.env.VITE_SUPABASE_ANON_KEY;

export const AppSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [appSettings, setAppSettings] = useState<AppSettings>(() => {
        try {
            const stored = localStorage.getItem('appSettings');
            const theme = localStorage.getItem('theme');
            if (stored) {
                const parsed = JSON.parse(stored);
                return { ...defaultSettings, ...parsed, theme: theme ?? parsed?.theme ?? defaultSettings.theme };
            }
            if (theme) return { ...defaultSettings, theme: theme as 'light' | 'dark' };
        } catch { }
        return defaultSettings;
    });

    // Load from Supabase on mount
    useEffect(() => {
        let mounted = true;
        const supabaseEnabled = useSupabaseEnabled();

        if (supabaseEnabled) {
            (async () => {
                try {
                    const remote = await fetchAppSettings();
                    if (!mounted) return;
                    if (remote) {
                        const storedTheme = localStorage.getItem('theme');
                        setAppSettings(prev => ({ ...prev, ...remote, theme: storedTheme ?? remote.theme ?? prev.theme }));
                        localStorage.setItem('appSettings', JSON.stringify(remote));
                    }
                } catch (err) {
                    console.warn('[SUPABASE] failed to load app settings', err);
                }
            })();
        }

        return () => { mounted = false; };
    }, []);

    // Apply accent color CSS vars (including gradient)
    useEffect(() => {
        const root = document.documentElement;
        const baseColor = appSettings.accentColor;

        // Generate gradient color stops from base color
        const darkColor = shadeColor(baseColor, -25);   // 25% darker for gradient start
        const lightColor = shadeColor(baseColor, 40);   // 40% lighter for gradient end

        root.style.setProperty('--accent', baseColor);
        root.style.setProperty('--accent-hover', shadeColor(baseColor, -15));
        root.style.setProperty('--accent-dark', darkColor);
        root.style.setProperty('--accent-light', lightColor);
        root.style.setProperty('--accent-gradient', `linear-gradient(135deg, ${darkColor} 0%, ${lightColor} 100%)`);
    }, [appSettings.accentColor]);

    // Update favicons
    useEffect(() => {
        const setFavicon = (id: string, url: string) => {
            const link = document.getElementById(id) as HTMLLinkElement | null;
            if (link && url) link.href = url;
        };
        setFavicon('favicon-16', appSettings.favicon16Url);
        setFavicon('favicon-192', appSettings.favicon192Url);
        setFavicon('favicon-512', appSettings.favicon512Url);
        setFavicon('favicon-apple', appSettings.favicon512Url);
    }, [appSettings.favicon16Url, appSettings.favicon192Url, appSettings.favicon512Url]);

    // Set document title
    useEffect(() => {
        const brand = appSettings.brandName || '';
        const tagline = appSettings.tagline || '';
        const title = brand ? (tagline ? `${brand} - ${tagline}` : brand) : tagline;
        if (title) document.title = title;
    }, [appSettings.brandName, appSettings.tagline]);

    const saveSettings = useCallback(async (newSettings: AppSettings): Promise<void> => {
        const previousSettings = appSettings;
        setAppSettings(newSettings);
        try { localStorage.setItem('appSettings', JSON.stringify(newSettings)); } catch { }

        if (!useSupabaseEnabled()) return;

        try {
            const saved = await upsertAppSettings(newSettings);
            if (saved) {
                setAppSettings(prev => ({ ...prev, ...saved }));
                localStorage.setItem('appSettings', JSON.stringify(saved));
            }
        } catch (err) {
            // Rollback on failure
            setAppSettings(previousSettings);
            localStorage.setItem('appSettings', JSON.stringify(previousSettings));
            console.error('[SUPABASE] failed to save app settings', err);
            throw err;
        }
    }, [appSettings]);

    return (
        <AppSettingsContext.Provider value={{ appSettings, setAppSettings, saveSettings }}>
            {children}
        </AppSettingsContext.Provider>
    );
};

export const useAppSettings = () => {
    const ctx = useContext(AppSettingsContext);
    if (!ctx) {
        throw new Error('useAppSettings must be used within an AppSettingsProvider');
    }
    return ctx;
};
