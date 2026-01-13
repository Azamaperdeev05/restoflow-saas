import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { MenuItem, Category } from '../types';
import { useAuth } from '../contexts/AuthContext';

export function useMenu(slug?: string) {
  const { user } = useAuth();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const restaurantIdRef = useRef<string | null>(null);

  const fetchRestaurant = useCallback(async () => {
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

      restaurantIdRef.current = rId;
      return rId;
    } catch (e) {
      console.error("Failed to fetch restaurant", e);
      return null;
    }
  }, [slug, user]);

  const fetchMenu = useCallback(async (rId?: string | null) => {
    const activeRestId = rId || restaurantIdRef.current;
    if (!activeRestId) return;

    try {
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
        description: i.description || '',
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
      setIsInitialLoad(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchRestaurant().then(id => {
      if (id) fetchMenu(id);
      else setIsInitialLoad(false);
    });
  }, [user, slug, fetchRestaurant, fetchMenu]);

  // Admin Actions (these automatically refresh UI after completion)
  const addCategory = async (name: string) => {
    if (!restaurantIdRef.current) return;
    const { error } = await supabase.from('categories').insert([{ name, restaurant_id: restaurantIdRef.current }]);
    if (error) throw error;
    await fetchMenu();
  };

  const addItem = async (item: Omit<MenuItem, 'id'>) => {
    if (!restaurantIdRef.current) return;
    const dbItem = {
      restaurant_id: restaurantIdRef.current,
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
    
    // Optimistic UI update - update local state immediately
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, ...updates } : item
    ));
  };

  const deleteItem = async (id: string) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
    
    // Optimistic UI update - remove from local state immediately
    setItems(prev => prev.filter(item => item.id !== id));
  };

  return {
    items,
    categories,
    loading: isInitialLoad,
    error,
    refresh: () => fetchMenu(),
    addCategory,
    addItem,
    updateItem,
    deleteItem
  };
}
