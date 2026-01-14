import React, { useState, useMemo } from 'react';
import { MenuItem, CartItem } from '../../types';
import { Search, Info, Plus, Bell, Clock, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useMenu } from '../../hooks/useMenu';
import { useRestaurant } from '../../hooks/useRestaurant';
import { useGuestTracking, orderStatusLabels, orderStatusColors } from '../../hooks/useGuestTracking';

import { SEO } from '../ui/SEO';

interface MenuPageProps {
  cart: CartItem[];
  addToCart: (item: MenuItem) => void;
  openCart: () => void;
  tableNumber: string;
  restaurantSlug?: string;
}

export const MenuPage: React.FC<MenuPageProps> = ({ cart, addToCart, openCart, tableNumber, restaurantSlug }) => {
  const { items: menuItems, categories, loading } = useMenu(restaurantSlug);
  const { restaurant } = useRestaurant(restaurantSlug);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showWaiterModal, setShowWaiterModal] = useState(false);
  const [waiterCallLoading, setWaiterCallLoading] = useState(false);
  
  // Guest tracking - saves device ID and tracks orders
  const { 
    currentOrder, 
    activeWaiterCall, 
    callWaiter, 
    cancelWaiterCall 
  } = useGuestTracking(restaurant?.id, tableNumber);

  // Handle waiter call
  const handleCallWaiter = async () => {
    if (activeWaiterCall) {
      await cancelWaiterCall();
    } else {
      setWaiterCallLoading(true);
      await callWaiter();
      setWaiterCallLoading(false);
      setShowWaiterModal(true);
      setTimeout(() => setShowWaiterModal(false), 3000);
    }
  };
  
  const filteredItems = useMemo(() => {
    let items = menuItems;
    
    if (activeCategory !== 'all') { 
       items = items.filter(item => item.categoryId === activeCategory);
    } 

    if (searchQuery) {
      items = menuItems.filter(item => 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        item.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return items;
  }, [activeCategory, searchQuery, menuItems]);

  const totalCartItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + (item.menuItem.price * item.quantity), 0);

  const formatPrice = (price: number) => {
    return price.toLocaleString('ru-RU') + ' ₸';
  };

  if (loading) {
    // Skeleton loader for perceived instant load
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-4">
          {/* Skeleton header */}
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gray-200 rounded-xl animate-pulse" />
            <div className="space-y-2">
              <div className="h-5 w-32 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-20 bg-gray-100 rounded animate-pulse" />
            </div>
          </div>
          {/* Skeleton categories */}
          <div className="flex space-x-2 mb-6 overflow-hidden">
            {[1,2,3,4].map(i => (
              <div key={i} className="h-10 w-24 bg-gray-100 rounded-xl animate-pulse flex-shrink-0" />
            ))}
          </div>
          {/* Skeleton cards */}
          <div className="space-y-4">
            {[1,2,3].map(i => (
              <div key={i} className="flex gap-4 p-4 bg-white rounded-xl border animate-pulse">
                <div className="w-24 h-24 sm:w-28 sm:h-28 bg-gray-200 rounded-lg flex-shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="h-5 w-3/4 bg-gray-200 rounded" />
                  <div className="h-3 w-full bg-gray-100 rounded" />
                  <div className="h-8 w-24 bg-gray-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Get first letter of restaurant name for logo placeholder
  const logoLetter = restaurant?.name?.charAt(0).toUpperCase() || 'R';

  const pageTitle = restaurant?.name 
    ? `${restaurant.name} — Онлайн мәзір | RESTOFLOW` 
    : 'Мәзір жүктелуде... | RESTOFLOW';

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <SEO 
        title={pageTitle}
        description={`"${restaurant?.name || 'Мейрамхана'}" — мәзірді қарап, тапсырыс беріңіз. QR мәзір және онлайн төлем.`}
      />
      
      {/* Header - Sticky, max-width centered */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-20 shadow-sm border-b border-gray-100">
        <div className="max-w-3xl mx-auto">
          <div className="px-4 sm:px-6 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 bg-gradient-to-br from-primary to-orange-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-orange-200 overflow-hidden flex-shrink-0">
                {restaurant?.logoUrl ? (
                  <img src={restaurant.logoUrl} alt={restaurant.name} className="w-full h-full object-cover mix-blend-multiply" />
                ) : (
                  logoLetter
                )}
              </div>
              <div className="min-w-0">
                <h1 className="font-bold text-gray-900 leading-tight text-base sm:text-lg truncate">{restaurant?.name || 'Мейрамхана'}</h1>
                <p className="text-xs sm:text-sm text-gray-500 font-medium">Үстел #{tableNumber}</p>
              </div>
            </div>
            
            {/* Call Waiter Button */}
            <button 
              onClick={handleCallWaiter}
              disabled={waiterCallLoading}
              className={`relative p-2.5 rounded-full transition-all flex-shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center ${
                activeWaiterCall 
                  ? 'bg-orange-500 text-white animate-pulse' 
                  : 'text-gray-600 hover:bg-orange-50 hover:text-orange-500'
              }`}
            >
              <Bell size={20} />
              {activeWaiterCall && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />
              )}
            </button>
          </div>

          {/* Order Status Bar - shows when there's an active order */}
          {currentOrder && (
            <div className="px-4 sm:px-6 pb-2">
              <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${orderStatusColors[currentOrder.status] || 'bg-gray-100 text-gray-600'}`}>
                {currentOrder.status === 'pending' && <Clock size={16} />}
                {currentOrder.status === 'ready' && <CheckCircle size={16} className="text-green-600" />}
                <span>Тапсырыс: {orderStatusLabels[currentOrder.status] || currentOrder.status}</span>
              </div>
            </div>
          )}

          {/* Search */}
          <div className="px-4 sm:px-6 pb-3">
            <div className="relative group">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Тағамды іздеу..." 
                className="w-full bg-gray-50 border border-gray-100 pl-11 pr-4 py-3 sm:py-3.5 rounded-xl text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-gray-400"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Categories - Horizontal scroll */}
          <div className="overflow-x-auto pb-3 pt-1 px-4 sm:px-6 scrollbar-hide">
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveCategory('all')}
                className={`
                  px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 min-h-[44px]
                  ${activeCategory === 'all' 
                    ? 'bg-slate-900 text-white shadow-md' 
                    : 'bg-white text-gray-600 border border-gray-200 active:bg-gray-100'}
                `}
              >
                Барлығы
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`
                    px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 min-h-[44px]
                    ${activeCategory === cat.id 
                      ? 'bg-slate-900 text-white shadow-md' 
                      : 'bg-white text-gray-600 border border-gray-200 active:bg-gray-100'}
                  `}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Menu Grid - Centered container */}
      <main className="flex-1 overflow-y-auto pb-32">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
          {searchQuery && (
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-800">Іздеу нәтижесі</h2>
              <p className="text-sm text-gray-500">{filteredItems.length} тағам табылды</p>
            </div>
          )}

          {/* Responsive grid: 1 col mobile, 2 col tablet+ */}
          <div className="space-y-3 sm:space-y-4">
            {filteredItems.map((item) => (
              <div 
                key={item.id} 
                className="flex gap-3 sm:gap-4 p-3 sm:p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
              >
                {/* Image - Responsive sizes */}
                <div className="w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 relative">
                  <img 
                    src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop'} 
                    alt={item.name} 
                    className="w-full h-full object-cover mix-blend-multiply"
                    loading="lazy"
                  />
                  {!item.isAvailable && (
                    <div className="absolute inset-0 bg-white/80 flex items-center justify-center backdrop-blur-sm">
                      <span className="text-gray-700 text-xs font-bold px-2 py-1 rounded border border-gray-200 bg-white">SOLD OUT</span>
                    </div>
                  )}
                </div>
                
                {/* Content */}
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-base sm:text-lg leading-tight mb-1 line-clamp-1">{item.name}</h3>
                    <p className="text-xs sm:text-sm text-gray-500 line-clamp-2">{item.description}</p>
                  </div>
                  <div className="flex items-center justify-between mt-2 sm:mt-3 gap-2">
                    <span className="font-bold text-lg sm:text-xl text-gray-900">{formatPrice(item.price)}</span>
                    <Button 
                      size="sm" 
                      className="h-10 sm:h-11 px-4 sm:px-5 rounded-lg text-sm font-semibold min-w-[80px]"
                      disabled={!item.isAvailable}
                      onClick={() => addToCart(item)}
                    >
                      <Plus size={16} className="mr-1" /> Қосу
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {filteredItems.length === 0 && !loading && (
            <div className="text-center py-16 text-gray-400">
              <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search size={28} className="opacity-40" />
              </div>
              <p className="text-base">Тағам табылмады.</p>
            </div>
          )}
        </div>
      </main>

      {/* Waiter Call Confirmation Modal */}
      {showWaiterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowWaiterModal(false)} />
          <div className="relative bg-white rounded-2xl p-6 shadow-2xl text-center max-w-xs w-full animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell size={32} className="text-orange-500" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Даяшы шақырылды!</h3>
            <p className="text-gray-500 text-sm">Даяшы сіздің үстеліңізге тез арада келеді</p>
          </div>
        </div>
      )}

      {/* Floating Cart Button - Safe area spacing */}
      {totalCartItems > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 p-4 pb-6 sm:pb-8 bg-gradient-to-t from-gray-50 via-gray-50/80 to-transparent">
          <div className="max-w-md mx-auto">
            <button 
              onClick={openCart}
              className="w-full bg-slate-900 text-white p-4 sm:p-5 rounded-2xl shadow-2xl shadow-slate-900/30 flex items-center justify-between hover:bg-slate-800 transition-all active:scale-[0.98] min-h-[56px]"
            >
              <div className="flex items-center space-x-3">
                <div className="bg-primary text-white text-sm font-bold w-7 h-7 rounded-full flex items-center justify-center ring-2 ring-slate-900">
                  {totalCartItems}
                </div>
                <span className="font-semibold text-base">Тапсырыс</span>
              </div>
              <span className="font-bold text-lg sm:text-xl">
                {formatPrice(cartTotal)}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};