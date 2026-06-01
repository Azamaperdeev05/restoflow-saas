import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { 
  collection, query, where, getDocs, doc, addDoc, updateDoc, limit, onSnapshot, orderBy 
} from 'firebase/firestore';
import { Order, OrderStatus, CartItem } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { logger } from '../lib/logger';

export function useOrders(isAdmin: boolean = false, slug?: string) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);

  // Helper to get restaurant ID
  const fetchRestaurantId = async () => {
    if (restaurantId) return restaurantId;
    
    // If slug is provided (public menu)
    if (slug) {
      const q = query(collection(db, 'restaurants'), where('slug', '==', slug), limit(1));
      const snap = await getDocs(q);
      if (!snap.empty) {
        setRestaurantId(snap.docs[0].id);
        return snap.docs[0].id;
      }
    }
    
    // If admin, strict check
    if (user) {
      const q = query(collection(db, 'restaurants'), where('ownerId', '==', user.id), limit(1));
      const snap = await getDocs(q);
      if (!snap.empty) {
        setRestaurantId(snap.docs[0].id);
        return snap.docs[0].id;
      }
    } 
    
    // If public or fallback
    const q = query(collection(db, 'restaurants'), limit(1));
    const snap = await getDocs(q);
    if (!snap.empty) {
      setRestaurantId(snap.docs[0].id);
      return snap.docs[0].id;
    }
    return null;
  };

  useEffect(() => {
    let unsubscribe = () => {};

    if (isAdmin) {
      setLoading(true);

      const setupRealtime = async () => {
        const rId = await fetchRestaurantId();
        if (!rId) {
          setLoading(false);
          return;
        }

        const q = query(
          collection(db, 'restaurants', rId, 'orders'),
          orderBy('createdAt', 'desc')
        );

        unsubscribe = onSnapshot(q, (querySnapshot) => {
          const mappedOrders: Order[] = querySnapshot.docs.map(doc => {
            const o = doc.data();
            return {
              id: doc.id,
              tableNumber: o.tableNumber || '',
              status: o.status as OrderStatus,
              total: Number(o.total || 0),
              createdAt: o.createdAt ? new Date(o.createdAt) : new Date(),
              items: (o.items || []).map((oi: any) => ({
                menuItem: {
                  id: oi.productId || '',
                  name: oi.name || '',
                  price: Number(oi.price || 0),
                  imageUrl: oi.imageUrl || '',
                  description: '',
                  categoryId: '',
                  isAvailable: true
                },
                quantity: oi.quantity || 1,
                notes: oi.notes || ''
              }))
            };
          });

          setOrders(mappedOrders);
          setLoading(false);
        }, (err) => {
          console.error('Error fetching orders:', err);
          setLoading(false);
        });
      };

      setupRealtime();

      return () => unsubscribe();
    }
  }, [isAdmin, user]);

  const createOrder = async (cart: CartItem[], tableNumber: string, total: number) => {
    try {
      // ====== VALIDATION PHASE ======
      if (!cart || cart.length === 0) {
        throw new Error("Себет бос. Тапсырыс жіберу мүмкін емес.");
      }

      const sanitizedTableNumber = tableNumber?.trim() || '1';
      const sanitizedTotal = Number(total);
      if (isNaN(sanitizedTotal) || sanitizedTotal <= 0) {
        throw new Error("Жарамсыз жалпы сома.");
      }

      const rId = await fetchRestaurantId();
      if (!rId) {
        throw new Error("Мейрамхана табылмады. Бетті жаңартып көріңіз.");
      }

      const validatedCartItems = cart.map((item, index) => {
        if (!item.menuItem?.id) {
          throw new Error(`Себеттегі ${index + 1}-тауарда ID жоқ.`);
        }
        if (typeof item.menuItem.price !== 'number' || item.menuItem.price < 0) {
          throw new Error(`Себеттегі ${index + 1}-тауардың бағасы жарамсыз.`);
        }
        if (typeof item.quantity !== 'number' || item.quantity <= 0) {
          throw new Error(`Себеттегі ${index + 1}-тауардың саны жарамсыз.`);
        }
        return item;
      });

      // Retrieve device guest ID
      const guestId = localStorage.getItem('restoflow_guest_id') || null;

      // ====== CREATE ORDER ======
      const orderItems = validatedCartItems.map(item => ({
        productId: item.menuItem.id,
        name: item.menuItem.name,
        price: Number(item.menuItem.price),
        imageUrl: item.menuItem.imageUrl || '',
        quantity: Math.floor(item.quantity),
        notes: item.notes || null
      }));

      const newOrder = {
        tableNumber: sanitizedTableNumber,
        total: sanitizedTotal,
        status: 'pending',
        guestId,
        items: orderItems,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const docRef = await addDoc(collection(db, 'restaurants', rId, 'orders'), newOrder);

      // Log success
      logger.info('order_created', { 
        order_id: docRef.id, 
        total: sanitizedTotal, 
        items_count: cart.length 
      }, rId);

      return { id: docRef.id, ...newOrder };
    } catch (err: any) {
      console.error('Error creating order:', err);
      logger.error('order_creation_failed', err, restaurantId || undefined);
      throw err;
    }
  };

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const rId = await fetchRestaurantId();
      if (!rId) throw new Error("Мейрамхана табылмады.");

      await updateDoc(doc(db, 'restaurants', rId, 'orders', orderId), {
        status,
        updatedAt: new Date().toISOString()
      });

      logger.info('order_status_update', { order_id: orderId, new_status: status }, rId);
    } catch (err) {
      console.error('Error updating status:', err);
      logger.error('order_status_update_failed', err, restaurantId || undefined);
      throw err;
    }
  };

  return {
    orders,
    loading,
    createOrder,
    updateStatus,
    refresh: () => {}
  };
}
