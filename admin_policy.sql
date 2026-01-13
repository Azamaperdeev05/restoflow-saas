-- ==============================================================================
-- RESTOFLOW SUPER ADMIN ACCESS
-- Run this in Supabase Query Editor
-- ==============================================================================

-- 1. Create a secure function to check admin email
-- This avoids querying auth.users repeatedly in RLS which can be slow or restricted
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    SELECT email FROM auth.users WHERE id = auth.uid()
  ) IN ('azamaperdeev05@gmail.com', 'admin@restoflow.com');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Add Policy for Subscriptions
DROP POLICY IF EXISTS "admin_all_subscriptions" ON subscriptions;

CREATE POLICY "admin_all_subscriptions" ON subscriptions
FOR ALL
TO authenticated
USING ( is_admin() )
WITH CHECK ( is_admin() );

-- 3. Add Policy for Restaurants (to see names)
DROP POLICY IF EXISTS "admin_all_restaurants" ON restaurants;

CREATE POLICY "admin_all_restaurants" ON restaurants
FOR SELECT
TO authenticated
USING ( is_admin() );

-- 4. Add Policy for Logs
DROP POLICY IF EXISTS "admin_all_logs" ON activity_logs;

CREATE POLICY "admin_all_logs" ON activity_logs
FOR SELECT
TO authenticated
USING ( is_admin() );
