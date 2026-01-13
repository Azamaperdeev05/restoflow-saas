import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export interface HealthStats {
  ordersLastHour: number;
  ordersTrend: 'up' | 'down' | 'neutral';
  activeOrders: number;
  alertsToday: number;
  errorsLast24h: number;
  errorsTrend: 'up' | 'down' | 'neutral';
  systemStatus: 'healthy' | 'warning' | 'critical';
}

const INITIAL_STATS: HealthStats = {
  ordersLastHour: 0,
  ordersTrend: 'neutral',
  activeOrders: 0,
  alertsToday: 0,
  errorsLast24h: 0,
  errorsTrend: 'neutral',
  systemStatus: 'healthy'
};

export function useHealth() {
  const { user } = useAuth();
  const [stats, setStats] = useState<HealthStats>(INITIAL_STATS);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchHealth = async (isBackground = false) => {
    if (!user) return;
    if (!isBackground) setLoading(true);
    else setIsRefreshing(true);

    try {
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
      const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString();
      const startOfToday = new Date(now.setHours(0,0,0,0)).toISOString();
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();

      // 1. Orders Last Hour & Trend
      const { count: ordersCurr } = await supabase.from('orders')
        .select('*', { count: 'exact', head: true })
        .gt('created_at', oneHourAgo);
      
      const { count: ordersPrev } = await supabase.from('orders')
        .select('*', { count: 'exact', head: true })
        .gt('created_at', twoHoursAgo)
        .lt('created_at', oneHourAgo);

      // 2. Active Orders
      const { count: active } = await supabase.from('orders')
        .select('*', { count: 'exact', head: true })
        .in('status', ['pending', 'preparing']);

      // 3. Alerts Today
      const { count: alerts } = await supabase.from('alert_history')
        .select('*', { count: 'exact', head: true })
        .gt('sent_at', startOfToday);

      // 4. Errors 24h & Trend
      const { count: errorsCurr } = await supabase.from('activity_logs')
        .select('*', { count: 'exact', head: true })
        .eq('severity', 'error')
        .gt('created_at', twentyFourHoursAgo);

      const { count: errorsPrev } = await supabase.from('activity_logs')
        .select('*', { count: 'exact', head: true })
        .eq('severity', 'error')
        .gt('created_at', fortyEightHoursAgo)
        .lt('created_at', twentyFourHoursAgo);

      // Calculate Status
      let status: HealthStats['systemStatus'] = 'healthy';
      if ((alerts || 0) > 0) status = 'warning';
      if ((alerts || 0) > 5) status = 'critical';

      setStats({
        ordersLastHour: ordersCurr || 0,
        ordersTrend: (ordersCurr || 0) >= (ordersPrev || 0) ? 'up' : 'down',
        activeOrders: active || 0,
        alertsToday: alerts || 0,
        errorsLast24h: errorsCurr || 0,
        errorsTrend: (errorsCurr || 0) <= (errorsPrev || 0) ? 'down' : 'up', // Less errors is better
        systemStatus: status
      });

    } catch (e) {
      console.error('Health fetch failed', e);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(() => fetchHealth(true), 30000); // 30s poll
    return () => clearInterval(interval);
  }, [user]);

  return { stats, loading, isRefreshing };
}
