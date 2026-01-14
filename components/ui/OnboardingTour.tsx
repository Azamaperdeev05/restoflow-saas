import React, { useEffect, useState, useRef } from 'react';
import { X, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Button } from './Button';

interface TourStep {
  id: string;
  target: string;
  title: string;
  description: string;
  placement: 'top' | 'bottom' | 'left' | 'right';
}

interface OnboardingTourProps {
  steps: TourStep[];
  currentStep: number;
  isActive: boolean;
  onNext: () => void;
  onPrev: () => void;
  onExit: () => void;
  onComplete: () => void;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  steps,
  currentStep,
  isActive,
  onNext,
  onPrev,
  onExit,
  onComplete
}) => {
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [highlightRect, setHighlightRect] = useState({ top: 0, left: 0, width: 0, height: 0 });
  const tooltipRef = useRef<HTMLDivElement>(null);

  const step = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;
  const isFirstStep = currentStep === 0;

  useEffect(() => {
    if (!isActive || !step) return;

    const updatePosition = () => {
      const targetEl = document.querySelector(step.target);
      if (!targetEl) {
        // If element not found, try again after a short delay
        setTimeout(updatePosition, 100);
        return;
      }

      const rect = targetEl.getBoundingClientRect();
      const padding = 8;

      // Scroll into view if needed
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

      // Set highlight position
      setHighlightRect({
        top: rect.top - padding,
        left: rect.left - padding,
        width: rect.width + padding * 2,
        height: rect.height + padding * 2
      });

      // Calculate tooltip position based on placement
      const tooltipWidth = 280;
      const tooltipHeight = 150;
      const gap = 12;

      let top = 0;
      let left = 0;

      switch (step.placement) {
        case 'right':
          top = rect.top + rect.height / 2 - tooltipHeight / 2;
          left = rect.right + gap;
          break;
        case 'left':
          top = rect.top + rect.height / 2 - tooltipHeight / 2;
          left = rect.left - tooltipWidth - gap;
          break;
        case 'bottom':
          top = rect.bottom + gap;
          left = rect.left + rect.width / 2 - tooltipWidth / 2;
          break;
        case 'top':
          top = rect.top - tooltipHeight - gap;
          left = rect.left + rect.width / 2 - tooltipWidth / 2;
          break;
      }

      // Keep tooltip within viewport
      const maxLeft = window.innerWidth - tooltipWidth - 16;
      const maxTop = window.innerHeight - tooltipHeight - 16;
      
      left = Math.max(16, Math.min(left, maxLeft));
      top = Math.max(16, Math.min(top, maxTop));

      setTooltipPosition({ top, left });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition);
    };
  }, [isActive, step, currentStep]);

  if (!isActive || !step) return null;

  return (
    <>
      {/* Overlay with spotlight */}
      <div className="fixed inset-0 z-[90] pointer-events-none">
        {/* Dark overlay */}
        <div 
          className="absolute inset-0 bg-black/40 transition-opacity duration-300"
          style={{
            clipPath: `polygon(
              0% 0%, 
              0% 100%, 
              ${highlightRect.left}px 100%, 
              ${highlightRect.left}px ${highlightRect.top}px, 
              ${highlightRect.left + highlightRect.width}px ${highlightRect.top}px, 
              ${highlightRect.left + highlightRect.width}px ${highlightRect.top + highlightRect.height}px, 
              ${highlightRect.left}px ${highlightRect.top + highlightRect.height}px, 
              ${highlightRect.left}px 100%, 
              100% 100%, 
              100% 0%
            )`
          }}
        />
        
        {/* Highlight border */}
        <div 
          className="absolute border-2 border-primary rounded-lg transition-all duration-300 shadow-lg shadow-primary/20"
          style={{
            top: highlightRect.top,
            left: highlightRect.left,
            width: highlightRect.width,
            height: highlightRect.height
          }}
        />
      </div>

      {/* Tooltip */}
      <div
        ref={tooltipRef}
        className="fixed z-[95] w-[280px] bg-white rounded-xl shadow-2xl border border-gray-100 p-4 animate-in fade-in slide-in-from-bottom-2 duration-200 pointer-events-auto"
        style={{
          top: tooltipPosition.top,
          left: tooltipPosition.left
        }}
      >
        {/* Close button */}
        <button
          onClick={onExit}
          className="absolute top-3 right-3 p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X size={14} />
        </button>

        {/* Step indicator */}
        <div className="flex items-center gap-1 mb-3">
          {steps.map((_, idx) => (
            <div
              key={idx}
              className={`h-1 rounded-full transition-all ${
                idx === currentStep 
                  ? 'w-4 bg-primary' 
                  : idx < currentStep 
                    ? 'w-1.5 bg-primary/50' 
                    : 'w-1.5 bg-gray-200'
              }`}
            />
          ))}
          <span className="text-xs text-gray-400 ml-2">
            {currentStep + 1}/{steps.length}
          </span>
        </div>

        {/* Content */}
        <h3 className="font-semibold text-gray-900 mb-1.5">{step.title}</h3>
        <p className="text-sm text-gray-500 mb-4 leading-relaxed">{step.description}</p>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={onExit}
            className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            Өткізу
          </button>
          
          <div className="flex gap-2">
            {!isFirstStep && (
              <button
                onClick={onPrev}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft size={16} />
              </button>
            )}
            
            {isLastStep ? (
              <Button size="sm" onClick={onComplete} className="h-8 px-3 text-sm">
                <Check size={14} className="mr-1" />
                Аяқтау
              </Button>
            ) : (
              <Button size="sm" onClick={onNext} className="h-8 px-3 text-sm">
                Келесі
                <ArrowRight size={14} className="ml-1" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
