import { MapPin, Calendar, Leaf, User } from 'lucide-react';

const STATUS_BADGE = {
  available: { label: 'In Stock', className: 'badge badge-green' },
  low_stock: { label: 'Low Stock', className: 'badge badge-amber' },
  sold_out: { label: 'Sold Out', className: 'badge badge-red' },
};

export default function ProduceCard({ item, user, onOrderClick }) {
  const statusInfo = STATUS_BADGE[item.status] || STATUS_BADGE.available;
  const harvestLabel = new Date(item.harvestDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const isSoldOut = item.quantity <= 0;
  const isOwner = user && item.farmer?._id === user.id;

  return (
    <article className="card">
      <div className="card-header">
        <div>
          <span className="badge badge-blue" style={{ marginBottom: 6 }}>
            {item.category}
          </span>
          <h3 style={{ fontSize: '1.1rem', marginTop: 4 }}>{item.cropName}</h3>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="price-tag">
            ₹{item.pricePerUnit}
            <span style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-muted)' }}>
              /{item.unit}
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <span className={statusInfo.className}>{statusInfo.label}</span>
        {item.isOrganic && (
          <span className="badge badge-green">
            <Leaf size={12} />
            Organic
          </span>
        )}
      </div>

      {item.description && (
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{item.description}</p>
      )}

      <div className="meta-list">
        <div className="meta-item">
          <User size={14} />
          <span>
            {item.farmer?.farmName || item.farmer?.name || 'Local Farm'}
          </span>
        </div>
        <div className="meta-item">
          <MapPin size={14} />
          <span>{item.location}</span>
        </div>
        <div className="meta-item">
          <Calendar size={14} />
          <span>Harvested {harvestLabel}</span>
        </div>
      </div>

      <div
        style={{
          marginTop: 'auto',
          paddingTop: 10,
          borderTop: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
          {item.quantity} {item.unit} left
        </span>

        {!isOwner && (
          <button
            className="btn btn-primary btn-sm"
            disabled={isSoldOut || user?.role === 'farmer'}
            onClick={() => onOrderClick(item)}
            title={
              user?.role === 'farmer'
                ? 'Switch to a buyer account to place orders'
                : ''
            }
          >
            {isSoldOut ? 'Sold Out' : user ? 'Order Harvest' : 'Sign in to Order'}
          </button>
        )}
      </div>
    </article>
  );
}
