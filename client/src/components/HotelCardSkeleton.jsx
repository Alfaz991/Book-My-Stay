export default function HotelCardSkeleton() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <div className="skeleton-box" style={{ height: '215px' }} />
      <div style={{ padding: '18px' }}>
        <div className="skeleton-box" style={{ height: '14px', width: '45%', borderRadius: '6px', marginBottom: '10px' }} />
        <div className="skeleton-box" style={{ height: '20px', width: '80%', borderRadius: '6px', marginBottom: '12px' }} />
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          <div className="skeleton-box" style={{ height: '22px', width: '54px', borderRadius: '999px' }} />
          <div className="skeleton-box" style={{ height: '22px', width: '54px', borderRadius: '999px' }} />
          <div className="skeleton-box" style={{ height: '22px', width: '54px', borderRadius: '999px' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
          <div className="skeleton-box" style={{ height: '24px', width: '90px', borderRadius: '6px' }} />
          <div className="skeleton-box" style={{ height: '36px', width: '110px', borderRadius: '8px' }} />
        </div>
      </div>
    </div>
  );
}
