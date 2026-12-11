import { useCallback, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import MarketplacePage from './pages/MarketplacePage';
import FarmerDashboardPage from './pages/FarmerDashboardPage';
import BuyerOrdersPage from './pages/BuyerOrdersPage';
import AuthPage from './pages/AuthPage';

function AppShell() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState('marketplace');
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  if (loading) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        Loading AgroConnect...
      </div>
    );
  }

  return (
    <>
      <Navbar activePage={page} onNavigate={setPage} />
      <main className="container main-content">
        {page === 'marketplace' && (
          <MarketplacePage onNavigate={setPage} showToast={showToast} />
        )}
        {page === 'farmer' && user?.role === 'farmer' && (
          <FarmerDashboardPage showToast={showToast} />
        )}
        {page === 'orders' && user?.role === 'buyer' && (
          <BuyerOrdersPage showToast={showToast} />
        )}
        {page === 'auth' && (
          <AuthPage onSuccess={(nextPage) => setPage(nextPage)} showToast={showToast} />
        )}
      </main>
      <Toast toast={toast} />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
