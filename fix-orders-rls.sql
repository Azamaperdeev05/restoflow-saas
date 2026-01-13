-- ==============================================================================
-- RESTOFLOW - FIX RLS POLICIES FOR ORDERS
-- ==============================================================================
-- Run this SQL in Supabase SQL Editor to fix the order insertion issue
-- ==============================================================================
-- Drop existing orders policies
DROP POLICY IF EXISTS "orders_insert_public" ON orders;

DROP POLICY IF EXISTS "orders_select_owner" ON orders;

DROP POLICY IF EXISTS "orders_update_owner" ON orders;

DROP POLICY IF EXISTS "orders_delete_owner" ON orders;

DROP POLICY IF EXISTS "Enable insert for public" ON orders;

DROP POLICY IF EXISTS "Enable read access for all users" ON orders;

-- Drop existing order_items policies
DROP POLICY IF EXISTS "order_items_insert_public" ON order_items;

DROP POLICY IF EXISTS "order_items_select_owner" ON order_items;

DROP POLICY IF EXISTS "order_items_delete_owner" ON order_items;

DROP POLICY IF EXISTS "Enable insert for public" ON order_items;

DROP POLICY IF EXISTS "Enable read access for all users" ON order_items;

-- Ensure RLS is enabled
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- ==============================================================================
-- ORDERS POLICIES
-- ==============================================================================
-- INSERT: Anyone (including anonymous/public) can create orders
CREATE POLICY "orders_insert_anyone" ON orders FOR INSERT TO anon,
authenticated
WITH
    CHECK (true);

-- SELECT: Restaurant owner can read their orders
CREATE POLICY "orders_select_owner" ON orders FOR
SELECT
    TO authenticated USING (
        EXISTS (
            SELECT
                1
            FROM
                restaurants
            WHERE
                restaurants.id = orders.restaurant_id
                AND restaurants.owner_id = auth.uid ()
        )
    );

-- UPDATE: Restaurant owner can update order status
CREATE POLICY "orders_update_owner" ON orders FOR
UPDATE TO authenticated USING (
    EXISTS (
        SELECT
            1
        FROM
            restaurants
        WHERE
            restaurants.id = orders.restaurant_id
            AND restaurants.owner_id = auth.uid ()
    )
);

-- ==============================================================================
-- ORDER_ITEMS POLICIES
-- ==============================================================================
-- INSERT: Anyone (including anonymous/public) can add order items
CREATE POLICY "order_items_insert_anyone" ON order_items FOR INSERT TO anon,
authenticated
WITH
    CHECK (true);

-- SELECT: Restaurant owner can read order items
CREATE POLICY "order_items_select_owner" ON order_items FOR
SELECT
    TO authenticated USING (
        EXISTS (
            SELECT
                1
            FROM
                orders
                JOIN restaurants ON restaurants.id = orders.restaurant_id
            WHERE
                orders.id = order_items.order_id
                AND restaurants.owner_id = auth.uid ()
        )
    );

-- ==============================================================================
-- VERIFY POLICIES
-- ==============================================================================
-- Run this to check if policies are correctly applied:
-- SELECT * FROM pg_policies WHERE tablename IN ('orders', 'order_items');