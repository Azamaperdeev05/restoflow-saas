import React, { useState } from 'react';
import { ViewState } from '../../types';
import { LayoutDashboard, ShoppingBag, UtensilsCrossed, Settings, LogOut, Menu as MenuIcon, X, FolderOpen, ExternalLink } from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  onLogout: () => void;
  restaurantSlug?: string | null;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children, currentView, onNavigate, onLogout, restaurantSlug }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'admin-dashboard', label: 'Бақылау тақтасы', icon: LayoutDashboard },
    { id: 'admin-orders', label: 'Тапсырыстар', icon: ShoppingBag },
    { id: 'admin-menu', label: 'Мәзір', icon: UtensilsCrossed },
    { id: 'admin-categories', label: 'Санаттар', icon: FolderOpen },
    { id: 'admin-settings', label: 'Баптаулар', icon: Settings },
  ];

  const publicMenuUrl = restaurantSlug ? `/menu/${restaurantSlug}?table=1` : null;

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b flex items-center justify-between px-4 z-50">
        <h1 className="text-xl font-bold text-primary">RestoFlow</h1>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2">
          {isMobileMenuOpen ? <X /> : <MenuIcon />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-100 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:block
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col">
          <div className="h-16 flex items-center px-6 border-b border-slate-800">
            <h1 className="text-2xl font-bold text-primary">RestoFlow</h1>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id as ViewState);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  currentView === item.id 
                    ? 'bg-primary text-white' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}

            {/* Public Menu Link */}
            {publicMenuUrl && (
              <a
                href={publicMenuUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors mt-4"
              >
                <ExternalLink size={20} />
                <span className="font-medium">Мәзірді қарау</span>
              </a>
            )}
          </nav>

          <div className="p-4 border-t border-slate-800">
            <button 
              onClick={onLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-400 hover:bg-slate-800 transition-colors"
            >
              <LogOut size={20} />
              <span className="font-medium">Шығу</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen pt-16 lg:pt-0">
        <div className="p-6 md:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
      
      {/* Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};