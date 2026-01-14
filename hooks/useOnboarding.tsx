import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

// Onboarding states
type OnboardingState = 'not_started' | 'in_progress' | 'completed' | 'skipped';

export interface OnboardingStep {
  id: string;
  target: string; // CSS selector for the element to highlight
  title: string;
  description: string;
  placement: 'top' | 'bottom' | 'left' | 'right';
  path?: string; // Navigate to this path before showing the step
}

interface OnboardingContextType {
  state: OnboardingState;
  currentStep: number;
  steps: OnboardingStep[];
  showIntroModal: boolean;
  startTour: () => void;
  skipOnboarding: () => void;
  nextStep: () => void;
  prevStep: () => void;
  exitTour: () => void;
  completeTour: () => void;
  resetOnboarding: () => void;
  dismissIntroModal: () => void;
}

const STORAGE_KEY = 'restoflow_onboarding_state';

// Extensive, detailed tour steps covering every major feature
const TOUR_STEPS: OnboardingStep[] = [
  // 1. Sidebar/Navigation Overview
  {
    id: 'sidebar-nav',
    target: 'nav',
    title: 'Навигация панелі',
    description: 'Бұл жерде мейрамхананы басқаруға арналған барлық бөлімдер орналасқан.',
    placement: 'right'
  },
  
  // 2. Dashboard Detailed
  {
    id: 'dash-stats',
    target: '[data-tour="dash-stats"]',
    title: 'Көрсеткіштер',
    description: 'Бүгінгі табыс, қонақтар саны және белсенді тапсырыстарды осы жерден бақылайсыз. Таза пайдаңызды нақты уақытта көріңіз.',
    placement: 'bottom'
  },
  {
    id: 'dash-charts',
    target: '[data-tour="dash-charts"]',
    title: 'Сатылым графигі',
    description: 'Қай сағаттарда сатылым жоғары екенін көріп, жұмыс кестесін оңтайландырыңыз.',
    placement: 'top'
  },

  // 3. Orders Page
  {
    id: 'orders-link',
    target: '[data-tour="orders-link"]',
    title: 'Тапсырыстар бөлімі',
    description: 'Енді тапсырыстарды қалай басқаруды көрейік.',
    placement: 'right',
    path: '/admin/orders'
  },
  {
    id: 'orders-list',
    target: '[data-tour="orders-list"]',
    title: 'Белсенді тапсырыстар',
    description: 'Мұнда барлық жаңа тапсырыстар түседі. Статусты "Күтуде" күйінен "Дайындалуда" немесе "Дайын" күйіне бір басумен өзгерте аласыз.',
    placement: 'top'
  },

  // 4. Menu Manager
  {
    id: 'menu-link',
    target: '[data-tour="menu-link"]',
    title: 'Мәзірді басқару',
    description: 'Тағамдарды қосу мен реттеу осы жерде жасалады.',
    placement: 'right',
    path: '/admin/menu'
  },
  {
    id: 'menu-add',
    target: '[data-tour="menu-add"]',
    title: 'Тағам қосу',
    description: 'Жаңа тағам қосу үшін осы батырманы басыңыз. Фотосын, сипаттамасын және бағасын енгізуді ұмытпаңыз.',
    placement: 'bottom'
  },
  {
    id: 'menu-categories',
    target: '[data-tour="categories-link"]',
    title: 'Санаттар',
    description: 'Тағамдарды санаттарға (мысалы: Сусындар, Ыстық тағамдар) бөлу қонақтарға таңдау жасауды жеңілдетеді.',
    placement: 'right',
    path: '/admin/categories'
  },

  // 5. QR Generator
  {
    id: 'qr-link',
    target: '[data-tour="qr-link"]',
    title: 'QR кодтар',
    description: 'Ең маңызды бөлім - QR кодтарды дайындау.',
    placement: 'right',
    path: '/admin/qr'
  },
  {
    id: 'qr-design',
    target: '[data-tour="qr-design"]',
    title: 'QR дизайны',
    description: 'QR кодтың стилін, түсін және логотипін өзгертіп, мейрамханаңыздың брендіне сай етіңіз.',
    placement: 'left'
  },
  {
    id: 'qr-print',
    target: '[data-tour="qr-print"]',
    title: 'Басып шығару',
    description: 'Дайын болған соң "Басып шығару" батырмасын басып, QR кодтарды үстелдерге қойыңыз.',
    placement: 'top'
  },

  // 6. Settings
  {
    id: 'settings-link',
    target: '[data-tour="settings-link"]',
    title: 'Баптаулар',
    description: 'Соңғы қадам - мейрамхана мәліметтерін толтыру.',
    placement: 'right',
    path: '/admin/settings'
  },
  {
    id: 'settings-general',
    target: '[data-tour="settings-general"]',
    title: 'Мейрамхана деректері',
    description: 'Мұнда логотип жүктеп, жұмыс уақытын және қызмет ақысын (service fee) белгілей аласыз.',
    placement: 'top'
  },
  
  // 7. Conclusion
  {
    id: 'final',
    target: '[data-tour="public-link"]',
    title: 'Жұмысқа дайынсыз!',
    description: 'Осы сілтемені басып, өз мәзіріңізді клиенттің көзімен көре аласыз. Сәттілік тілейміз!',
    placement: 'top'
  }
];

const OnboardingContext = createContext<OnboardingContextType | null>(null);

export const OnboardingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<OnboardingState>('not_started');
  const [currentStep, setCurrentStep] = useState(0);
  const [showIntroModal, setShowIntroModal] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  // Load state from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem(STORAGE_KEY);
    if (savedState) {
      const parsed = JSON.parse(savedState);
      setState(parsed.state || 'not_started');
      
      // Don't show intro modal if already completed or skipped
      if (parsed.state === 'completed' || parsed.state === 'skipped') {
        setShowIntroModal(false);
      }
    } else {
      // First time user - show intro modal after a short delay
      const timer = setTimeout(() => {
        setShowIntroModal(true);
      }, 1500); 
      return () => clearTimeout(timer);
    }
  }, []);

  // Handle route changes during tour
  useEffect(() => {
    if (state === 'in_progress') {
      const step = TOUR_STEPS[currentStep];
      if (step?.path && location.pathname !== step.path) {
        navigate(step.path);
      }
    }
  }, [currentStep, state, navigate, location.pathname]);

  // Save state to localStorage
  const saveState = useCallback((newState: OnboardingState) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ 
      state: newState,
      updatedAt: new Date().toISOString()
    }));
    setState(newState);
  }, []);

  const startTour = useCallback(() => {
    setShowIntroModal(false);
    setCurrentStep(0);
    saveState('in_progress');
    // Ensure we start from dashboard
    navigate('/admin');
  }, [saveState, navigate]);

  const skipOnboarding = useCallback(() => {
    setShowIntroModal(false);
    saveState('skipped');
  }, [saveState]);

  const dismissIntroModal = useCallback(() => {
    setShowIntroModal(false);
  }, []);

  const nextStep = useCallback(() => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      saveState('completed');
    }
  }, [currentStep, saveState]);

  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  const exitTour = useCallback(() => {
    saveState('skipped');
  }, [saveState]);

  const completeTour = useCallback(() => {
    saveState('completed');
  }, [saveState]);

  const resetOnboarding = useCallback(() => {
    setCurrentStep(0);
    setShowIntroModal(true);
    saveState('not_started');
    navigate('/admin');
  }, [saveState, navigate]);

  return (
    <OnboardingContext.Provider value={{
      state,
      currentStep,
      steps: TOUR_STEPS,
      showIntroModal,
      startTour,
      skipOnboarding,
      nextStep,
      prevStep,
      exitTour,
      completeTour,
      resetOnboarding,
      dismissIntroModal
    }}>
      {children}
    </OnboardingContext.Provider>
  );
};

export const useOnboarding = () => {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within OnboardingProvider');
  }
  return context;
};
