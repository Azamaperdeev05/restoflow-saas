import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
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
        let data = null;
        const selectFields = 'id, name, slug, logo_url, phone, service_fee';
        
        // If slug is provided, fetch by slug (public menu)
        if (slug) {
          const res = await supabase
            .from('restaurants')
            .select(selectFields)
            .eq('slug', slug)
            .single();
          data = res.data;
        }
        // If logged in and no slug, get owned restaurant
        else if (user) {
          const res = await supabase
            .from('restaurants')
            .select(selectFields)
            .eq('owner_id', user.id)
            .single();
          data = res.data;
        }
        
        // Fallback: get first available restaurant
        if (!data && !slug) {
          const res = await supabase
            .from('restaurants')
            .select(selectFields)
            .limit(1)
            .single();
          data = res.data;
        }

        const restaurantData = data ? {
          id: data.id,
          name: data.name,
          slug: data.slug,
          logoUrl: data.logo_url,
          phone: data.phone,
          service_fee: data.service_fee ?? 10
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

