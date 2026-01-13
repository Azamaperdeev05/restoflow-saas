import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { getTodayStartKZ, getKZHour } from '../lib/timezone';

interface DashboardStats {
  totalRevenue: number;
  activeOrders: number;
  totalGuests: number;
  salesByHour: { name: string; sales: number }[];
  categoryBreakdown: { name: string; value: number }[];
}

export function useDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    activeOrders: 0,
    totalGuests: 0,
    salesByHour: [],
    categoryBreakdown: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      setLoading(true);
      
      try {
        // Get restaurant ID first
        const { data: restaurant } = await supabase
          .from('restaurants')
          .select('id')
          .eq('owner_id', user.id)
          .single();

        if (!restaurant) {
          setLoading(false);
          return;
        }

        const restaurantId = restaurant.id;
        
        // Get today's date range in Kazakhstan timezone (UTC+5)
        const todayStartUTC = getTodayStartKZ();
        const todayISO = todayStartUTC.toISOString();

        // Fetch all primary stats IN PARALLEL for faster dashboard load
        const [revenueResult, activeResult, guestsResult, ordersTodayResult] = await Promise.all([
          // 1. Total Revenue Today
          supabase
            .from('orders')
            .select('total')
            .eq('restaurant_id', restaurantId)
            .gte('created_at', todayISO),
          // 2. Active Orders (pending, preparing)
          supabase
            .from('orders')
            .select('*', { count: 'exact', head: true })
            .eq('restaurant_id', restaurantId)
            .in('status', ['pending', 'preparing']),
          // 3. Total Guests Today
          supabase
            .from('orders')
            .select('*', { count: 'exact', head: true })
            .eq('restaurant_id', restaurantId)
            .gte('created_at', todayISO),
          // 4. Sales by Hour (today)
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
          // Convert UTC to KZ hour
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

        // 5. Category Breakdown
        // 5. Category Breakdown
        // We fetch order IDs first to avoid complex join filtering issues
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

        // Get categories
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

        setStats({
          totalRevenue,
          activeOrders: activeOrders || 0,
          totalGuests: totalGuests || 0,
          salesByHour,
          categoryBreakdown: categoryBreakdown.length > 0 ? categoryBreakdown : [
            { name: 'Деректер жоқ', value: 1 }
          ]
        });

      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();

    // Refresh every 30 seconds
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);

  }, [user]);

  return { stats, loading };
}
