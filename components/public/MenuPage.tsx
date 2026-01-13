import React, { useState, useMemo } from 'react';
import { MenuItem, CartItem } from '../../types';
import { Search, Info, Plus } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useMenu } from '../../hooks/useMenu';
import { useRestaurant } from '../../hooks/useRestaurant';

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
      return <div className="p-8 text-center text-gray-500">Мәзір жүктелуде...</div>;
  }

  // Get first letter of restaurant name for logo placeholder
  const logoLetter = restaurant?.name?.charAt(0).toUpperCase() || 'R';

  const pageTitle = restaurant?.name 
    ? `${restaurant.name} — Онлайн мәзір | RESTOFLOW` 
    : 'Мәзір жүктелуде... | RESTOFLOW';

  return (
    <>
      <SEO 
        title={pageTitle}
        description={`"${restaurant?.name || 'Мейрамхана'}" — мәзірді қарап, тапсырыс беріңіз. QR мәзір және онлайн төлем.`}
      />
      {/* Header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-20 shadow-sm border-b border-gray-100">
        <div className="px-5 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-orange-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-orange-200 overflow-hidden">
              {restaurant?.logoUrl ? (
                <img src={restaurant.logoUrl} alt={restaurant.name} className="w-full h-full object-cover" />
              ) : (
                logoLetter
              )}
            </div>
            <div>
              <h1 className="font-bold text-gray-900 leading-tight">{restaurant?.name || 'Мейрамхана'}</h1>
              <p className="text-xs text-gray-500 font-medium">Үстел #{tableNumber}</p>
            </div>
          </div>
          <button className="p-2 text-gray-400 hover:bg-gray-50 hover:text-gray-600 rounded-full transition-colors">
            <Info size={20} />
          </button>
        </div>

        {/* Search */}
        <div className="px-5 pb-2">
          <div className="relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Іздеу..." 
              className="w-full bg-gray-50 border border-gray-100 pl-11 pr-4 py-3 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-gray-400"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Categories */}
        <div className="overflow-x-auto pb-4 pt-2 px-5 scrollbar-hide">
          <div className="flex space-x-2.5">
            <button
                onClick={() => setActiveCategory('all')}
                className={`
                  px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200
                  ${activeCategory === 'all' 
                    ? 'bg-slate-900 text-white shadow-md shadow-slate-200 scale-105' 
                    : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'}
                `}
            >
                Барлығы
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`
                  px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200
                  ${activeCategory === cat.id 
                    ? 'bg-slate-900 text-white shadow-md shadow-slate-200 scale-105' 
                    : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'}
                `}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Menu Grid */}
      <main className="flex-1 overflow-y-auto p-5 pb-28 space-y-6">
        {searchQuery && (
            <div className="mb-2">
                <h2 className="text-lg font-bold text-slate-800">Іздеу нәтижесі</h2>
                <p className="text-sm text-gray-500">{filteredItems.length} тағам табылды</p>
            </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <div key={item.id} className="flex gap-4 p-4 bg-white rounded-lg border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-muted relative">
                <img 
                  src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=150&h=150&fit=crop'} 
                  alt={item.name} 
                  className="w-full h-full object-cover"
                />
                {!item.isAvailable && (
                    <div className="absolute inset-0 bg-background/80 flex items-center justify-center backdrop-blur-sm">
                        <span className="text-foreground text-[10px] font-bold px-2 py-1 rounded border border-border bg-white">SOLD OUT</span>
                    </div>
                )}
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-semibold text-foreground text-base leading-tight mb-1">{item.name}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2">{item.description}</p>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className="font-semibold text-lg text-foreground">{formatPrice(item.price)}</span>
                  <Button 
                    size="sm" 
                    className="h-8 px-4 rounded-md text-xs font-medium"
                    disabled={!item.isAvailable}
                    onClick={() => addToCart(item)}
                  >
                    <Plus size={14} className="mr-1" /> Қосу
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {filteredItems.length === 0 && !loading && (
            <div className="text-center py-12 text-gray-400">
                <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search size={24} className="opacity-50" />
                </div>
                <p>Ештеңе табылмады.</p>
            </div>
        )}
      </main>

      {/* Floating Cart Button */}
      {totalCartItems > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 w-[90%] max-w-[400px]">
          <button 
            onClick={openCart}
            className="w-full bg-slate-900 text-white p-4 rounded-2xl shadow-2xl shadow-slate-900/20 flex items-center justify-between hover:bg-slate-800 transition-all active:scale-95"
          >
            <div className="flex items-center space-x-3.5">
              <div className="bg-primary text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ring-2 ring-slate-900">
                {totalCartItems}
              </div>
              <span className="font-semibold tracking-wide">Тапсырыс</span>
            </div>
            <span className="font-bold text-lg">
              {formatPrice(cartTotal)}
            </span>
          </button>
        </div>
      )}
    </>
  );
};