import React from 'react';
import { Package, FolderOpen, ShoppingBag, Plus } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  type: 'products' | 'categories' | 'orders';
  onAction?: () => void;
}

const emptyStates = {
  products: {
    icon: Package,
    title: 'Тағамдар жоқ',
    description: 'Мәзіріңізге алғашқы тағамыңызды қосыңыз',
    actionLabel: 'Тағам қосу',
    showAction: true
  },
  categories: {
    icon: FolderOpen,
    title: 'Санаттар жоқ',
    description: 'Тағамдарды реттеу үшін санат құрыңыз',
    actionLabel: 'Санат қосу',
    showAction: true
  },
  orders: {
    icon: ShoppingBag,
    title: 'Тапсырыстар жоқ',
    description: 'Жаңа тапсырыстар осында көрінеді',
    actionLabel: '',
    showAction: false
  }
};

export const EmptyState: React.FC<EmptyStateProps> = ({ type, onAction }) => {
  const state = emptyStates[type];
  const Icon = state.icon;

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mb-6">
        <Icon className="text-gray-400" size={36} />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{state.title}</h3>
      <p className="text-sm text-gray-500 text-center max-w-sm mb-6">
        {state.description}
      </p>
      {state.showAction && onAction && (
        <Button onClick={onAction}>
          <Plus size={18} className="mr-2" />
          {state.actionLabel}
        </Button>
      )}
    </div>
  );
};

// Inline loading spinner for buttons
export const ButtonSpinner: React.FC = () => (
  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
);

// Full page loading
export const LoadingSpinner: React.FC<{ message?: string }> = ({ message }) => (
  <div className="flex flex-col items-center justify-center py-16">
    <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
    {message && (
      <p className="mt-4 text-sm text-gray-500">{message}</p>
    )}
  </div>
);

// Skeleton loaders
export const SkeletonCard: React.FC = () => (
  <div className="bg-white rounded-xl border p-6 animate-pulse">
    <div className="flex items-center gap-4">
      <div className="w-16 h-16 bg-gray-200 rounded-lg" />
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
      </div>
    </div>
  </div>
);

export const SkeletonTable: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-2 animate-pulse">
    <div className="h-12 bg-gray-100 rounded-lg" />
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-16 bg-gray-50 rounded-lg" />
    ))}
  </div>
);
