import { useState, useEffect, useRef, useCallback } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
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
    
    if (!silent) {
      setIsRefreshing(true);
    }

    try {
      // Get restaurant ID
      if (!restaurantIdRef.current) {
        const q = query(collection(db, 'restaurants'), where('ownerId', '==', user.id), limit(1));
        const snap = await getDocs(q);
        if (snap.empty) {
          setIsInitialLoad(false);
          return;
        }
        restaurantIdRef.current = snap.docs[0].id;
      }

      const restaurantId = restaurantIdRef.current;
      const todayStartUTC = getTodayStartKZ();
      const todayISO = todayStartUTC.toISOString();

      // Fetch categories for mapping and label
      const categoriesSnap = await getDocs(collection(db, 'restaurants', restaurantId, 'categories'));
      const categoryMap: Record<string, { name: string; count: number }> = {};
      categoriesSnap.docs.forEach(doc => {
        categoryMap[doc.id] = { name: doc.data().name || '', count: 0 };
      });

      // Fetch all orders
      const ordersSnap = await getDocs(collection(db, 'restaurants', restaurantId, 'orders'));
      
      let totalRevenue = 0;
      let activeOrders = 0;
      let totalGuests = 0;

      // Group by Kazakhstan local hour
      const hourlyMap: Record<string, number> = {};
      for (let h = 8; h <= 23; h++) {
        hourlyMap[`${h}:00`] = 0;
      }

      ordersSnap.docs.forEach(doc => {
        const o = doc.data();
        const createdAt = o.createdAt || '';
        const isToday = createdAt >= todayISO;
        const total = Number(o.total || 0);

        if (isToday) {
          totalRevenue += total;
          totalGuests += 1;

          // Group by Kazakhstan hour
          const kzHour = getKZHour(createdAt);
          const hourKey = `${kzHour}:00`;
          if (hourlyMap[hourKey] !== undefined) {
            hourlyMap[hourKey] += total;
          }
        }

        // Active orders count
        if (o.status === 'pending' || o.status === 'preparing') {
          activeOrders += 1;
        }

        // Aggregate category counts from nested items
        const items = o.items || [];
        items.forEach((item: any) => {
          const catId = item.categoryId;
          if (catId && categoryMap[catId]) {
            categoryMap[catId].count += Number(item.quantity || 0);
          }
        });
      });

      const salesByHour = Object.entries(hourlyMap).map(([name, sales]) => ({
        name,
        sales
      }));

      const categoryBreakdown = Object.values(categoryMap)
        .map(cat => ({ name: cat.name, value: cat.count }))
        .filter(cat => cat.value > 0)
        .sort((a, b) => b.value - a.value);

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
    } finally {
      setIsInitialLoad(false);
      setIsRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;

    fetchStats(false);

    const interval = setInterval(() => fetchStats(true), 30000);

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
