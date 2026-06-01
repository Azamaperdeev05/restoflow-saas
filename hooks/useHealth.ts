import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, getCountFromServer, limit, getDocs } from 'firebase/firestore';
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
      // Find user's restaurant first
      const restQuery = query(collection(db, 'restaurants'), where('ownerId', '==', user.id), limit(1));
      const restSnap = await getDocs(restQuery);
      if (restSnap.empty) {
        setLoading(false);
        setIsRefreshing(false);
        return;
      }
      const restaurantId = restSnap.docs[0].id;

      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
      const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString();
      const startOfToday = new Date(now.setHours(0,0,0,0)).toISOString();
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();

      const ordersColl = collection(db, 'restaurants', restaurantId, 'orders');

      // 1. Orders Last Hour & Trend
      const qOrdersCurr = query(ordersColl, where('createdAt', '>', oneHourAgo));
      const snapOrdersCurr = await getCountFromServer(qOrdersCurr);
      const ordersCurr = snapOrdersCurr.data().count || 0;

      const qOrdersPrev = query(ordersColl, where('createdAt', '>', twoHoursAgo), where('createdAt', '<=', oneHourAgo));
      const snapOrdersPrev = await getCountFromServer(qOrdersPrev);
      const ordersPrev = snapOrdersPrev.data().count || 0;

      // 2. Active Orders
      const qActive = query(ordersColl, where('status', 'in', ['pending', 'preparing']));
      const snapActive = await getCountFromServer(qActive);
      const active = snapActive.data().count || 0;

      // 3. Alerts Today
      const alertsColl = collection(db, 'alert_history');
      const qAlerts = query(alertsColl, where('sentAt', '>', startOfToday));
      const snapAlerts = await getCountFromServer(qAlerts);
      const alerts = snapAlerts.data().count || 0;

      // 4. Errors 24h & Trend inside /activity_logs
      const logsColl = collection(db, 'activity_logs');
      
      const qErrorsCurr = query(
        logsColl, 
        where('restaurantId', '==', restaurantId), 
        where('severity', '==', 'error'), 
        where('createdAt', '>', twentyFourHoursAgo)
      );
      const snapErrorsCurr = await getCountFromServer(qErrorsCurr);
      const errorsCurr = snapErrorsCurr.data().count || 0;

      const qErrorsPrev = query(
        logsColl, 
        where('restaurantId', '==', restaurantId), 
        where('severity', '==', 'error'), 
        where('createdAt', '>', fortyEightHoursAgo), 
        where('createdAt', '<=', twentyFourHoursAgo)
      );
      const snapErrorsPrev = await getCountFromServer(qErrorsPrev);
      const errorsPrev = snapErrorsPrev.data().count || 0;

      // Calculate Status
      let status: HealthStats['systemStatus'] = 'healthy';
      if ((alerts || 0) > 0) status = 'warning';
      if ((alerts || 0) > 5) status = 'critical';

      setStats({
        ordersLastHour: ordersCurr,
        ordersTrend: ordersCurr >= ordersPrev ? 'up' : 'down',
        activeOrders: active,
        alertsToday: alerts,
        errorsLast24h: errorsCurr,
        errorsTrend: errorsCurr <= ordersPrev ? 'down' : 'up',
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
