import React, { useEffect, useRef, useCallback } from 'react';
import { Page } from '../types';
import { LaptopCard } from '../components/LaptopCard';
import LaptopSkeleton from '../components/LaptopSkeleton';
import { useNavigate } from 'react-router-dom';
import { usePaginatedLaptops } from '../providers/DataProvider';

interface SearchResultsPageProps {
    query: string;
    setPage: (page: Page) => void;
    allLaptops?: any[]; // Legacy prop
}

export const SearchResultsPage: React.FC<SearchResultsPageProps> = ({ query, setPage }) => {
    const navigate = useNavigate();
    const loadMoreRef = useRef<HTMLDivElement>(null);

    const {
        laptops: results,
        pagination,
        loadMore,
        search,
        isLoading
    } = usePaginatedLaptops();

    // Trigger server-side search when query changes
    useEffect(() => {
        if (query && query.trim()) {
            search(query.trim());
        }
    }, [query, search]);

    // Infinite scroll with IntersectionObserver
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                const first = entries[0];
                if (first.isIntersecting && pagination.hasMore && !pagination.isLoadingMore) {
                    loadMore();
                }
            },
            { threshold: 0.1, rootMargin: '100px' }
        );

        const currentRef = loadMoreRef.current;
        if (currentRef) {
            observer.observe(currentRef);
        }

        return () => {
            if (currentRef) {
                observer.unobserve(currentRef);
            }
        };
    }, [loadMore, pagination.hasMore, pagination.isLoadingMore]);

    const handleViewDetail = useCallback((laptop: any) => {
        try { setPage && setPage('laptopDetail'); } catch { }
        navigate(`/laptops/${laptop.slug || laptop.id}`);
    }, [setPage, navigate]);

    return (
        <div className="page-container">
            <div className="container">
                <div className="page-header">
                    <h1>Hasil Pencarian untuk: "{query}"</h1>
                    <p>
                        {pagination.total > 0
                            ? `Ditemukan ${pagination.total} produk yang cocok.`
                            : isLoading ? 'Mencari...' : 'Tidak ada produk yang cocok.'}
                    </p>
                </div>

                {results.length > 0 ? (
                    <>
                        <div className="destinations-grid homepage-grid">
                            {results.map((l: any) => (
                                <LaptopCard
                                    key={l.id}
                                    laptop={l}
                                    onViewDetail={handleViewDetail}
                                    showCategories={false}
                                />
                            ))}

                            {/* Loading skeletons for infinite scroll */}
                            {pagination.isLoadingMore &&
                                Array.from({ length: 4 }).map((_, i) => <LaptopSkeleton key={`skeleton-${i}`} />)
                            }
                        </div>

                        {/* Infinite scroll trigger */}
                        <div
                            ref={loadMoreRef}
                            style={{ height: '20px', marginTop: '2rem' }}
                        >
                            {pagination.hasMore && !pagination.isLoadingMore && (
                                <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                                    Scroll untuk memuat lebih banyak hasil...
                                </p>
                            )}
                            {!pagination.hasMore && results.length > 0 && (
                                <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                                    Semua hasil pencarian sudah ditampilkan
                                </p>
                            )}
                        </div>
                    </>
                ) : isLoading ? (
                    <div className="destinations-grid homepage-grid">
                        {Array.from({ length: 6 }).map((_, i) => <LaptopSkeleton key={i} />)}
                    </div>
                ) : (
                    <div className="wishlist-empty-state">
                        <p>Tidak ditemukan produk dengan kata kunci "{query}".</p>
                        <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
                            Coba gunakan kata kunci lain atau jelajahi semua produk.
                        </p>
                        <button
                            className="btn btn-primary"
                            onClick={() => {
                                try { setPage && setPage('laptops'); } catch { }
                                navigate('/laptops');
                            }}
                            style={{ marginTop: '1rem' }}
                        >
                            Jelajahi Semua Produk
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SearchResultsPage;