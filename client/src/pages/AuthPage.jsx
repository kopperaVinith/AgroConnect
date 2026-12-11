import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ onSuccess, showToast }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'farmer',
    farmName: '',
    location: '',
    phone: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user =
        mode === 'login'
          ? await login({ email: form.email, password: form.password })
          : await register(form);
      showToast(`Welcome, ${user.name}!`);
      onSuccess(user.role === 'farmer' ? 'farmer' : 'marketplace');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email) => {
    setMode('login');
    setForm((prev) => ({ ...prev, email, password: 'password123' }));
  };

  return (
    <div className="auth-card">
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <button
          type="button"
          className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`}
          style={{ flex: 1 }}
          onClick={() => {
            setMode('login');
            setError('');
          }}
        >
          Sign In
        </button>
        <button
          type="button"
          className={`btn ${mode === 'register' ? 'btn-primary' : 'btn-outline'}`}
          style={{ flex: 1 }}
          onClick={() => {
            setMode('register');
            setError('');
          }}
        >
          Create Account
        </button>
      </div>

      {error && (
        <div className="badge badge-red" style={{ marginBottom: 14, padding: '8px 12px', width: '100%' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {mode === 'register' && (
          <>
            <div className="form-group">
              <label>I am registering as a</label>
              <select
                className="select"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="farmer">Farmer (Sell Harvests)</option>
                <option value="buyer">Buyer (Purchase Produce)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Full Name</label>
              <input
                className="input"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            {form.role === 'farmer' && (
              <div className="form-group">
                <label>Farm / Collective Name</label>
                <input
                  className="input"
                  placeholder="e.g. Green Valley Organics"
                  value={form.farmName}
                  onChange={(e) => setForm({ ...form, farmName: e.target.value })}
                />
              </div>
            )}

            <div className="form-grid">
              <div className="form-group">
                <label>Location (District / City)</label>
                <input
                  className="input"
                  required
                  placeholder="Nashik, Maharashtra"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Phone (Optional)</label>
                <input
                  className="input"
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
            </div>
          </>
        )}

        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            className="input"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            className="input"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', marginTop: 6 }}
          disabled={submitting}
        >
          {submitting
            ? 'Please wait...'
            : mode === 'login'
              ? 'Sign In to AgroConnect'
              : 'Create Account'}
        </button>
      </form>

      <div
        style={{
          marginTop: 18,
          paddingTop: 14,
          borderTop: '1px solid var(--border)',
          fontSize: '0.82rem',
          color: 'var(--text-muted)',
        }}
      >
        <div style={{ marginBottom: 8 }}>Quick fill seeded demo accounts:</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => fillDemo('ramesh@farm.test')}
          >
            Demo Farmer
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => fillDemo('anita@buyer.test')}
          >
            Demo Buyer
          </button>
        </div>
      </div>
    </div>
  );
}
