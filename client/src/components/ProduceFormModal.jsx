import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const CATEGORIES = ['Vegetables', 'Fruits', 'Grains', 'Pulses', 'Spices', 'Dairy'];
const UNITS = ['kg', 'quintal', 'ton', 'crate', 'liter'];

export default function ProduceFormModal({
  isOpen,
  initialData,
  defaultLocation,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState({
    cropName: '',
    category: 'Vegetables',
    quantity: '',
    unit: 'kg',
    pricePerUnit: '',
    harvestDate: new Date().toISOString().slice(0, 10),
    location: defaultLocation || '',
    isOrganic: false,
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setForm({
        cropName: initialData.cropName || '',
        category: initialData.category || 'Vegetables',
        quantity: String(initialData.quantity ?? ''),
        unit: initialData.unit || 'kg',
        pricePerUnit: String(initialData.pricePerUnit ?? ''),
        harvestDate: initialData.harvestDate
          ? new Date(initialData.harvestDate).toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10),
        location: initialData.location || defaultLocation || '',
        isOrganic: Boolean(initialData.isOrganic),
        description: initialData.description || '',
      });
    } else {
      setForm({
        cropName: '',
        category: 'Vegetables',
        quantity: '',
        unit: 'kg',
        pricePerUnit: '',
        harvestDate: new Date().toISOString().slice(0, 10),
        location: defaultLocation || '',
        isOrganic: false,
        description: '',
      });
    }
    setError('');
  }, [initialData, defaultLocation, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        quantity: Number(form.quantity),
        pricePerUnit: Number(form.pricePerUnit),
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
          <h2>{initialData ? 'Edit Produce Listing' : 'Add Harvest Listing'}</h2>
          <button className="btn btn-outline btn-sm" onClick={onClose} type="button">
            <X size={16} />
          </button>
        </div>

        {error && (
          <div className="badge badge-red" style={{ marginBottom: 12, padding: '8px 12px', width: '100%' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Crop Name</label>
            <input
              className="input"
              required
              placeholder="e.g. Organic Red Onions"
              value={form.cropName}
              onChange={(e) => setForm({ ...form, cropName: e.target.value })}
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Category</label>
              <select
                className="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Harvest Date</label>
              <input
                type="date"
                className="input"
                required
                value={form.harvestDate}
                onChange={(e) => setForm({ ...form, harvestDate: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Available Quantity</label>
              <input
                type="number"
                min="0"
                step="any"
                className="input"
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Unit</label>
              <select
                className="select"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Price per {form.unit} (₹)</label>
              <input
                type="number"
                min="1"
                step="any"
                className="input"
                required
                value={form.pricePerUnit}
                onChange={(e) => setForm({ ...form, pricePerUnit: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Farm Location</label>
              <input
                className="input"
                required
                placeholder="District, State"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.isOrganic}
                onChange={(e) => setForm({ ...form, isOrganic: e.target.checked })}
              />
              Certified / Naturally Grown Organic Produce
            </label>
          </div>

          <div className="form-group">
            <label>Description & Grading Notes</label>
            <textarea
              className="textarea"
              rows={3}
              placeholder="Quality details, packaging, minimum pickup..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : initialData ? 'Update Listing' : 'Publish Harvest'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
