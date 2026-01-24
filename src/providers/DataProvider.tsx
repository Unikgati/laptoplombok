import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { Laptop, BlogPost } from '../types';
import {
    fetchLaptops,
    fetchBlogPosts,
    fetchLaptopsPaginated,
    upsertLaptop,
    deleteLaptop,
    upsertBlogPost,
    deleteBlogPost,
    PaginatedResult,
} from '../lib/supabase';

// Pagination state interface
interface PaginationState {
    page: number;
    hasMore: boolean;
    total: number;
    isLoadingMore: boolean;
}

interface DataContextType {
    // Legacy: all laptops (for admin)
    laptops: Laptop[];
    blogPosts: BlogPost[];
    isLoading: boolean;
    fetchStatus: { laptops?: string; blogs?: string };
    refresh: () => Promise<void>;
    refreshForAdmin: () => Promise<void>;
    saveLaptop: (laptop: Laptop) => Promise<Laptop | undefined>;
    removeLaptop: (id: number) => Promise<void>;
    saveBlogPost: (post: BlogPost) => Promise<void>;
    removeBlogPost: (id: number) => Promise<void>;

    // Paginated: for public listing
    paginatedLaptops: Laptop[];
    pagination: PaginationState;
    loadMoreLaptops: () => Promise<void>;
    searchLaptops: (query: string) => Promise<void>;
    filterByCategory: (category: string) => Promise<void>;
    resetPagination: () => Promise<void>;
    currentSearch: string;
    currentCategory: string;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const useSupabase = () => !!import.meta.env.VITE_SUPABASE_URL && !!import.meta.env.VITE_SUPABASE_ANON_KEY;

const ITEMS_PER_PAGE = 12;

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // Legacy state (for admin)
    const [laptops, setLaptops] = useState<Laptop[]>([]);
    const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [fetchStatus, setFetchStatus] = useState<{ laptops?: string; blogs?: string }>({});

    // Paginated state (for public)
    const [paginatedLaptops, setPaginatedLaptops] = useState<Laptop[]>([]);
    const [pagination, setPagination] = useState<PaginationState>({
        page: 1,
        hasMore: true,
        total: 0,
        isLoadingMore: false,
    });
    const [currentSearch, setCurrentSearch] = useState('');
    const [currentCategory, setCurrentCategory] = useState('Semua');

    // Fetch paginated laptops
    const fetchPaginated = useCallback(async (page: number, search: string, category: string, append: boolean = false) => {
        if (!useSupabase()) return;

        setPagination(prev => ({ ...prev, isLoadingMore: true }));

        try {
            const result: PaginatedResult<any> = await fetchLaptopsPaginated(page, ITEMS_PER_PAGE, {
                search: search || undefined,
                category: category !== 'Semua' ? category : undefined,
            });

            setPaginatedLaptops(prev => append ? [...prev, ...result.data] : result.data);
            setPagination({
                page: result.page,
                hasMore: result.hasMore,
                total: result.total,
                isLoadingMore: false,
            });
        } catch (err) {
            console.warn('Paginated fetch failed', err);
            setPagination(prev => ({ ...prev, isLoadingMore: false }));
        }
    }, []);

    // Load more laptops
    const loadMoreLaptops = useCallback(async () => {
        if (pagination.isLoadingMore || !pagination.hasMore) return;
        await fetchPaginated(pagination.page + 1, currentSearch, currentCategory, true);
    }, [fetchPaginated, pagination, currentSearch, currentCategory]);

    // Search laptops (server-side)
    const searchLaptops = useCallback(async (query: string) => {
        setCurrentSearch(query);
        setCurrentCategory('Semua');
        await fetchPaginated(1, query, 'Semua', false);
    }, [fetchPaginated]);

    // Filter by category
    const filterByCategory = useCallback(async (category: string) => {
        setCurrentCategory(category);
        await fetchPaginated(1, currentSearch, category, false);
    }, [fetchPaginated, currentSearch]);

    // Reset pagination
    const resetPagination = useCallback(async () => {
        setCurrentSearch('');
        setCurrentCategory('Semua');
        await fetchPaginated(1, '', 'Semua', false);
    }, [fetchPaginated]);

    // Public refresh (excludes out-of-stock for public pages)
    const refresh = useCallback(async () => {
        if (!useSupabase()) return;
        try {
            const [remoteLaptops, remoteBlogs] = await Promise.all([
                fetchLaptops({ includeOutOfStock: false }), // Exclude out-of-stock for public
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

    // Admin refresh (includes out-of-stock for admin pages)
    const refreshForAdmin = useCallback(async () => {
        if (!useSupabase()) return;
        try {
            const [remoteLaptops, remoteBlogs] = await Promise.all([
                fetchLaptops({ includeOutOfStock: true }), // Include out-of-stock for admin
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
            console.warn('Admin data refresh failed', err);
            setFetchStatus({ laptops: 'error', blogs: 'error' });
        }
    }, []);

    // Initial load
    useEffect(() => {
        let mounted = true;
        setIsLoading(true);

        Promise.all([
            refresh(),
            fetchPaginated(1, '', 'Semua', false),
        ]).finally(() => {
            if (mounted) setIsLoading(false);
        });

        return () => { mounted = false; };
    }, [refresh, fetchPaginated]);

    // --- Laptop CRUD ---
    const saveLaptop = useCallback(async (laptop: Laptop): Promise<Laptop | undefined> => {
        if (!useSupabase()) {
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
            // Refresh paginated list
            await fetchPaginated(1, currentSearch, currentCategory, false);
        }
        return saved as Laptop | undefined;
    }, [fetchPaginated, currentSearch, currentCategory]);

    const removeLaptop = useCallback(async (id: number): Promise<void> => {
        if (!useSupabase()) {
            setLaptops(prev => prev.filter(l => l.id !== id));
            return;
        }
        await deleteLaptop(id);
        setLaptops(prev => prev.filter(l => l.id !== id));
        // Refresh paginated list
        await fetchPaginated(1, currentSearch, currentCategory, false);
    }, [fetchPaginated, currentSearch, currentCategory]);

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
                refreshForAdmin,
                saveLaptop,
                removeLaptop,
                saveBlogPost,
                removeBlogPost,
                // Pagination
                paginatedLaptops,
                pagination,
                loadMoreLaptops,
                searchLaptops,
                filterByCategory,
                resetPagination,
                currentSearch,
                currentCategory,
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

// Paginated hook for public pages
export const usePaginatedLaptops = () => {
    const {
        paginatedLaptops,
        pagination,
        loadMoreLaptops,
        searchLaptops,
        filterByCategory,
        resetPagination,
        currentSearch,
        currentCategory,
        isLoading,
    } = useData();
    return {
        laptops: paginatedLaptops,
        pagination,
        loadMore: loadMoreLaptops,
        search: searchLaptops,
        filterByCategory,
        reset: resetPagination,
        currentSearch,
        currentCategory,
        isLoading,
    };
};
