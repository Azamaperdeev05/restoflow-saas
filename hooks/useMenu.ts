import { useState, useEffect, useRef, useCallback } from 'react';
import { db } from '../lib/firebase';
import { 
  collection, query, where, getDocs, doc, addDoc, updateDoc, deleteDoc, limit 
} from 'firebase/firestore';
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
        const q = query(collection(db, 'restaurants'), where('slug', '==', slug), limit(1));
        const snap = await getDocs(q);
        if (!snap.empty) {
          rId = snap.docs[0].id;
        }
      }
      // If admin user, get own restaurant
      else if (user) {
        const q = query(collection(db, 'restaurants'), where('ownerId', '==', user.id), limit(1));
        const snap = await getDocs(q);
        if (!snap.empty) {
          rId = snap.docs[0].id;
        }
      } 
      
      // Fallback if no slug and no user
      if (!rId && !slug) {
        const q = query(collection(db, 'restaurants'), limit(1));
        const snap = await getDocs(q);
        if (!snap.empty) {
          rId = snap.docs[0].id;
        }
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

      // Fetch Categories and Products in parallel
      const [catResult, itemResult] = await Promise.all([
        getDocs(collection(db, 'restaurants', activeRestId, 'categories')),
        getDocs(collection(db, 'restaurants', activeRestId, 'products'))
      ]);

      const mappedCategories: Category[] = catResult.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name || ''
      }));

      // Sort categories alphabetically
      mappedCategories.sort((a, b) => a.name.localeCompare(b.name));
      setCategories(mappedCategories);

      const mappedItems: MenuItem[] = itemResult.docs.map(doc => {
        const d = doc.data();
        return {
          id: doc.id,
          name: d.name || '',
          description: d.description || '',
          price: Number(d.price || 0),
          imageUrl: d.imageUrl || '',
          categoryId: d.categoryId || '',
          isAvailable: d.isAvailable !== false,
        };
      });

      // Sort products alphabetically
      mappedItems.sort((a, b) => a.name.localeCompare(b.name));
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
    await addDoc(collection(db, 'restaurants', restaurantIdRef.current, 'categories'), {
      name: name.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    await fetchMenu();
  };

  const addItem = async (item: Omit<MenuItem, 'id'>) => {
    if (!restaurantIdRef.current) return;
    const dbItem = {
      name: item.name,
      description: item.description,
      price: Number(item.price),
      imageUrl: item.imageUrl,
      categoryId: item.categoryId,
      isAvailable: item.isAvailable,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await addDoc(collection(db, 'restaurants', restaurantIdRef.current, 'products'), dbItem);
    await fetchMenu();
  };

  const updateItem = async (id: string, updates: Partial<MenuItem>) => {
    if (!restaurantIdRef.current) return;
    const dbUpdates: any = {
      updatedAt: new Date().toISOString()
    };
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.price !== undefined) dbUpdates.price = Number(updates.price);
    if (updates.imageUrl !== undefined) dbUpdates.imageUrl = updates.imageUrl;
    if (updates.categoryId !== undefined) dbUpdates.categoryId = updates.categoryId;
    if (updates.isAvailable !== undefined) dbUpdates.isAvailable = updates.isAvailable;

    await updateDoc(doc(db, 'restaurants', restaurantIdRef.current, 'products', id), dbUpdates);
    
    // Optimistic UI update
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, ...updates } : item
    ));
  };

  const deleteItem = async (id: string) => {
    if (!restaurantIdRef.current) return;
    await deleteDoc(doc(db, 'restaurants', restaurantIdRef.current, 'products', id));
    
    // Optimistic UI update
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
