import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { Laptop, BlogPost } from '../types';
import {
    fetchLaptops,
    fetchBlogPosts,
    upsertLaptop,
    deleteLaptop,
    upsertBlogPost,
    deleteBlogPost,
} from '../lib/supabase';

interface DataContextType {
    laptops: Laptop[];
    blogPosts: BlogPost[];
    isLoading: boolean;
    fetchStatus: { laptops?: string; blogs?: string };
    refresh: () => Promise<void>;
    saveLaptop: (laptop: Laptop) => Promise<Laptop | undefined>;
    removeLaptop: (id: number) => Promise<void>;
    saveBlogPost: (post: BlogPost) => Promise<void>;
    removeBlogPost: (id: number) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const useSupabase = () => !!import.meta.env.VITE_SUPABASE_URL && !!import.meta.env.VITE_SUPABASE_ANON_KEY;

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [laptops, setLaptops] = useState<Laptop[]>([]);
    const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [fetchStatus, setFetchStatus] = useState<{ laptops?: string; blogs?: string }>({});

    const refresh = useCallback(async () => {
        if (!useSupabase()) return;
        try {
            const [remoteLaptops, remoteBlogs] = await Promise.all([
                fetchLaptops(),
                fetchBlogPosts(),
            ]);
            if (Array.isArray(remoteLaptops)) {
                setLaptops(remoteLaptops as Laptop[]);
                setFetchStatus(prev => ({ ...prev, laptops: `ok (${remoteLaptops.length})` }));
            }
            if (Array.isArray(remoteBlogs)) {
                setBlogPosts(remoteBlogs as unknown as BlogPost[]);
                setFetchStatus(prev => ({ ...prev, blogs: `ok (${remoteBlogs.length})` }));
            }
        } catch (err) {
            console.warn('Data refresh failed', err);
            setFetchStatus({ laptops: 'error', blogs: 'error' });
        }
    }, []);

    useEffect(() => {
        let mounted = true;
        setIsLoading(true);
        refresh().finally(() => {
            if (mounted) setIsLoading(false);
        });
        return () => { mounted = false; };
    }, [refresh]);

    // --- Laptop CRUD ---
    const saveLaptop = useCallback(async (laptop: Laptop): Promise<Laptop | undefined> => {
        if (!useSupabase()) {
            // Local fallback
            if (laptop.id === 0) {
                const newLaptop = { ...laptop, id: Date.now() };
                setLaptops(prev => [...prev, newLaptop]);
                return newLaptop;
            } else {
                setLaptops(prev => prev.map(l => l.id === laptop.id ? laptop : l));
                return laptop;
            }
        }

        const saved = await upsertLaptop(laptop);
        if (saved) {
            setLaptops(prev => {
                const exists = prev.some(l => l.id === saved.id);
                return exists
                    ? prev.map(l => l.id === saved.id ? saved as Laptop : l)
                    : [...prev, saved as Laptop];
            });
        }
        return saved as Laptop | undefined;
    }, []);

    const removeLaptop = useCallback(async (id: number): Promise<void> => {
        if (!useSupabase()) {
            setLaptops(prev => prev.filter(l => l.id !== id));
            return;
        }
        await deleteLaptop(id);
        setLaptops(prev => prev.filter(l => l.id !== id));
    }, []);

    // --- Blog CRUD ---
    const saveBlogPost = useCallback(async (post: BlogPost): Promise<void> => {
        if (!useSupabase()) {
            if (post.id === 0) {
                const newPost = {
                    ...post,
                    id: Date.now(),
                    date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
                };
                setBlogPosts(prev => [...prev, newPost]);
            } else {
                setBlogPosts(prev => prev.map(p => p.id === post.id ? post : p));
            }
            return;
        }

        const saved = await upsertBlogPost(post);
        if (saved) {
            setBlogPosts(prev => {
                const exists = prev.some(p => p.id === saved.id);
                return exists
                    ? prev.map(p => p.id === saved.id ? saved as BlogPost : p)
                    : [...prev, saved as BlogPost];
            });
        }
    }, []);

    const removeBlogPost = useCallback(async (id: number): Promise<void> => {
        if (!useSupabase()) {
            setBlogPosts(prev => prev.filter(p => p.id !== id));
            return;
        }
        await deleteBlogPost(id);
        setBlogPosts(prev => prev.filter(p => p.id !== id));
    }, []);

    return (
        <DataContext.Provider
            value={{
                laptops,
                blogPosts,
                isLoading,
                fetchStatus,
                refresh,
                saveLaptop,
                removeLaptop,
                saveBlogPost,
                removeBlogPost,
            }}
        >
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const ctx = useContext(DataContext);
    if (!ctx) {
        throw new Error('useData must be used within a DataProvider');
    }
    return ctx;
};

// Convenience hooks
export const useLaptops = () => {
    const { laptops, saveLaptop, removeLaptop, isLoading } = useData();
    return { laptops, saveLaptop, removeLaptop, isLoading };
};

export const useBlogs = () => {
    const { blogPosts, saveBlogPost, removeBlogPost, isLoading } = useData();
    return { blogPosts, saveBlogPost, removeBlogPost, isLoading };
};
