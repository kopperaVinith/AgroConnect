import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ProduceFormModal from '../components/ProduceFormModal';

const NEXT_STATUS = {
  Pending: 'Confirmed',
  Confirmed: 'Dispatched',
  Dispatched: 'Delivered',
};

const ORDER_BADGE = {
  Pending: 'badge badge-amber',
  Confirmed: 'badge badge-blue',
  Dispatched: 'badge badge-blue',
  Delivered: 'badge badge-green',
  Cancelled: 'badge badge-red',
};

export default function FarmerDashboardPage({ showToast }) {
  const { user } = useAuth();
  const [summary, setSummary] = useState({ listings: [], metrics: {} });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sumRes, ordRes] = await Promise.all([
        api.getFarmerSummary(),
        api.listOrders(),
      ]);
      setSummary(sumRes.data);
      setOrders(ordRes.data || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveProduce = async (payload) => {
    if (editingItem) {
      await api.updateProduce(editingItem._id, payload);
      showToast('Produce listing updated.');
    } else {
      await api.createProduce(payload);
      showToast('New harvest published to marketplace!');
    }
    await loadData();
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteProduce(id);
      showToast('Listing removed.');
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      await api.updateOrderStatus(orderId, status);
      showToast(`Order marked as ${status}.`);
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const { listings, metrics } = summary;

  return (
    <section>
      <div className="section-header" style={{ marginTop: 0 }}>
        <div>
          <h1>{user?.farmName || `${user?.name}'s Farm`}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Manage crop inventory, pricing, and incoming buyer orders.
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
        >
          <Plus size={16} />
          Add Harvest Listing
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Active Listings</div>
          <div className="kpi-value">
            {metrics.availableListings ?? 0} / {metrics.totalListings ?? 0}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Stock Value</div>
          <div className="kpi-value">
            ₹{(metrics.totalStockValue ?? 0).toLocaleString('en-IN')}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Pending Orders</div>
          <div className="kpi-value">{metrics.pendingOrders ?? 0}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Delivered Revenue</div>
          <div className="kpi-value">
            ₹{(metrics.completedRevenue ?? 0).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Loading farm studio...</div>
      ) : (
        <>
          <div className="section-header">
            <h2>My Produce Inventory ({listings.length})</h2>
          </div>

          {listings.length === 0 ? (
            <div className="empty-state">
              You have no harvest listings yet. Click &ldquo;Add Harvest Listing&rdquo; to publish your first crop.
            </div>
          ) : (
            <div className="grid">
              {listings.map((item) => (
                <div key={item._id} className="card">
                  <div className="card-header">
                    <div>
                      <span className="badge badge-blue">{item.category}</span>
                      <h3 style={{ marginTop: 6 }}>{item.cropName}</h3>
                    </div>
                    <div className="price-tag">
                      ₹{item.pricePerUnit}/{item.unit}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    Stock: <strong>{item.quantity} {item.unit}</strong> • Status:{' '}
                    <strong>{item.status.replace('_', ' ')}</strong>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setEditingItem(item);
                        setModalOpen(true);
                      }}
                    >
                      <Pencil size={14} />
                      Edit
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(item._id)}
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="section-header">
            <h2>Incoming Buyer Orders ({orders.length})</h2>
          </div>

          {orders.length === 0 ? (
            <div className="empty-state">No buyer orders received yet.</div>
          ) : (
            <div className="grid">
              {orders.map((order) => {
                const nextStatus = NEXT_STATUS[order.status];
                return (
                  <div key={order._id} className="card">
                    <div className="card-header">
                      <div>
                        <h3>{order.cropNameSnapshot}</h3>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          Buyer: {order.buyer?.name} ({order.buyer?.location})
                        </div>
                      </div>
                      <span className={ORDER_BADGE[order.status] || 'badge'}>
                        {order.status}
                      </span>
                    </div>

                    <div className="meta-list">
                      <div>
                        Quantity: <strong>{order.quantity} {order.unitSnapshot}</strong>
                      </div>
                      <div>
                        Total: <strong>₹{order.totalPrice.toLocaleString('en-IN')}</strong>
                      </div>
                      <div>Deliver to: {order.deliveryAddress}</div>
                      {order.notes && <div>Notes: {order.notes}</div>}
                    </div>

                    {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                      <div style={{ display: 'flex', gap: 8, marginTop: 'auto', flexWrap: 'wrap' }}>
                        {nextStatus && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleOrderStatus(order._id, nextStatus)}
                          >
                            Mark {nextStatus}
                          </button>
                        )}
                        {(order.status === 'Pending' || order.status === 'Confirmed') && (
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleOrderStatus(order._id, 'Cancelled')}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      <ProduceFormModal
        isOpen={modalOpen}
        initialData={editingItem}
        defaultLocation={user?.location}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveProduce}
      />
    </section>
  );
}
