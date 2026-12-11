import { useEffect, useState, useCallback } from 'react';
import { Search } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ProduceCard from '../components/ProduceCard';
import OrderModal from '../components/OrderModal';

const CATEGORIES = ['All', 'Vegetables', 'Fruits', 'Grains', 'Pulses', 'Spices', 'Dairy'];

export default function MarketplacePage({ onNavigate, showToast }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [organicOnly, setOrganicOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('newest');
  const [selectedProduce, setSelectedProduce] = useState(null);

  const loadProduce = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listProduce({
        search,
        category,
        organic: organicOnly,
        inStock: inStockOnly,
        sort,
      });
      setItems(res.data || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [search, category, organicOnly, inStockOnly, sort, showToast]);

  useEffect(() => {
    const timer = setTimeout(loadProduce, 220);
    return () => clearTimeout(timer);
  }, [loadProduce]);

  const handleOrderClick = (item) => {
    if (!user) {
      onNavigate('auth');
      return;
    }
    setSelectedProduce(item);
  };

  const handlePlaceOrder = async (payload) => {
    await api.createOrder(payload);
    showToast('Order placed! The farmer has been notified.');
    await loadProduce();
  };

  return (
    <section>
      <div className="hero">
        <div>
          <h1>Fresh Harvests, Direct From Local Farms</h1>
          <p>
            Browse verified crop lots listed directly by farmers. Transparent pricing, live
            inventory, and zero middlemen.
          </p>
        </div>
        {!user && (
          <button className="btn btn-outline" onClick={() => onNavigate('auth')}>
            Join as Farmer or Buyer
          </button>
        )}
        {user?.role === 'farmer' && (
          <button className="btn btn-outline" onClick={() => onNavigate('farmer')}>
            Manage My Harvests
          </button>
        )}
      </div>

      <div className="filter-bar">
        <div className="filter-row">
          <div className="search-wrap">
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              className="input"
              style={{ paddingLeft: 36 }}
              placeholder="Search crops, districts, or farms..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ width: 180 }}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Newest Harvests</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="quantity_desc">Highest Stock</option>
          </select>

          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem' }}>
            <input
              type="checkbox"
              checked={organicOnly}
              onChange={(e) => setOrganicOnly(e.target.checked)}
            />
            Organic Only
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem' }}>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
            />
            In Stock
          </label>
        </div>

        <div className="category-pills">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`pill ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Loading fresh produce listings...</div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          No produce matched your filters. Try clearing your search or category.
        </div>
      ) : (
        <div className="grid">
          {items.map((item) => (
            <ProduceCard
              key={item._id}
              item={item}
              user={user}
              onOrderClick={handleOrderClick}
            />
          ))}
        </div>
      )}

      <OrderModal
        produce={selectedProduce}
        defaultAddress={user?.location || ''}
        onClose={() => setSelectedProduce(null)}
        onSubmit={handlePlaceOrder}
      />
    </section>
  );
}
