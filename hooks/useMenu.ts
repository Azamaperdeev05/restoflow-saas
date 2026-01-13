import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { MenuItem, Category } from '../types';
import { useAuth } from '../contexts/AuthContext';

export function useMenu(slug?: string) {
  const { user } = useAuth();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);

  const fetchRestaurant = async () => {
    try {
      let rId = null;
      
      // If slug is provided, fetch by slug (public menu)
      if (slug) {
        const { data } = await supabase.from('restaurants').select('id').eq('slug', slug).single();
        rId = data?.id;
      }
      // If admin user, get own restaurant
      else if (user) {
        const { data } = await supabase.from('restaurants').select('id').eq('owner_id', user.id).single();
        rId = data?.id;
      } 
      
      // Fallback if no slug and no user
      if (!rId && !slug) {
        const { data } = await supabase.from('restaurants').select('id').limit(1).single();
        rId = data?.id;
      }

      setRestaurantId(rId);
      return rId;
    } catch (e) {
      console.error("Failed to fetch restaurant", e);
      return null;
    }
  };

  const fetchMenu = async (rId?: string | null) => {
    const activeRestId = rId || restaurantId;
    if (!activeRestId) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch Categories and Products IN PARALLEL for faster load
      const [catResult, itemResult] = await Promise.all([
        supabase
          .from('categories')
          .select('*')
          .eq('restaurant_id', activeRestId)
          .order('name'),
        supabase
          .from('products')
          .select('*')
          .eq('restaurant_id', activeRestId)
          .order('name')
      ]);

      if (catResult.error) throw catResult.error;
      if (itemResult.error) throw itemResult.error;

      setCategories(catResult.data || []);

      const mappedItems: MenuItem[] = (itemResult.data || []).map((i: any) => ({
        id: i.id,
        name: i.name,
        description: i.description,
        price: Number(i.price),
        imageUrl: i.image_url,
        categoryId: i.category_id,
        isAvailable: i.is_available,
      }));

      setItems(mappedItems);
    } catch (err: any) {
      console.error('Error fetching menu:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurant().then(id => {
       if (id) fetchMenu(id);
       else setLoading(false);
    });
  }, [user, slug]);

  // Admin Actions
  const addCategory = async (name: string) => {
    if (!restaurantId) return;
    const { error } = await supabase.from('categories').insert([{ name, restaurant_id: restaurantId }]);
    if (error) throw error;
    await fetchMenu();
  };

  const addItem = async (item: Omit<MenuItem, 'id'>) => {
    if (!restaurantId) return;
    const dbItem = {
      restaurant_id: restaurantId,
      name: item.name,
      description: item.description,
      price: item.price,
      image_url: item.imageUrl,
      category_id: item.categoryId,
      is_available: item.isAvailable,
    };

    const { error } = await supabase.from('products').insert([dbItem]);
    if (error) throw error;
    await fetchMenu();
  };

  const updateItem = async (id: string, updates: Partial<MenuItem>) => {
    const dbUpdates: any = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.price !== undefined) dbUpdates.price = updates.price;
    if (updates.imageUrl !== undefined) dbUpdates.image_url = updates.imageUrl;
    if (updates.categoryId !== undefined) dbUpdates.category_id = updates.categoryId;
    if (updates.isAvailable !== undefined) dbUpdates.is_available = updates.isAvailable;

    const { error } = await supabase.from('products').update(dbUpdates).eq('id', id);
    if (error) throw error;
    await fetchMenu();
  };

  const deleteItem = async (id: string) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
    await fetchMenu();
  };

  return {
    items,
    categories,
    loading,
    error,
    refresh: () => fetchMenu(),
    addCategory,
    addItem,
    updateItem,
    deleteItem
  };
}
