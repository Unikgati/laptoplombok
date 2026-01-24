import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LaptopCard } from '../components/LaptopCard';
import LaptopSkeleton from '../components/LaptopSkeleton';
import { usePaginatedLaptops } from '../providers/DataProvider';

interface LaptopsPageProps {
  allLaptops?: any[]; // Legacy prop, now uses paginated data
  onViewDetail: (l: any) => void;
  onBuyNow?: (l: any) => void;
  isLoading?: boolean;
}

export const LaptopsPage: React.FC<LaptopsPageProps> = ({ onViewDetail, onBuyNow }) => {
  const navigate = useNavigate();
  const {
    laptops,
    pagination,
    loadMore,
    filterByCategory,
    currentCategory,
    reset,
    isLoading
  } = usePaginatedLaptops();

  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Reset search filter when entering LaptopsPage
  useEffect(() => {
    reset();
  }, [reset]);

  // Get unique categories from loaded laptops
  const categories = useMemo(() => {
    const allCats = laptops.flatMap((l: any) => l.categories || []);
    const uniqueCats = ['Semua', ...Array.from(new Set(allCats)).sort()];
    return uniqueCats;
  }, [laptops]);

  // Handle category change
  const handleCategoryChange = useCallback(async (category: string) => {
    setSelectedCategory(category);
    await filterByCategory(category);
  }, [filterByCategory]);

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

  // Filter laptops client-side if category selected
  const displayedLaptops = useMemo(() => {
    if (selectedCategory === 'Semua' || currentCategory !== 'Semua') {
      return laptops;
    }
    return laptops.filter((l: any) => (l.categories || []).includes(selectedCategory));
  }, [laptops, selectedCategory, currentCategory]);

  return (
    <div className="page-container">
      <div className="container">
        <div className="page-header">
          <h1>Semua Laptop</h1>
          <p>
            {pagination.total > 0
              ? `Menampilkan ${displayedLaptops.length} dari ${pagination.total} produk`
              : 'Temukan berbagai laptop yang tersedia di katalog kami.'}
          </p>
        </div>

        {categories.length > 1 && (
          <div className="category-filter-list">
            {categories.map(cat => (
              <button
                key={cat}
                className={`category-filter-pill ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => handleCategoryChange(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {displayedLaptops.length > 0 ? (
          <>
            <div className="destinations-grid homepage-grid">
              {displayedLaptops.map((l: any) => (
                <LaptopCard
                  key={l.id}
                  laptop={l}
                  onViewDetail={onViewDetail}
                  onBuyNow={onBuyNow}
                  showCategories={false}
                />
              ))}

              {/* Loading skeletons for infinite scroll */}
              {pagination.isLoadingMore &&
                Array.from({ length: 4 }).map((_, i) => <LaptopSkeleton key={`skeleton-${i}`} />)
              }
            </div>

            {/* Infinite scroll trigger element */}
            <div
              ref={loadMoreRef}
              style={{ height: '20px', marginTop: '2rem' }}
            >
              {pagination.hasMore && !pagination.isLoadingMore && (
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                  Scroll untuk memuat lebih banyak...
                </p>
              )}
              {!pagination.hasMore && displayedLaptops.length > 0 && (
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                  Semua produk sudah ditampilkan
                </p>
              )}
            </div>
          </>
        ) : isLoading ? (
          <div className="destinations-grid homepage-grid">
            {Array.from({ length: 6 }).map((_, i) => <LaptopSkeleton key={i} />)}
          </div>
        ) : (
          <div className="no-results">
            <p>Tidak ada laptop untuk kategori "{selectedCategory}".</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LaptopsPage;
