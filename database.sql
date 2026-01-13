-- ==============================================================================
-- RESTOFLOW SAAS - FINAL CORRECTED DATABASE SCHEMA
-- ==============================================================================
-- This script is idempotent: it works on both empty and existing databases.
-- Order of operations:
-- 1. Create Tables (if not exist)
-- 2. Functions & Triggers
-- 3. Cleanup Old Policies (Safe because tables exist)
-- 4. Create New Policies
-- ==============================================================================

-- ==============================================================================
-- 1. TABLES (Create first to ensure they exist)
-- ==============================================================================

-- 1.1 RESTAURANTS
CREATE TABLE IF NOT EXISTS restaurants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  logo_url TEXT,
  phone TEXT,
  service_fee DECIMAL(4, 1) DEFAULT 0 CHECK (service_fee >= 0 AND service_fee <= 100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 1.2 CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  sort_order SERIAL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 1.3 PRODUCTS
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
  image_url TEXT,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 1.4 ORDERS
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE NOT NULL,
  table_number TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'ready', 'served', 'cancelled')),
  total DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 1.5 ORDER ITEMS
CREATE TABLE IF NOT EXISTS order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price_at_time DECIMAL(10, 2) NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 2. FUNCTIONS & TRIGGERS
-- ==============================================================================

-- 2.1 Trigger to clean up dependencies first
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS update_restaurants_modtime ON restaurants;
DROP TRIGGER IF EXISTS update_categories_modtime ON categories;
DROP TRIGGER IF EXISTS update_products_modtime ON products;
DROP TRIGGER IF EXISTS set_slug_on_insert ON restaurants;

-- 2.2 Handle New User Signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.restaurants (owner_id, name, slug)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', 'My Restaurant'),
    LOWER(REGEXP_REPLACE(gen_random_uuid()::text, '-', '', 'g')) -- Temp unique slug
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2.3 Update `updated_at` timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_restaurants_modtime
  BEFORE UPDATE ON restaurants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_modtime
  BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_modtime
  BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 2.4 Auto-generate Slug from Name
CREATE OR REPLACE FUNCTION trigger_generate_slug()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    NEW.slug := LOWER(REGEXP_REPLACE(NEW.name, '[^a-zA-Z0-9]', '-', 'g')) || '-' || SUBSTRING(gen_random_uuid()::text, 1, 6);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_slug_on_insert
  BEFORE INSERT ON restaurants
  FOR EACH ROW
  EXECUTE FUNCTION trigger_generate_slug();

-- ==============================================================================
-- 3. CLEANUP OLD POLICIES (Now safe because tables exist)
-- ==============================================================================

-- Drop all existing policies to ensure clean state
DROP POLICY IF EXISTS "restaurants_select_public" ON restaurants;
DROP POLICY IF EXISTS "restaurants_insert_own" ON restaurants;
DROP POLICY IF EXISTS "restaurants_update_own" ON restaurants;
DROP POLICY IF EXISTS "restaurants_delete_own" ON restaurants;

DROP POLICY IF EXISTS "categories_select_public" ON categories;
DROP POLICY IF EXISTS "categories_all_owner" ON categories;

DROP POLICY IF EXISTS "products_select_public" ON products;
DROP POLICY IF EXISTS "products_all_owner" ON products;

DROP POLICY IF EXISTS "orders_insert_anyone" ON orders;
DROP POLICY IF EXISTS "orders_insert_public" ON orders;
DROP POLICY IF EXISTS "orders_select_owner" ON orders;
DROP POLICY IF EXISTS "orders_update_owner" ON orders;
DROP POLICY IF EXISTS "orders_delete_owner" ON orders;

DROP POLICY IF EXISTS "order_items_insert_anyone" ON order_items;
DROP POLICY IF EXISTS "order_items_insert_public" ON order_items;
DROP POLICY IF EXISTS "order_items_select_owner" ON order_items;
DROP POLICY IF EXISTS "order_items_delete_owner" ON order_items;

-- ==============================================================================
-- 4. ENABLE RLS AND CREATE NEW POLICIES
-- ==============================================================================

ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- 4.1 RESTAURANTS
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

-- 4.2 CATEGORIES
CREATE POLICY "categories_select_public" ON categories
  FOR SELECT USING (true);

CREATE POLICY "categories_all_owner" ON categories
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE restaurants.id = categories.restaurant_id 
      AND restaurants.owner_id = auth.uid()
    )
  );

-- 4.3 PRODUCTS
CREATE POLICY "products_select_public" ON products
  FOR SELECT USING (true);

CREATE POLICY "products_all_owner" ON products
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE restaurants.id = products.restaurant_id 
      AND restaurants.owner_id = auth.uid()
    )
  );

-- 4.4 ORDERS (CRITICAL UPDATE)
-- INSERT: Public/Anon + Auth can create orders
CREATE POLICY "orders_insert_anyone" ON orders
  FOR INSERT 
  TO anon, authenticated
  WITH CHECK (true);

-- SELECT: Only Owner
CREATE POLICY "orders_select_owner" ON orders
  FOR SELECT 
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE restaurants.id = orders.restaurant_id 
      AND restaurants.owner_id = auth.uid()
    )
  );

-- UPDATE: Only Owner (Status changes)
CREATE POLICY "orders_update_owner" ON orders
  FOR UPDATE 
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE restaurants.id = orders.restaurant_id 
      AND restaurants.owner_id = auth.uid()
    )
  );

-- 4.5 ORDER ITEMS
-- INSERT: Public/Anon + Auth can add items
CREATE POLICY "order_items_insert_anyone" ON order_items
  FOR INSERT 
  TO anon, authenticated
  WITH CHECK (true);

-- SELECT: Only Owner
CREATE POLICY "order_items_select_owner" ON order_items
  FOR SELECT 
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      JOIN restaurants ON restaurants.id = orders.restaurant_id
      WHERE orders.id = order_items.order_id
      AND restaurants.owner_id = auth.uid()
    )
  );

