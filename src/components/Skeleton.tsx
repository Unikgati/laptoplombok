import React from 'react';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  rounded?: boolean;
  circle?: boolean;
  count?: number;
  style?: React.CSSProperties;
  className?: string;
}

/**
 * Professional skeleton component with shimmer animation
 * Best practice: uses CSS animation, proper accessibility, and flexible sizing
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 16,
  rounded = false,
  circle = false,
  count = 1,
  style,
  className = ''
}) => {
  const items = Array.from({ length: count });

  const getStyles = (): React.CSSProperties => ({
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    borderRadius: circle ? '50%' : rounded ? '8px' : '4px',
    ...style
  });

  return (
    <div className={`skeleton-wrapper ${className}`} aria-hidden="true">
      {items.map((_, i) => (
        <div
          key={i}
          className="skeleton skeleton-shimmer"
          style={getStyles()}
        />
      ))}
    </div>
  );
};

// Card skeleton for laptops/products
export const CardSkeleton: React.FC<{ showBadge?: boolean }> = ({ showBadge = false }) => (
  <article className="card skeleton-card" aria-hidden="true">
    <div className="skeleton-card-image">
      <Skeleton height="100%" width="100%" style={{ position: 'absolute', top: 0, left: 0 }} />
      {showBadge && (
        <div style={{ position: 'absolute', top: 12, left: 12 }}>
          <Skeleton width={60} height={24} rounded />
        </div>
      )}
    </div>
    <div className="skeleton-card-content">
      <Skeleton height={20} width="75%" style={{ marginBottom: 8 }} />
      <Skeleton height={14} width="50%" style={{ marginBottom: 12 }} />
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <Skeleton height={12} width={60} rounded />
        <Skeleton height={12} width={60} rounded />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Skeleton height={24} width="40%" />
        <Skeleton height={36} width={100} rounded />
      </div>
    </div>
  </article>
);

// Blog card skeleton
export const BlogCardSkeleton: React.FC = () => (
  <article className="blog-card skeleton-card" aria-hidden="true">
    <div className="skeleton-card-image" style={{ paddingTop: '60%' }}>
      <Skeleton height="100%" width="100%" style={{ position: 'absolute', top: 0, left: 0 }} />
    </div>
    <div className="skeleton-card-content">
      <Skeleton height={12} width={80} style={{ marginBottom: 8 }} />
      <Skeleton height={18} width="90%" style={{ marginBottom: 6 }} />
      <Skeleton height={14} width="100%" style={{ marginBottom: 4 }} />
      <Skeleton height={14} width="70%" style={{ marginBottom: 12 }} />
      <Skeleton height={12} width={100} />
    </div>
  </article>
);

// Review skeleton
export const ReviewCardSkeleton: React.FC = () => (
  <article className="review-card skeleton-card" aria-hidden="true" style={{ padding: '1rem' }}>
    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
      <Skeleton width={48} height={48} circle />
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <div>
            <Skeleton height={16} width={120} style={{ marginBottom: 4 }} />
            <Skeleton height={12} width={80} />
          </div>
          <Skeleton height={16} width={60} />
        </div>
        <Skeleton height={14} width="100%" style={{ marginTop: 8 }} />
        <Skeleton height={14} width="85%" style={{ marginTop: 4 }} />
      </div>
    </div>
  </article>
);

// Detail page skeleton
export const DetailPageSkeleton: React.FC = () => (
  <div className="page-container skeleton-detail" aria-hidden="true">
    <div className="container">
      {/* Back button */}
      <div style={{ marginBottom: 16 }}>
        <Skeleton height={36} width={120} rounded />
      </div>

      {/* Gallery */}
      <div className="skeleton-gallery">
        <div className="skeleton-main-image">
          <Skeleton height="100%" width="100%" style={{ position: 'absolute', top: 0, left: 0 }} />
        </div>
        <div className="skeleton-thumbnails">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton-thumb">
              <Skeleton height="100%" width="100%" style={{ position: 'absolute', top: 0, left: 0 }} />
            </div>
          ))}
        </div>
      </div>

      {/* Content layout */}
      <div className="skeleton-content-layout">
        <div className="skeleton-main">
          <Skeleton height={32} width="70%" style={{ marginBottom: 12 }} />
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <Skeleton height={24} width={80} rounded />
            <Skeleton height={24} width={80} rounded />
          </div>
          <Skeleton height={16} width="100%" style={{ marginBottom: 8 }} />
          <Skeleton height={16} width="100%" style={{ marginBottom: 8 }} />
          <Skeleton height={16} width="80%" style={{ marginBottom: 24 }} />

          {/* Specs grid */}
          <div className="skeleton-specs-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton-spec-item">
                <Skeleton height={14} width="40%" style={{ marginBottom: 4 }} />
                <Skeleton height={18} width="70%" />
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="skeleton-sidebar">
          <div style={{ padding: '1.5rem', background: 'var(--bg-secondary)', borderRadius: 12 }}>
            <Skeleton height={14} width="50%" style={{ marginBottom: 8 }} />
            <Skeleton height={28} width="70%" style={{ marginBottom: 16 }} />
            <Skeleton height={48} width="100%" rounded />
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Admin row skeleton
export const AdminRowSkeleton: React.FC = () => (
  <div className="admin-item-card skeleton-card" aria-hidden="true">
    <Skeleton width={80} height={80} rounded style={{ flexShrink: 0 }} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <Skeleton height={16} width="50%" style={{ marginBottom: 6 }} />
      <Skeleton height={14} width="30%" />
    </div>
    <div style={{ display: 'flex', gap: 8 }}>
      <Skeleton width={36} height={36} rounded />
      <Skeleton width={36} height={36} rounded />
    </div>
  </div>
);

// Full page loading skeleton (replaces spinner)
export const PageSkeleton: React.FC<{ type?: 'home' | 'list' | 'detail' }> = ({ type = 'list' }) => {
  if (type === 'detail') {
    return <DetailPageSkeleton />;
  }

  return (
    <div className="page-container" aria-hidden="true">
      <div className="container">
        {/* Header skeleton */}
        <div style={{ textAlign: 'center', marginBottom: 32, paddingTop: 24 }}>
          <Skeleton height={32} width={250} style={{ margin: '0 auto 12px' }} />
          <Skeleton height={16} width={400} style={{ margin: '0 auto', maxWidth: '90%' }} />
        </div>

        {/* Grid skeleton */}
        <div className="skeleton-grid">
          {[...Array(type === 'home' ? 4 : 6)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Skeleton;
