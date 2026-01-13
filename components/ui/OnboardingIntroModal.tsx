import React from 'react';
import { X, HelpCircle, ArrowRight } from 'lucide-react';
import { Button } from './Button';

interface OnboardingIntroModalProps {
  isOpen: boolean;
  onStart: () => void;
  onSkip: () => void;
}

export const OnboardingIntroModal: React.FC<OnboardingIntroModalProps> = ({
  isOpen,
  onStart,
  onSkip
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onSkip}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-in zoom-in-95 duration-200">
        {/* Close button */}
        <button 
          onClick={onSkip}
          className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X size={18} />
        </button>

        {/* Icon */}
        <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <HelpCircle className="text-primary" size={28} />
        </div>

        {/* Title */}
        <h2 className="text-xl font-bold text-gray-900 text-center mb-2">
          RESTOFLOW-пен танысайық па?
        </h2>

        {/* Description */}
        <p className="text-gray-500 text-center text-sm mb-6 leading-relaxed">
          2 минутта негізгі мүмкіндіктерді көрсетеміз.
          <br />
          Қаласаңыз, кез келген уақытта өткізіп жіберуге болады.
        </p>

        {/* Buttons */}
        <div className="space-y-2">
          <Button 
            className="w-full h-11"
            onClick={onStart}
          >
            Иə, көрсетіңіз
            <ArrowRight size={16} className="ml-2" />
          </Button>
          
          <button
            onClick={onSkip}
            className="w-full py-2.5 text-gray-500 text-sm hover:text-gray-700 transition-colors rounded-lg hover:bg-gray-50"
          >
            Өткізіп жіберу
          </button>
        </div>
      </div>
    </div>
  );
};
