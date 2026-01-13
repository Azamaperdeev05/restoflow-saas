# RestoFlow Observability & Monitoring

This document explains the lightweight observability system implemented for RestoFlow.

## 1. System Overview

We use a hybrid logging strategy:
- **Client-Side (Dev):** Logs to browser console with color coding.
- **Server-Side (Prod):** Persists logs to the `activity_logs` table in Supabase.

## 2. Activity Logs (`activity_logs`)

All critical actions are stored here.

### Schema
- `id`: Unique ID
- `restaurant_id`: Which restaurant this event belongs to
- `user_id`: Who performed the action (if authenticated)
- `action`: Event name (e.g., `order_created`, `onboarding_failed`)
- `details`: JSONB object with full context (errors, metadata)
- `severity`: `info`, `warning`, `error`, `critical`

### How to Query Logs

Go to Supabase SQL Editor or Table Editor:

```sql
-- View all errors in the last 24 hours
SELECT * FROM activity_logs 
WHERE severity IN ('error', 'critical') 
AND created_at > NOW() - INTERVAL '24 hours'
ORDER BY created_at DESC;

-- Analyze order volume by hour
SELECT 
  date_trunc('hour', created_at) as hour,
  COUNT(*) 
FROM activity_logs 
WHERE action = 'order_created'
GROUP BY hour
ORDER BY hour DESC;
```

## 3. Frontend Logger (`lib/logger.ts`)

Use the global logger utility in your code:

```typescript
import { logger } from './lib/logger';

// Info log
logger.info('product_updated', { id: 123, name: 'Burger' }, restaurantId);

// Error log (automatically parses error objects)
try {
  // ... dangerous code
} catch (e) {
  logger.error('payment_failed', e, restaurantId);
}
```

## 4. Performance Indexes

We have added B-Tree indexes to all Foreign Keys and common lookup columns (`slug`, `status`, `created_at`). 
This ensures RLS policies (row-level security) remain fast even with millions of rows.

## 5. Security

- **Public/Anon:** Can INSERT logs (necessary for failed orders without login).
- **Owners:** Can ONLY READ logs belonging to their `restaurant_id`.
- **System Admins:** Can read all logs (via Supabase Dashboard).
