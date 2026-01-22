import React from 'react';
import Skeleton, { AdminRowSkeleton as AdminRow, DetailPageSkeleton } from './Skeleton';

// Re-export from Skeleton.tsx for backwards compatibility
export const AdminRowSkeleton = AdminRow;

// Laptop detail skeleton (alias for detail page)
export const LaptopDetailSkeleton: React.FC = () => <DetailPageSkeleton />;

// Legacy destination skeleton (kept for compatibility, uses laptop detail)
export const DestinationDetailSkeleton: React.FC = () => <DetailPageSkeleton />;

// Blog detail skeleton
export const BlogDetailSkeleton: React.FC = () => (
  <div className="page-container skeleton-detail" aria-hidden="true">
    <div className="container">
      {/* Header image */}
      <div style={{ position: 'relative', paddingTop: '45%', marginBottom: 24, borderRadius: 12, overflow: 'hidden' }}>
        <Skeleton height="100%" width="100%" style={{ position: 'absolute', top: 0, left: 0 }} />
      </div>

      {/* Title */}
      <Skeleton height={36} width="70%" style={{ marginBottom: 12 }} />

      {/* Meta */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        <Skeleton height={14} width={100} />
        <Skeleton height={14} width={80} />
      </div>

      {/* Content paragraphs */}
      <div style={{ maxWidth: 800 }}>
        {[...Array(8)].map((_, i) => (
          <Skeleton
            key={i}
            height={16}
            width={`${95 - (i % 3) * 10}%`}
            style={{ marginBottom: 12 }}
          />
        ))}
      </div>
    </div>
  </div>
);

// Order card skeleton (legacy, for admin)
export const OrderCardSkeleton: React.FC = () => (
  <div className="admin-card skeleton-card" aria-hidden="true" style={{ padding: '1rem' }}>
    <Skeleton height={18} width="30%" style={{ marginBottom: 12 }} />
    <Skeleton height={14} width="100%" style={{ marginBottom: 6 }} />
    <Skeleton height={14} width="85%" style={{ marginBottom: 6 }} />
    <Skeleton height={14} width="60%" />
  </div>
);

export default DestinationDetailSkeleton;
