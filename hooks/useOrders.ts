import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Order, OrderItem, OrderStatus, CartItem } from '../types';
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
      const { data } = await supabase.from('restaurants').select('id').eq('slug', slug).single();
      if (data) {
        setRestaurantId(data.id);
        return data.id;
      }
    }
    
    // If admin, strict check
    if (user) {
        const { data } = await supabase.from('restaurants').select('id').eq('owner_id', user.id).single();
        if (data) {
            setRestaurantId(data.id);
            return data.id;
        }
    } 
    
    // If public or fallback
    const { data } = await supabase.from('restaurants').select('id').limit(1).single();
    if (data) {
        setRestaurantId(data.id);
        return data.id;
    }
    return null;
  };

  const fetchOrders = async (isInitial: boolean = false) => {
    if (!isAdmin) return;

    // Only show loading on initial load
    if (isInitial) {
      setLoading(true);
    }
    
    try {
      const rId = await fetchRestaurantId();
      if (!rId) return;

      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            *,
            products (*)
          )
        `)
        .eq('restaurant_id', rId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const mappedOrders: Order[] = data.map((o: any) => ({
        id: o.id,
        tableNumber: o.table_number,
        status: o.status as OrderStatus,
        total: Number(o.total),
        createdAt: new Date(o.created_at),
        items: o.order_items.map((oi: any) => ({
          menuItem: {
             id: oi.products?.id,
             name: oi.products?.name,
             price: Number(oi.products?.price),
             image: oi.products?.image,
          },
          quantity: oi.quantity,
          notes: oi.notes
        }))
      }));

      setOrders(mappedOrders);
    } catch (err) {
      console.error('Error fetching orders:', err);
      // On error, keep showing existing data
    } finally {
      if (isInitial) {
        setLoading(false);
      }
    }
  };


  useEffect(() => {
    if (isAdmin) {
      // Initial load - show loading
      fetchOrders(true);
      
      // Realtime updates - silent refresh
      const channel = supabase
        .channel('orders_channel')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'orders' },
          () => {
            fetchOrders(false); // Silent background refresh
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [isAdmin, user]);


  const createOrder = async (cart: CartItem[], tableNumber: string, total: number) => {
    try {
      // ====== VALIDATION PHASE ======
      
      // 1. Validate cart is not empty
      if (!cart || cart.length === 0) {
        throw new Error("Себет бос. Тапсырыс жіберу мүмкін емес.");
      }

      // 2. Validate table number
      const sanitizedTableNumber = tableNumber?.trim() || '1';
      
      // 3. Validate total is a positive number
      const sanitizedTotal = Number(total);
      if (isNaN(sanitizedTotal) || sanitizedTotal <= 0) {
        throw new Error("Жарамсыз жалпы сома.");
      }

      // 4. Get restaurant ID
      const rId = await fetchRestaurantId();
      if (!rId) {
        throw new Error("Мейрамхана табылмады. Бетті жаңартып көріңіз.");
      }

      // 5. Validate all cart items have valid product_id and price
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

      // ====== CREATE ORDER ======
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert([{ 
          restaurant_id: rId,
          table_number: sanitizedTableNumber, 
          total: sanitizedTotal, 
          status: 'pending' 
        }])
        .select()
        .single();

      if (orderError) {
        console.error('Order insert error:', orderError);
        throw new Error(orderError.message || "Тапсырыс құру сәтсіз.");
      }

      if (!orderData?.id) {
        throw new Error("Тапсырыс ID алу сәтсіз.");
      }

      // ====== CREATE ORDER ITEMS ======
      const orderItems = validatedCartItems.map(item => ({
        order_id: orderData.id,
        product_id: item.menuItem.id,
        quantity: Math.floor(item.quantity), // Ensure integer
        price_at_time: Number(item.menuItem.price),
        notes: item.notes || null
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        console.error('Order items insert error:', itemsError);
        // Try to rollback order
        await supabase.from('orders').delete().eq('id', orderData.id);
        throw new Error(itemsError.message || "Тапсырыс элементтерін қосу сәтсіз.");
      }
      
      // Log success
      logger.info('order_created', { 
        order_id: orderData.id, 
        total: sanitizedTotal, 
        items_count: cart.length 
      }, rId);

      return orderData;
    } catch (err: any) {
      console.error('Error creating order:', err);
      // Log failure
      logger.error('order_creation_failed', err, restaurantId || undefined);
      throw err;
    }
  };


  const updateStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId);

      if (error) throw error;
      
      // Log status change
      logger.info('order_status_update', { order_id: orderId, new_status: status }, restaurantId || undefined);
      // fetchOrders() will be triggered by realtime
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
    refresh: fetchOrders
  };
}
