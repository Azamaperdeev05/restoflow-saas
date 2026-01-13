import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';

// Onboarding states
type OnboardingState = 'not_started' | 'in_progress' | 'completed' | 'skipped';

interface OnboardingStep {
  id: string;
  target: string; // CSS selector for the element to highlight
  title: string;
  description: string;
  placement: 'top' | 'bottom' | 'left' | 'right';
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

// Tour steps - short, focused on high-value actions
const TOUR_STEPS: OnboardingStep[] = [
  {
    id: 'dashboard',
    target: '[data-tour="dashboard"]',
    title: 'Бақылау тақтасы',
    description: 'Бүгінгі тапсырыстар мен табыс осында көрінеді.',
    placement: 'right'
  },
  {
    id: 'orders',
    target: '[data-tour="orders"]',
    title: 'Тапсырыстар',
    description: 'Клиенттердің тапсырыстары realtime режимінде осында түседі.',
    placement: 'right'
  },
  {
    id: 'menu',
    target: '[data-tour="menu"]',
    title: 'Мәзір',
    description: 'Тағамдарды қосу, өзгерту және жою осында.',
    placement: 'right'
  },
  {
    id: 'public-link',
    target: '[data-tour="public-link"]',
    title: 'Қоғамдық мәзір',
    description: 'Клиенттер осы сілтеме арқылы QR код немесе браузерден тапсырыс береді.',
    placement: 'right'
  },
  {
    id: 'settings',
    target: '[data-tour="settings"]',
    title: 'Баптаулар',
    description: 'Мейрамхана деректерін және қызмет ақысын осында өзгертесіз.',
    placement: 'right'
  }
];

const OnboardingContext = createContext<OnboardingContextType | null>(null);

export const OnboardingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<OnboardingState>('not_started');
  const [currentStep, setCurrentStep] = useState(0);
  const [showIntroModal, setShowIntroModal] = useState(false);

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
      }, 1500); // Wait 1.5s for page to render
      return () => clearTimeout(timer);
    }
  }, []);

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
  }, [saveState]);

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
      // Last step - complete tour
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
  }, [saveState]);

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
