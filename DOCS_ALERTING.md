# RestoFlow Alerting System

The alerting system runs as a **Supabase Edge Function** (`monitor`) that periodically checks the database for anomalies.

## 1. Setup

### A. Environment Variables
Set these secrets in your Supabase project (Settings > Edge Functions):
- `TELEGRAM_BOT_TOKEN`: From BotFather
- `TELEGRAM_CHAT_ID`: Your user ID or group ID (where alerts go)
- `SUPABASE_URL`: Your project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Service role (admin) key for accessing DB logs

### B. Deploy Function
Run locally:
```bash
supabase functions deploy monitor --no-verify-jwt
```

## 2. Alert Logic

The `monitor` function performs these checks:

1.  **Stuck Orders**:
    - **Condition:** Order status is `pending` or `preparing` for more than **15 minutes**.
    - **Action:** Sends ONE alert per order.
    - **De-duplication:** Uses `alert_history` table to ensure we don't spam.

2.  **Order Failures**:
    - **Condition:** Any log in `activity_logs` with severity `error`/`critical` and action like `order_failed` in the last **5 minutes**.
    - **Action:** Sends immediate alert with error details.

## 3. Scheduling (CRON)

To make this run automatically, enable **pg_cron** extensions in Supabase (Database > Extensions) and schedule it via SQL:

```sql
select
  cron.schedule(
    'monitor-every-minute', -- name of the cron job
    '* * * * *', -- every minute
    $$
    select
      net.http_post(
          url:='https://<YOUR_PROJECT_REF>.supabase.co/functions/v1/monitor',
          headers:='{"Content-Type": "application/json", "Authorization": "Bearer <ANON_KEY>"}'::jsonb,
          body:='{}'::jsonb
      ) as request_id;
    $$
  );
```

## 4. Manual Testing

You can trigger the check manually:
```bash
curl -X POST https://<YOUR_PROJECT_REF>.functions.supabase.co/monitor \
  -H "Authorization: Bearer <ANON_KEY>"
```
