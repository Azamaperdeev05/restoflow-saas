import React from 'react';
import { CartItem } from '../../types';
import { X, Minus, Plus, ChefHat } from 'lucide-react';
import { Button } from '../ui/Button';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  updateQuantity: (itemId: string, delta: number) => void;
  onCheckout: () => void;
  serviceFeePercent?: number; // From restaurant settings
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ 
  isOpen, 
  onClose, 
  cart, 
  updateQuantity,
  onCheckout,
  serviceFeePercent = 10 // Default 10%
}) => {
  const total = cart.reduce((acc, item) => acc + (item.menuItem.price * item.quantity), 0);
  const serviceFee = total * (serviceFeePercent / 100);
  const finalTotal = total + serviceFee;

  // Helper for KZT formatting
  const formatPrice = (price: number) => {
    return price.toLocaleString('ru-RU') + ' ₸';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center sm:items-center">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="relative w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] sm:h-[700px] animate-in slide-in-from-bottom duration-300">
        
        {/* Header */}
        <div className="p-5 border-b flex items-center justify-between bg-white">
          <h2 className="text-xl font-bold flex items-center text-slate-900">
            <ChefHat className="mr-2.5 text-primary" size={24} />
            Сіздің тапсырысыңыз
          </h2>
          <button onClick={onClose} className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} className="text-gray-600" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center">
                <ShoppingBagIcon size={32} className="opacity-30" />
              </div>
              <p className="font-medium">Себетіңіз бос</p>
              <Button variant="outline" onClick={onClose} className="rounded-full px-6">Мәзірді қарау</Button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex gap-4">
                <div className="w-20 h-20 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0 border border-gray-100">
                  {item.menuItem.imageUrl ? (
                    <img src={item.menuItem.imageUrl} alt={item.menuItem.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-2xl">🍽️</div>
                  )}
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-semibold text-slate-900 text-sm leading-snug pr-2">{item.menuItem.name}</h3>
                    <span className="font-bold text-sm text-slate-900">{formatPrice(item.menuItem.price * item.quantity)}</span>
                  </div>
                  <p className="text-xs text-gray-500 truncate mb-2">{item.menuItem.description}</p>
                  
                  <div className="flex justify-between items-center">
                    <div className="flex items-center bg-gray-50 rounded-lg p-0.5 border border-gray-100">
                      <button 
                        className="w-7 h-7 flex items-center justify-center rounded-md bg-white shadow-sm text-gray-600 hover:text-primary active:scale-95 transition-all"
                        onClick={() => updateQuantity(item.id, -1)}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-sm font-semibold w-8 text-center text-slate-900">{item.quantity}</span>
                      <button 
                        className="w-7 h-7 flex items-center justify-center rounded-md bg-white shadow-sm text-gray-600 hover:text-primary active:scale-95 transition-all"
                        onClick={() => updateQuantity(item.id, 1)}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t bg-gray-50/50 space-y-4 pb-8">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Тауарлар құны</span>
                <span className="font-medium">{formatPrice(total)}</span>
              </div>
              {serviceFeePercent > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>Қызмет көрсету ({serviceFeePercent}%)</span>
                  <span className="font-medium">{formatPrice(serviceFee)}</span>
                </div>
              )}
              <div className="border-t border-dashed border-gray-300 my-2"></div>
              <div className="flex justify-between items-end">
                <span className="font-bold text-lg text-slate-900">Жалпы</span>
                <span className="font-bold text-2xl text-primary">{formatPrice(finalTotal)}</span>
              </div>
            </div>
            
            <Button 
              className="w-full h-14 text-lg font-bold shadow-xl shadow-primary/20 rounded-xl" 
              onClick={onCheckout}
            >
              Тапсырыс беру • {formatPrice(finalTotal)}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper icon
const ShoppingBagIcon = ({ size, className }: { size: number, className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
  </svg>
);