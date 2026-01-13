import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export interface Plan {
  id: string;
  code: string;
  name: string;
  max_products: number | null;
  max_orders_per_month: number | null;
}

export interface Subscription {
  status: 'active' | 'trialing' | 'past_due' | 'canceled';
  trial_ends_at: string | null;
  plan: Plan;
}

export interface UsageStats {
  productsCount: number;
  ordersCount: number; // This month
  productsLimit: number | null;
  ordersLimit: number | null;
  canAddProduct: boolean;
}

export function useSubscription(restaurantId?: string) {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [usage, setUsage] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !restaurantId) return;

    const fetchSubData = async () => {
      try {
        setLoading(true);

        // 1. Get Subscription + Plan
        const { data: subData, error: subError } = await supabase
          .from('subscriptions')
          .select(`
            status,
            trial_ends_at,
            plan:plan_id (
              id, code, name, max_products, max_orders_per_month
            )
          `)
          .eq('restaurant_id', restaurantId)
          .single();

        if (subError && subError.code !== 'PGRST116') throw subError;

        // 2. Get Usage (Products)
        const { count: productCount } = await supabase
          .from('products')
          .select('*', { count: 'exact', head: true })
          .eq('restaurant_id', restaurantId);

        // 3. Get Usage (Orders this month)
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0,0,0,0);
        
        const { count: orderCount } = await supabase
          .from('orders')
          .select('*', { count: 'exact', head: true })
          .eq('restaurant_id', restaurantId)
          .gte('created_at', startOfMonth.toISOString());

        // Process Data
        // TypeScript safe casting
        const plan = subData?.plan as unknown as Plan;
        const currentSub: Subscription | null = subData ? {
          status: subData.status as any, // Cast specific string union if needed
          trial_ends_at: subData.trial_ends_at,
          plan: plan
        } : null;

        setSubscription(currentSub);

        const productsLimit = plan?.max_products ?? 50; // Default fallback
        const ordersLimit = plan?.max_orders_per_month ?? 100;

        setUsage({
          productsCount: productCount || 0,
          ordersCount: orderCount || 0,
          productsLimit: plan?.max_products ?? null, // null means unlimited
          ordersLimit: plan?.max_orders_per_month ?? null,
          canAddProduct: (plan?.max_products === null) || ((productCount || 0) < productsLimit)
        });

      } catch (err) {
        console.error('Subscription fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubData();
  }, [user, restaurantId]);

  return { subscription, usage, loading };
}
