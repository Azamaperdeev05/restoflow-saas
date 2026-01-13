-- ==============================================================================
-- RESTOFLOW SAAS - DATABASE SCHEMA (CONSOLIDATED)
-- ==============================================================================
-- SINGLE SOURCE OF TRUTH (database.sql)
-- Generated: 2026-01-13
--
-- This file creates the complete database structure from scratch for RestoFlow.
-- Includes: Extensions, Tables, Indexes, Functions, Triggers, RLS, and Seed Data.
-- ==============================================================================

-- ==============================================================================
-- 1. EXTENSIONS
-- ==============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================================================
-- 2. TABLES
-- ==============================================================================

-- 2.1 RESTAURANTS
CREATE TABLE IF NOT EXISTS restaurants (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  owner_id UUID REFERENCES auth.users NOT NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL DEFAULT '',
  logo_url TEXT,
  phone TEXT,
  service_fee NUMERIC DEFAULT 10 CHECK (service_fee >= 0 AND service_fee <= 100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.2 CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.3 PRODUCTS
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL CHECK (price >= 0),
  image_url TEXT,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.4 ORDERS
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE NOT NULL,
  table_number TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  total NUMERIC NOT NULL CHECK (total >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.5 ORDER ITEMS
CREATE TABLE IF NOT EXISTS order_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  notes TEXT,
  price_at_time NUMERIC NOT NULL CHECK (price_at_time >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 3. FUNCTIONS & TRIGGERS
-- ==============================================================================

-- 3.1 SLUG GENERATION FUNCTION
-- Generates unique URL-friendly slugs for restaurants
CREATE OR REPLACE FUNCTION generate_restaurant_slug(restaurant_name TEXT)
RETURNS TEXT AS $$
DECLARE
  base_slug TEXT;
  final_slug TEXT;
  counter INTEGER := 0;
  random_suffix TEXT;
BEGIN
  -- Generate base slug: lowercase, replace spaces with -, remove special chars
  base_slug := lower(restaurant_name);
  base_slug := regexp_replace(base_slug, '\s+', '-', 'g');
  base_slug := regexp_replace(base_slug, '[^a-z0-9\-]', '', 'g');
  base_slug := regexp_replace(base_slug, '-+', '-', 'g');
  base_slug := trim(both '-' from base_slug);
  
  -- If empty, use default
  IF base_slug = '' THEN
    base_slug := 'restaurant';
  END IF;
  
  -- Try base slug first
  final_slug := base_slug;
  
  -- Check if exists, if so add random suffix
  WHILE EXISTS (SELECT 1 FROM restaurants WHERE slug = final_slug) LOOP
    counter := counter + 1;
    random_suffix := substr(md5(random()::text), 1, 4);
    final_slug := base_slug || '-' || random_suffix;
    
    IF counter > 10 THEN
      final_slug := base_slug || '-' || extract(epoch from now())::integer;
      EXIT;
    END IF;
  END LOOP;
  
  RETURN final_slug;
END;
$$ LANGUAGE plpgsql;

-- 3.2 TRIGGER FUNCTION FOR AUTO-SLUG
CREATE OR REPLACE FUNCTION trigger_generate_slug()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    NEW.slug := generate_restaurant_slug(NEW.name);
  ELSE
    -- Validate/sanitize provided slug
    NEW.slug := lower(NEW.slug);
    NEW.slug := regexp_replace(NEW.slug, '\s+', '-', 'g');
    NEW.slug := regexp_replace(NEW.slug, '[^a-z0-9\-]', '', 'g');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3.3 APPLY TRIGGER
DROP TRIGGER IF EXISTS restaurant_slug_trigger ON restaurants;
CREATE TRIGGER restaurant_slug_trigger
  BEFORE INSERT OR UPDATE ON restaurants
  FOR EACH ROW
  EXECUTE FUNCTION trigger_generate_slug();

-- ==============================================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- 4.1 RESTAURANTS POLICIES
CREATE POLICY "restaurants_select_public" ON restaurants
  FOR SELECT USING (true);

CREATE POLICY "restaurants_insert_own" ON restaurants
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "restaurants_update_own" ON restaurants
  FOR UPDATE TO authenticated
  USING (auth.uid() = owner_id);

CREATE POLICY "restaurants_delete_own" ON restaurants
  FOR DELETE TO authenticated
  USING (auth.uid() = owner_id);

-- 4.2 CATEGORIES POLICIES
CREATE POLICY "categories_select_public" ON categories
  FOR SELECT USING (true);

CREATE POLICY "categories_insert_owner" ON categories
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE restaurants.id = restaurant_id 
      AND restaurants.owner_id = auth.uid()
    )
  );

CREATE POLICY "categories_update_owner" ON categories
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE restaurants.id = categories.restaurant_id 
      AND restaurants.owner_id = auth.uid()
    )
  );

CREATE POLICY "categories_delete_owner" ON categories
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE restaurants.id = categories.restaurant_id 
      AND restaurants.owner_id = auth.uid()
    )
  );

-- 4.3 PRODUCTS POLICIES
CREATE POLICY "products_select_public" ON products
  FOR SELECT USING (true);

CREATE POLICY "products_insert_owner" ON products
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE restaurants.id = restaurant_id 
      AND restaurants.owner_id = auth.uid()
    )
  );

CREATE POLICY "products_update_owner" ON products
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE restaurants.id = products.restaurant_id 
      AND restaurants.owner_id = auth.uid()
    )
  );

CREATE POLICY "products_delete_owner" ON products
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE restaurants.id = products.restaurant_id 
      AND restaurants.owner_id = auth.uid()
    )
  );

-- 4.4 ORDERS POLICIES (SECURE)
-- INSERT: Anyone (including anonymous guests) can create orders
CREATE POLICY "orders_insert_anyone" ON orders
  FOR INSERT 
  TO anon, authenticated
  WITH CHECK (true);


-- SELECT: Only restaurant owner can read orders
CREATE POLICY "orders_select_owner" ON orders
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE restaurants.id = orders.restaurant_id 
      AND restaurants.owner_id = auth.uid()
    )
  );

-- UPDATE: Only restaurant owner can update status
CREATE POLICY "orders_update_owner" ON orders
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE restaurants.id = orders.restaurant_id 
      AND restaurants.owner_id = auth.uid()
    )
  );

-- 4.5 ORDER ITEMS POLICIES
-- INSERT: Anyone (including anonymous guests) can add items
CREATE POLICY "order_items_insert_anyone" ON order_items
  FOR INSERT 
  TO anon, authenticated
  WITH CHECK (true);


-- SELECT: Only restaurant owner can read items
CREATE POLICY "order_items_select_owner" ON order_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      JOIN restaurants ON restaurants.id = orders.restaurant_id
      WHERE orders.id = order_items.order_id
      AND restaurants.owner_id = auth.uid()
    )
  );

-- ==============================================================================
-- 5. REALTIME
-- ==============================================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'orders'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE orders;
  END IF;
EXCEPTION
  WHEN undefined_object THEN
    NULL;
END $$;

-- ==============================================================================
-- 6. PERMISSIONS (GRANTS)
-- ==============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

/*
  -- 7. SEED DATA (OPTIONAL DEMO) - COMMENTED OUT FOR PRODUCTION
  DO $$
  DECLARE
    demo_restaurant_id UUID;
    demo_owner_id UUID;
    cat_burgers_id UUID;
    cat_pizza_id UUID;
    cat_drinks_id UUID;
    cat_desserts_id UUID;
  BEGIN
    ...
  END $$;
*/

