import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, query, where, getDocs, getCountFromServer } from 'firebase/firestore';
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

        // 1. Get Subscription document from /subscriptions/{restaurantId}
        const subDocRef = doc(db, 'subscriptions', restaurantId);
        const subDocSnap = await getDoc(subDocRef);

        let planId: string | null = null;
        let subStatus: Subscription['status'] = 'active';
        let trialEndsAt: string | null = null;

        if (subDocSnap.exists()) {
          const subData = subDocSnap.data();
          planId = subData.planId || null;
          subStatus = (subData.status || 'active') as Subscription['status'];
          trialEndsAt = subData.trialEndsAt || null;
        }

        // Fetch Plan info from /subscription_plans/{planId}
        let plan: Plan = {
          id: 'free',
          code: 'free',
          name: 'Free Start',
          max_products: 50,
          max_orders_per_month: 100
        };

        if (planId) {
          const planDocRef = doc(db, 'subscription_plans', planId);
          const planDocSnap = await getDoc(planDocRef);
          if (planDocSnap.exists()) {
            const planData = planDocSnap.data();
            plan = {
              id: planDocSnap.id,
              code: planData.code || 'free',
              name: planData.name || 'Free Start',
              max_products: planData.maxProducts !== undefined ? planData.maxProducts : 50,
              max_orders_per_month: planData.maxOrdersPerMonth !== undefined ? planData.maxOrdersPerMonth : 100
            };
          }
        } else {
          // If no subscription document exists yet, query the plan with code = 'free'
          const planQuery = query(collection(db, 'subscription_plans'), where('code', '==', 'free'));
          const planSnap = await getDocs(planQuery);
          if (!planSnap.empty) {
            const planDoc = planSnap.docs[0];
            const planData = planDoc.data();
            plan = {
              id: planDoc.id,
              code: 'free',
              name: planData.name || 'Free Start',
              max_products: planData.maxProducts !== undefined ? planData.maxProducts : 50,
              max_orders_per_month: planData.maxOrdersPerMonth !== undefined ? planData.maxOrdersPerMonth : 100
            };
          }
        }

        // Create current subscription object
        const currentSub: Subscription = {
          status: subStatus,
          trial_ends_at: trialEndsAt,
          plan
        };
        setSubscription(currentSub);

        // 2. Get Usage (Products) under /restaurants/{restaurantId}/products
        const productsColl = collection(db, 'restaurants', restaurantId, 'products');
        const productsCountSnap = await getCountFromServer(productsColl);
        const productCount = productsCountSnap.data().count || 0;

        // 3. Get Usage (Orders this month) under /restaurants/{restaurantId}/orders
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const ordersColl = collection(db, 'restaurants', restaurantId, 'orders');
        const ordersQuery = query(ordersColl, where('createdAt', '>=', startOfMonth.toISOString()));
        const ordersCountSnap = await getCountFromServer(ordersQuery);
        const orderCount = ordersCountSnap.data().count || 0;

        const productsLimit = plan.max_products ?? 50;

        setUsage({
          productsCount: productCount,
          ordersCount: orderCount,
          productsLimit: plan.max_products,
          ordersLimit: plan.max_orders_per_month,
          canAddProduct: (plan.max_products === null) || (productCount < productsLimit)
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
