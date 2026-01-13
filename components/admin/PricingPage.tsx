import React, { useState } from 'react';
import { Check, Zap, Crown, Building, BarChart3, MessageCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { useSubscription } from '../../hooks/useSubscription';
import { useRestaurant } from '../../hooks/useRestaurant'; // Assume this exists

// Types mimicking DB
interface Plan {
  code: string;
  name: string;
  price: number;
  description: string;
  features: string[];
  limits: {
    branches: number;
    products: number;
    orders: string;
  };
  highlight?: boolean;
}

const PLANS: Plan[] = [
  {
    code: 'free',
    name: 'Free Start',
    price: 0,
    description: 'Perfect for testing menus and small cafes.',
    features: [
      'Digital QR Menu',
      'Basic Order Management',
      'Telegram Notifications',
      'Standard Support'
    ],
    limits: {
      branches: 1,
      products: 50,
      orders: '100 / month'
    }
  },
  {
    code: 'pro',
    name: 'Pro Growth',
    price: 4900,
    description: 'For growing restaurants needing analytics.',
    highlight: true,
    features: [
      'Everything in Free',
      'Advanced Analytics',
      'Staff Management',
      'Unlimited Orders',
      'Priority Support'
    ],
    limits: {
      branches: 3,
      products: 500,
      orders: 'Unlimited'
    }
  },
  {
    code: 'business',
    name: 'Business',
    price: 14900,
    description: 'Scale with AI and API integrations.',
    features: [
      'Everything in Pro',
      'AI Menu Insights',
      'API Access',
      'Custom Domain',
      'Dedicated Manager'
    ],
    limits: {
      branches: 10,
      products: '10,000',
      orders: 'Unlimited'
    }
  }
];

export const PricingPage: React.FC = () => {
  const { restaurant } = useRestaurant();
  const { subscription, loading: subLoading } = useSubscription(restaurant?.id);
  const [loadingCode, setLoadingCode] = useState<string | null>(null);

  const handleRequestUpgrade = async (plan: Plan) => {
    if (!restaurant) return;
    setLoadingCode(plan.code);

    try {
      // 1. Update DB to record intent
      const { error } = await supabase
        .from('subscriptions')
        .update({
          requested_plan_code: plan.code,
          upgrade_requested_at: new Date().toISOString()
        })
        .eq('restaurant_id', restaurant.id);

      if (error) {
        console.error('Failed to log request:', error);
        // Continue anyway to WhatsApp to not block user
      }

      // 2. Open WhatsApp
      const message = `Сәлеметсіз бе! Мен RESTOFLOW жүйесінде "${restaurant.name}" үшін "${plan.name}" тарифіне өткім келеді.\nRestaurant ID: ${restaurant.id}`;
      const encodedMessage = encodeURIComponent(message);
      const waLink = `https://wa.me/77478501822?text=${encodedMessage}`;
      
      window.open(waLink, '_blank');
      
      // 3. Reload Page logic (optional) - for now just clear loading
      // In real app, invalidateQueries or force refresh subscription
      
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCode(null);
    }
  };

  if (subLoading || !subscription) {
    return <div className="p-12 text-center animate-pulse">Loading plans...</div>;
  }

  const currentPlanCode = subscription.plan.code;
  // We check local state OR DB state for "pending"
  // Note: The hook 'useSubscription' might need to be updated to fetch 'requested_plan_code'
  // For now, we rely on the user clicking again if they leave page

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className="text-base font-semibold text-orange-600 tracking-wide uppercase">Pricing Plans</h2>
        <p className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
          Choose the right plan for your growth
        </p>
        <p className="mt-4 text-xl text-gray-500">
          Start for free, upgrade via support. No hidden fees.
        </p>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-3 lg:gap-x-8">
        {PLANS.map((plan) => {
          const isCurrent = plan.code === currentPlanCode;
          const isPro = plan.highlight;
          // In real implementation, check subscription.requested_plan_code here

          return (
            <div 
              key={plan.code}
              className={`relative flex flex-col rounded-2xl border bg-white shadow-sm transition-all duration-200 hover:shadow-lg ${
                isPro 
                  ? 'border-orange-500 ring-2 ring-orange-500 ring-opacity-50 z-10 scale-105 lg:scale-110' 
                  : 'border-gray-200'
              }`}
            >
              {isPro && (
                <div className="absolute top-0 right-0 -mr-1 -mt-1 w-24 h-24 overflow-hidden rounded-tr-2xl">
                  {/* Badge */}
                  <div className="absolute transform rotate-45 bg-orange-500 text-white text-xs font-bold py-1 right-[-35px] top-[32px] w-[170px] text-center">
                    POPULAR
                  </div>
                </div>
              )}

              <div className="p-6 md:p-8 flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                    {isCurrent && (
                      <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-green-100 text-green-800 mt-2">
                        Current Plan
                      </span>
                    )}
                  </div>
                  {plan.code === 'business' ? <Building className="text-gray-400" /> : 
                   plan.code === 'pro' ? <Crown className="text-orange-500" /> : 
                   <Zap className="text-gray-400" />}
                </div>
                
                <p className="mt-4 text-gray-500 text-sm h-10">{plan.description}</p>
                
                <div className="mt-8 flex items-baseline text-gray-900">
                  <span className="text-4xl font-extrabold tracking-tight">
                    {plan.price === 0 ? 'Free' : `₸${plan.price.toLocaleString()}`}
                  </span>
                  {plan.price > 0 && <span className="ml-1 text-xl font-semibold text-gray-500">/mo</span>}
                </div>

                {/* Limits */}
                <div className="mt-6 border-t border-gray-100 pt-6">
                  <h4 className="text-sm font-medium text-gray-900 mb-4">Plan Limits</h4>
                  <ul className="space-y-3">
                    <li className="flex items-center text-sm text-gray-600">
                      <Building className="w-4 h-4 mr-3 text-gray-400" />
                      {plan.limits.branches} Branch{plan.limits.branches > 1 ? 'es' : ''}
                    </li>
                    <li className="flex items-center text-sm text-gray-600">
                      <Zap className="w-4 h-4 mr-3 text-gray-400" />
                      {plan.limits.products} Products
                    </li>
                    <li className="flex items-center text-sm text-gray-600">
                      <BarChart3 className="w-4 h-4 mr-3 text-gray-400" />
                      {plan.limits.orders} Orders
                    </li>
                  </ul>
                </div>

                {/* Features */}
                <div className="mt-6 border-t border-gray-100 pt-6">
                  <h4 className="text-sm font-medium text-gray-900 mb-4">Features</h4>
                  <ul className="space-y-4">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start">
                        <Check className="flex-shrink-0 w-5 h-5 text-green-500" />
                        <span className="ml-3 text-sm text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-6 md:p-8 bg-gray-50 rounded-b-2xl border-t border-gray-100">
                 {isCurrent ? (
                   <Button 
                     variant="outline"
                     className="w-full justify-center opacity-50 cursor-default"
                     disabled
                   >
                     Active Plan
                   </Button>
                 ) : plan.price === 0 ? (
                   <Button 
                     variant="outline"
                     className="w-full justify-center"
                     disabled
                   >
                     Default Plan
                   </Button>
                 ) : (
                   <Button 
                     variant={isPro ? 'primary' : 'outline'}
                     className={`w-full justify-center gap-2 ${isPro ? 'bg-green-600 hover:bg-green-700 text-white' : ''}`}
                     onClick={() => handleRequestUpgrade(plan)}
                     disabled={loadingCode === plan.code}
                   >
                     <MessageCircle size={18} />
                     {loadingCode === plan.code ? 'Opening WhatsApp...' : 'Request via WhatsApp'}
                   </Button>
                 )}
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Enterprise Contact */}
      <div className="mt-16 bg-white rounded-2xl shadow-sm border border-gray-200 p-8 lg:p-12 flex flex-col lg:flex-row items-center justify-between">
        <div className="max-w-2xl">
          <h3 className="text-2xl font-bold text-gray-900">Need a custom enterprise solution?</h3>
          <p className="mt-2 text-gray-500">
             For chain restaurants requiring 20+ branches, dedicated servers, and custom white-label mobile apps.
          </p>
        </div>
        <div className="mt-8 lg:mt-0 flex-shrink-0">
           <a 
             href="https://wa.me/77478501822" 
             target="_blank" 
             rel="noreferrer"
             className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
           >
             Chat with Sales
           </a>
        </div>
      </div>
    </div>
  );
};
