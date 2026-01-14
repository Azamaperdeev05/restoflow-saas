import React, { useState } from 'react';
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
    { id: 'admin-dashboard', label: 'Бақылау тақтасы', icon: LayoutDashboard },
    { id: 'admin-orders', label: 'Тапсырыстар', icon: ShoppingBag },
    { id: 'admin-menu', label: 'Мәзір', icon: UtensilsCrossed },
    { id: 'admin-categories', label: 'Санаттар', icon: FolderOpen },
    { id: 'admin-qr', label: 'QR код', icon: QrCode },
    { id: 'admin-settings', label: 'Баптаулар', icon: Settings },
    { id: 'admin-health', label: 'Жүйе жағдайы', icon: Activity },
    ...(isAdmin ? [{ id: 'admin-upgrades', label: 'Requests (Super)', icon: Crown }] : []),
  ];


  const publicMenuUrl = restaurantSlug ? `/menu/${restaurantSlug}?table=1` : null;

  const isOnboardingActive = onboardingState === 'in_progress';

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b flex items-center justify-between px-4 z-50">
        <img 
          src="/logo.png" 
          alt="RestoFlow" 
          className="h-8 w-auto object-contain"
        />
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2">
          {isMobileMenuOpen ? <X /> : <MenuIcon />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-border text-foreground transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:block
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col">
          <div className="h-16 flex items-center px-6 border-b border-border">
            <img 
              src="/logo.png" 
              alt="RestoFlow" 
              className="h-8 w-auto object-contain"
            />
          </div>

          <nav className="flex-1 px-4 py-6 space-y-1">
            <p className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Мәзір</p>
            {navItems.map((item) => (
              <button
                key={item.id}
                data-tour={tourTargetMap[item.id]}
                onClick={() => {
                  onNavigate(item.id as ViewState);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  currentView === item.id 
                    ? 'bg-primary/10 text-primary' 
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
              </button>
            ))}

            {/* Public Menu Link */}
            {publicMenuUrl && (
              <div className="pt-4 mt-4 border-t border-border">
                <a
                  href={publicMenuUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-tour="public-link"
                  className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  <ExternalLink size={18} />
                  <span>Мәзірді қарау</span>
                </a>
              </div>
            )}
          </nav>

          {/* Footer with logout and help */}
          <div className="p-4 border-t border-border space-y-1">
            {/* Manual restart onboarding button */}
            {(onboardingState === 'completed' || onboardingState === 'skipped') && (
              <button 
                onClick={resetOnboarding}
                className="w-full flex items-center space-x-3 px-4 py-2 rounded-md text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <HelpCircle size={18} />
                <span>Платформамен танысу</span>
              </button>
            )}
            
            <button 
              onClick={onLogout}
              className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-md text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut size={18} />
              <span>Шығу</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen pt-16 lg:pt-0 bg-gray-50/50">
        <div className="p-6 md:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
      
      {/* Overlay for mobile menu */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-30 lg:hidden"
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