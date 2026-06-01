import React, { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useParams, useLocation } from 'react-router-dom';
import { PublicLayout } from './components/layout/PublicLayout';
import { MenuPage } from './components/public/MenuPage';
import { CartDrawer } from './components/public/CartDrawer';
import { SystemHealth } from './components/admin/SystemHealth';
import { UpgradeRequests } from './components/superadmin/UpgradeRequests';

import { useToast } from './components/ui/Toast';
import { MenuItem, CartItem, ViewState } from './types';
import { useAuth } from './contexts/AuthContext';
import { useOrders } from './hooks/useOrders';
import { useRestaurant } from './hooks/useRestaurant';
import { db } from './lib/firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { OnboardingProvider } from './hooks/useOnboarding';

// Lazy load Admin components
const AdminLayout = lazy(() => import('./components/layout/AdminLayout').then(m => ({ default: m.AdminLayout })));
const Dashboard = lazy(() => import('./components/admin/Dashboard').then(m => ({ default: m.Dashboard })));
const Orders = lazy(() => import('./components/admin/Orders').then(m => ({ default: m.Orders })));
const MenuManager = lazy(() => import('./components/admin/MenuManager').then(m => ({ default: m.MenuManager })));
const Categories = lazy(() => import('./components/admin/Categories').then(m => ({ default: m.Categories })));
const Settings = lazy(() => import('./components/admin/Settings').then(m => ({ default: m.Settings })));
const LoginPage = lazy(() => import('./components/admin/LoginPage').then(m => ({ default: m.LoginPage })));
const OnboardingWizard = lazy(() => import('./components/admin/OnboardingWizard').then(m => ({ default: m.OnboardingWizard })));
const QRGenerator = lazy(() => import('./components/admin/QRGenerator').then(m => ({ default: m.default })));
const TermsPage = lazy(() => import('./components/legal/TermsPage').then(m => ({ default: m.TermsPage })));
const PrivacyPage = lazy(() => import('./components/legal/PrivacyPage').then(m => ({ default: m.PrivacyPage })));

// --- PUBLIC MENU WRAPPER ---
const PublicMenuRoute = ({ cart, addToCart, openCart, updateQuantity, clearCart, isCartOpen, setIsCartOpen }: any) => {
  const { slug } = useParams();
  const location = useLocation();
  const table = new URLSearchParams(location.search).get('table') || '1';
  const { restaurant: publicRestaurant } = useRestaurant(slug);

  return (
    <PublicLayout>
      <MenuPage 
        cart={cart}
        addToCart={addToCart}
        openCart={openCart}
        tableNumber={table}
        restaurantSlug={slug}
      />
      <CartDrawer 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        updateQuantity={updateQuantity}
        onCheckout={clearCart}
        serviceFeePercent={publicRestaurant?.service_fee ?? 10}
      />
    </PublicLayout>
  );
};

// --- ADMIN WRAPPER ---
const AdminRoute = ({ handleLogout, restaurantSlug, hasRestaurant, setHasRestaurant, setRestaurantSlug }: any) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const AdminFallback = (
    <div className="h-screen w-full flex items-center justify-center bg-gray-50">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!user) return <Navigate to="/login" replace />;
  if (hasRestaurant === false) {
    return (
      <Suspense fallback={AdminFallback}>
        <OnboardingWizard 
          userId={user.id}
          onComplete={() => {
            setHasRestaurant(true);
            navigate('/admin');
          }}
        />
      </Suspense>
    );
  }

  if (hasRestaurant === null) return AdminFallback;

  // Map path to ViewState for AdminLayout active state
  const path = location.pathname;
  let currentView: ViewState = 'admin-dashboard';
  if (path.includes('/orders')) currentView = 'admin-orders';
  else if (path.includes('/menu')) currentView = 'admin-menu';
  else if (path.includes('/categories')) currentView = 'admin-categories';
  else if (path.includes('/qr')) currentView = 'admin-qr';
  else if (path.includes('/settings')) currentView = 'admin-settings';
  else if (path.includes('/health')) currentView = 'admin-health';
  else if (path.includes('/upgrades')) currentView = 'admin-upgrades';

  return (
    <Suspense fallback={AdminFallback}>
      <OnboardingProvider>
        <AdminLayout 
          currentView={currentView} 
          onNavigate={(view) => {
            const pathMap: Record<string, string> = {
              'admin-dashboard': '/admin',
              'admin-orders': '/admin/orders',
              'admin-menu': '/admin/menu',
              'admin-categories': '/admin/categories',
              'admin-qr': '/admin/qr',
              'admin-settings': '/admin/settings',
              'admin-health': '/admin/health',
              'admin-upgrades': '/admin/upgrades'
            };
            navigate(pathMap[view] || '/admin');
          }}
          onLogout={handleLogout}
          restaurantSlug={restaurantSlug}
        >
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="orders" element={<Orders />} />
            <Route path="menu" element={<MenuManager />} />
            <Route path="categories" element={<Categories />} />
            <Route path="qr" element={<QRGenerator slug={restaurantSlug || ''} />} />
            <Route path="settings" element={<Settings />} />
            <Route path="health" element={<SystemHealth />} />
            <Route path="upgrades" element={<UpgradeRequests />} />
          </Routes>
        </AdminLayout>
      </OnboardingProvider>
    </Suspense>
  );
};

export default function App() {
  const { user, loading: authLoading, signOut, isPlaceholderKey } = useAuth();
  const toast = useToast();

  const [hasRestaurant, setHasRestaurant] = useState<boolean | null>(null);
  const [restaurantSlug, setRestaurantSlug] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Get slug from potential URL for order creation
  const currentPath = window.location.pathname;
  const urlSlug = currentPath.startsWith('/menu/') ? currentPath.split('/')[2] : undefined;
  const { createOrder } = useOrders(false, urlSlug);

  useEffect(() => {
    const checkRestaurant = async () => {
      if (user) {
        const q = query(collection(db, 'restaurants'), where('ownerId', '==', user.id), limit(1));
        const snap = await getDocs(q);
        
        const hasData = !snap.empty;
        setHasRestaurant(hasData);
        if (hasData) {
          const data = snap.docs[0].data();
          if (data.slug) setRestaurantSlug(data.slug);
        }
      } else {
        setHasRestaurant(null);
        setRestaurantSlug(null);
      }
    };
    checkRestaurant();
  }, [user]);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItem.id === item.id);
      if (existing) return prev.map(i => i.menuItem.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { id: Math.random().toString(36).substr(2, 9), menuItem: item, quantity: 1 }];
    });
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => prev.map(item => item.id === itemId ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item).filter(item => item.quantity > 0));
  };

  const clearCart = async () => {
    if (cart.length === 0) return;
    try {
      const total = cart.reduce((acc, item) => acc + (Number(item.menuItem.price) * Number(item.quantity)), 0);
      if (total <= 0) return toast.error('Себетте тауар жоқ.');
      
      const params = new URLSearchParams(window.location.search);
      const table = params.get('table') || '1';

      await createOrder(cart, table, total);
      setCart([]);
      setIsCartOpen(false);
      toast.success('Тапсырыс қабылданды!');
    } catch (e: any) {
      toast.error(e?.message || 'Қате!');
    }
  };

  if (authLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <img src="/logo.png" alt="RestoFlow" className="h-8 w-auto opacity-80" />
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      {isPlaceholderKey && (
        <div className="fixed top-0 left-0 right-0 bg-gradient-to-r from-red-600 to-amber-600 text-white px-4 py-2.5 text-center text-sm font-semibold z-[9999] shadow-md flex items-center justify-center gap-2">
          <span>⚠️ <b>Demo Mode:</b> Please configure your actual Firebase credentials in the <code>.env</code> file to connect your database.</span>
        </div>
      )}
      <Routes>
        {/* Public Landing / Login */}
        <Route path="/" element={user ? <Navigate to="/admin" replace /> : <Suspense fallback={<div className="h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>}><LoginPage /></Suspense>} />
        <Route path="/login" element={user ? <Navigate to="/admin" replace /> : <Suspense fallback={<div className="h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>}><LoginPage /></Suspense>} />

        {/* Legal Pages */}
        <Route path="/terms" element={<Suspense fallback={<div className="h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>}><TermsPage /></Suspense>} />
        <Route path="/privacy" element={<Suspense fallback={<div className="h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>}><PrivacyPage /></Suspense>} />

        {/* Public Menu */}
        <Route path="/menu/:slug" element={
          <PublicMenuRoute 
            cart={cart} 
            addToCart={addToCart} 
            openCart={() => setIsCartOpen(true)}
            updateQuantity={updateQuantity}
            clearCart={clearCart}
            isCartOpen={isCartOpen}
            setIsCartOpen={setIsCartOpen}
          />
        } />

        {/* Admin Section */}
        <Route path="/admin/*" element={
          <AdminRoute 
            handleLogout={async () => { await signOut(); }}
            restaurantSlug={restaurantSlug}
            hasRestaurant={hasRestaurant}
            setHasRestaurant={setHasRestaurant}
            setRestaurantSlug={setRestaurantSlug}
          />
        } />

        {/* Catch All */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}