import React from 'react';

/**
 * Professional laptop card skeleton that exactly matches LaptopCard structure
 * Uses same CSS classes as actual card for perfect visual match
 */
const LaptopSkeleton: React.FC = () => (
    <article className="destination-card laptop-card" aria-hidden="true" style={{ cursor: 'default', pointerEvents: 'none' }}>
        {/* Image container - same aspect-ratio as real card */}
        <div className="card-image-container" style={{ background: 'var(--skeleton-base, rgba(0,0,0,0.06))' }}>
            {/* Shimmer overlay for image */}
            <div
                className="skeleton skeleton-shimmer"
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    borderRadius: 0
                }}
            />
            {/* Condition badge skeleton */}
            <span
                className="skeleton skeleton-shimmer"
                style={{
                    position: 'absolute',
                    top: 10,
                    left: 10,
                    width: 60,
                    height: 22,
                    borderRadius: 999,
                    zIndex: 35
                }}
            />
        </div>

        {/* Content - same padding as real card */}
        <div className="card-content">
            {/* Category badges */}
            <div className="card-category-list">
                <span className="skeleton skeleton-shimmer" style={{ width: 55, height: 18, borderRadius: 50, display: 'inline-block' }} />
                <span className="skeleton skeleton-shimmer" style={{ width: 45, height: 18, borderRadius: 50, display: 'inline-block' }} />
            </div>

            {/* Title - h3 style */}
            <div className="skeleton skeleton-shimmer" style={{ height: 24, width: '90%', marginBottom: 8, borderRadius: 4 }} />

            {/* Spec badges (CPU, RAM, Storage) */}
            <div className="card-specs-badges">
                <span className="skeleton skeleton-shimmer" style={{ width: 55, height: 20, borderRadius: 999 }} />
                <span className="skeleton skeleton-shimmer" style={{ width: 45, height: 20, borderRadius: 999 }} />
                <span className="skeleton skeleton-shimmer" style={{ width: 50, height: 20, borderRadius: 999 }} />
            </div>

            {/* Footer with price */}
            <div className="card-footer" style={{ marginTop: 'auto' }}>
                <div>
                    {/* Price label */}
                    <span className="skeleton skeleton-shimmer" style={{ display: 'block', height: 12, width: 35, marginBottom: 6, borderRadius: 4 }} />
                    {/* Price value */}
                    <span className="skeleton skeleton-shimmer" style={{ display: 'block', height: 28, width: 110, borderRadius: 4 }} />
                </div>
            </div>
        </div>
    </article>
);

export default LaptopSkeleton;
