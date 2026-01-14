import React, { useState, useEffect, lazy, Suspense } from 'react';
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
import { supabase } from './lib/supabase';
import { OnboardingProvider } from './hooks/useOnboarding';

// Lazy load Admin components - only downloaded when admin route is accessed
const AdminLayout = lazy(() => import('./components/layout/AdminLayout').then(m => ({ default: m.AdminLayout })));
const Dashboard = lazy(() => import('./components/admin/Dashboard').then(m => ({ default: m.Dashboard })));
const Orders = lazy(() => import('./components/admin/Orders').then(m => ({ default: m.Orders })));
const MenuManager = lazy(() => import('./components/admin/MenuManager').then(m => ({ default: m.MenuManager })));
const Categories = lazy(() => import('./components/admin/Categories').then(m => ({ default: m.Categories })));
const Settings = lazy(() => import('./components/admin/Settings').then(m => ({ default: m.Settings })));
const LoginPage = lazy(() => import('./components/admin/LoginPage').then(m => ({ default: m.LoginPage })));
const OnboardingWizard = lazy(() => import('./components/admin/OnboardingWizard').then(m => ({ default: m.OnboardingWizard })));
const QRGenerator = lazy(() => import('./components/admin/QRGenerator').then(m => ({ default: m.default })));

// Route types
type AppRoute = 'login' | 'admin' | 'menu' | 'onboarding';

// Helper to parse current route from URL
function parseRoute(): { route: AppRoute; slug?: string; table?: string } {
  const path = window.location.pathname;
  const params = new URLSearchParams(window.location.search);
  
  // /menu/slug?table=X
  if (path.startsWith('/menu/')) {
    const slug = path.replace('/menu/', '').split('/')[0];
    return { route: 'menu', slug, table: params.get('table') || '1' };
  }
  
  // /menu without slug - invalid
  if (path === '/menu') {
    return { route: 'login' };
  }
  
  // /admin/* routes
  if (path.startsWith('/admin')) {
    return { route: 'admin' };
  }
  
  // /login explicit
  if (path === '/login') {
    return { route: 'login' };
  }
  
  // Root / - redirect based on auth
  return { route: 'login' };
}

export default function App() {
  // Parse route
  const [routeInfo, setRouteInfo] = useState(parseRoute);
  const [currentView, setCurrentView] = useState<ViewState>('admin-dashboard');
  
  // Auth State
  const { user, loading: authLoading, signOut } = useAuth();
  const toast = useToast();

  // Onboarding state
  const [hasRestaurant, setHasRestaurant] = useState<boolean | null>(null);
  const [restaurantSlug, setRestaurantSlug] = useState<string | null>(null);

  // Orders Hook (only for menu) - pass slug for public menu
  const { createOrder } = useOrders(false, routeInfo.slug);

  // Restaurant data for public menu (service fee)
  const { restaurant: publicRestaurant } = useRestaurant(routeInfo.slug);

  // Cart State (for public menu)
  const [tableNumber, setTableNumber] = useState<string>('1');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Handle browser navigation
  useEffect(() => {
    const handlePopState = () => {
      setRouteInfo(parseRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Set table number from route
  useEffect(() => {
    if (routeInfo.table) {
      setTableNumber(routeInfo.table);
    }
  }, [routeInfo.table]);

  // Check if user has a restaurant
  useEffect(() => {
    const checkRestaurant = async () => {
      if (user) {
        const { data } = await supabase
          .from('restaurants')
          .select('id, slug')
          .eq('owner_id', user.id)
          .single();
        
        setHasRestaurant(!!data);
        if (data?.slug) {
          setRestaurantSlug(data.slug);
        }
      } else {
        setHasRestaurant(null);
        setRestaurantSlug(null);
      }
    };

    checkRestaurant();
  }, [user]);

  // No artificial delay - render immediately when ready

  // Navigate helper
  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setRouteInfo(parseRoute());
  };

  // Cart functions
  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItem.id === item.id);
      if (existing) {
        return prev.map(i => i.menuItem.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { id: Math.random().toString(36).substr(2, 9), menuItem: item, quantity: 1 }];
    });
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === itemId) {
        return { ...item, quantity: Math.max(0, item.quantity + delta) };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const clearCart = async () => {
    if (cart.length === 0) return;
    
    try {
      // Calculate total with proper number handling
      const total = cart.reduce((acc, item) => {
        const price = Number(item.menuItem.price) || 0;
        const qty = Number(item.quantity) || 0;
        return acc + (price * qty);
      }, 0);

      // Validate before sending
      if (total <= 0) {
        toast.error('Себетте тауар жоқ немесе баға дұрыс емес.');
        return;
      }

      await createOrder(cart, tableNumber, total);
      setCart([]);
      setIsCartOpen(false);
      toast.success('Тапсырыс қабылданды! Асхана дайындауды бастады.');
    } catch (e: any) {
      console.error('Order submission error:', e);
      // Show specific error message if available
      const errorMessage = e?.message || 'Қате! Тапсырысты жіберу мүмкін болмады.';
      toast.error(errorMessage);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  // Onboarding complete handler  
  const handleOnboardingComplete = () => {
    setHasRestaurant(true);
    navigate('/admin');
  };

  // Loading state - only wait for auth, not artificial delay
  if (authLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <img 
            src="/logo.png" 
            alt="RestoFlow" 
            className="h-8 w-auto object-contain opacity-80"
          />
        </div>
      </div>
    );
  }

  // ========================================
  // ROUTING LOGIC
  // ========================================

  // 1. PUBLIC MENU ROUTE - /menu/slug?table=X
  // Accessible WITHOUT authentication
  if (routeInfo.route === 'menu' && routeInfo.slug) {
    return (
      <PublicLayout>
        <MenuPage 
          cart={cart}
          addToCart={addToCart}
          openCart={() => setIsCartOpen(true)}
          tableNumber={tableNumber}
          restaurantSlug={routeInfo.slug}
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
  }

  // 2. ADMIN ROUTES - /admin/*
  // Requires authentication
  if (routeInfo.route === 'admin') {
    // Suspense fallback for lazy loaded components
    const AdminFallback = (
      <div className="h-screen w-full flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

    // Not logged in -> redirect to login
    if (!user) {
      return <Suspense fallback={AdminFallback}><LoginPage /></Suspense>;
    }

    // User logged in but no restaurant -> show onboarding
    if (hasRestaurant === false) {
      return (
        <Suspense fallback={AdminFallback}>
          <OnboardingWizard 
            userId={user.id}
            onComplete={handleOnboardingComplete}
          />
        </Suspense>
      );
    }

    // Still checking restaurant
    if (hasRestaurant === null) {
      return AdminFallback;
    }

    // Render admin content
    const renderAdminContent = () => {
      switch (currentView) {
        case 'admin-dashboard': return <Dashboard />;
        case 'admin-orders': return <Orders />;
        case 'admin-menu': return <MenuManager />;
        case 'admin-categories': return <Categories />;
        case 'admin-settings': return <Settings />;
        case 'admin-health': return <SystemHealth />;
        case 'admin-upgrades': return <UpgradeRequests />;
        case 'admin-qr': return <QRGenerator slug={restaurantSlug || ''} />;
        default: return <Dashboard />;
      }

    };

    return (
      <Suspense fallback={AdminFallback}>
        <OnboardingProvider>
          <AdminLayout 
            currentView={currentView} 
            onNavigate={setCurrentView}
            onLogout={handleLogout}
            restaurantSlug={restaurantSlug}
          >
            {renderAdminContent()}
          </AdminLayout>
        </OnboardingProvider>
      </Suspense>
    );
  }

  // 3. LOGIN ROUTE - / or /login
  // Default entry point
  if (user) {
    // Already logged in -> go to admin
    navigate('/admin');
    return null;
  }

  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>}>
      <LoginPage />
    </Suspense>
  );
}