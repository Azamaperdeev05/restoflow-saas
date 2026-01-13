-- ============================================
-- RESTOFLOW SAAS - COMPLETE DATABASE SCHEMA
-- ============================================
-- ТОЛЫҚ ҚАЙТА ҚҰРУ ҮШІН
-- ============================================

-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- STEP 1: CREATE TABLES
-- ============================================

-- 1. Restaurants Table
CREATE TABLE IF NOT EXISTS restaurants (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  owner_id UUID REFERENCES auth.users NOT NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Products Table
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL,
  image TEXT,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE NOT NULL,
  table_number TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  total NUMERIC NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL,
  notes TEXT,
  price_at_time NUMERIC NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- STEP 2: GRANT SCHEMA PERMISSIONS
-- ============================================
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;

-- ============================================
-- STEP 3: GRANT TABLE PERMISSIONS
-- ============================================
GRANT ALL ON restaurants TO anon;
GRANT ALL ON restaurants TO authenticated;

GRANT ALL ON categories TO anon;
GRANT ALL ON categories TO authenticated;

GRANT ALL ON products TO anon;
GRANT ALL ON products TO authenticated;

GRANT ALL ON orders TO anon;
GRANT ALL ON orders TO authenticated;

GRANT ALL ON order_items TO anon;
GRANT ALL ON order_items TO authenticated;

-- ============================================
-- STEP 4: ENABLE ROW LEVEL SECURITY
-- ============================================
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- ============================================
-- STEP 5: DROP OLD POLICIES (if exist)
-- ============================================
DROP POLICY IF EXISTS "restaurants_select_public" ON restaurants;
DROP POLICY IF EXISTS "restaurants_insert_own" ON restaurants;
DROP POLICY IF EXISTS "restaurants_update_own" ON restaurants;
DROP POLICY IF EXISTS "restaurants_delete_own" ON restaurants;

DROP POLICY IF EXISTS "categories_select_public" ON categories;
DROP POLICY IF EXISTS "categories_insert_owner" ON categories;
DROP POLICY IF EXISTS "categories_update_owner" ON categories;
DROP POLICY IF EXISTS "categories_delete_owner" ON categories;

DROP POLICY IF EXISTS "products_select_public" ON products;
DROP POLICY IF EXISTS "products_insert_owner" ON products;
DROP POLICY IF EXISTS "products_update_owner" ON products;
DROP POLICY IF EXISTS "products_delete_owner" ON products;

DROP POLICY IF EXISTS "orders_insert_public" ON orders;
DROP POLICY IF EXISTS "orders_select_owner" ON orders;
DROP POLICY IF EXISTS "orders_update_owner" ON orders;

DROP POLICY IF EXISTS "order_items_insert_public" ON order_items;
DROP POLICY IF EXISTS "order_items_select_public" ON order_items;

-- ============================================
-- STEP 6: CREATE RLS POLICIES - RESTAURANTS
-- ============================================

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

-- ============================================
-- STEP 7: CREATE RLS POLICIES - CATEGORIES
-- ============================================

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

-- ============================================
-- STEP 8: CREATE RLS POLICIES - PRODUCTS
-- ============================================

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

-- ============================================
-- STEP 9: CREATE RLS POLICIES - ORDERS
-- ============================================

CREATE POLICY "orders_insert_public" ON orders
  FOR INSERT WITH CHECK (true);

CREATE POLICY "orders_select_owner" ON orders
  FOR SELECT USING (true);

CREATE POLICY "orders_update_owner" ON orders
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE restaurants.id = orders.restaurant_id 
      AND restaurants.owner_id = auth.uid()
    )
  );

-- ============================================
-- STEP 10: CREATE RLS POLICIES - ORDER ITEMS
-- ============================================

CREATE POLICY "order_items_insert_public" ON order_items
  FOR INSERT WITH CHECK (true);

CREATE POLICY "order_items_select_public" ON order_items
  FOR SELECT USING (true);

-- ============================================
-- STEP 11: ENABLE REALTIME
-- ============================================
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
    -- Publication doesn't exist, skip
    NULL;
END $$;

-- ============================================
-- DONE! Verification
-- ============================================
SELECT 
  'Tables Created' as status,
  COUNT(*) as count 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('restaurants', 'categories', 'products', 'orders', 'order_items');

SELECT 
  'Policies Created' as status,
  COUNT(*) as count 
FROM pg_policies 
WHERE schemaname = 'public';