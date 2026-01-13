import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { getTodayStartKZ, getKZHour } from '../lib/timezone';

interface DashboardStats {
  totalRevenue: number;
  activeOrders: number;
  totalGuests: number;
  salesByHour: { name: string; sales: number }[];
  categoryBreakdown: { name: string; value: number }[];
  lastUpdated: Date;
}

const INITIAL_STATS: DashboardStats = {
  totalRevenue: 0,
  activeOrders: 0,
  totalGuests: 0,
  salesByHour: [],
  categoryBreakdown: [],
  lastUpdated: new Date()
};

export function useDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>(INITIAL_STATS);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const restaurantIdRef = useRef<string | null>(null);
  const lastFetchRef = useRef<string>('');

  const fetchStats = useCallback(async (silent: boolean = false) => {
    if (!user) return;
    
    // Don't show loading on silent background refresh
    if (!silent) {
      setIsRefreshing(true);
    }

    try {
      // Get restaurant ID (cache it)
      if (!restaurantIdRef.current) {
        const { data: restaurant } = await supabase
          .from('restaurants')
          .select('id')
          .eq('owner_id', user.id)
          .single();

        if (!restaurant) {
          setIsInitialLoad(false);
          return;
        }
        restaurantIdRef.current = restaurant.id;
      }

      const restaurantId = restaurantIdRef.current;
      const todayStartUTC = getTodayStartKZ();
      const todayISO = todayStartUTC.toISOString();

      // Fetch all stats in parallel
      const [revenueResult, activeResult, guestsResult, ordersTodayResult] = await Promise.all([
        supabase
          .from('orders')
          .select('total')
          .eq('restaurant_id', restaurantId)
          .gte('created_at', todayISO),
        supabase
          .from('orders')
          .select('*', { count: 'exact', head: true })
          .eq('restaurant_id', restaurantId)
          .in('status', ['pending', 'preparing']),
        supabase
          .from('orders')
          .select('*', { count: 'exact', head: true })
          .eq('restaurant_id', restaurantId)
          .gte('created_at', todayISO),
        supabase
          .from('orders')
          .select('total, created_at')
          .eq('restaurant_id', restaurantId)
          .gte('created_at', todayISO)
          .order('created_at')
      ]);

      const totalRevenue = revenueResult.data?.reduce((sum, order) => sum + Number(order.total), 0) || 0;
      const activeOrders = activeResult.count || 0;
      const totalGuests = guestsResult.count || 0;
      const ordersToday = ordersTodayResult.data;

      // Group by Kazakhstan local hour
      const hourlyMap: Record<string, number> = {};
      for (let h = 8; h <= 23; h++) {
        hourlyMap[`${h}:00`] = 0;
      }

      ordersToday?.forEach(order => {
        const kzHour = getKZHour(order.created_at);
        const key = `${kzHour}:00`;
        if (hourlyMap[key] !== undefined) {
          hourlyMap[key] += Number(order.total);
        }
      });

      const salesByHour = Object.entries(hourlyMap).map(([name, sales]) => ({
        name,
        sales
      }));

      // Category Breakdown
      const { data: restaurantOrders } = await supabase
        .from('orders')
        .select('id')
        .eq('restaurant_id', restaurantId);

      const orderIds = restaurantOrders?.map(o => o.id) || [];

      const { data: itemsData } = await supabase
        .from('order_items')
        .select(`
          quantity,
          product_id,
          products (
            category_id
          )
        `)
        .in('order_id', orderIds.length > 0 ? orderIds : ['00000000-0000-0000-0000-000000000000']);

      const { data: categoriesData } = await supabase
        .from('categories')
        .select('id, name')
        .eq('restaurant_id', restaurantId);

      const categoryMap: Record<string, { name: string; count: number }> = {};
      categoriesData?.forEach(cat => {
        categoryMap[cat.id] = { name: cat.name, count: 0 };
      });

      itemsData?.forEach((item: any) => {
        const catId = item.products?.category_id;
        if (catId && categoryMap[catId]) {
          categoryMap[catId].count += item.quantity;
        }
      });

      const categoryBreakdown = Object.values(categoryMap)
        .map(cat => ({ name: cat.name, value: cat.count }))
        .filter(cat => cat.value > 0)
        .sort((a, b) => b.value - a.value);

      // Create new stats object
      const newStats: DashboardStats = {
        totalRevenue,
        activeOrders,
        totalGuests,
        salesByHour,
        categoryBreakdown: categoryBreakdown.length > 0 ? categoryBreakdown : [
          { name: 'Деректер жоқ', value: 1 }
        ],
        lastUpdated: new Date()
      };

      // Only update if data changed (compare JSON)
      const newDataHash = JSON.stringify({
        totalRevenue: newStats.totalRevenue,
        activeOrders: newStats.activeOrders,
        totalGuests: newStats.totalGuests
      });

      if (newDataHash !== lastFetchRef.current) {
        lastFetchRef.current = newDataHash;
        setStats(newStats);
      }

    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      // On error, keep showing existing data - don't break UI
    } finally {
      setIsInitialLoad(false);
      setIsRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;

    // Initial fetch
    fetchStats(false);

    // Background refresh every 30 seconds (silent)
    const interval = setInterval(() => fetchStats(true), 30000);

    // Refetch on window focus
    const handleFocus = () => {
      fetchStats(true);
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [user, fetchStats]);

  return { 
    stats, 
    loading: isInitialLoad,
    isRefreshing,
    refresh: () => fetchStats(false)
  };
}
