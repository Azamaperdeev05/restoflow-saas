import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { 
  collection, query, where, addDoc, deleteDoc, doc, limit, onSnapshot, orderBy 
} from 'firebase/firestore';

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

  // Subscribe to guest's orders (real-time)
  useEffect(() => {
    if (!guestId || !restaurantId) return;

    setLoading(true);

    const q = query(
      collection(db, 'restaurants', restaurantId, 'orders'),
      where('guestId', '==', guestId),
      orderBy('createdAt', 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const mappedOrders: GuestOrder[] = querySnapshot.docs.map(doc => {
        const o = doc.data();
        return {
          id: doc.id,
          status: o.status || 'pending',
          total: Number(o.total || 0),
          createdAt: o.createdAt || new Date().toISOString(),
          tableNumber: o.tableNumber || ''
        };
      });

      setOrders(mappedOrders);
      setLoading(false);
    }, (err) => {
      console.error('Error fetching guest orders:', err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [guestId, restaurantId]);

  // Check and subscribe to active waiter call (real-time)
  useEffect(() => {
    if (!restaurantId || !tableNumber) return;

    const q = query(
      collection(db, 'restaurants', restaurantId, 'waiter_calls'),
      where('tableNumber', '==', tableNumber),
      where('status', '==', 'pending'),
      orderBy('createdAt', 'desc'),
      limit(1)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        const data = doc.data();
        setActiveWaiterCall({
          id: doc.id,
          status: data.status || 'pending',
          createdAt: data.createdAt || new Date().toISOString()
        });
      } else {
        setActiveWaiterCall(null);
      }
    }, (err) => {
      console.error('Error fetching waiter call:', err);
    });

    return () => unsubscribe();
  }, [restaurantId, tableNumber]);

  // Call waiter
  const callWaiter = async () => {
    if (!restaurantId || !tableNumber || activeWaiterCall) return false;

    try {
      const docRef = await addDoc(collection(db, 'restaurants', restaurantId, 'waiter_calls'), {
        tableNumber,
        guestId,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      setActiveWaiterCall({
        id: docRef.id,
        status: 'pending',
        createdAt: new Date().toISOString()
      });
      return true;
    } catch (err) {
      console.error('Error calling waiter:', err);
    }
    return false;
  };

  // Cancel waiter call
  const cancelWaiterCall = async () => {
    if (!activeWaiterCall || !restaurantId) return false;

    try {
      await deleteDoc(doc(db, 'restaurants', restaurantId, 'waiter_calls', activeWaiterCall.id));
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
    refreshOrders: () => {}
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
