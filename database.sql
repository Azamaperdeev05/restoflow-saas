-- ==============================================================================
-- RESTOFLOW SAAS - PRODUCTION DATABASE SCHEMA (FINAL v4)
-- ==============================================================================
-- 1. CLEANUP & PERMISSIONS
-- 2. TABLES (Idempotent)
-- 3. FUNCTIONS & TRIGGERS
-- 4. ROW LEVEL SECURITY (RLS)
-- 5. OBSERVABILITY (LOGS)
-- 6. PERFORMANCE INDEXES
-- 7. ALERTING SYSTEM
-- ==============================================================================

-- ==============================================================================
-- 1. BASE PERMISSIONS
-- ==============================================================================
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO postgres, anon, authenticated, service_role;

-- ==============================================================================
-- 2. TABLES
-- ==============================================================================

-- 2.1 RESTAURANTS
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

-- 2.2 CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  sort_order SERIAL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.3 PRODUCTS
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

-- 2.4 ORDERS
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE NOT NULL,
  table_number TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'ready', 'served', 'cancelled')),
  total DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.5 ORDER ITEMS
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
-- 3. FUNCTIONS & TRIGGERS
-- ==============================================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS update_restaurants_modtime ON restaurants;
DROP TRIGGER IF EXISTS update_categories_modtime ON categories;
DROP TRIGGER IF EXISTS update_products_modtime ON products;
DROP TRIGGER IF EXISTS set_slug_on_insert ON restaurants;

-- 3.1 HANDLE NEW USER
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
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3.2 UPDATE TIMESTAMPS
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

-- 3.3 SLUG GENERATION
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
-- 4. ROW LEVEL SECURITY (RLS)
-- ==============================================================================

-- Cleanup
DROP POLICY IF EXISTS "restaurants_select_public" ON restaurants;
DROP POLICY IF EXISTS "restaurants_insert_own" ON restaurants;
DROP POLICY IF EXISTS "restaurants_update_own" ON restaurants;
DROP POLICY IF EXISTS "restaurants_delete_own" ON restaurants;
DROP POLICY IF EXISTS "categories_select_public" ON categories;
DROP POLICY IF EXISTS "categories_all_owner" ON categories;
DROP POLICY IF EXISTS "products_select_public" ON products;
DROP POLICY IF EXISTS "products_all_owner" ON products;
DROP POLICY IF EXISTS "orders_insert_anyone" ON orders;
DROP POLICY IF EXISTS "orders_select_owner" ON orders;
DROP POLICY IF EXISTS "orders_update_owner" ON orders;
DROP POLICY IF EXISTS "order_items_insert_anyone" ON order_items;
DROP POLICY IF EXISTS "order_items_select_owner" ON order_items;

-- Enable RLS
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- 4.1 RESTAURANTS
CREATE POLICY "restaurants_select_public" ON restaurants FOR SELECT USING (true);
CREATE POLICY "restaurants_insert_own" ON restaurants FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "restaurants_update_own" ON restaurants FOR UPDATE TO authenticated USING (auth.uid() = owner_id);
CREATE POLICY "restaurants_delete_own" ON restaurants FOR DELETE TO authenticated USING (auth.uid() = owner_id);

-- 4.2 CATEGORIES
CREATE POLICY "categories_select_public" ON categories FOR SELECT USING (true);
CREATE POLICY "categories_all_owner" ON categories FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM restaurants WHERE restaurants.id = categories.restaurant_id AND restaurants.owner_id = auth.uid()));

-- 4.3 PRODUCTS
CREATE POLICY "products_select_public" ON products FOR SELECT USING (true);
CREATE POLICY "products_all_owner" ON products FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM restaurants WHERE restaurants.id = products.restaurant_id AND restaurants.owner_id = auth.uid()));

-- 4.4 ORDERS
CREATE POLICY "orders_insert_anyone" ON orders FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "orders_select_owner" ON orders FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM restaurants WHERE restaurants.id = orders.restaurant_id AND restaurants.owner_id = auth.uid()));
CREATE POLICY "orders_update_owner" ON orders FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM restaurants WHERE restaurants.id = orders.restaurant_id AND restaurants.owner_id = auth.uid()));

-- 4.5 ORDER ITEMS
CREATE POLICY "order_items_insert_anyone" ON order_items FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "order_items_select_owner" ON order_items FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM orders JOIN restaurants ON restaurants.id = orders.restaurant_id WHERE orders.id = order_items.order_id AND restaurants.owner_id = auth.uid()));

-- ==============================================================================
-- 5. OBSERVABILITY (LOGS)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL, 
  details JSONB,
  severity TEXT DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'error', 'critical')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "logs_insert_any" ON activity_logs FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "logs_select_owner" ON activity_logs FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM restaurants WHERE restaurants.id = activity_logs.restaurant_id AND restaurants.owner_id = auth.uid()) 
    OR (auth.uid() = user_id)
);

-- ==============================================================================
-- 6. PERFORMANCE INDEXES
-- ==============================================================================

CREATE INDEX IF NOT EXISTS idx_restaurants_slug ON restaurants(slug);
CREATE INDEX IF NOT EXISTS idx_restaurants_owner ON restaurants(owner_id);
CREATE INDEX IF NOT EXISTS idx_categories_restaurant ON categories(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_categories_sort ON categories(restaurant_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_products_restaurant ON products(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_orders_restaurant ON orders(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(restaurant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(restaurant_id, status);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_logs_search ON activity_logs(restaurant_id, created_at DESC);

-- ==============================================================================
-- 7. ALERTING SYSTEM
-- ==============================================================================

-- 7.1 Alert History (For De-duplication/Debounce)
CREATE TABLE IF NOT EXISTS alert_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  alert_type TEXT NOT NULL, -- 'order_failed', 'order_stuck', 'error_spike'
  reference_id UUID, -- order_id or log_id
  metadata JSONB,
  sent_at TIMESTAMPTZ DEFAULT NOW()
);

-- Manage Alert History: System only (Service Role)
ALTER TABLE alert_history ENABLE ROW LEVEL SECURITY;
-- No public policies needed; managed by Edge Function (Service Role)

-- Indexes for fast lookups during alerting checks
CREATE INDEX IF NOT EXISTS idx_alert_history_ref ON alert_history(alert_type, reference_id);
CREATE INDEX IF NOT EXISTS idx_alert_history_sent ON alert_history(sent_at);

-- ==============================================================================
-- 8. FINAL PERMISSIONS
-- ==============================================================================
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO postgres, anon, authenticated, service_role;
