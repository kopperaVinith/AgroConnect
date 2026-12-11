import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function OrderModal({ produce, defaultAddress, onClose, onSubmit }) {
  const [quantity, setQuantity] = useState(1);
  const [deliveryAddress, setDeliveryAddress] = useState(defaultAddress || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setQuantity(1);
    setDeliveryAddress(defaultAddress || '');
    setNotes('');
    setError('');
  }, [produce, defaultAddress]);

  if (!produce) return null;

  const total = Number(quantity || 0) * produce.pricePerUnit;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSubmit({
        produceId: produce._id,
        quantity: Number(quantity),
        deliveryAddress,
        notes,
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Order {produce.cropName}</h2>
          <button className="btn btn-outline btn-sm" onClick={onClose} type="button">
            <X size={16} />
          </button>
        </div>

        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 14 }}>
          From <strong>{produce.farmer?.farmName || produce.farmer?.name}</strong> •{' '}
          {produce.quantity} {produce.unit} available at ₹{produce.pricePerUnit}/{produce.unit}
        </p>

        {error && (
          <div className="badge badge-red" style={{ marginBottom: 12, padding: '8px 12px', width: '100%' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Quantity ({produce.unit})</label>
            <input
              type="number"
              className="input"
              min="1"
              max={produce.quantity}
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Delivery Address</label>
            <textarea
              className="textarea"
              rows={2}
              required
              minLength={5}
              placeholder="Street, Market Yard, City, PIN"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Notes for Farmer (Optional)</label>
            <input
              className="input"
              placeholder="Packaging or preferred pickup window"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div
            style={{
              background: 'var(--surface-muted)',
              padding: 12,
              borderRadius: 8,
              display: 'flex',
              justifyContent: 'space-between',
              fontWeight: 700,
              marginBottom: 16,
            }}
          >
            <span>Estimated Total</span>
            <span style={{ color: 'var(--primary)' }}>₹{total.toLocaleString('en-IN')}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Placing Order...' : 'Confirm Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
