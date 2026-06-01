import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, limit, getDocs } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';

interface Restaurant {
  id: string;
  name: string;
  slug: string | null;
  logoUrl?: string | null;
  phone?: string | null;
  service_fee: number;
}

export function useRestaurant(slug?: string) {
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRestaurant = async () => {
      setLoading(true);
      try {
        let restaurantDoc: any = null;

        // If slug is provided, fetch by slug (public menu)
        if (slug) {
          const q = query(collection(db, 'restaurants'), where('slug', '==', slug), limit(1));
          const querySnapshot = await getDocs(q);
          if (!querySnapshot.empty) {
            restaurantDoc = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
          }
        }
        // If logged in and no slug, get owned restaurant
        else if (user) {
          const q = query(collection(db, 'restaurants'), where('ownerId', '==', user.id), limit(1));
          const querySnapshot = await getDocs(q);
          if (!querySnapshot.empty) {
            restaurantDoc = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
          }
        }

        // Fallback: get first available restaurant
        if (!restaurantDoc && !slug) {
          const q = query(collection(db, 'restaurants'), limit(1));
          const querySnapshot = await getDocs(q);
          if (!querySnapshot.empty) {
            restaurantDoc = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
          }
        }

        const restaurantData = restaurantDoc ? {
          id: restaurantDoc.id,
          name: restaurantDoc.name,
          slug: restaurantDoc.slug,
          logoUrl: restaurantDoc.logoUrl || null,
          phone: restaurantDoc.phone || null,
          service_fee: restaurantDoc.serviceFee ?? 10
        } : null;

        setRestaurant(restaurantData);
      } catch (err) {
        console.error('Error fetching restaurant:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurant();
  }, [user, slug]);

  return { restaurant, loading };
}
