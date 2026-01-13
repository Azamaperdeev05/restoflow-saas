import React from 'react';
import { useSubscription } from '../../hooks/useSubscription';
import { Crown, AlertTriangle, CheckCircle } from 'lucide-react';
import { Button } from '../ui/Button';

interface Props {
  restaurantId: string;
  onUpgradeClick?: () => void;
}

export const SubscriptionStatus: React.FC<Props> = ({ restaurantId, onUpgradeClick }) => {
  const { subscription, usage, loading } = useSubscription(restaurantId);

  if (loading) return <div className="h-24 bg-gray-100 rounded-xl animate-pulse"></div>;
  if (!subscription || !usage) return null;

  const planName = subscription.plan.name;
  const isTrial = subscription.status === 'trialing';
  const daysLeft = isTrial && subscription.trial_ends_at 
    ? Math.ceil((new Date(subscription.trial_ends_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) 
    : 0;

  // Calculate percentages
  const prodPercent = usage.productsLimit 
    ? Math.min(100, (usage.productsCount / usage.productsLimit) * 100) 
    : 0;
  
  const orderPercent = usage.ordersLimit 
    ? Math.min(100, (usage.ordersCount / usage.ordersLimit) * 100)
    : 0;

  const isNearLimit = prodPercent > 80 || orderPercent > 80;

  return (
    <div className="bg-white border rounded-xl p-5 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
            <Crown size={20} />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">{planName}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              subscription.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-800'
            }`}>
              {isTrial ? `Trial (${daysLeft} days left)` : subscription.status}
            </span>
          </div>
        </div>
        
        {onUpgradeClick && (
          <Button size="sm" variant="outline" onClick={onUpgradeClick}>
            Manage Plan
          </Button>
        )}
      </div>

      {/* Usage Bars */}
      <div className="space-y-3">
        {/* Products Usage */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-500">Products</span>
            <span className="font-medium">
              {usage.productsCount} / {usage.productsLimit || '∞'}
            </span>
          </div>
          {usage.productsLimit ? (
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${prodPercent > 90 ? 'bg-red-500' : 'bg-blue-500'}`}
                style={{ width: `${prodPercent}%` }}
              />
            </div>
          ) : (
             <div className="h-2 bg-green-100 rounded-full w-full"></div> // Unlimited visual
          )}
        </div>

        {/* Orders Usage */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-500">Orders (Month)</span>
            <span className="font-medium">
              {usage.ordersCount} / {usage.ordersLimit || '∞'}
            </span>
          </div>
          {usage.ordersLimit ? (
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${orderPercent > 90 ? 'bg-red-500' : 'bg-purple-500'}`}
                style={{ width: `${orderPercent}%` }}
              />
            </div>
          ) : (
            <div className="h-2 bg-green-100 rounded-full w-full"></div>
          )}
        </div>
      </div>

      {/* Warning */}
      {isNearLimit && (
        <div className="flex items-start gap-2 bg-red-50 p-3 rounded-lg text-xs text-red-700">
          <AlertTriangle size={14} className="mt-0.5" />
          <p>
            You are reaching your plan limits. 
            <button className="underline font-bold ml-1" onClick={onUpgradeClick}>Upgrade now</button> 
            to avoid interruptions.
          </p>
        </div>
      )}
    </div>
  );
};
