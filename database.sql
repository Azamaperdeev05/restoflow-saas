-- ==============================================================================
-- RESTOFLOW SAAS - PRODUCTION DATABASE (COMPLETE v9)
-- Single Source of Truth
-- Includes:
-- 1. Tables (Core + Subscriptions + Logs)
-- 2. Security (RLS + Grants)
-- 3. Automation (Triggers)
-- 4. Logic (Limits + Feauture Gating)
-- 5. Admin Access (Super Admin Policies)
-- ==============================================================================

-- ==============================================================================
-- 1. BASE CLEANUP & PERMISSIONS
-- ==============================================================================
-- Reset permissions for cleanliness
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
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
  category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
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

-- 2.6 SUBSCRIPTION PLANS
CREATE TABLE IF NOT EXISTS subscription_plans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  price_monthly DECIMAL(10, 2) NOT NULL DEFAULT 0,
  max_branches INTEGER DEFAULT 1,
  max_products INTEGER DEFAULT 50,
  max_orders_per_month INTEGER,
  features JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.7 SUBSCRIPTIONS
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE UNIQUE NOT NULL,
  plan_id UUID REFERENCES subscription_plans(id) NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'trialing', 'past_due', 'canceled')),
  trial_ends_at TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  
  -- Manual Upgrade Fields
  upgrade_requested_at TIMESTAMPTZ,
  requested_plan_code TEXT,
  approved_at TIMESTAMPTZ,
  approved_by UUID REFERENCES auth.users(id),
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.8 ACTIVITY LOGS
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL, 
  details JSONB,
  severity TEXT DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'error', 'critical')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.9 ALERT HISTORY
CREATE TABLE IF NOT EXISTS alert_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  alert_type TEXT NOT NULL,
  reference_id UUID,
  metadata JSONB,
  sent_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.10 WAITER CALLS
CREATE TABLE IF NOT EXISTS waiter_calls (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE NOT NULL,
  table_number TEXT NOT NULL,
  guest_id TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'acknowledged')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 3. FUNCTIONS & TRIGGERS
-- ==============================================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS update_restaurants_modtime ON restaurants;
DROP TRIGGER IF EXISTS update_categories_modtime ON categories;
DROP TRIGGER IF EXISTS update_products_modtime ON products;
DROP TRIGGER IF EXISTS update_subscriptions_modtime ON subscriptions;
DROP TRIGGER IF EXISTS set_slug_on_insert ON restaurants;
DROP TRIGGER IF EXISTS on_restaurant_created_create_sub ON restaurants;
DROP TRIGGER IF EXISTS check_products_limit_trigger ON products;
DROP TRIGGER IF EXISTS check_orders_limit_trigger ON orders;

-- Handle New User (Create restaurant)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.restaurants (owner_id, name, slug)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', 'My Restaurant'),
    LOWER(REGEXP_REPLACE(gen_random_uuid()::text, '-', '', 'g'))
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-Create Free Sub
CREATE OR REPLACE FUNCTION public.handle_new_restaurant_subscription()
RETURNS TRIGGER AS $$
DECLARE
  free_plan_id UUID;
BEGIN
  SELECT id INTO free_plan_id FROM public.subscription_plans WHERE code = 'free' LIMIT 1;
  IF free_plan_id IS NOT NULL THEN
    INSERT INTO public.subscriptions (restaurant_id, plan_id, status)
    VALUES (NEW.id, free_plan_id, 'active');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_restaurant_created_create_sub
  AFTER INSERT ON restaurants
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_restaurant_subscription();

-- Timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_restaurants_modtime BEFORE UPDATE ON restaurants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_categories_modtime BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_modtime BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_subscriptions_modtime BEFORE UPDATE ON subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_waiter_calls_modtime BEFORE UPDATE ON waiter_calls FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Slugs
CREATE OR REPLACE FUNCTION trigger_generate_slug()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    NEW.slug := LOWER(REGEXP_REPLACE(NEW.name, '[^a-zA-Z0-9]', '-', 'g')) || '-' || SUBSTRING(gen_random_uuid()::text, 1, 6);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_slug_on_insert BEFORE INSERT ON restaurants FOR EACH ROW EXECUTE FUNCTION trigger_generate_slug();

-- Feature Gating Logic
CREATE OR REPLACE FUNCTION public.check_feature_access(
  target_restaurant_id UUID,
  feature_key TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
  access_allowed BOOLEAN;
BEGIN
  SELECT (p.features ->> feature_key)::BOOLEAN
  INTO access_allowed
  FROM public.subscriptions s
  JOIN public.subscription_plans p ON s.plan_id = p.id
  WHERE s.restaurant_id = target_restaurant_id
    AND s.status IN ('active', 'trialing');

  RETURN COALESCE(access_allowed, false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Enforce Product Limit
CREATE OR REPLACE FUNCTION public.enforce_product_limit()
RETURNS TRIGGER AS $$
DECLARE
  current_count INTEGER;
  max_allowed INTEGER;
BEGIN
  SELECT p.max_products INTO max_allowed
  FROM public.subscriptions s
  JOIN public.subscription_plans p ON s.plan_id = p.id
  WHERE s.restaurant_id = NEW.restaurant_id
  AND s.status IN ('active', 'trialing');

  IF max_allowed IS NULL THEN RETURN NEW; END IF;

  SELECT count(*) INTO current_count FROM public.products WHERE restaurant_id = NEW.restaurant_id;

  IF current_count >= max_allowed THEN
    RAISE EXCEPTION 'Plan limit reached: You can strictly create % products.', max_allowed;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER check_products_limit_trigger BEFORE INSERT ON products FOR EACH ROW EXECUTE FUNCTION enforce_product_limit();

-- Enforce Order Limit
CREATE OR REPLACE FUNCTION public.enforce_order_limit()
RETURNS TRIGGER AS $$
DECLARE
  current_count INTEGER;
  max_allowed INTEGER;
  start_of_month TIMESTAMPTZ;
BEGIN
  SELECT p.max_orders_per_month INTO max_allowed
  FROM public.subscriptions s
  JOIN public.subscription_plans p ON s.plan_id = p.id
  WHERE s.restaurant_id = NEW.restaurant_id
  AND s.status IN ('active', 'trialing');

  IF max_allowed IS NULL THEN RETURN NEW; END IF;

  start_of_month := date_trunc('month', NOW());
  
  SELECT count(*) INTO current_count FROM public.orders 
  WHERE restaurant_id = NEW.restaurant_id AND created_at >= start_of_month;

  IF current_count >= max_allowed THEN
    RAISE EXCEPTION 'Monthly order limit reached (% orders). Upgrade to accept more.', max_allowed;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER check_orders_limit_trigger BEFORE INSERT ON orders FOR EACH ROW EXECUTE FUNCTION enforce_order_limit();

-- Super Admin Helper
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    SELECT email FROM auth.users WHERE id = auth.uid()
  ) IN ('azamaperdeev05@gmail.com', 'admin@restoflow.com');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 4. ROW LEVEL SECURITY (RLS) & GRANTS
-- ==============================================================================

-- Core Grants
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, service_role;
GRANT SELECT, INSERT, DELETE ON restaurants TO authenticated;
GRANT UPDATE ON restaurants TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON categories TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON products TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON orders TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON order_items TO authenticated;
GRANT SELECT ON subscription_plans TO authenticated;
GRANT SELECT ON subscription_plans TO anon;

-- Secure Grants (Manual Upgrade)
GRANT SELECT ON subscriptions TO authenticated;
-- Allow user to UPDATE ONLY these two columns to request upgrade
GRANT UPDATE (upgrade_requested_at, requested_plan_code) ON subscriptions TO authenticated;

GRANT ALL ON activity_logs TO authenticated;
GRANT ALL ON alert_history TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON waiter_calls TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON waiter_calls TO anon;

ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE waiter_calls ENABLE ROW LEVEL SECURITY;

-- 4.1 RESTAURANTS
CREATE POLICY "restaurants_select_public" ON restaurants FOR SELECT USING (true);
CREATE POLICY "restaurants_insert_own" ON restaurants FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "restaurants_update_own" ON restaurants FOR UPDATE TO authenticated USING (auth.uid() = owner_id);
CREATE POLICY "restaurants_delete_own" ON restaurants FOR DELETE TO authenticated USING (auth.uid() = owner_id);
-- Admin Override
CREATE POLICY "admin_all_restaurants" ON restaurants FOR SELECT TO authenticated USING (is_admin());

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

-- 4.6 PLANS
CREATE POLICY "plans_select_public" ON subscription_plans FOR SELECT USING (true);

-- ==============================================================================
-- 9. FINAL SEQUENCE PERMISSIONS (CRITICAL FIX)
-- ==============================================================================
-- Must be run AFTER creating tables with SERIAL columns
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- End of File

-- 4.7 SUBSCRIPTIONS
-- Owner View
CREATE POLICY "subscriptions_select_owner" ON subscriptions FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM restaurants WHERE restaurants.id = subscriptions.restaurant_id AND restaurants.owner_id = auth.uid())
);
-- Owner Request Upgrade
CREATE POLICY "subscriptions_update_own" ON subscriptions FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM restaurants WHERE restaurants.id = subscriptions.restaurant_id AND restaurants.owner_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM restaurants WHERE restaurants.id = subscriptions.restaurant_id AND restaurants.owner_id = auth.uid()));
-- Admin Infinite Power
CREATE POLICY "admin_all_subscriptions" ON subscriptions FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- 4.8 ACTIVITY LOGS
-- Owner View
CREATE POLICY "logs_insert_any" ON activity_logs FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "logs_select_owner" ON activity_logs FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM restaurants WHERE restaurants.id = activity_logs.restaurant_id AND restaurants.owner_id = auth.uid()) 
    OR (auth.uid() = user_id)
);
-- Admin View All
CREATE POLICY "admin_all_logs" ON activity_logs FOR SELECT TO authenticated USING (is_admin());

-- ==============================================================================
-- 5. PERFORMANCE INDEXES
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_restaurants_slug ON restaurants(slug);
CREATE INDEX IF NOT EXISTS idx_restaurants_owner ON restaurants(owner_id);
CREATE INDEX IF NOT EXISTS idx_categories_restaurant ON categories(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_products_restaurant ON products(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_orders_restaurant ON orders(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(restaurant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_logs_search ON activity_logs(restaurant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_subscriptions_restaurant ON subscriptions(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_alert_history_ref ON alert_history(alert_type, reference_id);
CREATE INDEX IF NOT EXISTS idx_waiter_calls_restaurant ON waiter_calls(restaurant_id, status);

-- ==============================================================================
-- 6. INITIAL DATA SEEDING
-- ==============================================================================
INSERT INTO public.subscription_plans (code, name, price_monthly, max_branches, max_products, max_orders_per_month, features)
VALUES 
  ('free', 'Free Start', 0, 1, 50, 100, '{"analytics": false, "api": false, "ai": false}'::jsonb),
  ('pro', 'Pro Growth', 4900, 3, 500, NULL, '{"analytics": true, "api": false, "ai": false}'::jsonb),
  ('business', 'Business', 14900, 10, 10000, NULL, '{"analytics": true, "api": true, "ai": true}'::jsonb)
ON CONFLICT (code) DO UPDATE 
SET 
  price_monthly = EXCLUDED.price_monthly,
  max_products = EXCLUDED.max_products,
  max_orders_per_month = EXCLUDED.max_orders_per_month,
  features = EXCLUDED.features;

-- 4.9 WAITER CALLS
CREATE POLICY "waiter_calls_insert_anyone" ON waiter_calls FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "waiter_calls_select_public" ON waiter_calls FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "waiter_calls_delete_anyone" ON waiter_calls FOR DELETE TO anon, authenticated USING (true);
CREATE POLICY "waiter_calls_all_owner" ON waiter_calls FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM restaurants WHERE restaurants.id = waiter_calls.restaurant_id AND restaurants.owner_id = auth.uid())
);

-- End of File
