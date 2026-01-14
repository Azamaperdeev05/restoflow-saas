import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ViewState } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Menu as MenuIcon, X, LayoutDashboard, ShoppingBag, UtensilsCrossed, Settings, LogOut, FolderOpen, ExternalLink, HelpCircle, Activity, Crown, QrCode
} from 'lucide-react';

import { useOnboarding } from '../../hooks/useOnboarding';
import { OnboardingIntroModal } from '../ui/OnboardingIntroModal';
import { OnboardingTour } from '../ui/OnboardingTour';

interface AdminLayoutProps {
  children: React.ReactNode;
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  onLogout: () => void;
  restaurantSlug?: string | null;
}

// Map nav item IDs to tour target IDs
const tourTargetMap: Record<string, string> = {
  'admin-dashboard': 'dashboard',
  'admin-orders': 'orders',
  'admin-menu': 'menu',
  'admin-categories': 'categories',
  'admin-settings': 'settings',
};

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children, currentView, onNavigate, onLogout, restaurantSlug }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const {
    state: onboardingState,
    currentStep,
    steps,
    showIntroModal,
    startTour,
    skipOnboarding,
    nextStep,
    prevStep,
    exitTour,
    completeTour,
    resetOnboarding
  } = useOnboarding();
  const { user } = useAuth();
  const isAdmin = user?.email === 'azamaperdeev05@gmail.com' || user?.email === 'admin@restoflow.com';

  const navItems = [
    { id: 'admin-dashboard', label: 'Бақылау тақтасы', icon: LayoutDashboard, path: '/admin', tourId: 'dashboard-link' },
    { id: 'admin-orders', label: 'Тапсырыстар', icon: ShoppingBag, path: '/admin/orders', tourId: 'orders-link' },
    { id: 'admin-menu', label: 'Мәзір', icon: UtensilsCrossed, path: '/admin/menu', tourId: 'menu-link' },
    { id: 'admin-categories', label: 'Санаттар', icon: FolderOpen, path: '/admin/categories', tourId: 'categories-link' },
    { id: 'admin-qr', label: 'QR код', icon: QrCode, path: '/admin/qr', tourId: 'qr-link' },
    { id: 'admin-settings', label: 'Баптаулар', icon: Settings, path: '/admin/settings', tourId: 'settings-link' },
    { id: 'admin-health', label: 'Жүйе жағдайы', icon: Activity, path: '/admin/health', tourId: 'health-link' },
    ...(isAdmin ? [{ id: 'admin-upgrades', label: 'Requests (Super)', icon: Crown, path: '/admin/upgrades', tourId: 'upgrades-link' }] : []),
  ];


  const publicMenuUrl = restaurantSlug ? `/menu/${restaurantSlug}?table=1` : null;

  const isOnboardingActive = onboardingState === 'in_progress';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100/50 flex">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-4 z-50 shadow-sm">
        <img 
          src="/logo.png" 
          alt="RESTOFLOW" 
          className="h-8 w-auto object-contain"
        />
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
          className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
        >
          {isMobileMenuOpen ? <X size={20} /> : <MenuIcon size={20} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-gray-100 transform transition-all duration-300 ease-out lg:translate-x-0 lg:static lg:block shadow-xl lg:shadow-sm
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="h-16 flex items-center px-6 border-b border-gray-100">
            <img 
              src="/logo.png" 
              alt="RESTOFLOW" 
              className="h-8 w-auto object-contain"
            />
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Басқару</p>
            {navItems.map((item) => (
              <NavLink
                key={item.id}
                to={item.path}
                data-tour={item.tourId}
                onClick={() => setIsMobileMenuOpen(false)}
                end={item.path === '/admin'}
                className={({ isActive }) => `
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 
                  ${isActive 
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-200/50' 
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}
                `}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </NavLink>
            ))}

            {/* Public Menu Link */}
            {publicMenuUrl && (
              <div className="pt-4 mt-4 border-t border-gray-100">
                <a
                  href={publicMenuUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-tour="public-link"
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-600 transition-all duration-200"
                >
                  <ExternalLink size={20} />
                  <span>Мәзірді қарау</span>
                </a>
              </div>
            )}
          </nav>

          {/* Footer with logout and help */}
          <div className="p-4 border-t border-gray-100 space-y-1 bg-gray-50/50">
            {/* Manual restart onboarding button */}
            {(onboardingState === 'completed' || onboardingState === 'skipped') && (
              <button 
                onClick={resetOnboarding}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-500 hover:bg-purple-50 hover:text-purple-600 transition-all duration-200"
              >
                <HelpCircle size={20} />
                <span>Платформамен танысу</span>
              </button>
            )}
            
            <button 
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
            >
              <LogOut size={20} />
              <span>Шығу</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen pt-16 lg:pt-0">
        <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
      
      {/* Overlay for mobile menu */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-30 lg:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Onboarding Intro Modal */}
      <OnboardingIntroModal
        isOpen={showIntroModal}
        onStart={startTour}
        onSkip={skipOnboarding}
      />

      {/* Onboarding Tour */}
      <OnboardingTour
        steps={steps}
        currentStep={currentStep}
        isActive={isOnboardingActive}
        onNext={nextStep}
        onPrev={prevStep}
        onExit={exitTour}
        onComplete={completeTour}
      />
    </div>
  );
};