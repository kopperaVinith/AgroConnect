import { useEffect, useState, useCallback } from 'react';
import { api } from '../api/client';

const ORDER_BADGE = {
  Pending: 'badge badge-amber',
  Confirmed: 'badge badge-blue',
  Dispatched: 'badge badge-blue',
  Delivered: 'badge badge-green',
  Cancelled: 'badge badge-red',
};

export default function BuyerOrdersPage({ showToast }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listOrders();
      setOrders(res.data || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleCancel = async (orderId) => {
    try {
      await api.updateOrderStatus(orderId, 'Cancelled');
      showToast('Order cancelled and stock restored.');
      await loadOrders();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <section>
      <div className="section-header" style={{ marginTop: 0 }}>
        <div>
          <h1>My Produce Orders</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Track order confirmations, dispatches, and deliveries directly from farms.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          You haven&apos;t placed any orders yet. Visit the Marketplace to browse fresh harvests!
        </div>
      ) : (
        <div className="grid">
          {orders.map((order) => (
            <div key={order._id} className="card">
              <div className="card-header">
                <div>
                  <h3>{order.cropNameSnapshot}</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {order.farmer?.farmName || order.farmer?.name} • {order.farmer?.location}
                  </div>
                </div>
                <span className={ORDER_BADGE[order.status] || 'badge'}>{order.status}</span>
              </div>

              <div className="meta-list">
                <div>
                  Quantity: <strong>{order.quantity} {order.unitSnapshot}</strong> at ₹
                  {order.pricePerUnit}/{order.unitSnapshot}
                </div>
                <div>
                  Total: <strong>₹{order.totalPrice.toLocaleString('en-IN')}</strong>
                </div>
                <div>Delivery: {order.deliveryAddress}</div>
                <div style={{ fontSize: '0.8rem' }}>
                  Placed on {new Date(order.createdAt).toLocaleDateString('en-IN')}
                </div>
              </div>

              {order.status === 'Pending' && (
                <div style={{ marginTop: 'auto' }}>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleCancel(order._id)}
                  >
                    Cancel Pending Order
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
