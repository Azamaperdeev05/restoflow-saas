import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Order, OrderItem, OrderStatus, CartItem } from '../types';
import { useAuth } from '../contexts/AuthContext';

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

  const fetchOrders = async () => {
    if (!isAdmin) return;

    setLoading(true);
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
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchOrders();
      
      const channel = supabase
        .channel('orders_channel')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'orders' },
          () => {
            fetchOrders();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [isAdmin, user]); // Re-fetch if user changes

  const createOrder = async (cart: CartItem[], tableNumber: string, total: number) => {
    try {
      const rId = await fetchRestaurantId();
      if (!rId) throw new Error("No restaurant context found");

      // 1. Create Order
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert([{ 
            restaurant_id: rId,
            table_number: tableNumber, 
            total, 
            status: 'pending' 
        }])
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Create Order Items
      const orderItems = cart.map(item => ({
        order_id: orderData.id,
        product_id: item.menuItem.id, // menuItem.id maps to product_id now
        quantity: item.quantity,
        price_at_time: item.menuItem.price,
        notes: item.notes
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;
      
      return orderData;
    } catch (err) {
      console.error('Error creating order:', err);
      throw err;
    }
  };

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId);

    if (error) throw error;
    // fetchOrders() will be triggered by realtime
  };

  return {
    orders,
    loading,
    createOrder,
    updateStatus,
    refresh: fetchOrders
  };
}
