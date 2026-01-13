import React, { useState, useEffect } from 'react';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminLayout } from './components/layout/AdminLayout';
import { MenuPage } from './components/public/MenuPage';
import { CartDrawer } from './components/public/CartDrawer';
import { Dashboard } from './components/admin/Dashboard';
import { Orders } from './components/admin/Orders';
import { MenuManager } from './components/admin/MenuManager';
import { Categories } from './components/admin/Categories';
import { Settings } from './components/admin/Settings';
import { LoginPage } from './components/admin/LoginPage';
import { OnboardingWizard } from './components/admin/OnboardingWizard';
import { useToast } from './components/ui/Toast';
import { MenuItem, CartItem, ViewState } from './types';
import { useAuth } from './contexts/AuthContext';
import { useOrders } from './hooks/useOrders';
import { useRestaurant } from './hooks/useRestaurant';
import { supabase } from './lib/supabase';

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
  const [isLoading, setIsLoading] = useState(true);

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

  // Initial loader
  useEffect(() => {
    setTimeout(() => setIsLoading(false), 500);
  }, []);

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
      const total = cart.reduce((acc, item) => acc + (item.menuItem.price * item.quantity), 0);
      

      
      await createOrder(cart, tableNumber, total);
      setCart([]);
      setIsCartOpen(false);
      toast.success('Тапсырыс қабылданды! Асхана дайындауды бастады.');
    } catch (e) {
      console.error(e);
      toast.error('Қате! Тапсырысты жіберу мүмкін болмады.');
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

  // Loading state
  if (isLoading || authLoading) {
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
    // Not logged in -> redirect to login
    if (!user) {
      return <LoginPage />;
    }

    // User logged in but no restaurant -> show onboarding
    if (hasRestaurant === false) {
      return (
        <OnboardingWizard 
          userId={user.id}
          onComplete={handleOnboardingComplete}
        />
      );
    }

    // Still checking restaurant
    if (hasRestaurant === null) {
      return (
        <div className="h-screen w-full flex items-center justify-center bg-gray-50">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      );
    }

    // Render admin content
    const renderAdminContent = () => {
      switch (currentView) {
        case 'admin-dashboard': return <Dashboard />;
        case 'admin-orders': return <Orders />;
        case 'admin-menu': return <MenuManager />;
        case 'admin-categories': return <Categories />;
        case 'admin-settings': return <Settings />;
        default: return <Dashboard />;
      }
    };

    return (
      <AdminLayout 
        currentView={currentView} 
        onNavigate={setCurrentView}
        onLogout={handleLogout}
        restaurantSlug={restaurantSlug}
      >
        {renderAdminContent()}
      </AdminLayout>
    );
  }

  // 3. LOGIN ROUTE - / or /login
  // Default entry point
  if (user) {
    // Already logged in -> go to admin
    navigate('/admin');
    return null;
  }

  return <LoginPage />;
}