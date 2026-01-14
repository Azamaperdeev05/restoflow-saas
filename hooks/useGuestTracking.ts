// Guest tracking hook - saves device ID in localStorage and tracks orders
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

interface GuestOrder {
  id: string;
  status: 'pending' | 'accepted' | 'preparing' | 'ready' | 'served' | 'cancelled';
  total: number;
  createdAt: string;
  tableNumber: string;
}

interface WaiterCall {
  id: string;
  status: 'pending' | 'acknowledged';
  createdAt: string;
}

export function useGuestTracking(restaurantId: string | undefined, tableNumber: string) {
  const [guestId, setGuestId] = useState<string | null>(null);
  const [orders, setOrders] = useState<GuestOrder[]>([]);
  const [activeWaiterCall, setActiveWaiterCall] = useState<WaiterCall | null>(null);
  const [loading, setLoading] = useState(true);

  // Generate or retrieve guest ID
  useEffect(() => {
    const storageKey = 'restoflow_guest_id';
    let storedGuestId = localStorage.getItem(storageKey);
    
    if (!storedGuestId) {
      storedGuestId = `guest_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      localStorage.setItem(storageKey, storedGuestId);
    }
    
    setGuestId(storedGuestId);
  }, []);

  // Fetch guest's orders
  const fetchOrders = useCallback(async () => {
    if (!guestId || !restaurantId) return;

    try {
      const { data, error } = await supabase
        .from('orders')
        .select('id, status, total, created_at, table_number')
        .eq('restaurant_id', restaurantId)
        .eq('guest_id', guestId)
        .order('created_at', { ascending: false })
        .limit(10);

      if (!error && data) {
        setOrders(data.map(o => ({
          id: o.id,
          status: o.status,
          total: o.total,
          createdAt: o.created_at,
          tableNumber: o.table_number
        })));
      }
    } catch (err) {
      console.error('Error fetching guest orders:', err);
    } finally {
      setLoading(false);
    }
  }, [guestId, restaurantId]);

  // Subscribe to order updates
  useEffect(() => {
    if (!guestId || !restaurantId) return;

    fetchOrders();

    // Real-time subscription for order updates
    const channel = supabase
      .channel(`guest-orders-${guestId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `guest_id=eq.${guestId}`
        },
        () => {
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [guestId, restaurantId, fetchOrders]);

  // Check for active waiter call
  useEffect(() => {
    if (!restaurantId || !tableNumber) return;

    const checkWaiterCall = async () => {
      const { data } = await supabase
        .from('waiter_calls')
        .select('id, status, created_at')
        .eq('restaurant_id', restaurantId)
        .eq('table_number', tableNumber)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (data) {
        setActiveWaiterCall({
          id: data.id,
          status: data.status,
          createdAt: data.created_at
        });
      } else {
        setActiveWaiterCall(null);
      }
    };

    checkWaiterCall();

    // Subscribe to waiter call updates
    const channel = supabase
      .channel(`waiter-calls-${restaurantId}-${tableNumber}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'waiter_calls',
          filter: `table_number=eq.${tableNumber}`
        },
        () => {
          checkWaiterCall();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [restaurantId, tableNumber]);

  // Call waiter
  const callWaiter = async () => {
    if (!restaurantId || !tableNumber || activeWaiterCall) return;

    try {
      const { data, error } = await supabase
        .from('waiter_calls')
        .insert({
          restaurant_id: restaurantId,
          table_number: tableNumber,
          guest_id: guestId,
          status: 'pending'
        })
        .select()
        .single();

      if (!error && data) {
        setActiveWaiterCall({
          id: data.id,
          status: 'pending',
          createdAt: data.created_at
        });
        return true;
      }
    } catch (err) {
      console.error('Error calling waiter:', err);
    }
    return false;
  };

  // Cancel waiter call
  const cancelWaiterCall = async () => {
    if (!activeWaiterCall) return;

    try {
      await supabase
        .from('waiter_calls')
        .delete()
        .eq('id', activeWaiterCall.id);
      
      setActiveWaiterCall(null);
      return true;
    } catch (err) {
      console.error('Error canceling waiter call:', err);
    }
    return false;
  };

  // Get current order (most recent pending/preparing)
  const currentOrder = orders.find(o => 
    ['pending', 'accepted', 'preparing', 'ready'].includes(o.status)
  );

  return {
    guestId,
    orders,
    currentOrder,
    activeWaiterCall,
    loading,
    callWaiter,
    cancelWaiterCall,
    refreshOrders: fetchOrders
  };
}

// Status display helpers
export const orderStatusLabels: Record<string, string> = {
  pending: 'Күтуде',
  accepted: 'Қабылданды',
  preparing: 'Дайындалуда',
  ready: 'Дайын',
  served: 'Берілді',
  cancelled: 'Болдырылған жоқ'
};

export const orderStatusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  accepted: 'bg-blue-100 text-blue-700',
  preparing: 'bg-purple-100 text-purple-700',
  ready: 'bg-green-100 text-green-700',
  served: 'bg-gray-100 text-gray-600',
  cancelled: 'bg-red-100 text-red-700'
};
